-- ============================================================
-- Q-Insight Supabase Schema
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  role        TEXT NOT NULL CHECK (role IN ('admin', 'consultant', 'hospital_user')) DEFAULT 'hospital_user',
  specialty   TEXT CHECK (specialty IN ('accreditation', 'risk_management', 'patient_safety', 'committees', 'charters_management')),
  facility_id TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, specialty, facility_id)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'hospital_user'),
    NEW.raw_user_meta_data->>'specialty',
    NEW.raw_user_meta_data->>'facility_id'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    facility_id = COALESCE(EXCLUDED.facility_id, public.profiles.facility_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own profile
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admins can view all profiles (using JWT to avoid recursion)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    (auth.jwt() ->> 'role') = 'admin'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 4. Consultations table
CREATE TABLE IF NOT EXISTS public.consultations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number   TEXT UNIQUE NOT NULL,
  subject       TEXT NOT NULL,
  description   TEXT,
  status        TEXT NOT NULL CHECK (status IN ('pending', 'under_review', 'answered', 'closed')) DEFAULT 'pending',
  specialty     TEXT NOT NULL,
  risk_level    TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  submitted_by  UUID REFERENCES public.profiles(id),
  assigned_to   UUID REFERENCES public.profiles(id),
  facility_id   TEXT,
  ai_answer         TEXT,
  consultant_answer TEXT,
  answered_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;

-- Hospital users can see their own consultations
DROP POLICY IF EXISTS "Hospital users see own consultations" ON public.consultations;
CREATE POLICY "Hospital users see own consultations"
  ON public.consultations FOR SELECT
  USING (submitted_by = auth.uid());

-- Consultants see consultations matching their specialty
DROP POLICY IF EXISTS "Consultants see their specialty consultations" ON public.consultations;
CREATE POLICY "Consultants see their specialty consultations"
  ON public.consultations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role = 'consultant'
        AND specialty = consultations.specialty
    )
  );

-- Admins see all consultations
DROP POLICY IF EXISTS "Admins see all consultations" ON public.consultations;
CREATE POLICY "Admins see all consultations"
  ON public.consultations FOR ALL
  USING (
    (auth.jwt() ->> 'role') = 'admin'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Hospital users can insert consultations
DROP POLICY IF EXISTS "Hospital users can submit consultations" ON public.consultations;
CREATE POLICY "Hospital users can submit consultations"
  ON public.consultations FOR INSERT
  WITH CHECK (submitted_by = auth.uid());

-- Consultants can update consultations in their specialty
DROP POLICY IF EXISTS "Consultants can update their specialty consultations" ON public.consultations;
CREATE POLICY "Consultants can update their specialty consultations"
  ON public.consultations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role = 'consultant'
        AND specialty = consultations.specialty
    )
  );

-- ============================================================
-- Live Consultations (Video Appointments)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.live_consultations (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  submitted_by    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  specialty       TEXT NOT NULL,
  topic           TEXT NOT NULL,
  description     TEXT,
  preferred_date  DATE,
  preferred_time  TIME,
  status          TEXT NOT NULL DEFAULT 'pending',
  room_url        TEXT,
  confirmed_date  DATE,
  confirmed_time  TIME,
  admin_notes     TEXT,
  rejected_reason TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.live_consultations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own live consultations" ON public.live_consultations;
CREATE POLICY "Users can insert own live consultations"
  ON public.live_consultations FOR INSERT
  WITH CHECK (auth.uid() = submitted_by);

DROP POLICY IF EXISTS "Users can view own live consultations" ON public.live_consultations;
CREATE POLICY "Users can view own live consultations"
  ON public.live_consultations FOR SELECT
  USING (auth.uid() = submitted_by);

-- ============================================================
-- Templates (uploaded files by admin/consultant)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.templates (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name         TEXT NOT NULL,
  description  TEXT,
  category     TEXT NOT NULL,
  file_url     TEXT NOT NULL,
  file_path    TEXT NOT NULL,
  file_type    TEXT NOT NULL,
  file_size    TEXT,
  downloads    INT DEFAULT 0,
  uploaded_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read templates" ON public.templates;
CREATE POLICY "Anyone can read templates"
  ON public.templates FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated can insert templates" ON public.templates;
CREATE POLICY "Authenticated can insert templates"
  ON public.templates FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can delete templates" ON public.templates;
CREATE POLICY "Admin can delete templates"
  ON public.templates FOR DELETE USING (true);

-- ============================================================
-- Knowledge Items (Q&A Library)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.knowledge_items (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  question_ar       TEXT NOT NULL,
  answer_ar         TEXT NOT NULL,
  pathway           TEXT NOT NULL,
  tags              TEXT[] DEFAULT '{}',
  view_count        INT DEFAULT 0,
  is_anonymous      BOOLEAN DEFAULT true,
  related_standards TEXT[] DEFAULT '{}',
  consultation_id   UUID REFERENCES public.consultations(id) ON DELETE SET NULL,
  added_by          UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.knowledge_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read knowledge items" ON public.knowledge_items;
CREATE POLICY "Anyone can read knowledge items"
  ON public.knowledge_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins and consultants can insert knowledge items" ON public.knowledge_items;
CREATE POLICY "Admins and consultants can insert knowledge items"
  ON public.knowledge_items FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
