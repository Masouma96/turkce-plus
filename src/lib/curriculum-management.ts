import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  validateCurriculumVersion,
  type CurriculumVersionForValidation,
} from '@/lib/curriculum-validation';

type CurriculumDb = Prisma.TransactionClient;

export class CurriculumValidationError extends Error {
  constructor(readonly issues: ReturnType<typeof validateCurriculumVersion>) {
    super(issues.map(({ message }) => message).join('\n'));
    this.name = 'CurriculumValidationError';
  }
}

export class CurriculumVersionStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CurriculumVersionStateError';
  }
}

const curriculumVersionInclude = {
  path: { select: { level: true } },
  modules: {
    orderBy: { position: 'asc' as const },
    include: {
      units: {
        orderBy: { position: 'asc' as const },
        include: {
          placements: {
            orderBy: { position: 'asc' as const },
            include: {
              lesson: { select: { level: true, titleFa: true, titlePrs: true, titleTr: true } },
              requires: {
                select: {
                  prerequisitePlacementId: true,
                  prerequisite: {
                    select: {
                      unit: { select: { module: { select: { pathVersionId: true } } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.PathVersionInclude;

async function lockPathVersion(tx: CurriculumDb, pathVersionId: string) {
  const rows = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "PathVersion" WHERE "id" = ${pathVersionId} FOR UPDATE
  `;
  if (rows.length === 0) throw new CurriculumVersionStateError(`Path version "${pathVersionId}" does not exist.`);
}

function toValidationModel(
  version: Prisma.PathVersionGetPayload<{ include: typeof curriculumVersionInclude }>,
): CurriculumVersionForValidation {
  return {
    id: version.id,
    level: version.path.level,
    modules: version.modules.map((module) => ({
      id: module.id,
      slug: module.slug,
      position: module.position,
      titleFa: module.titleFa,
      titlePrs: module.titlePrs,
      titleEn: module.titleEn,
      titleTr: module.titleTr,
      units: module.units.map((unit) => ({
        id: unit.id,
        slug: unit.slug,
        position: unit.position,
        titleFa: unit.titleFa,
        titlePrs: unit.titlePrs,
        titleEn: unit.titleEn,
        titleTr: unit.titleTr,
        placements: unit.placements.map((placement) => ({
          id: placement.id,
          lessonId: placement.lessonId,
          lessonLevel: placement.lesson.level,
          lessonTitleFa: placement.lesson.titleFa,
          lessonTitlePrs: placement.lesson.titlePrs,
          lessonTitleTr: placement.lesson.titleTr,
          isRequired: placement.isRequired,
          position: placement.position,
          prerequisites: placement.requires.map((requirement) => ({
            prerequisitePlacementId: requirement.prerequisitePlacementId,
            prerequisitePathVersionId: requirement.prerequisite.unit.module.pathVersionId,
          })),
        })),
      })),
    })),
  };
}

export async function validatePathVersion(
  tx: CurriculumDb,
  pathVersionId: string,
) {
  const version = await tx.pathVersion.findUnique({
    where: { id: pathVersionId },
    include: curriculumVersionInclude,
  });
  if (!version) throw new CurriculumVersionStateError(`Path version "${pathVersionId}" does not exist.`);
  return validateCurriculumVersion(toValidationModel(version));
}

export async function publishPathVersionInTransaction(
  tx: CurriculumDb,
  pathVersionId: string,
) {
  await lockPathVersion(tx, pathVersionId);
  const version = await tx.pathVersion.findUnique({
    where: { id: pathVersionId },
    select: { status: true },
  });
  if (!version) throw new CurriculumVersionStateError(`Path version "${pathVersionId}" does not exist.`);
  if (version.status !== 'DRAFT') {
    throw new CurriculumVersionStateError(`Only a draft path version can be published; current status is ${version.status}.`);
  }

  const issues = await validatePathVersion(tx, pathVersionId);
  if (issues.length > 0) throw new CurriculumValidationError(issues);

  return tx.pathVersion.update({
    where: { id: pathVersionId },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
}

export async function publishPathVersion(pathVersionId: string) {
  return prisma.$transaction((tx) => publishPathVersionInTransaction(tx, pathVersionId));
}

export async function createDraftFromPublishedInTransaction(
  tx: CurriculumDb,
  sourceVersionId: string,
) {
  const sourceReference = await tx.pathVersion.findUnique({
    where: { id: sourceVersionId },
    select: { pathId: true },
  });
  if (!sourceReference) throw new CurriculumVersionStateError(`Path version "${sourceVersionId}" does not exist.`);

  const pathRows = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "LearningPath" WHERE "id" = ${sourceReference.pathId} FOR UPDATE
  `;
  if (pathRows.length === 0) throw new CurriculumVersionStateError(`Learning path "${sourceReference.pathId}" does not exist.`);

  const source = await tx.pathVersion.findUnique({
    where: { id: sourceVersionId },
    include: curriculumVersionInclude,
  });
  if (!source || source.status !== 'PUBLISHED') {
    throw new CurriculumVersionStateError('A new draft can only be created from a published path version.');
  }

  const latest = await tx.pathVersion.aggregate({
    where: { pathId: source.pathId },
    _max: { version: true },
  });
  const draftId = randomUUID();
  await tx.pathVersion.create({
    data: {
      id: draftId,
      pathId: source.pathId,
      version: (latest._max.version ?? 0) + 1,
      status: 'DRAFT',
    },
  });

  const placementIds = new Map<string, string>();

  for (const sourceModule of source.modules) {
    const moduleId = randomUUID();
    await tx.learningModule.create({
      data: {
        id: moduleId,
        pathVersionId: draftId,
        slug: sourceModule.slug,
        position: sourceModule.position,
        titleFa: sourceModule.titleFa,
        titlePrs: sourceModule.titlePrs,
        titleEn: sourceModule.titleEn,
        titleTr: sourceModule.titleTr,
      },
    });

    for (const sourceUnit of sourceModule.units) {
      const unitId = randomUUID();
      await tx.learningUnit.create({
        data: {
          id: unitId,
          moduleId,
          slug: sourceUnit.slug,
          position: sourceUnit.position,
          titleFa: sourceUnit.titleFa,
          titlePrs: sourceUnit.titlePrs,
          titleEn: sourceUnit.titleEn,
          titleTr: sourceUnit.titleTr,
        },
      });

      for (const sourcePlacement of sourceUnit.placements) {
        const placementId = randomUUID();
        placementIds.set(sourcePlacement.id, placementId);
        await tx.lessonPlacement.create({
          data: {
            id: placementId,
            unitId,
            lessonId: sourcePlacement.lessonId,
            position: sourcePlacement.position,
            isRequired: sourcePlacement.isRequired,
          },
        });
      }
    }
  }

  for (const sourceModule of source.modules) {
    for (const sourceUnit of sourceModule.units) {
      for (const sourcePlacement of sourceUnit.placements) {
        for (const requirement of sourcePlacement.requires) {
          const placementId = placementIds.get(sourcePlacement.id);
          const prerequisitePlacementId = placementIds.get(requirement.prerequisitePlacementId);
          if (!placementId || !prerequisitePlacementId) {
            throw new CurriculumVersionStateError(
              `Cannot clone prerequisite for placement "${sourcePlacement.id}": its target is outside the source version.`,
            );
          }
          await tx.lessonPrerequisite.create({
            data: { placementId, prerequisitePlacementId },
          });
        }
      }
    }
  }

  return tx.pathVersion.findUniqueOrThrow({
    where: { id: draftId },
    include: { modules: { include: { units: { include: { placements: { include: { requires: true } } } } } } },
  });
}

export async function createDraftFromPublished(sourceVersionId: string) {
  return prisma.$transaction((tx) => createDraftFromPublishedInTransaction(tx, sourceVersionId));
}
