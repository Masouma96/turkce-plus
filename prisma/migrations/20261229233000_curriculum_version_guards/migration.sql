-- Rollback removes enforcement only; it does not modify curriculum or user data.
-- Do not roll back while relying on published-version immutability.
-- DROP TRIGGER curriculum_path_version_guard ON "PathVersion";
-- DROP TRIGGER curriculum_module_guard ON "LearningModule";
-- DROP TRIGGER curriculum_unit_guard ON "LearningUnit";
-- DROP TRIGGER curriculum_placement_guard ON "LessonPlacement";
-- DROP TRIGGER curriculum_prerequisite_guard ON "LessonPrerequisite";
-- DROP TRIGGER curriculum_path_version_no_truncate ON "PathVersion";
-- DROP TRIGGER curriculum_module_no_truncate ON "LearningModule";
-- DROP TRIGGER curriculum_unit_no_truncate ON "LearningUnit";
-- DROP TRIGGER curriculum_placement_no_truncate ON "LessonPlacement";
-- DROP TRIGGER curriculum_prerequisite_no_truncate ON "LessonPrerequisite";
-- DROP FUNCTION curriculum_guard_path_version();
-- DROP FUNCTION curriculum_validate_path_version(TEXT);
-- DROP FUNCTION curriculum_guard_module();
-- DROP FUNCTION curriculum_guard_unit();
-- DROP FUNCTION curriculum_guard_placement();
-- DROP FUNCTION curriculum_guard_prerequisite();
-- DROP FUNCTION curriculum_assert_version_draft(TEXT, BOOLEAN);
-- DROP FUNCTION curriculum_version_for_module(TEXT, BOOLEAN);
-- DROP FUNCTION curriculum_version_for_unit(TEXT, BOOLEAN);
-- DROP FUNCTION curriculum_version_for_placement(TEXT, BOOLEAN);
-- DROP FUNCTION curriculum_reject_truncate();
-- ALTER TABLE "LearningModule" DROP CONSTRAINT "LearningModule_position_positive_check", DROP CONSTRAINT "LearningModule_slug_nonempty_check";
-- ALTER TABLE "LearningUnit" DROP CONSTRAINT "LearningUnit_position_positive_check", DROP CONSTRAINT "LearningUnit_slug_nonempty_check";

ALTER TABLE "LearningModule"
ADD CONSTRAINT "LearningModule_position_positive_check" CHECK ("position" > 0) NOT VALID,
ADD CONSTRAINT "LearningModule_slug_nonempty_check" CHECK (length(btrim("slug")) > 0) NOT VALID;

ALTER TABLE "LearningUnit"
ADD CONSTRAINT "LearningUnit_position_positive_check" CHECK ("position" > 0) NOT VALID,
ADD CONSTRAINT "LearningUnit_slug_nonempty_check" CHECK (length(btrim("slug")) > 0) NOT VALID;

CREATE OR REPLACE FUNCTION curriculum_assert_version_draft(version_id TEXT, allow_missing BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    version_status "PathVersionStatus";
BEGIN
    IF version_id IS NULL THEN
        IF allow_missing THEN
            RETURN;
        END IF;
        RAISE EXCEPTION 'Curriculum structure must belong to a path version.'
            USING ERRCODE = '23503';
    END IF;

    SELECT "status" INTO version_status
    FROM "PathVersion"
    WHERE "id" = version_id
    FOR UPDATE;

    IF NOT FOUND THEN
        IF allow_missing THEN
            RETURN;
        END IF;
        RAISE EXCEPTION 'Path version "%" does not exist.', version_id
            USING ERRCODE = '23503';
    END IF;

    IF version_status <> 'DRAFT' THEN
        RAISE EXCEPTION 'Curriculum structure is immutable unless its path version is DRAFT (version "%", status "%").',
            version_id, version_status
            USING ERRCODE = '55000';
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_version_for_module(module_id TEXT, allow_missing BOOLEAN)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    version_id TEXT;
BEGIN
    SELECT "pathVersionId" INTO version_id
    FROM "LearningModule"
    WHERE "id" = module_id;

    IF NOT FOUND AND NOT allow_missing THEN
        RAISE EXCEPTION 'Module "%" does not exist.', module_id
            USING ERRCODE = '23503';
    END IF;
    RETURN version_id;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_version_for_unit(unit_id TEXT, allow_missing BOOLEAN)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    version_id TEXT;
BEGIN
    SELECT module."pathVersionId" INTO version_id
    FROM "LearningUnit" AS unit
    JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
    WHERE unit."id" = unit_id;

    IF NOT FOUND AND NOT allow_missing THEN
        RAISE EXCEPTION 'Unit "%" does not exist.', unit_id
            USING ERRCODE = '23503';
    END IF;
    RETURN version_id;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_version_for_placement(placement_id TEXT, allow_missing BOOLEAN)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    version_id TEXT;
BEGIN
    SELECT module."pathVersionId" INTO version_id
    FROM "LessonPlacement" AS placement
    JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
    JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
    WHERE placement."id" = placement_id;

    IF NOT FOUND AND NOT allow_missing THEN
        RAISE EXCEPTION 'Lesson placement "%" does not exist.', placement_id
            USING ERRCODE = '23503';
    END IF;
    RETURN version_id;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_validate_path_version(version_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    path_id TEXT;
    path_level TEXT;
BEGIN
    SELECT version."pathId", path."level"::TEXT
    INTO path_id, path_level
    FROM "PathVersion" AS version
    JOIN "LearningPath" AS path ON path."id" = version."pathId"
    WHERE version."id" = version_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Path version "%" does not exist.', version_id
            USING ERRCODE = '23503';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM "LearningModule" WHERE "pathVersionId" = version_id
    ) THEN
        RAISE EXCEPTION 'A published path version must contain at least one module.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LearningModule" AS module
        WHERE module."pathVersionId" = version_id
          AND (
            length(btrim(module."slug")) = 0
            OR module."position" < 1
            OR length(btrim(module."titleFa")) = 0
            OR length(btrim(module."titlePrs")) = 0
            OR length(btrim(module."titleEn")) = 0
            OR length(btrim(module."titleTr")) = 0
          )
    ) THEN
        RAISE EXCEPTION 'Every module needs a positive position, a slug, and titles in fa, prs, en, and tr.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LearningModule" AS module
        LEFT JOIN "LearningUnit" AS unit ON unit."moduleId" = module."id"
        WHERE module."pathVersionId" = version_id
        GROUP BY module."id"
        HAVING COUNT(unit."id") = 0
    ) THEN
        RAISE EXCEPTION 'Every module must contain at least one unit.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LearningUnit" AS unit
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        WHERE module."pathVersionId" = version_id
          AND (
            length(btrim(unit."slug")) = 0
            OR unit."position" < 1
            OR length(btrim(unit."titleFa")) = 0
            OR length(btrim(unit."titlePrs")) = 0
            OR length(btrim(unit."titleEn")) = 0
            OR length(btrim(unit."titleTr")) = 0
          )
    ) THEN
        RAISE EXCEPTION 'Every unit needs a positive position, a slug, and titles in fa, prs, en, and tr.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LearningUnit" AS unit
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        LEFT JOIN "LessonPlacement" AS placement ON placement."unitId" = unit."id"
        WHERE module."pathVersionId" = version_id
        GROUP BY unit."id"
        HAVING COUNT(placement."id") = 0
    ) THEN
        RAISE EXCEPTION 'Every unit must contain at least one lesson placement.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT placement."lessonId"
        FROM "LessonPlacement" AS placement
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        WHERE module."pathVersionId" = version_id
        GROUP BY placement."lessonId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'A lesson may be placed only once in a path version.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LessonPlacement" AS placement
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        JOIN "PathVersion" AS version ON version."id" = module."pathVersionId"
        JOIN "LearningPath" AS path ON path."id" = version."pathId"
        JOIN "Lesson" AS lesson ON lesson."id" = placement."lessonId"
        WHERE module."pathVersionId" = version_id
          AND lesson."level" <> path."level"::TEXT
    ) THEN
        RAISE EXCEPTION 'Every lesson must match its learning path CEFR level.'
            USING ERRCODE = '23514';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM "LessonPlacement" AS placement
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        JOIN "Lesson" AS lesson ON lesson."id" = placement."lessonId"
        WHERE module."pathVersionId" = version_id
          AND placement."isRequired"
          AND lesson."level" = path_level
          AND length(btrim(lesson."titleFa")) > 0
          AND length(btrim(lesson."titlePrs")) > 0
          AND length(btrim(lesson."titleTr")) > 0
    ) THEN
        RAISE EXCEPTION 'A published path version must contain at least one valid required lesson.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LessonPrerequisite" AS requirement
        JOIN "LessonPlacement" AS placement ON placement."id" = requirement."placementId"
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        JOIN "LessonPlacement" AS prerequisite ON prerequisite."id" = requirement."prerequisitePlacementId"
        JOIN "LearningUnit" AS prerequisite_unit ON prerequisite_unit."id" = prerequisite."unitId"
        JOIN "LearningModule" AS prerequisite_module ON prerequisite_module."id" = prerequisite_unit."moduleId"
        WHERE module."pathVersionId" = version_id
          AND prerequisite_module."pathVersionId" <> version_id
    ) THEN
        RAISE EXCEPTION 'Prerequisites must reference placements in the same path version.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "LessonPrerequisite" AS requirement
        JOIN "LessonPlacement" AS placement ON placement."id" = requirement."placementId"
        JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
        JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
        WHERE module."pathVersionId" = version_id
          AND requirement."placementId" = requirement."prerequisitePlacementId"
    ) THEN
        RAISE EXCEPTION 'A lesson placement cannot depend on itself.'
            USING ERRCODE = '23514';
    END IF;

    IF EXISTS (
        WITH RECURSIVE dependency_walk(start_id, current_id, visited, has_cycle) AS (
            SELECT
                requirement."placementId",
                requirement."prerequisitePlacementId",
                ARRAY[requirement."placementId", requirement."prerequisitePlacementId"]::TEXT[],
                requirement."placementId" = requirement."prerequisitePlacementId"
            FROM "LessonPrerequisite" AS requirement
            JOIN "LessonPlacement" AS placement ON placement."id" = requirement."placementId"
            JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
            JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
            WHERE module."pathVersionId" = version_id

            UNION ALL

            SELECT
                walk.start_id,
                requirement."prerequisitePlacementId",
                walk.visited || requirement."prerequisitePlacementId",
                requirement."prerequisitePlacementId" = ANY(walk.visited)
            FROM dependency_walk AS walk
            JOIN "LessonPrerequisite" AS requirement ON requirement."placementId" = walk.current_id
            JOIN "LessonPlacement" AS placement ON placement."id" = requirement."placementId"
            JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
            JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
            WHERE module."pathVersionId" = version_id
              AND NOT walk.has_cycle
        )
        SELECT 1 FROM dependency_walk WHERE has_cycle LIMIT 1
    ) THEN
        RAISE EXCEPTION 'Prerequisite relationships must not contain a cycle.'
            USING ERRCODE = '23514';
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_path_version()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'Path versions must be created as DRAFT.'
                USING ERRCODE = '55000';
        END IF;
        RETURN NEW;
    END IF;

    IF TG_OP = 'DELETE' THEN
        IF OLD."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'Published or retired path versions cannot be deleted.'
                USING ERRCODE = '55000';
        END IF;
        RETURN OLD;
    END IF;

    IF OLD."status" <> 'DRAFT' THEN
        RAISE EXCEPTION 'Published or retired path versions are immutable.'
            USING ERRCODE = '55000';
    END IF;

    IF NEW."id" <> OLD."id" OR NEW."pathId" <> OLD."pathId" OR NEW."version" <> OLD."version" THEN
        RAISE EXCEPTION 'Path version identity cannot be changed; create a new draft version instead.'
            USING ERRCODE = '55000';
    END IF;

    IF NEW."status" = 'PUBLISHED' THEN
        PERFORM curriculum_validate_path_version(NEW."id");
        NEW."publishedAt" := COALESCE(NEW."publishedAt", CURRENT_TIMESTAMP);
    ELSIF NEW."status" <> 'DRAFT' THEN
        RAISE EXCEPTION 'A draft path version can only remain DRAFT or be published.'
            USING ERRCODE = '55000';
    ELSE
        NEW."publishedAt" := NULL;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_module()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM curriculum_assert_version_draft(OLD."pathVersionId", TRUE);
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        PERFORM curriculum_assert_version_draft(OLD."pathVersionId", FALSE);
        PERFORM curriculum_assert_version_draft(NEW."pathVersionId", FALSE);
        RETURN NEW;
    END IF;

    PERFORM curriculum_assert_version_draft(NEW."pathVersionId", FALSE);
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_unit()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM curriculum_assert_version_draft(curriculum_version_for_module(OLD."moduleId", TRUE), TRUE);
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        PERFORM curriculum_assert_version_draft(curriculum_version_for_module(OLD."moduleId", FALSE), FALSE);
        PERFORM curriculum_assert_version_draft(curriculum_version_for_module(NEW."moduleId", FALSE), FALSE);
        RETURN NEW;
    END IF;

    PERFORM curriculum_assert_version_draft(curriculum_version_for_module(NEW."moduleId", FALSE), FALSE);
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_placement()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM curriculum_assert_version_draft(curriculum_version_for_unit(OLD."unitId", TRUE), TRUE);
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        PERFORM curriculum_assert_version_draft(curriculum_version_for_unit(OLD."unitId", FALSE), FALSE);
        PERFORM curriculum_assert_version_draft(curriculum_version_for_unit(NEW."unitId", FALSE), FALSE);
        RETURN NEW;
    END IF;

    PERFORM curriculum_assert_version_draft(curriculum_version_for_unit(NEW."unitId", FALSE), FALSE);
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_guard_prerequisite()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    placement_version TEXT;
    prerequisite_version TEXT;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        placement_version := curriculum_version_for_placement(OLD."placementId", TG_OP = 'DELETE');
        prerequisite_version := curriculum_version_for_placement(OLD."prerequisitePlacementId", TG_OP = 'DELETE');
        PERFORM curriculum_assert_version_draft(placement_version, TG_OP = 'DELETE');
        PERFORM curriculum_assert_version_draft(prerequisite_version, TG_OP = 'DELETE');
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        placement_version := curriculum_version_for_placement(NEW."placementId", FALSE);
        prerequisite_version := curriculum_version_for_placement(NEW."prerequisitePlacementId", FALSE);
        PERFORM curriculum_assert_version_draft(placement_version, FALSE);
        PERFORM curriculum_assert_version_draft(prerequisite_version, FALSE);
        IF placement_version <> prerequisite_version THEN
            RAISE EXCEPTION 'Prerequisites must reference placements in the same path version.'
                USING ERRCODE = '23514';
        END IF;
        RETURN NEW;
    END IF;

    RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION curriculum_reject_truncate()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'TRUNCATE is not allowed on curriculum version tables.'
        USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER curriculum_path_version_guard
BEFORE INSERT OR UPDATE OR DELETE ON "PathVersion"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_path_version();

CREATE TRIGGER curriculum_module_guard
BEFORE INSERT OR UPDATE OR DELETE ON "LearningModule"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_module();

CREATE TRIGGER curriculum_unit_guard
BEFORE INSERT OR UPDATE OR DELETE ON "LearningUnit"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_unit();

CREATE TRIGGER curriculum_placement_guard
BEFORE INSERT OR UPDATE OR DELETE ON "LessonPlacement"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_placement();

CREATE TRIGGER curriculum_prerequisite_guard
BEFORE INSERT OR UPDATE OR DELETE ON "LessonPrerequisite"
FOR EACH ROW EXECUTE FUNCTION curriculum_guard_prerequisite();

CREATE TRIGGER curriculum_path_version_no_truncate
BEFORE TRUNCATE ON "PathVersion"
FOR EACH STATEMENT EXECUTE FUNCTION curriculum_reject_truncate();

CREATE TRIGGER curriculum_module_no_truncate
BEFORE TRUNCATE ON "LearningModule"
FOR EACH STATEMENT EXECUTE FUNCTION curriculum_reject_truncate();

CREATE TRIGGER curriculum_unit_no_truncate
BEFORE TRUNCATE ON "LearningUnit"
FOR EACH STATEMENT EXECUTE FUNCTION curriculum_reject_truncate();

CREATE TRIGGER curriculum_placement_no_truncate
BEFORE TRUNCATE ON "LessonPlacement"
FOR EACH STATEMENT EXECUTE FUNCTION curriculum_reject_truncate();

CREATE TRIGGER curriculum_prerequisite_no_truncate
BEFORE TRUNCATE ON "LessonPrerequisite"
FOR EACH STATEMENT EXECUTE FUNCTION curriculum_reject_truncate();
