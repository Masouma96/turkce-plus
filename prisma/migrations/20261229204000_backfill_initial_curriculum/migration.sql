-- Rollback: delete only these curriculum structures and path-version pins after reverting the application.
-- Do not delete LearningPath/PathVersion rows while UserPathProgress still references them.
-- DELETE FROM "UserPathProgress" WHERE "pathId" IN ('path-a1-standard', 'path-a2-standard', 'path-b1-standard', 'path-b2-standard', 'path-c1-standard', 'path-c2-standard');
-- DELETE FROM "LessonPlacement" WHERE "id" LIKE 'placement-a1-%';
-- DELETE FROM "LearningUnit" WHERE "id" LIKE 'unit-a1-%';
-- DELETE FROM "LearningModule" WHERE "id" LIKE 'module-a1-%';
-- DELETE FROM "PathVersion" WHERE "id" LIKE 'path-%-standard-v1';
-- DELETE FROM "LearningPath" WHERE "id" LIKE 'path-%-standard';

INSERT INTO "LearningPath" ("id", "level", "track", "slug", "titleFa", "titlePrs", "titleEn", "titleTr")
VALUES
    ('path-a1-standard', 'A1', 'standard', 'a1-standard', 'مسیر A1', 'مسیر A1', 'A1 Learning Path', 'A1 Öğrenme Yolu'),
    ('path-a2-standard', 'A2', 'standard', 'a2-standard', 'مسیر A2', 'مسیر A2', 'A2 Learning Path', 'A2 Öğrenme Yolu'),
    ('path-b1-standard', 'B1', 'standard', 'b1-standard', 'مسیر B1', 'مسیر B1', 'B1 Learning Path', 'B1 Öğrenme Yolu'),
    ('path-b2-standard', 'B2', 'standard', 'b2-standard', 'مسیر B2', 'مسیر B2', 'B2 Learning Path', 'B2 Öğrenme Yolu'),
    ('path-c1-standard', 'C1', 'standard', 'c1-standard', 'مسیر C1', 'مسیر C1', 'C1 Learning Path', 'C1 Öğrenme Yolu'),
    ('path-c2-standard', 'C2', 'standard', 'c2-standard', 'مسیر C2', 'مسیر C2', 'C2 Learning Path', 'C2 Öğrenme Yolu');

INSERT INTO "PathVersion" ("id", "pathId", "version", "status")
VALUES
    ('path-a1-standard-v1', 'path-a1-standard', 1, 'DRAFT'),
    ('path-a2-standard-v1', 'path-a2-standard', 1, 'DRAFT'),
    ('path-b1-standard-v1', 'path-b1-standard', 1, 'DRAFT'),
    ('path-b2-standard-v1', 'path-b2-standard', 1, 'DRAFT'),
    ('path-c1-standard-v1', 'path-c1-standard', 1, 'DRAFT'),
    ('path-c2-standard-v1', 'path-c2-standard', 1, 'DRAFT');

INSERT INTO "LearningModule" ("id", "pathVersionId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
VALUES
    ('module-a1-introductions', 'path-a1-standard-v1', 'introductions', 1, 'معرفی و اطلاعات شخصی', 'معرفی و معلومات شخصی', 'Introductions and personal information', 'Tanışma ve kişisel bilgiler'),
    ('module-a1-daily-life', 'path-a1-standard-v1', 'daily-life', 2, 'زندگی روزمره', 'زندگی روزمره', 'Daily life', 'Günlük yaşam');

INSERT INTO "LearningUnit" ("id", "moduleId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
VALUES
    ('unit-a1-greetings', 'module-a1-introductions', 'greetings', 1, 'سلام و آشنایی', 'سلام و آشنایی', 'Greetings', 'Selamlaşma'),
    ('unit-a1-personal-information', 'module-a1-introductions', 'personal-information', 2, 'اطلاعات شخصی', 'معلومات شخصی', 'Personal information', 'Kişisel bilgiler'),
    ('unit-a1-objects-and-places', 'module-a1-daily-life', 'objects-and-places', 1, 'اشیا و مکان‌ها', 'اشیا و مکان‌ها', 'Objects and places', 'Nesneler ve yerler');

INSERT INTO "LessonPlacement" ("id", "unitId", "lessonId", "position", "isRequired")
SELECT
    'placement-' || lesson."id",
    CASE
        WHEN lesson."id" = 'a1-01' THEN 'unit-a1-greetings'
        WHEN lesson."id" IN ('a1-02', 'a1-03') THEN 'unit-a1-personal-information'
        WHEN lesson."id" IN ('a1-04', 'a1-05') THEN 'unit-a1-objects-and-places'
    END,
    lesson."id",
    CASE
        WHEN lesson."id" IN ('a1-01', 'a1-02', 'a1-04') THEN 1
        ELSE 2
    END,
    true
FROM "Lesson" AS lesson
WHERE lesson."id" IN ('a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05')
ON CONFLICT ("id") DO NOTHING;

UPDATE "PathVersion"
SET "status" = 'PUBLISHED', "publishedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'path-a1-standard-v1'
  AND (
    SELECT COUNT(*)
    FROM "LearningModule" AS module
    JOIN "LearningUnit" AS unit ON unit."moduleId" = module."id"
    JOIN "LessonPlacement" AS placement ON placement."unitId" = unit."id"
    WHERE module."pathVersionId" = "PathVersion"."id"
      AND placement."isRequired" = true
  ) = 5;

INSERT INTO "UserPathProgress" ("id", "userId", "pathId", "pathVersionId", "startedAt")
SELECT
    md5(progress."userId" || path."id"),
    progress."userId",
    path."id",
    version."id",
    MIN(progress."updatedAt")
FROM "UserLessonProgress" AS progress
JOIN "LessonPlacement" AS placement ON placement."lessonId" = progress."lessonId"
JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
JOIN "PathVersion" AS version ON version."id" = module."pathVersionId"
JOIN "LearningPath" AS path ON path."id" = version."pathId"
GROUP BY progress."userId", path."id", version."id"
ON CONFLICT ("userId", "pathId") DO NOTHING;
