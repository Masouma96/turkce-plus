-- Rollback: drop LessonPrerequisite before LessonPlacement, then LessonSkill and LearningSkill.
-- These tables do not delete or rewrite Lesson content or UserLessonProgress.
-- DROP TABLE "LessonPrerequisite";
-- DROP TABLE "LessonPlacement";
-- DROP TABLE "LessonSkill";
-- DROP TYPE "LearningSkill";

CREATE TYPE "LearningSkill" AS ENUM ('LISTENING', 'SPEAKING', 'READING', 'WRITING');

CREATE TABLE "LessonPlacement" (
    "id" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LessonPlacement_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "LessonPlacement_position_check" CHECK ("position" > 0)
);

CREATE TABLE "LessonPrerequisite" (
    "placementId" TEXT NOT NULL,
    "prerequisitePlacementId" TEXT NOT NULL,

    CONSTRAINT "LessonPrerequisite_pkey" PRIMARY KEY ("placementId", "prerequisitePlacementId"),
    CONSTRAINT "LessonPrerequisite_not_self_check" CHECK ("placementId" <> "prerequisitePlacementId")
);

CREATE TABLE "LessonSkill" (
    "lessonId" TEXT NOT NULL,
    "skill" "LearningSkill" NOT NULL,

    CONSTRAINT "LessonSkill_pkey" PRIMARY KEY ("lessonId", "skill")
);

CREATE UNIQUE INDEX "LessonPlacement_unitId_lessonId_key" ON "LessonPlacement"("unitId", "lessonId");
CREATE UNIQUE INDEX "LessonPlacement_unitId_position_key" ON "LessonPlacement"("unitId", "position");
CREATE INDEX "LessonPlacement_lessonId_idx" ON "LessonPlacement"("lessonId");
CREATE INDEX "LessonPrerequisite_prerequisitePlacementId_idx" ON "LessonPrerequisite"("prerequisitePlacementId");

ALTER TABLE "LessonPlacement"
ADD CONSTRAINT "LessonPlacement_unitId_fkey"
FOREIGN KEY ("unitId") REFERENCES "LearningUnit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonPlacement"
ADD CONSTRAINT "LessonPlacement_lessonId_fkey"
FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LessonPrerequisite"
ADD CONSTRAINT "LessonPrerequisite_placementId_fkey"
FOREIGN KEY ("placementId") REFERENCES "LessonPlacement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonPrerequisite"
ADD CONSTRAINT "LessonPrerequisite_prerequisitePlacementId_fkey"
FOREIGN KEY ("prerequisitePlacementId") REFERENCES "LessonPlacement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LessonSkill"
ADD CONSTRAINT "LessonSkill_lessonId_fkey"
FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
