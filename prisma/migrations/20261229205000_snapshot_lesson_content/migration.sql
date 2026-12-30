-- Rollback: dropping this column removes only the newly added non-exercise content snapshots.
-- Existing exercise snapshots, lesson progress, and XP remain unchanged.
-- ALTER TABLE "UserLessonProgress" DROP COLUMN "lessonContentSnapshot";

ALTER TABLE "UserLessonProgress"
ADD COLUMN "lessonContentSnapshot" JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE "UserLessonProgress" AS progress
SET "lessonContentSnapshot" = jsonb_build_object(
    'titleFa', lesson."titleFa",
    'titlePrs', lesson."titlePrs",
    'titleTr', lesson."titleTr",
    'dialogues', lesson."dialogues",
    'grammarNotes', lesson."grammarNotes"
)
FROM "Lesson" AS lesson
WHERE progress."lessonId" = lesson."id"
  AND progress."contentVersion" = lesson."contentVersion";
