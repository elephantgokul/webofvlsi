-- =============================================================================
-- Department of VLSI Design and Technology, SIET
-- Migration & Seed: public.student_achievements and missing students
-- File: supabase/student_achievements.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- SECTION 1: INSERT MISSING STUDENTS INTO public.students
-- Only known fields (name, programme, and year if specified in codebase) are inserted.
-- No batch, photos, or LinkedIn placeholders are invented.
-- Idempotent: checks NOT EXISTS by normalized name before inserting.
-- =============================================================================

-- 1. NPTEL Certification 2026 Students (III Year)
INSERT INTO public.students (name, year, programme)
SELECT 'Shanmathi S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'shanmathis');

INSERT INTO public.students (name, year, programme)
SELECT 'Jai Aditya T', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'jaiadityat');

INSERT INTO public.students (name, year, programme)
SELECT 'Sanjeykrishna V', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'sanjeykrishnav');

INSERT INTO public.students (name, year, programme)
SELECT 'Yogesh S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'yogeshs');

INSERT INTO public.students (name, year, programme)
SELECT 'Mohamed Jaim', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'mohamedjaim');

-- 2. Samsung India Fellowship Students (III Year)
INSERT INTO public.students (name, year, programme)
SELECT 'Ashwin S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'ashwins');

INSERT INTO public.students (name, year, programme)
SELECT 'Mukilan S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'mukilans');

INSERT INTO public.students (name, year, programme)
SELECT 'Sri Ram M R', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'srirammr');

INSERT INTO public.students (name, year, programme)
SELECT 'Rethika S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'rethikas');

INSERT INTO public.students (name, year, programme)
SELECT 'Sasmitha S', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) IN ('sasmithas', 'sasmithasp'));

-- 3. Neuromorphic Workshop Achievers & Participants
INSERT INTO public.students (name, year, programme)
SELECT 'Monika M', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'monikam');

INSERT INTO public.students (name, year, programme)
SELECT 'Subiksha L', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'subikshal');

INSERT INTO public.students (name, year, programme)
SELECT 'Manova M', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'manovam');

-- 4. Hardware Hackathon Team ("Roleup")
INSERT INTO public.students (name, year, programme)
SELECT 'Dharun Prasanna R', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'dharunprasannar');

INSERT INTO public.students (name, year, programme)
SELECT 'Jeevanandham B', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'jeevanandhamb');

INSERT INTO public.students (name, year, programme)
SELECT 'Sundaresh M', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'sundareshm');

-- 5. Individual Achievers (Entrepreneurship, Sports, Martial Arts, Dance, NCC)
INSERT INTO public.students (name, year, programme)
SELECT 'Kavieshwara M', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) IN ('kavieshwaram', 'kavieshwara'));

INSERT INTO public.students (name, year, programme)
SELECT 'Abirami S A', 'III Year', 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) IN ('abiramisa', 'abirami'));

INSERT INTO public.students (name, year, programme)
SELECT 'Jithin Rio R', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'jithinrior');

INSERT INTO public.students (name, year, programme)
SELECT 'K. Vijay Kathirvel', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) IN ('kvijaykathirvel', 'vijaykathirvel'));

INSERT INTO public.students (name, year, programme)
SELECT 'Gokulapriyan S', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'gokulapriyans');

INSERT INTO public.students (name, year, programme)
SELECT 'Logith R', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'logithr');

INSERT INTO public.students (name, year, programme)
SELECT 'Rohit K', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'rohitk');

INSERT INTO public.students (name, year, programme)
SELECT 'Mukilan R', NULL, 'B.E. VLSI Design and Technology'
WHERE NOT EXISTS (SELECT 1 FROM public.students WHERE lower(regexp_replace(name, '[\s\.]+', '', 'g')) = 'mukilanr');


-- =============================================================================
-- SECTION 2: CREATE LINK TABLE public.student_achievements
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.student_achievements (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL,
  course TEXT,
  tier TEXT,
  score INTEGER,
  exam_centre TEXT,
  session TEXT,
  award_title TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index on event_id for fast filtered queries from frontend
CREATE INDEX IF NOT EXISTS idx_student_achievements_event
  ON public.student_achievements(event_id);

-- Index on student_id for fast student-centric lookups
CREATE INDEX IF NOT EXISTS idx_student_achievements_student
  ON public.student_achievements(student_id);

-- Row Level Security (RLS): Public SELECT only, no client writes
ALTER TABLE public.student_achievements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "security_public_student_achievements_read" ON public.student_achievements;
CREATE POLICY "security_public_student_achievements_read" ON public.student_achievements
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admins_manage_student_achievements" ON public.student_achievements;
CREATE POLICY "admins_manage_student_achievements" ON public.student_achievements
  FOR ALL TO authenticated
  USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

REVOKE ALL PRIVILEGES ON TABLE public.student_achievements FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.student_achievements TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.student_achievements TO authenticated;


-- =============================================================================
-- SECTION 3: SEED INSERTS FOR EVENT ACHIEVEMENTS
-- Name-based lookups with case and whitespace insensitivity.
-- Idempotent: checks NOT EXISTS by (student_id, event_id, award_title, course)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Event 1: NPTEL Certification 2026 ('nptel-certification-2026')
-- Course: AI driven Perception, Learning and Mapping for Drones
-- -----------------------------------------------------------------------------

-- Varsha V R - 91% - Elite + Gold - KPR (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite + Gold', 91, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'FN', 'Elite + Gold'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'varshavr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Subhashini N - 87% - Elite + Silver - KPR (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite + Silver', 87, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'FN', 'Elite + Silver'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'subhashinin'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Mohammed Ayman M - 71% - Elite - KPR (AN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite', 71, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'AN', 'Elite'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'mohammedaymanm'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Roobashri S - 71% - Elite - Ranganathan (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite', 71, 'Sri Sai Ranganathan Engineering College, Thondamuthur, Coimbatore', 'FN', 'Elite'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'roobashris'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Sanjeev G H - 64% - Elite - KPR (AN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite', 64, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'AN', 'Elite'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sanjeevgh'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Shanmathi S - 62% - Elite - Kumaran (AN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite', 62, 'Shri Kumaran College of Arts and Science, Karamadai, Coimbatore', 'AN', 'Elite'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'shanmathis'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Sankames V S - 61% - Elite - Akshaya (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Elite', 61, 'Akshaya College of Engineering and Technology, Kinathukadavu, Coimbatore', 'FN', 'Elite'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sankamesvs'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Gokul P - 58% - Passed - Ranganathan (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Passed', 58, 'Sri Sai Ranganathan Engineering College, Thondamuthur, Coimbatore', 'FN', 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'gokulp'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Harini D - 55% - Passed - Kumaran (AN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Passed', 55, 'Shri Kumaran College of Arts and Science, Karamadai, Coimbatore', 'AN', 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'harinid'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Jai Aditya T - 54% - Passed - KPR (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Passed', 54, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'FN', 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'jaiadityat'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Sanjeykrishna V - 54% - Passed - KPR (FN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Passed', 54, 'KPR Institute of Engineering and Technology, Arasur, Coimbatore', 'FN', 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sanjeykrishnav'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- Yogesh S - 47% - Passed - Kumaran (AN)
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'AI driven Perception, Learning and Mapping for Drones', 'Passed', 47, 'Shri Kumaran College of Arts and Science, Karamadai, Coimbatore', 'AN', 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'yogeshs'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'AI driven Perception, Learning and Mapping for Drones');

-- -----------------------------------------------------------------------------
-- Event 1 (cont.): NPTEL Certification 2026 ('nptel-certification-2026')
-- Course: TCAD
-- -----------------------------------------------------------------------------

-- Mohamed Jaim - 55% - Passed - NULL centre/session
INSERT INTO public.student_achievements (student_id, event_id, course, tier, score, exam_centre, session, award_title)
SELECT s.id, 'nptel-certification-2026', 'TCAD', 'Passed', 55, NULL, NULL, 'Passed'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'mohamedjaim'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'nptel-certification-2026' AND sa.course = 'TCAD');


-- -----------------------------------------------------------------------------
-- Event 2: Samsung India Fellowship Programme ('samsung-fellowship')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'ashwins'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'mukilans'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'srirammr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sakthishreed'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'rethikas'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('suman', 'sumans')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'samsung-fellowship', 'Samsung India Fellow'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sasmithas'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'samsung-fellowship');


-- -----------------------------------------------------------------------------
-- Event 3: Neuromorphic VLSI Outreach Workshop ('neuromorphic-vlsi-workshop')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', '1st Place', '1st Place in Brain-Inspired Circuit Design Challenge'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'varshavr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', '2nd Place', '2nd Place in VLSI Technical Quiz'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'monikam'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', '3rd Place', '3rd Place in Paper Presentation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sasmithas'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', '3rd Place', '3rd Place in Innovation Showcase'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'subikshal'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop' AND sa.award_title LIKE '%Innovation%');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', 'Participation', 'Participation Certificate'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'srirammr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', 'Participation', 'Participation Certificate'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'tharunm'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', 'Participation', 'Participation Certificate'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'manovam'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');

INSERT INTO public.student_achievements (student_id, event_id, tier, award_title)
SELECT s.id, 'neuromorphic-vlsi-workshop', 'Participation', 'Participation Certificate'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sanjeevgh'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'neuromorphic-vlsi-workshop');


-- -----------------------------------------------------------------------------
-- Event 4: Hardware Hackathon / Special Mention ('ai-ml-hackathon')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ai-ml-hackathon', 'Special Mention - Project Roleup'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'dharunprasannar'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ai-ml-hackathon');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ai-ml-hackathon', 'Special Mention - Project Roleup'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'jeevanandhamb'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ai-ml-hackathon');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ai-ml-hackathon', 'Special Mention - Project Roleup'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sundareshm'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ai-ml-hackathon');


-- -----------------------------------------------------------------------------
-- Event 5: THE LOST SILICON Coordinator ('the-lost-silicon')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'the-lost-silicon', 'Student Coordinator'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'subikshal'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'the-lost-silicon');


-- -----------------------------------------------------------------------------
-- Event 6: Semiconductor & Manufacturing Workshop, IIT Tirupati ('semiconductor-mfg-iit')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'semiconductor-mfg-iit', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'tharunm'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'semiconductor-mfg-iit');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'semiconductor-mfg-iit', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'gokulp'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'semiconductor-mfg-iit');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'semiconductor-mfg-iit', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sanjeevgh'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'semiconductor-mfg-iit');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'semiconductor-mfg-iit', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('tharunrm', 'tharumrm')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'semiconductor-mfg-iit');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'semiconductor-mfg-iit', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'sankamesvs'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'semiconductor-mfg-iit');


-- -----------------------------------------------------------------------------
-- Event 7: RISC-V Symposium Participation, IIT Madras ('risc-v-symposium')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'risc-v-symposium', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'subikshal'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'risc-v-symposium');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'risc-v-symposium', 'Student Delegation'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'kavyam'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'risc-v-symposium');


-- -----------------------------------------------------------------------------
-- Event 8: InterviewBot – AI Interview Platform ('interviewbot-ai')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'interviewbot-ai', 'Product Developer & AI Engineer'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('kavieshwaram', 'kavieshwara')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'interviewbot-ai');


-- -----------------------------------------------------------------------------
-- Event 9: Pistol Shooting Championship ('shooting-championship-2026')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'shooting-championship-2026', '8 Gold, 4 Silver, 1 Bronze medals (XVII South Zone Shooting Championship)'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('abiramisa', 'abirami')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'shooting-championship-2026');


-- -----------------------------------------------------------------------------
-- Event 10: State & National Netball & Basketball ('netball-basketball-sports')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'netball-basketball-sports', 'Form 3 National Certificate & State Team Camp'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('nitinkr', 'krnitin')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'netball-basketball-sports');


-- -----------------------------------------------------------------------------
-- Event 11: Kho Kho State & Zonal Champion ('kho-kho-championship')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'kho-kho-championship', 'Multiple Zonal & State 1st Titles'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'kamaleshvk'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'kho-kho-championship');


-- -----------------------------------------------------------------------------
-- Event 12: Zonal Athletics: Shot Put, Discus & Javelin ('zonal-athletics-field')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'zonal-athletics-field', '1 Silver, 2 Bronze medals (Shot Put 2nd, Discus 3rd, Javelin 3rd)'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('sanjeykrishnav', 'sanjeykrishna')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'zonal-athletics-field');


-- -----------------------------------------------------------------------------
-- Event 13: Anna University Zone 9 Badminton ('badminton-zone9')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'badminton-zone9', '3rd Place - Anna University Zone 9 Tournament'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'jithinrior'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'badminton-zone9');


-- -----------------------------------------------------------------------------
-- Event 14: 7th International Karate Championship ('karate-championship-2026')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'karate-championship-2026', 'Kumite 1st Place - Gold Medal'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('kvijaykathirvel', 'vijaykathirvel')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'karate-championship-2026');


-- -----------------------------------------------------------------------------
-- Event 15: Illusion Crew – Inter-Collegiate Dance ('cultural-dance-illusion')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'cultural-dance-illusion', '1st Prize Winner - State Inter-Collegiate Cultural Meets'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'gokulapriyans'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'cultural-dance-illusion');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'cultural-dance-illusion', '1st Prize Winner - State Inter-Collegiate Cultural Meets'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'tharunm'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'cultural-dance-illusion');


-- -----------------------------------------------------------------------------
-- Event 16: Republic Day Camp (RDC) 2026, New Delhi ('ncc-rdc-2026')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-rdc-2026', 'JUO - Republic Day Camp (RDC) 2026, New Delhi'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'kavyam'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-rdc-2026');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-rdc-2026', 'CPL - Republic Day Camp (RDC) 2026, New Delhi'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'subikshal'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-rdc-2026');


-- -----------------------------------------------------------------------------
-- Event 17: National NCC Camps: TSC, AAC & CATC ('ncc-national-camps-2026')
-- -----------------------------------------------------------------------------

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'SGT - All India Thal Sainik Camp (TSC) 2026, New Delhi'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'dharunprasannar'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'CPL - Army Attachment Camp (AAC) 2026, Secunderabad'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) IN ('nithikkannanjs', 'nithikkanannanjs')
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'CPL - Army Attachment Camp (AAC) 2026, Secunderabad'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'logithr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'CPL - Army Attachment Camp (AAC) 2026, Secunderabad'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'srirammr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026' AND sa.award_title LIKE '%AAC%');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'CPL - Combined Annual Training Camp (CATC)'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'rohitk'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026');

INSERT INTO public.student_achievements (student_id, event_id, award_title)
SELECT s.id, 'ncc-national-camps-2026', 'CDT - Combined Annual Training Camp (CATC)'
FROM public.students s WHERE lower(regexp_replace(s.name, '[\s\.]+', '', 'g')) = 'mukilanr'
  AND NOT EXISTS (SELECT 1 FROM public.student_achievements sa WHERE sa.student_id = s.id AND sa.event_id = 'ncc-national-camps-2026');

SELECT
  sa.event_id,
  COUNT(*) AS total_students
FROM public.student_achievements sa
GROUP BY sa.event_id
ORDER BY total_students DESC, sa.event_id;

COMMIT;


-- =============================================================================
-- SECTION 4: VERIFICATION QUERY BLOCK (Commented)
-- Run this in the Supabase SQL editor to verify seeded rows per event:
-- =============================================================================
/*
SELECT 
  sa.event_id, 
  COUNT(*) AS total_students,
  COUNT(sa.score) AS scored_students,
  string_agg(s.name, ', ' ORDER BY sa.score DESC NULLS LAST) AS student_names
FROM public.student_achievements sa
JOIN public.students s ON s.id = sa.student_id
GROUP BY sa.event_id
ORDER BY total_students DESC;
*/
