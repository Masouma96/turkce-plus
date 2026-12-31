import { isLearningLevel, type LearningLevel } from '@/lib/learning-level';
import type { ExerciseProgressSnapshot } from '@/lib/lesson-progress';

const storageKey = 'turkce_guest_progress';
const legacyCompletedKey = 'tp_guest_completed_lessons';
const legacyPlacementKey = 'tp_placement_result';
const lessonKeyPrefix = 'tp_guest_lesson_';

export interface GuestLessonProgress {
  currentStep: number;
  completedExerciseIds: string[];
  earnedXpSoFar: number;
  updatedAt: string;
  exerciseProgress: ExerciseProgressSnapshot[];
  isCompleted: boolean;
}

export interface GuestProgressPayload {
  completedLessonIds: string[];
  inProgressLessons: Record<string, GuestLessonProgress>;
  selectedLevel?: LearningLevel;
  placementLevel?: LearningLevel;
  totalXp: number;
}

export type GuestHomepageProgress = Pick<GuestProgressPayload, 'completedLessonIds' | 'inProgressLessons' | 'selectedLevel' | 'placementLevel' | 'totalXp'>;

interface LegacyLessonSnapshot {
  currentIndex?: number;
  xpEarned?: number;
  exerciseProgress?: ExerciseProgressSnapshot[];
  isFinished?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readPayload(raw: string | null): GuestProgressPayload | null {
  if (!raw) return { completedLessonIds: [], inProgressLessons: {}, totalXp: 0 };
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || !Array.isArray(value.completedLessonIds) || !isRecord(value.inProgressLessons)) return null;
    const inProgressLessons: GuestProgressPayload['inProgressLessons'] = {};
    for (const [lessonId, state] of Object.entries(value.inProgressLessons)) {
      if (!isRecord(state)
        || !Number.isInteger(state.currentStep)
        || !Array.isArray(state.completedExerciseIds)
        || typeof state.earnedXpSoFar !== 'number'
        || typeof state.updatedAt !== 'string'
        || !Array.isArray(state.exerciseProgress)) return null;
      inProgressLessons[lessonId] = {
        currentStep: state.currentStep as number,
        completedExerciseIds: state.completedExerciseIds.filter((id): id is string => typeof id === 'string'),
        earnedXpSoFar: Math.max(0, state.earnedXpSoFar),
        updatedAt: state.updatedAt,
        exerciseProgress: state.exerciseProgress.filter(isExerciseProgressSnapshot),
        isCompleted: state.isCompleted === true,
      };
    }
    return {
      completedLessonIds: value.completedLessonIds.filter((id): id is string => typeof id === 'string'),
      inProgressLessons,
      selectedLevel: isLearningLevel(value.selectedLevel) ? value.selectedLevel : undefined,
      placementLevel: isLearningLevel(value.placementLevel) ? value.placementLevel : undefined,
      totalXp: typeof value.totalXp === 'number' && Number.isFinite(value.totalXp) ? Math.max(0, value.totalXp) : 0,
    };
  } catch {
    return null;
  }
}

const emptyHomepageProgress: GuestHomepageProgress = { completedLessonIds: [], inProgressLessons: {}, totalXp: 0 };
let homepageProgressCacheKey: string | null = null;
let homepageProgressCache: GuestHomepageProgress | null = null;

export function subscribeGuestProgress(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('tp-guest-progress-updated', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('tp-guest-progress-updated', callback);
  };
}

export function getGuestProgressServerSnapshot() {
  return emptyHomepageProgress;
}

export function saveGuestLearningLevel(level: LearningLevel) {
  if (typeof window === 'undefined') return;
  try {
    const payload = readPayload(window.localStorage.getItem(storageKey));
    if (!payload) {
      console.error('Guest learning level was not updated because its saved payload is invalid.');
      return;
    }
    payload.selectedLevel = level;
    writePayload(window.localStorage, payload);
  } catch (error) {
    console.error('Saving the guest learning level failed.', error);
  }
}

export function getGuestLearningLevel(): LearningLevel | null {
  if (typeof window === 'undefined') return null;
  try {
    const payload = readPayload(window.localStorage.getItem(storageKey));
    return payload?.selectedLevel ?? payload?.placementLevel ?? null;
  } catch {
    return null;
  }
}

export function getGuestProgressForHomepage(): GuestHomepageProgress {
  if (typeof window === 'undefined') return emptyHomepageProgress;
  try {
    const raw = window.localStorage.getItem(storageKey);
    const legacyRaw = window.localStorage.getItem(legacyCompletedKey);
    const cacheKey = `${raw ?? ''}\u0000${legacyRaw ?? ''}`;
    if (cacheKey === homepageProgressCacheKey && homepageProgressCache) return homepageProgressCache;
    const payload = readPayload(raw);
    const completedLessonIds = new Set(payload?.completedLessonIds ?? []);
    if (legacyRaw) {
      try {
        const legacyIds: unknown = JSON.parse(legacyRaw);
        if (Array.isArray(legacyIds)) for (const id of legacyIds) if (typeof id === 'string') completedLessonIds.add(id);
      } catch {
        // Preserve valid canonical progress if the legacy key is malformed.
      }
    }
    const result: GuestHomepageProgress = {
      completedLessonIds: [...completedLessonIds],
      inProgressLessons: payload?.inProgressLessons ?? {},
      selectedLevel: payload?.selectedLevel,
      placementLevel: payload?.placementLevel,
      totalXp: payload?.totalXp ?? 0,
    };
    homepageProgressCacheKey = cacheKey;
    homepageProgressCache = result;
    return result;
  } catch {
    return emptyHomepageProgress;
  }
}

function isExerciseProgressSnapshot(value: unknown): value is ExerciseProgressSnapshot {
  return isRecord(value)
    && typeof value.exerciseId === 'string'
    && typeof value.selectedAnswer === 'string'
    && Number.isInteger(value.attemptsCount)
    && typeof value.isCompleted === 'boolean'
    && typeof value.bestScore === 'number'
    && typeof value.earnedXp === 'number';
}

function writePayload(storage: Storage, payload: GuestProgressPayload) {
  payload.totalXp = Object.values(payload.inProgressLessons).reduce((total, lesson) => total + lesson.earnedXpSoFar, 0);
  storage.setItem(storageKey, JSON.stringify(payload));
  if (typeof window !== 'undefined' && storage === window.localStorage && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event('tp-guest-progress-updated'));
  }
}

export function saveGuestLessonProgress(lessonId: string, snapshot: LegacyLessonSnapshot) {
  if (typeof window === 'undefined') return;
  try {
    const payload = readPayload(window.localStorage.getItem(storageKey));
    if (!payload) {
      console.error('Guest progress was not updated because its saved payload is invalid.');
      return;
    }
    const exerciseProgress = (snapshot.exerciseProgress ?? []).filter(isExerciseProgressSnapshot);
    payload.inProgressLessons[lessonId] = {
      currentStep: Math.max(0, snapshot.currentIndex ?? 0),
      completedExerciseIds: exerciseProgress.filter((item) => item.isCompleted).map((item) => item.exerciseId),
      earnedXpSoFar: Math.max(0, snapshot.xpEarned ?? 0),
      updatedAt: new Date().toISOString(),
      exerciseProgress,
      isCompleted: snapshot.isFinished === true,
    };
    if (snapshot.isFinished) {
      payload.completedLessonIds = [...new Set([...payload.completedLessonIds, lessonId])];
    }
    writePayload(window.localStorage, payload);
  } catch (error) {
    console.error('Saving guest lesson progress failed:', error);
  }
}

export function saveGuestPlacementResult(level: LearningLevel, completedLessonIds: string[]) {
  if (typeof window === 'undefined') return;
  const result = { level, completedLessonIds, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(legacyPlacementKey, JSON.stringify(result));
    const payload = readPayload(window.localStorage.getItem(storageKey));
    if (!payload) {
      console.error('Guest placement result was not updated because its saved payload is invalid.');
      return;
    }
    payload.placementLevel = level;
    payload.completedLessonIds = [...new Set([...payload.completedLessonIds, ...completedLessonIds])];
    writePayload(window.localStorage, payload);
  } catch (error) {
    console.error('Saving guest placement result failed:', error);
  }
}

function readLegacyLesson(raw: string): LegacyLessonSnapshot | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return null;
    return {
      currentIndex: Number.isInteger(value.currentIndex) ? value.currentIndex as number : 0,
      xpEarned: typeof value.xpEarned === 'number' && Number.isFinite(value.xpEarned) ? value.xpEarned : 0,
      exerciseProgress: Array.isArray(value.exerciseProgress) ? value.exerciseProgress.filter(isExerciseProgressSnapshot) : [],
      isFinished: value.isFinished === true,
    };
  } catch {
    return null;
  }
}

export async function syncGuestProgressAfterAuth(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const storage = window.localStorage;
  const capturedValues = new Map<string, string>();
  try {
    const canonicalRaw = storage.getItem(storageKey);
    const payload = readPayload(canonicalRaw);
    if (!payload) {
      console.error('Guest progress sync skipped because the saved payload is invalid.');
      return false;
    }
    if (canonicalRaw !== null) capturedValues.set(storageKey, canonicalRaw);

    const completedRaw = storage.getItem(legacyCompletedKey);
    if (completedRaw !== null) {
      try {
        const legacyIds: unknown = JSON.parse(completedRaw);
        if (Array.isArray(legacyIds) && legacyIds.every((id) => typeof id === 'string')) {
          payload.completedLessonIds = [...new Set([...payload.completedLessonIds, ...legacyIds])];
          capturedValues.set(legacyCompletedKey, completedRaw);
        }
      } catch {
        console.warn('Legacy guest completion data could not be read and was preserved.');
      }
    }

    const placementRaw = storage.getItem(legacyPlacementKey);
    if (placementRaw !== null) {
      try {
        const placement: unknown = JSON.parse(placementRaw);
        if (isRecord(placement) && isLearningLevel(placement.level)) {
          payload.placementLevel = payload.placementLevel ?? placement.level;
          if (Array.isArray(placement.completedLessonIds) && placement.completedLessonIds.every((id) => typeof id === 'string')) {
            payload.completedLessonIds = [...new Set([...payload.completedLessonIds, ...placement.completedLessonIds])];
          }
          capturedValues.set(legacyPlacementKey, placementRaw);
        }
      } catch {
        console.warn('Legacy guest placement data could not be read and was preserved.');
      }
    }

    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key?.startsWith(lessonKeyPrefix)) continue;
      const raw = storage.getItem(key);
      if (raw === null) continue;
      const lessonId = key.slice(lessonKeyPrefix.length);
      const legacy = readLegacyLesson(raw);
      if (!legacy) {
        console.warn(`Guest lesson data for ${lessonId} could not be read and was preserved.`);
        continue;
      }
      const existing = payload.inProgressLessons[lessonId];
      const exerciseProgress = legacy.exerciseProgress ?? [];
      payload.inProgressLessons[lessonId] = {
        currentStep: Math.max(0, legacy.currentIndex ?? existing?.currentStep ?? 0),
        completedExerciseIds: exerciseProgress.filter((item) => item.isCompleted).map((item) => item.exerciseId),
        earnedXpSoFar: Math.max(0, legacy.xpEarned ?? existing?.earnedXpSoFar ?? 0),
        updatedAt: new Date().toISOString(),
        exerciseProgress,
        isCompleted: legacy.isFinished === true,
      };
      if (legacy.isFinished) {
        payload.completedLessonIds = [...new Set([...payload.completedLessonIds, lessonId])];
      }
      capturedValues.set(key, raw);
    }

    payload.totalXp = Object.values(payload.inProgressLessons).reduce((total, lesson) => total + lesson.earnedXpSoFar, 0);
    const hasData = payload.completedLessonIds.length > 0
      || Object.keys(payload.inProgressLessons).length > 0
      || Boolean(payload.placementLevel);
    if (!hasData) {
      if (payload.selectedLevel && canonicalRaw !== null && storage.getItem(storageKey) === canonicalRaw) {
        storage.removeItem(storageKey);
        return true;
      }
      return false;
    }

    const response = await fetch('/api/user/guest-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        completedLessonIds: payload.completedLessonIds,
        inProgressLessons: payload.inProgressLessons,
        totalXp: payload.totalXp,
        placementLevel: payload.placementLevel,
      }),
    });
    if (!response.ok) {
      console.warn('Guest progress sync failed; local progress was retained for retry.');
      return false;
    }

    for (const [key, capturedValue] of capturedValues) {
      if (storage.getItem(key) === capturedValue) storage.removeItem(key);
    }
    return true;
  } catch (error) {
    console.error('Guest progress sync failed; local progress was retained for retry.', error);
    return false;
  }
}
