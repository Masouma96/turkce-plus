-- Rollback: dropping this table removes selected levels/reasons only.
-- User XP, lesson progress, snapshots, and lesson content are not modified.
-- DROP TABLE "UserLearningProfile";
-- DROP TYPE "LearningLevel";

CREATE TYPE "LearningLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

CREATE TABLE "UserLearningProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "selectedLevel" "LearningLevel" NOT NULL DEFAULT 'A1',
    "selectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserLearningProfile_pkey" PRIMARY KEY ("id")
);

INSERT INTO "UserLearningProfile" ("id", "userId", "selectedLevel", "createdAt", "updatedAt")
SELECT "id", "id", 'A1', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "User";

CREATE UNIQUE INDEX "UserLearningProfile_userId_key" ON "UserLearningProfile"("userId");

ALTER TABLE "UserLearningProfile"
ADD CONSTRAINT "UserLearningProfile_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
