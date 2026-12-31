export type SkillDimension = 'grammar' | 'vocabulary' | 'sentence-building';

export interface SkillDiagnosis {
  dimension: SkillDimension;
  strength: SkillDimension | null;
  attempts: number;
  repeatAttempts: number;
  lessonId: string;
  lessonTitleFa: string;
  lessonTitlePrs: string;
  lessonTitleTr: string;
}

export function diagnoseSkillFocus(rows: Array<{
  lessonId: string;
  exerciseProgress: unknown;
  exerciseSnapshot: unknown;
  lesson: { titleFa: string; titlePrs: string; titleTr: string };
}>): SkillDiagnosis | null {
  const totals = new Map<SkillDimension, { attempts: number; repeats: number; lessonId: string; lesson: { titleFa: string; titlePrs: string; titleTr: string }; lessonRepeats: number }>();

  for (const row of rows) {
    if (!Array.isArray(row.exerciseProgress) || !Array.isArray(row.exerciseSnapshot)) continue;
    const exerciseTypes = new Map<string, unknown>();
    for (const item of row.exerciseSnapshot) {
      if (typeof item === 'object' && item !== null && 'id' in item && 'type' in item) {
        exerciseTypes.set(String(item.id), item.type);
      }
    }
    for (const state of row.exerciseProgress) {
      if (typeof state !== 'object' || state === null || !('exerciseId' in state) || !('attemptsCount' in state)) continue;
      const attempts = Number(state.attemptsCount);
      if (!Number.isInteger(attempts) || attempts < 1) continue;
      const type = exerciseTypes.get(String(state.exerciseId));
      const dimension: SkillDimension | null = type === 'fill_suffix' ? 'grammar'
        : type === 'multiple_choice' ? 'vocabulary'
          : type === 'word_order' ? 'sentence-building' : null;
      if (!dimension) continue;
      const repeats = Math.max(0, attempts - (('isCompleted' in state && state.isCompleted === true) ? 1 : 0));
      const total = totals.get(dimension) ?? { attempts: 0, repeats: 0, lessonId: row.lessonId, lesson: row.lesson, lessonRepeats: -1 };
      total.attempts += attempts;
      total.repeats += repeats;
      if (repeats > total.lessonRepeats) {
        total.lessonId = row.lessonId;
        total.lesson = row.lesson;
        total.lessonRepeats = repeats;
      }
      totals.set(dimension, total);
    }
  }

  const candidate = [...totals.entries()]
    .filter(([, result]) => result.attempts >= 2 && result.repeats > 0)
    .sort((a, b) => (b[1].repeats / b[1].attempts) - (a[1].repeats / a[1].attempts))[0];
  if (!candidate) return null;
  const [dimension, result] = candidate;
  const strongest = [...totals.entries()]
    .filter(([, totalsForSkill]) => totalsForSkill.attempts >= 3)
    .sort((a, b) => (a[1].repeats / a[1].attempts) - (b[1].repeats / b[1].attempts))[0]?.[0] ?? null;
  return {
    dimension,
    strength: strongest === dimension ? null : strongest,
    attempts: result.attempts,
    repeatAttempts: result.repeats,
    lessonId: result.lessonId,
    lessonTitleFa: result.lesson.titleFa,
    lessonTitlePrs: result.lesson.titlePrs,
    lessonTitleTr: result.lesson.titleTr,
  };
}
