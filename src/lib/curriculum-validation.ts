export interface CurriculumValidationIssue {
  code: string;
  message: string;
  entityId?: string;
}

export interface CurriculumPlacementForValidation {
  id: string;
  lessonId: string;
  lessonLevel: string;
  lessonTitleFa: string;
  lessonTitlePrs: string;
  lessonTitleTr: string;
  isRequired: boolean;
  position: number;
  prerequisites: Array<{
    prerequisitePlacementId: string;
    prerequisitePathVersionId?: string;
  }>;
}

export interface CurriculumUnitForValidation {
  id: string;
  slug: string;
  position: number;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  placements: CurriculumPlacementForValidation[];
}

export interface CurriculumModuleForValidation {
  id: string;
  slug: string;
  position: number;
  titleFa: string;
  titlePrs: string;
  titleEn: string;
  titleTr: string;
  units: CurriculumUnitForValidation[];
}

export interface CurriculumVersionForValidation {
  id: string;
  level: string;
  modules: CurriculumModuleForValidation[];
}

function isNonEmpty(value: string | undefined) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateSiblingFields(
  items: Array<{ id: string; slug: string; position: number }>,
  entityName: string,
  issues: CurriculumValidationIssue[],
) {
  const slugs = new Set<string>();
  const positions = new Set<number>();

  for (const item of items) {
    if (!isNonEmpty(item.slug)) {
      issues.push({ code: 'EMPTY_SLUG', message: `${entityName} slug must not be empty.`, entityId: item.id });
    } else if (slugs.has(item.slug)) {
      issues.push({ code: 'DUPLICATE_SLUG', message: `${entityName} slug "${item.slug}" is duplicated at this scope.`, entityId: item.id });
    }
    slugs.add(item.slug);

    if (!Number.isInteger(item.position) || item.position < 1) {
      issues.push({ code: 'INVALID_POSITION', message: `${entityName} position must be a positive integer.`, entityId: item.id });
    } else if (positions.has(item.position)) {
      issues.push({ code: 'DUPLICATE_POSITION', message: `${entityName} position ${item.position} is duplicated at this scope.`, entityId: item.id });
    }
    positions.add(item.position);
  }
}

function validateTitles(
  entity: { id: string; titleFa: string; titlePrs: string; titleEn: string; titleTr: string },
  entityName: string,
  issues: CurriculumValidationIssue[],
) {
  for (const [locale, title] of Object.entries({
    fa: entity.titleFa,
    prs: entity.titlePrs,
    en: entity.titleEn,
    tr: entity.titleTr,
  })) {
    if (!isNonEmpty(title)) {
      issues.push({
        code: 'EMPTY_TITLE',
        message: `${entityName} requires a non-empty ${locale} title.`,
        entityId: entity.id,
      });
    }
  }
}

function validatePositions(
  items: Array<{ id: string; position: number }>,
  entityName: string,
  issues: CurriculumValidationIssue[],
) {
  const positions = new Set<number>();
  for (const item of items) {
    if (!Number.isInteger(item.position) || item.position < 1) {
      issues.push({ code: 'INVALID_POSITION', message: `${entityName} position must be a positive integer.`, entityId: item.id });
    } else if (positions.has(item.position)) {
      issues.push({ code: 'DUPLICATE_POSITION', message: `${entityName} position ${item.position} is duplicated at this scope.`, entityId: item.id });
    }
    positions.add(item.position);
  }
}

export function validateCurriculumVersion(version: CurriculumVersionForValidation): CurriculumValidationIssue[] {
  const issues: CurriculumValidationIssue[] = [];
  const placements = version.modules.flatMap((curriculumModule) => curriculumModule.units.flatMap((unit) => unit.placements));

  if (version.modules.length === 0) {
    issues.push({ code: 'NO_MODULES', message: 'A published path version must contain at least one module.' });
  }

  validateSiblingFields(version.modules, 'Module', issues);
  for (const curriculumModule of version.modules) {
    validateTitles(curriculumModule, 'Module', issues);
    if (curriculumModule.units.length === 0) {
      issues.push({ code: 'EMPTY_MODULE', message: `Module "${curriculumModule.slug}" must contain at least one unit.`, entityId: curriculumModule.id });
    }
    validateSiblingFields(curriculumModule.units, 'Unit', issues);

    for (const unit of curriculumModule.units) {
      validateTitles(unit, 'Unit', issues);
      if (unit.placements.length === 0) {
        issues.push({ code: 'EMPTY_UNIT', message: `Unit "${unit.slug}" must contain at least one lesson placement.`, entityId: unit.id });
      }
      validatePositions(unit.placements, 'Lesson placement', issues);
    }
  }

  const lessonCounts = new Map<string, number>();
  const placementById = new Map(placements.map((placement) => [placement.id, placement]));
  for (const placement of placements) {
    lessonCounts.set(placement.lessonId, (lessonCounts.get(placement.lessonId) ?? 0) + 1);
    if (placement.lessonLevel !== version.level) {
      issues.push({
        code: 'LESSON_LEVEL_MISMATCH',
        message: `Lesson "${placement.lessonId}" is ${placement.lessonLevel}, but this path is ${version.level}.`,
        entityId: placement.id,
      });
    }
  }
  for (const [lessonId, count] of lessonCounts) {
    if (count > 1) {
      issues.push({
        code: 'DUPLICATE_LESSON',
        message: `Lesson "${lessonId}" is placed ${count} times in this path version.`,
      });
    }
  }

  const requiredValidLessons = placements.filter(
    (placement) => placement.isRequired
      && isNonEmpty(placement.lessonId)
      && placement.lessonLevel === version.level
      && isNonEmpty(placement.lessonTitleFa)
      && isNonEmpty(placement.lessonTitlePrs)
      && isNonEmpty(placement.lessonTitleTr),
  );
  const invalidRequiredLessons = placements.filter(
    (placement) => placement.isRequired
      && (
        placement.lessonLevel !== version.level
        || !isNonEmpty(placement.lessonTitleFa)
        || !isNonEmpty(placement.lessonTitlePrs)
        || !isNonEmpty(placement.lessonTitleTr)
      ),
  );
  for (const placement of invalidRequiredLessons) {
    issues.push({
      code: 'INVALID_REQUIRED_LESSON',
      message: `Required lesson "${placement.lessonId}" must have non-empty fa, prs, and tr titles and match the path CEFR level.`,
      entityId: placement.id,
    });
  }
  if (requiredValidLessons.length === 0) {
    issues.push({
      code: 'NO_VALID_REQUIRED_LESSONS',
      message: 'A published path version must contain at least one required lesson compatible with its CEFR level.',
    });
  }

  const graph = new Map<string, string[]>();
  for (const placement of placements) {
    graph.set(placement.id, []);
    for (const prerequisite of placement.prerequisites) {
      if (prerequisite.prerequisitePlacementId === placement.id) {
        issues.push({
          code: 'SELF_DEPENDENCY',
          message: `Placement "${placement.id}" cannot depend on itself.`,
          entityId: placement.id,
        });
        continue;
      }
      if (
        prerequisite.prerequisitePathVersionId !== undefined
        && prerequisite.prerequisitePathVersionId !== version.id
      ) {
        issues.push({
          code: 'CROSS_VERSION_PREREQUISITE',
          message: `Prerequisites must belong to path version "${version.id}".`,
          entityId: placement.id,
        });
        continue;
      }
      if (!placementById.has(prerequisite.prerequisitePlacementId)) {
        issues.push({
          code: 'CROSS_VERSION_PREREQUISITE',
          message: `Prerequisite "${prerequisite.prerequisitePlacementId}" is not in this path version.`,
          entityId: placement.id,
        });
        continue;
      }
      graph.get(placement.id)?.push(prerequisite.prerequisitePlacementId);
    }
  }

  const remainingPrerequisites = new Map(
    [...graph].map(([placementId, prerequisiteIds]) => [placementId, prerequisiteIds.length]),
  );
  const dependents = new Map<string, string[]>();
  for (const [placementId, prerequisiteIds] of graph) {
    for (const prerequisiteId of prerequisiteIds) {
      const currentDependents = dependents.get(prerequisiteId) ?? [];
      currentDependents.push(placementId);
      dependents.set(prerequisiteId, currentDependents);
    }
  }
  const ready = [...remainingPrerequisites]
    .filter(([, count]) => count === 0)
    .map(([placementId]) => placementId);
  let processed = 0;
  while (ready.length > 0) {
    const prerequisiteId = ready.pop();
    if (prerequisiteId === undefined) break;
    processed += 1;
    for (const dependentId of dependents.get(prerequisiteId) ?? []) {
      const count = (remainingPrerequisites.get(dependentId) ?? 0) - 1;
      remainingPrerequisites.set(dependentId, count);
      if (count === 0) ready.push(dependentId);
    }
  }
  if (processed !== graph.size) {
    issues.push({ code: 'PREREQUISITE_CYCLE', message: 'Prerequisite relationships must not contain a cycle.' });
  }

  return issues;
}
