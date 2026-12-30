import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateCurriculumVersion,
  type CurriculumVersionForValidation,
} from './curriculum-validation';

function validVersion(): CurriculumVersionForValidation {
  return {
    id: 'version-a1-v1',
    level: 'A1',
    modules: [{
      id: 'module-1',
      slug: 'foundations',
      position: 1,
      titleFa: 'مبانی',
      titlePrs: 'مبانی',
      titleEn: 'Foundations',
      titleTr: 'Temeller',
      units: [{
        id: 'unit-1',
        slug: 'alphabet',
        position: 1,
        titleFa: 'الفبا',
        titlePrs: 'الفبا',
        titleEn: 'Alphabet',
        titleTr: 'Alfabe',
        placements: [{
          id: 'placement-1',
          lessonId: 'a1-01',
          lessonLevel: 'A1',
          lessonTitleFa: 'درس',
          lessonTitlePrs: 'درس',
          lessonTitleTr: 'Ders',
          isRequired: true,
          position: 1,
          prerequisites: [],
        }],
      }],
    }],
  };
}

test('a complete, level-compatible curriculum is valid', () => {
  assert.deepEqual(validateCurriculumVersion(validVersion()), []);
});

test('duplicate lesson IDs across different units are rejected', () => {
  const version = validVersion();
  version.modules[0].units.push({
    id: 'unit-2',
    slug: 'introductions',
    position: 2,
    titleFa: 'معرفی',
    titlePrs: 'معرفی',
    titleEn: 'Introductions',
    titleTr: 'Tanışma',
    placements: [{
      id: 'placement-2',
      lessonId: 'a1-01',
      lessonLevel: 'A1',
      lessonTitleFa: 'درس',
      lessonTitlePrs: 'درس',
      lessonTitleTr: 'Ders',
      isRequired: true,
      position: 1,
      prerequisites: [],
    }],
  });

  assert.ok(validateCurriculumVersion(version).some(({ code }) => code === 'DUPLICATE_LESSON'));
});

test('lessons at a different CEFR level are rejected', () => {
  const version = validVersion();
  version.modules[0].units[0].placements[0].lessonLevel = 'B1';

  assert.ok(validateCurriculumVersion(version).some(({ code }) => code === 'LESSON_LEVEL_MISMATCH'));
});

test('cross-version and self prerequisites are rejected', () => {
  const version = validVersion();
  version.modules[0].units[0].placements[0].prerequisites = [
    { prerequisitePlacementId: 'placement-from-v2', prerequisitePathVersionId: 'version-a1-v2' },
    { prerequisitePlacementId: 'placement-1', prerequisitePathVersionId: 'version-a1-v1' },
  ];

  const codes = validateCurriculumVersion(version).map(({ code }) => code);
  assert.ok(codes.includes('CROSS_VERSION_PREREQUISITE'));
  assert.ok(codes.includes('SELF_DEPENDENCY'));
});

test('circular prerequisite chains are rejected', () => {
  const version = validVersion();
  const first = version.modules[0].units[0].placements[0];
  const second = {
    ...first,
    id: 'placement-2',
    lessonId: 'a1-02',
    position: 2,
    prerequisites: [{ prerequisitePlacementId: first.id }],
  };
  first.prerequisites = [{ prerequisitePlacementId: second.id }];
  version.modules[0].units[0].placements.push(second);

  assert.ok(validateCurriculumVersion(version).some(({ code }) => code === 'PREREQUISITE_CYCLE'));
});

test('duplicate sibling positions and incomplete units are rejected', () => {
  const version = validVersion();
  version.modules[0].units.push({
    id: 'unit-2',
    slug: 'alphabet',
    position: 1,
    titleFa: 'الفبا',
    titlePrs: 'الفبا',
    titleEn: 'Alphabet',
    titleTr: 'Alfabe',
    placements: [],
  });

  const codes = validateCurriculumVersion(version).map(({ code }) => code);
  assert.ok(codes.includes('DUPLICATE_SLUG'));
  assert.ok(codes.includes('DUPLICATE_POSITION'));
  assert.ok(codes.includes('EMPTY_UNIT'));
});

test('duplicate module positions and slugs, empty modules, and missing titles are rejected', () => {
  const version = validVersion();
  version.modules[0].titleEn = ' ';
  version.modules.push({
    ...version.modules[0],
    id: 'module-2',
    units: [{
      ...version.modules[0].units[0],
      id: 'unit-2',
      slug: 'unit-two',
      position: 1,
      placements: [{
        ...version.modules[0].units[0].placements[0],
        id: 'placement-2',
        lessonId: 'a1-02',
      }],
    }],
  });
  version.modules.push({
    ...version.modules[0],
    id: 'module-3',
    units: [],
  });

  const codes = validateCurriculumVersion(version).map(({ code }) => code);
  assert.ok(codes.includes('DUPLICATE_SLUG'));
  assert.ok(codes.includes('DUPLICATE_POSITION'));
  assert.ok(codes.includes('EMPTY_MODULE'));
  assert.ok(codes.includes('EMPTY_TITLE'));
});

test('a version without a valid required lesson cannot be published', () => {
  const version = validVersion();
  version.modules[0].units[0].placements[0].isRequired = false;

  assert.ok(validateCurriculumVersion(version).some(({ code }) => code === 'NO_VALID_REQUIRED_LESSONS'));
});

test('required lessons with incomplete titles are rejected', () => {
  const version = validVersion();
  version.modules[0].units[0].placements[0].lessonTitleFa = '';

  assert.ok(validateCurriculumVersion(version).some(({ code }) => code === 'INVALID_REQUIRED_LESSON'));
});
