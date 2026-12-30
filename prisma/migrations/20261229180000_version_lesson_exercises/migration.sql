-- Rollback: drop the three added columns. Existing XP and progress columns are unchanged.
-- ALTER TABLE "UserLessonProgress" DROP COLUMN "exerciseSnapshot", DROP COLUMN "contentVersion";
-- ALTER TABLE "Lesson" DROP COLUMN "contentVersion";

ALTER TABLE "Lesson"
ADD COLUMN "contentVersion" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "UserLessonProgress"
ADD COLUMN "contentVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "exerciseSnapshot" JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE "UserLessonProgress" AS progress
SET "contentVersion" = lesson."contentVersion",
    "exerciseSnapshot" = lesson."exercises"
FROM "Lesson" AS lesson
WHERE progress."lessonId" = lesson."id";
