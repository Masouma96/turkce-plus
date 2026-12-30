-- Rollback removes these guards only; it does not change lessons, paths, or progress.
-- Do not roll back while relying on published curriculum-level compatibility.
-- DROP TRIGGER curriculum_path_identity_guard ON "LearningPath";
-- DROP TRIGGER curriculum_lesson_level_guard ON "Lesson";
-- DROP FUNCTION curriculum_guard_path_identity();
-- DROP FUNCTION curriculum_guard_lesson_level();

CREATE OR REPLACE FUNCTION curriculum_guard_path_identity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    version_row RECORD;
BEGIN
    IF NEW."id" IS NOT DISTINCT FROM OLD."id"
       AND NEW."level" IS NOT DISTINCT FROM OLD."level"
       AND NEW."track" IS NOT DISTINCT FROM OLD."track" THEN
        RETURN NEW;
    END IF;

    FOR version_row IN
        SELECT version."id", version."status"
        FROM "PathVersion" AS version
        WHERE version."pathId" = OLD."id"
        ORDER BY version."id"
        FOR UPDATE
    LOOP
        IF version_row."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'A learning path identity cannot change while it has a published or retired version.'
                USING ERRCODE = '55000';
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_lesson_level()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    version_row RECORD;
BEGIN
    IF NEW."level" IS NOT DISTINCT FROM OLD."level" THEN
        RETURN NEW;
    END IF;

    FOR version_row IN
        SELECT version."id", version."status"
        FROM "PathVersion" AS version
        WHERE version."id" IN (
            SELECT DISTINCT module."pathVersionId"
            FROM "LessonPlacement" AS placement
            JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
            JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
            WHERE placement."lessonId" = OLD."id"
        )
        ORDER BY version."id"
        FOR UPDATE
    LOOP
        IF version_row."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'A lesson CEFR level cannot change while it is placed in a published or retired path version.'
                USING ERRCODE = '55000';
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$;

CREATE TRIGGER curriculum_path_identity_guard
BEFORE UPDATE OF "id", "level", "track" ON "LearningPath"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_path_identity();

CREATE TRIGGER curriculum_lesson_level_guard
BEFORE UPDATE OF "level" ON "Lesson"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_lesson_level();
