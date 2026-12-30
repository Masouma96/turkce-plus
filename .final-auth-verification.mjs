import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const base = 'http://localhost:3000';
const email = `codex-final-${Date.now()}-${randomUUID().slice(0, 8)}@example.test`;
const password = `Test-${randomUUID()}-Pass`;
const results = [];
const jars = [];

function createJar() {
  const jar = { cookie: '' };
  jars.push(jar);
  jar.request = async (path, options = {}) => {
    const headers = new Headers(options.headers ?? {});
    if (jar.cookie) headers.set('cookie', jar.cookie);
    const response = await fetch(`${base}${path}`, { ...options, headers, redirect: 'manual' });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      const pair = setCookie.split(';', 1)[0];
      if (/=;/.test(pair)) jar.cookie = '';
      else jar.cookie = pair;
    }
    return response;
  };
  return jar;
}

async function json(response) {
  return response.json();
}

async function session(jar) {
  return json(await jar.request('/api/auth/session'));
}

function log(name, detail) {
  results.push({ name, detail });
}

try {
  const lesson = await prisma.lesson.findFirst({
    where: { level: 'A1' }, orderBy: { order: 'asc' },
    select: { id: true, exercises: true },
  });
  assert.ok(lesson, 'the local development DB must have an A1 lesson');
  const exercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
  const exercise = exercises.find((item) => {
    if (!item || typeof item !== 'object') return false;
    if (item.type === 'word_order') return typeof item.answer === 'string';
    return ['fill_suffix', 'multiple_choice'].includes(item.type)
      && Array.isArray(item.options)
      && item.options.some((option) => option?.isCorrect === true && typeof option.text === 'string');
  });
  assert.ok(exercise, 'the local A1 lesson must have an answerable exercise');
  const answer = exercise.type === 'word_order'
    ? exercise.answer
    : exercise.options.find((option) => option?.isCorrect === true).text;

  const account = createJar();
  const registered = await account.request('/api/auth/register', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, name: 'Disposable responsive test', selectedLevel: 'A1', selectionReason: 'current_knowledge' }),
  });
  assert.equal(registered.status, 201, `guest A1 sign-up returned ${registered.status}`);
  let auth = await session(account);
  assert.equal(auth.user?.selectedLevel, 'A1');
  assert.equal(auth.user?.email, email);
  log('guest A1 → new account', { status: registered.status, authenticated: Boolean(auth.user), selectedLevel: auth.user.selectedLevel });

  const learn = await account.request('/learn');
  const learnLocation = learn.headers.get('location');
  const learnBody = await learn.text();
  assert.ok(learn.status === 307 || learnBody.includes('/dashboard?level=A1'), `authenticated /learn did not return to the A1 dashboard (status ${learn.status})`);
  assert.match(`${learnLocation ?? ''} ${learnBody}`, /\/dashboard\?level=A1/);
  log('authenticated /learn return', { status: learn.status, location: learnLocation, metaRedirect: learnBody.includes('/dashboard?level=A1') });

  const guestProgress = {
    completedLessonIds: [],
    inProgressLessons: {
      [lesson.id]: {
        currentStep: 0,
        completedExerciseIds: [],
        earnedXpSoFar: 15,
        exerciseProgress: [{ exerciseId: exercise.id, selectedAnswer: answer, attemptsCount: 1, attemptIds: ['one-stable-attempt'] }],
        isCompleted: false,
      },
    },
    totalXp: 15,
  };
  const firstSync = await json(await account.request('/api/user/guest-progress', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(guestProgress),
  }));
  const secondSync = await json(await account.request('/api/user/guest-progress', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(guestProgress),
  }));
  assert.equal(firstSync.xpAdded, 15);
  assert.equal(secondSync.xpAdded, 0);
  log('guest sync repeated', { firstXpAdded: firstSync.xpAdded, replayXpAdded: secondSync.xpAdded });

  await account.request('/api/auth/logout', { method: 'POST' });
  const existingLogin = createJar();
  const conflict = await existingLogin.request('/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, selectedLevel: 'B2' }),
  });
  const conflictBody = await json(conflict);
  assert.equal(conflict.status, 409);
  assert.equal(conflictBody.code, 'LEVEL_CHANGE_CONFIRMATION_REQUIRED');
  assert.equal((await session(existingLogin)).user, null);
  log('guest B2 → existing account A1', { status: conflict.status, confirmationRequired: true, sessionCreated: false });

  const keepLogin = createJar();
  const kept = await keepLogin.request('/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, selectedLevel: null }),
  });
  assert.equal(kept.status, 200);
  auth = await session(keepLogin);
  assert.equal(auth.user?.selectedLevel, 'A1');
  log('keep prior level', { status: kept.status, selectedLevel: auth.user.selectedLevel });
  await keepLogin.request('/api/auth/logout', { method: 'POST' });

  const confirmLogin = createJar();
  const needsConfirm = await confirmLogin.request('/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, selectedLevel: 'B2' }),
  });
  assert.equal(needsConfirm.status, 409);
  const changed = await confirmLogin.request('/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, selectedLevel: 'B2', confirmLevelChange: true, selectionReason: 'current_knowledge' }),
  });
  assert.equal(changed.status, 200);
  auth = await session(confirmLogin);
  assert.equal(auth.user?.selectedLevel, 'B2');
  log('confirmed level change and reason', { status: changed.status, selectedLevel: auth.user.selectedLevel, reason: 'current_knowledge' });

  const replay = await json(await confirmLogin.request('/api/user/guest-progress', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(guestProgress),
  }));
  const integrity = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { email }, select: { id: true, xp: true, learningProfile: { select: { selectedLevel: true, selectionReason: true } } } });
    const progress = await tx.userLessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } }, select: { score: true, earnedExerciseXp: true, isCompleted: true } });
    const completedLower = await tx.userLessonProgress.count({ where: { userId: user.id, isCompleted: true, lesson: { level: { in: ['A1', 'A2'] } } } });
    return { user, progress, completedLower };
  });
  assert.equal(replay.xpAdded, 0);
  assert.equal(integrity.user.xp, 15);
  assert.equal(integrity.progress?.score, 15);
  assert.equal(integrity.progress?.isCompleted, false);
  assert.equal(integrity.completedLower, 0);
  assert.equal(integrity.user.learningProfile.selectedLevel, 'B2');
  assert.equal(integrity.user.learningProfile.selectionReason, 'current_knowledge');
  log('data integrity after level change and replay', { level: integrity.user.learningProfile.selectedLevel, reason: integrity.user.learningProfile.selectionReason, xp: integrity.user.xp, lessonScore: integrity.progress.score, lessonStillInProgress: !integrity.progress.isCompleted, completedA1A2: integrity.completedLower, replayXpAdded: replay.xpAdded });

  await confirmLogin.request('/api/auth/logout', { method: 'POST' });
  const reLogin = createJar();
  const signedInAgain = await reLogin.request('/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }),
  });
  assert.equal(signedInAgain.status, 200);
  auth = await session(reLogin);
  assert.equal(auth.user?.selectedLevel, 'B2');
  const learnAgain = await reLogin.request('/learn');
  const learnAgainLocation = learnAgain.headers.get('location');
  const learnAgainBody = await learnAgain.text();
  assert.ok(learnAgain.status === 307 || learnAgainBody.includes('/dashboard?level=B2'), `re-login /learn did not return to the B2 dashboard (status ${learnAgain.status})`);
  assert.match(`${learnAgainLocation ?? ''} ${learnAgainBody}`, /\/dashboard\?level=B2/);
  log('logout → sign in again', { status: signedInAgain.status, selectedLevel: auth.user.selectedLevel, learnLocation: learnAgainLocation, metaRedirect: learnAgainBody.includes('/dashboard?level=B2') });

  for (const result of results) console.log(JSON.stringify(result));
  console.log(`TEST_ACCOUNT ${email}`);
} finally {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } }).catch(() => null);
  if (user) {
    await prisma.$transaction(async (tx) => {
      await tx.userPathProgress.deleteMany({ where: { userId: user.id } });
      await tx.userVocabSRS.deleteMany({ where: { userId: user.id } });
      await tx.userLessonProgress.deleteMany({ where: { userId: user.id } });
      await tx.authSession.deleteMany({ where: { userId: user.id } });
      await tx.userLearningProfile.deleteMany({ where: { userId: user.id } });
      await tx.user.delete({ where: { id: user.id } });
    });
    console.log('TEST_ACCOUNT_CLEANUP completed');
  }
  await prisma.$disconnect();
}
