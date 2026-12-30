-- Rollback removes only the additional publication check; no data is modified.
-- Do not roll back while relying on required-lesson metadata validation.
-- DROP TRIGGER curriculum_required_lesson_guard ON "PathVersion";
-- DROP FUNCTION curriculum_validate_required_lesson_metadata();

CREATE OR REPLACE FUNCTION curriculum_validate_required_lesson_metadata()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD."status" = 'DRAFT' AND NEW."status" = 'PUBLISHED' AND EXISTS (
        SELECT 1
        FROM "LessonPlacement" AS placement
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        JOIN "Lesson" AS lesson ON lesson."id" = placement."lessonId"
        JOIN "PathVersion" AS version ON version."id" = module."pathVersionId"
        JOIN "LearningPath" AS path ON path."id" = version."pathId"
        WHERE module."pathVersionId" = NEW."id"
          AND placement."isRequired"
          AND (
            lesson."level" <> path."level"::TEXT
            OR length(btrim(lesson."titleFa")) = 0
            OR length(btrim(lesson."titlePrs")) = 0
            OR length(btrim(lesson."titleTr")) = 0
          )
    ) THEN
        RAISE EXCEPTION 'Every required lesson must have non-empty fa, prs, and tr titles and match the path CEFR level.'
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER curriculum_required_lesson_guard
BEFORE UPDATE OF "status" ON "PathVersion"
FOR EACH ROW EXECUTE FUNCTION curriculum_validate_required_lesson_metadata();
