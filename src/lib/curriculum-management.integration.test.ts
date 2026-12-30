import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { PrismaClient } from '@prisma/client';
import type { LearningLevel, Prisma } from '@prisma/client';
import {
  createDraftFromPublishedInTransaction,
  CurriculumValidationError,
  publishPathVersionInTransaction,
} from './curriculum-management';

const databaseUrl = process.env.DATABASE_URL;
const usesLocalDatabase = (() => {
  if (process.env.CURRICULUM_SAFEGUARD_TESTS !== '1' || !databaseUrl) return false;
  try {
    return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(databaseUrl).hostname);
  } catch {
    return false;
  }
})();

const testPrisma = new PrismaClient({ log: [] });

class RollbackTestTransaction extends Error {}

async function rollbackAfter<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  const rollback = new RollbackTestTransaction('Intentional rollback for curriculum integration test.');
  let result!: T;
  try {
    await testPrisma.$transaction(async (tx) => {
      result = await operation(tx);
      throw rollback;
    });
  } catch (error) {
    if (error === rollback) return result;
    throw error;
  }
  throw new Error('The curriculum integration test transaction unexpectedly committed.');
}

async function createDraftVersion(tx: Prisma.TransactionClient, level: LearningLevel = 'A1') {
  const path = await tx.learningPath.findUnique({
    where: { level_track: { level, track: 'standard' } },
    select: { id: true },
  });
  if (!path) throw new Error(`The standard ${level} learning path is missing from the local test database.`);
  const latest = await tx.pathVersion.aggregate({
    where: { pathId: path.id },
    _max: { version: true },
  });
  const version = (latest._max.version ?? 0) + 1;
  const id = randomUUID();
  await tx.pathVersion.create({ data: { id, pathId: path.id, version, status: 'DRAFT' } });
  return { id, pathId: path.id, version };
}

async function createModule(
  tx: Prisma.TransactionClient,
  pathVersionId: string,
  slug = 'foundations',
) {
  const id = randomUUID();
  await tx.learningModule.create({
    data: {
      id,
      pathVersionId,
      slug,
      position: 1,
      titleFa: 'مبانی',
      titlePrs: 'مبانی',
      titleEn: 'Foundations',
      titleTr: 'Temeller',
    },
  });
  return id;
}

async function createUnit(
  tx: Prisma.TransactionClient,
  moduleId: string,
  slug = 'unit-one',
  position = 1,
) {
  const id = randomUUID();
  await tx.learningUnit.create({
    data: {
      id,
      moduleId,
      slug,
      position,
      titleFa: 'واحد',
      titlePrs: 'واحد',
      titleEn: 'Unit',
      titleTr: 'Ünite',
    },
  });
  return id;
}

async function createPlacement(
  tx: Prisma.TransactionClient,
  unitId: string,
  lessonId: string,
  position: number,
) {
  const id = randomUUID();
  await tx.lessonPlacement.create({
    data: { id, unitId, lessonId, position, isRequired: true },
  });
  return id;
}

async function createValidDraft(
  tx: Prisma.TransactionClient,
  level: LearningLevel = 'A1',
  includeSecondPlacement = false,
) {
  const version = await createDraftVersion(tx, level);
  const moduleId = await createModule(tx, version.id);
  const unitId = await createUnit(tx, moduleId);
  const firstPlacementId = await createPlacement(tx, unitId, 'a1-01', 1);
  const placementIds: string[] = [firstPlacementId];
  if (includeSecondPlacement) {
    placementIds.push(await createPlacement(tx, unitId, 'a1-02', 2));
  }
  return { ...version, moduleId, unitId, placementIds };
}

async function assertDatabaseRejects(
  tx: Prisma.TransactionClient,
  savepoint: string,
  operation: () => Promise<unknown>,
  expectedMessage: RegExp,
) {
  await tx.$executeRawUnsafe(`SAVEPOINT ${savepoint}`);
  await assert.rejects(operation, (error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    return expectedMessage.test(message);
  });
  await tx.$executeRawUnsafe(`ROLLBACK TO SAVEPOINT ${savepoint}`);
  await tx.$executeRawUnsafe(`RELEASE SAVEPOINT ${savepoint}`);
}

test('curriculum database safeguards', { skip: !usesLocalDatabase }, async (suite) => {
  suite.after(() => testPrisma.$disconnect());

  await suite.test('a draft version can be edited', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx);
      const updated = await tx.learningModule.update({
        where: { id: fixture.moduleId },
        data: { titleEn: 'Updated foundations' },
        select: { titleEn: true },
      });
      assert.equal(updated.titleEn, 'Updated foundations');
    });
  });

  await suite.test('published path versions and all curriculum structure writes are immutable', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx, 'A1', true);
      await tx.lessonPrerequisite.create({
        data: {
          placementId: fixture.placementIds[1],
          prerequisitePlacementId: fixture.placementIds[0],
        },
      });
      await publishPathVersionInTransaction(tx, fixture.id);

      const extraModuleId = randomUUID();
      const extraUnitId = randomUUID();
      await assertDatabaseRejects(tx, 'version_update', () => tx.pathVersion.update({
        where: { id: fixture.id },
        data: { publishedAt: new Date() },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'version_delete', () => tx.pathVersion.delete({
        where: { id: fixture.id },
      }), /cannot be deleted/i);
      await assertDatabaseRejects(tx, 'path_identity', () => tx.learningPath.update({
        where: { id: fixture.pathId },
        data: { level: 'B1' },
      }), /identity cannot change/i);
      await assertDatabaseRejects(tx, 'lesson_level', () => tx.lesson.update({
        where: { id: 'a1-01' },
        data: { level: 'B1' },
      }), /CEFR level cannot change/i);
      await assertDatabaseRejects(tx, 'module_insert', () => tx.learningModule.create({
        data: {
          id: extraModuleId,
          pathVersionId: fixture.id,
          slug: 'extra',
          position: 2,
          titleFa: 'افزوده',
          titlePrs: 'افزوده',
          titleEn: 'Extra',
          titleTr: 'Ek',
        },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'module_update', () => tx.learningModule.update({
        where: { id: fixture.moduleId },
        data: { titleEn: 'Changed' },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'module_delete', () => tx.learningModule.delete({
        where: { id: fixture.moduleId },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'unit_insert', () => tx.learningUnit.create({
        data: {
          id: extraUnitId,
          moduleId: fixture.moduleId,
          slug: 'extra',
          position: 2,
          titleFa: 'افزوده',
          titlePrs: 'افزوده',
          titleEn: 'Extra',
          titleTr: 'Ek',
        },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'unit_update', () => tx.learningUnit.update({
        where: { id: fixture.unitId },
        data: { titleEn: 'Changed' },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'unit_delete', () => tx.learningUnit.delete({
        where: { id: fixture.unitId },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'placement_insert', () => createPlacement(
        tx,
        fixture.unitId,
        'a1-03',
        3,
      ), /immutable/i);
      await assertDatabaseRejects(tx, 'placement_update', () => tx.lessonPlacement.update({
        where: { id: fixture.placementIds[0] },
        data: { isRequired: false },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'placement_delete', () => tx.lessonPlacement.delete({
        where: { id: fixture.placementIds[0] },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'prerequisite_insert', () => tx.lessonPrerequisite.create({
        data: {
          placementId: fixture.placementIds[0],
          prerequisitePlacementId: fixture.placementIds[1],
        },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'prerequisite_update', () => tx.lessonPrerequisite.update({
        where: {
          placementId_prerequisitePlacementId: {
            placementId: fixture.placementIds[1],
            prerequisitePlacementId: fixture.placementIds[0],
          },
        },
        data: { placementId: fixture.placementIds[0] },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'prerequisite_delete', () => tx.lessonPrerequisite.delete({
        where: {
          placementId_prerequisitePlacementId: {
            placementId: fixture.placementIds[1],
            prerequisitePlacementId: fixture.placementIds[0],
          },
        },
      }), /immutable/i);
      await assertDatabaseRejects(tx, 'published_insert', () => tx.pathVersion.create({
        data: {
          id: randomUUID(),
          pathId: fixture.pathId,
          version: fixture.version + 1,
          status: 'PUBLISHED',
        },
      }), /created as DRAFT/i);
      await assertDatabaseRejects(tx, 'truncate', () => tx.$executeRawUnsafe('TRUNCATE TABLE "LearningModule" CASCADE'), /TRUNCATE is not allowed/i);
    });
  });

  await suite.test('a new draft clones a published version without changing the source', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx, 'A1', true);
      await tx.lessonPrerequisite.create({
        data: {
          placementId: fixture.placementIds[1],
          prerequisitePlacementId: fixture.placementIds[0],
        },
      });
      await publishPathVersionInTransaction(tx, fixture.id);

      const sourceBefore = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        include: { modules: { include: { units: { include: { placements: { include: { requires: true } } } } } } },
      });
      const clone = await createDraftFromPublishedInTransaction(tx, fixture.id);
      const clonedPlacementIds = clone.modules.flatMap((module) => module.units.flatMap((unit) => unit.placements.map(({ id }) => id)));

      assert.equal(clone.status, 'DRAFT');
      assert.equal(clone.pathId, fixture.pathId);
      assert.equal(clone.version, fixture.version + 1);
      assert.equal(clonedPlacementIds.length, 2);
      assert.ok(clonedPlacementIds.every((id) => !fixture.placementIds.includes(id)));
      assert.equal(clone.modules[0].units[0].placements[1].requires.length, 1);

      const sourceAfter = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        include: { modules: { include: { units: { include: { placements: { include: { requires: true } } } } } } },
      });
      assert.deepEqual(sourceAfter, sourceBefore);
    });
  });

  await suite.test('duplicate lessons across units cannot be published', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx);
      const secondUnitId = await createUnit(tx, fixture.moduleId, 'unit-two', 2);
      await createPlacement(tx, secondUnitId, 'a1-01', 1);

      await assert.rejects(
        publishPathVersionInTransaction(tx, fixture.id),
        (error: unknown) => error instanceof CurriculumValidationError
          && error.issues.some(({ code }) => code === 'DUPLICATE_LESSON'),
      );
      await assertDatabaseRejects(tx, 'duplicate_lesson_publish', () => tx.pathVersion.update({
        where: { id: fixture.id },
        data: { status: 'PUBLISHED' },
      }), /placed only once/i);
    });
  });

  await suite.test('CEFR-mismatched lessons cannot be published', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx, 'B1');
      await createPlacement(tx, fixture.unitId, 'a1-02', 2);

      await assert.rejects(
        publishPathVersionInTransaction(tx, fixture.id),
        (error: unknown) => error instanceof CurriculumValidationError
          && error.issues.some(({ code }) => code === 'LESSON_LEVEL_MISMATCH'),
      );
      await assertDatabaseRejects(tx, 'level_mismatch_publish', () => tx.pathVersion.update({
        where: { id: fixture.id },
        data: { status: 'PUBLISHED' },
      }), /CEFR level/i);
    });
  });

  await suite.test('empty modules and units cannot be published', async () => {
    await rollbackAfter(async (tx) => {
      const emptyModule = await createDraftVersion(tx);
      await createModule(tx, emptyModule.id);
      await assertDatabaseRejects(tx, 'empty_module_publish', () => tx.pathVersion.update({
        where: { id: emptyModule.id },
        data: { status: 'PUBLISHED' },
      }), /at least one unit/i);

      const emptyUnit = await createDraftVersion(tx);
      const moduleId = await createModule(tx, emptyUnit.id);
      await createUnit(tx, moduleId);
      await assertDatabaseRejects(tx, 'empty_unit_publish', () => tx.pathVersion.update({
        where: { id: emptyUnit.id },
        data: { status: 'PUBLISHED' },
      }), /at least one lesson placement/i);
    });
  });

  await suite.test('incomplete required-lesson metadata cannot be published', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx);
      const secondUnitId = await createUnit(tx, fixture.moduleId, 'unit-two', 2);
      await createPlacement(tx, secondUnitId, 'a1-02', 1);
      await tx.lesson.update({ where: { id: 'a1-02' }, data: { titleFa: '' } });

      await assert.rejects(
        publishPathVersionInTransaction(tx, fixture.id),
        (error: unknown) => error instanceof CurriculumValidationError
          && error.issues.some(({ code }) => code === 'INVALID_REQUIRED_LESSON'),
      );
      await assertDatabaseRejects(tx, 'invalid_required_metadata', () => tx.pathVersion.update({
        where: { id: fixture.id },
        data: { status: 'PUBLISHED' },
      }), /Every required lesson must have non-empty/i);
      const unchanged = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        select: { status: true, publishedAt: true },
      });
      assert.deepEqual(unchanged, { status: 'DRAFT', publishedAt: null });
    });
  });

  await suite.test('cross-version prerequisites are rejected at the database write boundary', async () => {
    await assert.rejects(testPrisma.$transaction(async (tx) => {
      const source = await createValidDraft(tx);
      const otherVersion = await createValidDraft(tx);
      await tx.lessonPrerequisite.create({
        data: {
          placementId: source.placementIds[0],
          prerequisitePlacementId: otherVersion.placementIds[0],
        },
      });
    }), /same path version/i);
  });

  await suite.test('self-dependencies are rejected by the database constraint', async () => {
    await assert.rejects(testPrisma.$transaction(async (tx) => {
      const fixture = await createValidDraft(tx);
      await tx.lessonPrerequisite.create({
        data: {
          placementId: fixture.placementIds[0],
          prerequisitePlacementId: fixture.placementIds[0],
        },
      });
    }));
  });

  await suite.test('circular prerequisites cannot be published by direct database writes', async () => {
    await assert.rejects(testPrisma.$transaction(async (tx) => {
      const fixture = await createValidDraft(tx, 'A1', true);
      await tx.lessonPrerequisite.createMany({
        data: [
          { placementId: fixture.placementIds[0], prerequisitePlacementId: fixture.placementIds[1] },
          { placementId: fixture.placementIds[1], prerequisitePlacementId: fixture.placementIds[0] },
        ],
      });
      await tx.pathVersion.update({
        where: { id: fixture.id },
        data: { status: 'PUBLISHED' },
      });
    }), /cycle/i);
  });

  await suite.test('failed validation leaves a draft unchanged and successful publication is atomic', async () => {
    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx);
      const secondUnitId = await createUnit(tx, fixture.moduleId, 'unit-two', 2);
      await createPlacement(tx, secondUnitId, 'a1-01', 1);
      const before = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        select: { status: true, publishedAt: true },
      });

      await assert.rejects(
        publishPathVersionInTransaction(tx, fixture.id),
        CurriculumValidationError,
      );
      const afterServiceFailure = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        select: { status: true, publishedAt: true },
      });
      assert.deepEqual(afterServiceFailure, before);

      await assertDatabaseRejects(tx, 'invalid_publish', () => tx.pathVersion.update({
        where: { id: fixture.id },
        data: { status: 'PUBLISHED' },
      }), /placed only once/i);
      const afterDatabaseFailure = await tx.pathVersion.findUniqueOrThrow({
        where: { id: fixture.id },
        select: { status: true, publishedAt: true },
      });
      assert.deepEqual(afterDatabaseFailure, before);
    });

    await rollbackAfter(async (tx) => {
      const fixture = await createValidDraft(tx);
      const published = await publishPathVersionInTransaction(tx, fixture.id);
      assert.equal(published.status, 'PUBLISHED');
      assert.ok(published.publishedAt);
    });
  });

  await suite.test('publishing and cloning preserve user XP and lesson progress without creating enrollment', async () => {
    await rollbackAfter(async (tx) => {
      const user = await tx.user.create({
        data: { email: `${randomUUID()}@example.invalid`, xp: 77 },
        select: { id: true },
      });
      const lessonProgress = await tx.userLessonProgress.create({
        data: {
          userId: user.id,
          lessonId: 'a1-01',
          isCompleted: true,
          score: 15,
          currentExerciseIndex: 2,
          earnedExerciseXp: 22,
        },
      });

      const fixture = await createValidDraft(tx);
      await publishPathVersionInTransaction(tx, fixture.id);
      await createDraftFromPublishedInTransaction(tx, 'path-a1-standard-v2');

      const userAfter = await tx.user.findUniqueOrThrow({
        where: { id: user.id },
        select: { xp: true },
      });
      const progressAfter = await tx.userLessonProgress.findUniqueOrThrow({
        where: { userId_lessonId: { userId: user.id, lessonId: 'a1-01' } },
      });
      assert.equal(userAfter.xp, 77);
      assert.deepEqual(progressAfter, lessonProgress);
      assert.equal(await tx.userPathProgress.count({ where: { userId: user.id } }), 0);
    });
  });
});
