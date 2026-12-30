import { isLearningLevel, type LearningLevel } from './learning-level';

export type LearningLevelQueryResult =
  | { valid: true; level: LearningLevel | null }
  | { valid: false; level: null };

export function parseLearningLevelQuery(value: string | string[] | null | undefined): LearningLevelQueryResult {
  if (value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
    return { valid: true, level: null };
  }
  const candidate = Array.isArray(value) ? (value.length === 1 ? value[0] : null) : value;
  if (!isLearningLevel(candidate)) return { valid: false, level: null };
  return { valid: true, level: candidate };
}

export function needsLevelChangeConfirmation(current: LearningLevel, requested: LearningLevel, confirmed: boolean) {
  return current !== requested && !confirmed;
}

export function completedLevelsFromPlacement(placementLevel: LearningLevel | null): LearningLevel[] {
  if (!placementLevel) return [];
  const levelOrder: LearningLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  return levelOrder.slice(0, levelOrder.indexOf(placementLevel));
}

export function newlyCreditedXp(existingScore: number, incomingEarnedXp: number) {
  return Math.max(0, Math.max(existingScore, incomingEarnedXp) - existingScore);
}
