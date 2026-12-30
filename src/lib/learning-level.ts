export const learningLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export type LearningLevel = (typeof learningLevels)[number];

export const learningLevelCopy: Record<LearningLevel, { prs: string; en: string }> = {
  A1: { prs: 'مبتدی مطلق', en: 'Absolute beginner' },
  A2: { prs: 'مبتدی', en: 'Elementary' },
  B1: { prs: 'متوسط', en: 'Intermediate' },
  B2: { prs: 'متوسط رو به بالا', en: 'Upper intermediate' },
  C1: { prs: 'پیشرفته', en: 'Advanced' },
  C2: { prs: 'تسلط بالا', en: 'Proficient' },
};

export const learningLevelReasons = ['current_knowledge', 'studied_before', 'review'] as const;

export type LearningLevelReason = (typeof learningLevelReasons)[number];

export const learningLevelReasonCopy: Record<LearningLevelReason, { prs: string; en: string }> = {
  current_knowledge: { prs: 'بر اساس دانسته‌های فعلی خودم', en: 'Based on what I know now' },
  studied_before: { prs: 'قبلاً در این سطح آموزش دیده‌ام', en: 'I have studied at this level before' },
  review: { prs: 'می‌خواهم مطالب این سطح را مرور کنم', en: 'I want to review this level' },
};

export function isLearningLevel(value: unknown): value is LearningLevel {
  return typeof value === 'string' && learningLevels.some((level) => level === value);
}

export function isLearningLevelReason(value: unknown): value is LearningLevelReason {
  return typeof value === 'string' && learningLevelReasons.some((reason) => reason === value);
}
