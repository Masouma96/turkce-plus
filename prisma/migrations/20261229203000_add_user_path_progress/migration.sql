-- Rollback: drop UserPathProgress. Existing lesson progress, snapshots, XP, and profile levels are unchanged.
-- DROP TABLE "UserPathProgress";

CREATE TABLE "UserPathProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pathId" TEXT NOT NULL,
    "pathVersionId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserPathProgress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserPathProgress_userId_pathId_key" ON "UserPathProgress"("userId", "pathId");
CREATE INDEX "UserPathProgress_pathVersionId_idx" ON "UserPathProgress"("pathVersionId");

ALTER TABLE "UserPathProgress"
ADD CONSTRAINT "UserPathProgress_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "UserPathProgress"
ADD CONSTRAINT "UserPathProgress_pathId_fkey"
FOREIGN KEY ("pathId") REFERENCES "LearningPath"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserPathProgress"
ADD CONSTRAINT "UserPathProgress_pathVersionId_pathId_fkey"
FOREIGN KEY ("pathVersionId", "pathId") REFERENCES "PathVersion"("id", "pathId") ON DELETE RESTRICT ON UPDATE CASCADE;
