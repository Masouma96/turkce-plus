-- Rollback: drop UserPathProgress before PathVersion, then LearningPath and PathVersionStatus.
-- Do not run rollback after users have pinned or created progress for these paths.
-- DROP TABLE "UserPathProgress";
-- DROP TABLE "PathVersion";
-- DROP TABLE "LearningPath";
-- DROP TYPE "PathVersionStatus";

CREATE TYPE "PathVersionStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'RETIRED');

CREATE TABLE "LearningPath" (
    "id" TEXT NOT NULL,
    "level" "LearningLevel" NOT NULL,
    "track" TEXT NOT NULL DEFAULT 'standard',
    "slug" TEXT NOT NULL,
    "titleFa" TEXT NOT NULL,
    "titlePrs" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleTr" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningPath_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PathVersion" (
    "id" TEXT NOT NULL,
    "pathId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "PathVersionStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PathVersion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LearningPath_slug_key" ON "LearningPath"("slug");
CREATE UNIQUE INDEX "LearningPath_level_track_key" ON "LearningPath"("level", "track");
CREATE UNIQUE INDEX "PathVersion_pathId_version_key" ON "PathVersion"("pathId", "version");
CREATE UNIQUE INDEX "PathVersion_id_pathId_key" ON "PathVersion"("id", "pathId");

ALTER TABLE "PathVersion"
ADD CONSTRAINT "PathVersion_pathId_fkey"
FOREIGN KEY ("pathId") REFERENCES "LearningPath"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
