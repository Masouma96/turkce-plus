ALTER TABLE "UserLessonProgress"
ADD COLUMN "currentExerciseIndex" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "earnedExerciseXp" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "exerciseProgress" JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "UserLessonProgress_userId_isCompleted_idx"
ON "UserLessonProgress"("userId", "isCompleted");
