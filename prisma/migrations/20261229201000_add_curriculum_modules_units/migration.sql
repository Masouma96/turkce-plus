-- Rollback: remove LearningUnit before LearningModule.
-- DROP TABLE "LearningUnit";
-- DROP TABLE "LearningModule";

CREATE TABLE "LearningModule" (
    "id" TEXT NOT NULL,
    "pathVersionId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "titleFa" TEXT NOT NULL,
    "titlePrs" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleTr" TEXT NOT NULL,

    CONSTRAINT "LearningModule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LearningUnit" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "titleFa" TEXT NOT NULL,
    "titlePrs" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleTr" TEXT NOT NULL,

    CONSTRAINT "LearningUnit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LearningModule_pathVersionId_slug_key" ON "LearningModule"("pathVersionId", "slug");
CREATE UNIQUE INDEX "LearningModule_pathVersionId_position_key" ON "LearningModule"("pathVersionId", "position");
CREATE UNIQUE INDEX "LearningUnit_moduleId_slug_key" ON "LearningUnit"("moduleId", "slug");
CREATE UNIQUE INDEX "LearningUnit_moduleId_position_key" ON "LearningUnit"("moduleId", "position");

ALTER TABLE "LearningModule"
ADD CONSTRAINT "LearningModule_pathVersionId_fkey"
FOREIGN KEY ("pathVersionId") REFERENCES "PathVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearningUnit"
ADD CONSTRAINT "LearningUnit_moduleId_fkey"
FOREIGN KEY ("moduleId") REFERENCES "LearningModule"("id") ON DELETE CASCADE ON UPDATE CASCADE;
