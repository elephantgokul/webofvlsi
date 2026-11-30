-- =============================================================================
-- Department of VLSI Design and Technology, SIET
-- Fix F-06: Deduplicate student "Nithikkannan J S" (profiled) & "Nithikkanan J S" (minimal)
-- File: supabase/fix_nithikkanan_duplicate.sql
--
-- ROLLBACK NOTE:
--   All writes execute inside a single transaction (BEGIN ... COMMIT).
--   - Before COMMIT (e.g. testing with ROLLBACK instead of COMMIT): change the final
--     `COMMIT;` to `ROLLBACK;` to dry-run and inspect the verification SELECT safely.
--   - After COMMIT: reverse the change by:
--       1. Capture the current row details before running (run the verification
--          SELECT standalone first if you want a snapshot of both rows' metadata).
--       2. Re-insert the minimal duplicate row ('Nithikkanan J S', programme, year)
--          into public.students, move the 'ncc-national-camps-2026' link back via
--          UPDATE public.student_achievements, and rename the profiled row back:
--            UPDATE public.students SET name = 'Nithikkannan J S'
--            WHERE name = 'Nithikkanan J S' AND batch IS NOT NULL;
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_profiled_id public.students.id%TYPE;
  v_minimal_id  public.students.id%TYPE;
BEGIN
  -- Locate the profiled row ("Nithikkannan J S") by name lookup
  SELECT s.id
    INTO v_profiled_id
  FROM public.students AS s
  WHERE lower(regexp_replace(trim(s.name), '\s+', ' ', 'g')) = 'nithikkannan j s'
  ORDER BY
    (s.photo_url IS NOT NULL) DESC,
    (s.batch IS NOT NULL) DESC,
    s.id ASC
  LIMIT 1;

  -- Locate the minimal duplicate row ("Nithikkanan J S") by name lookup
  SELECT s.id
    INTO v_minimal_id
  FROM public.students AS s
  WHERE lower(regexp_replace(trim(s.name), '\s+', ' ', 'g')) = 'nithikkanan j s'
    AND (v_profiled_id IS NULL OR s.id <> v_profiled_id)
  ORDER BY
    (s.photo_url IS NULL AND s.batch IS NULL AND s.achievement_title IS NULL) DESC,
    s.id DESC
  LIMIT 1;

  IF v_profiled_id IS NOT NULL AND v_minimal_id IS NOT NULL THEN
    -- (a) Move non-duplicate student_achievements links from minimal row to profiled row
    UPDATE public.student_achievements AS sa
    SET student_id = v_profiled_id
    WHERE sa.student_id = v_minimal_id
      AND NOT EXISTS (
        SELECT 1
        FROM public.student_achievements AS existing
        WHERE existing.student_id = v_profiled_id
          AND existing.event_id = sa.event_id
      );

    -- Remove any remaining links on minimal row that were skipped due to same event_id
    DELETE FROM public.student_achievements
    WHERE student_id = v_minimal_id;

    -- (b) Rename the profiled row to the correct spelling "Nithikkanan J S"
    UPDATE public.students
    SET name = 'Nithikkanan J S'
    WHERE id = v_profiled_id;

    -- (c) Delete the minimal duplicate row
    DELETE FROM public.students
    WHERE id = v_minimal_id;
  ELSIF v_profiled_id IS NOT NULL THEN
    -- If minimal row was already removed earlier, still normalize the profiled spelling
    UPDATE public.students
    SET name = 'Nithikkanan J S'
    WHERE id = v_profiled_id;
  END IF;
END
$$;

-- (d) Verification: list remaining Nithikkanan rows and their achievement counts
SELECT
  s.id,
  s.name,
  s.programme,
  s.year,
  s.batch,
  (s.photo_url IS NOT NULL) AS has_photo_url,
  COUNT(sa.id) AS achievement_count
FROM public.students AS s
LEFT JOIN public.student_achievements AS sa
  ON sa.student_id = s.id
WHERE lower(s.name) LIKE '%nithik%'
GROUP BY s.id, s.name, s.programme, s.year, s.batch, s.photo_url
ORDER BY s.id;

COMMIT;
