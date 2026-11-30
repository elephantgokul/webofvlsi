-- =============================================================================
-- Department of VLSI Design and Technology, SIET
-- HOD Table Schema, RLS Policies, Seed/Upsert & Verification
-- File: supabase/hod.sql
-- Safe and idempotent: safe to run in Supabase SQL Editor on fresh or existing DBs.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.is_site_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT lower(COALESCE(auth.jwt() ->> 'email', '')) = 'hodvlsi@siet.ac.in'
    AND COALESCE(auth.jwt() -> 'app_metadata' ->> 'site_admin', 'false') = 'true';
$function$;

REVOKE ALL ON FUNCTION public.is_site_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_site_admin() TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.hod (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  qualification TEXT,
  message TEXT,
  contact TEXT,
  phone TEXT,
  research_interests TEXT[],
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.hod
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS designation TEXT,
  ADD COLUMN IF NOT EXISTS qualification TEXT,
  ADD COLUMN IF NOT EXISTS message TEXT,
  ADD COLUMN IF NOT EXISTS contact TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS research_interests TEXT[],
  ADD COLUMN IF NOT EXISTS photo_url TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE public.hod ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read hod" ON public.hod;
DROP POLICY IF EXISTS "Public can view hod" ON public.hod;
CREATE POLICY "Public can read hod" ON public.hod
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admins can manage hod" ON public.hod;
CREATE POLICY "Admins can manage hod" ON public.hod
  FOR ALL TO authenticated
  USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

GRANT SELECT ON TABLE public.hod TO anon, authenticated;
GRANT ALL ON TABLE public.hod TO authenticated;

-- Deduplicate before ensuring unique name constraint
DELETE FROM public.hod a USING public.hod b
WHERE a.id > b.id AND lower(trim(a.name)) = lower(trim(b.name));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_hod_name'
      AND conrelid = 'public.hod'::regclass
  ) THEN
    ALTER TABLE public.hod
      ADD CONSTRAINT uq_hod_name UNIQUE (name);
  END IF;
END $$;

INSERT INTO public.hod (
  name,
  designation,
  qualification,
  message,
  contact,
  phone,
  research_interests,
  photo_url
)
VALUES (
  'Dr. P. Dhilipkumar',
  'Associate Professor & Head',
  'M.E., Ph.D.',
  'Welcome to the Department of VLSI Design and Technology at Sri Shakthi Institute of Engineering and Technology. Established in 2024, our department is committed to building strong fundamentals in VLSI, Embedded Systems, and semiconductor design through hands-on laboratories and an industry-aligned curriculum.',
  'dhilipkumarece@siet.ac.in',
  '+91 96295 61731',
  ARRAY['VLSI Design', 'Embedded Systems', 'Semiconductor Design'],
  'dhilipkumar.jpg'
)
ON CONFLICT (name) DO UPDATE SET
  designation = EXCLUDED.designation,
  qualification = EXCLUDED.qualification,
  message = EXCLUDED.message,
  contact = EXCLUDED.contact,
  phone = EXCLUDED.phone,
  research_interests = EXCLUDED.research_interests,
  photo_url = EXCLUDED.photo_url;

-- Verification output
SELECT
  id,
  name,
  designation,
  qualification,
  contact,
  phone,
  research_interests,
  photo_url
FROM public.hod
ORDER BY id;

COMMIT;
