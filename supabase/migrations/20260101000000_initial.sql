-- ============================================================
-- CV Creator - Initial Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Profiles table (mirrors auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CVs table
CREATE TABLE IF NOT EXISTS public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('frontend', 'backend', 'fullstack', 'custom')),
  cv_data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CV versions (immutable snapshots)
CREATE TABLE IF NOT EXISTS public.cv_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID NOT NULL REFERENCES public.cvs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  version_name TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  cv_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CV shares (one per CV)
CREATE TABLE IF NOT EXISTS public.cv_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID NOT NULL REFERENCES public.cvs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  is_published BOOLEAN DEFAULT false,
  allow_pdf_download BOOLEAN DEFAULT true,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(cv_id)
);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_shares ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- CVs policies
CREATE POLICY "Users can manage own CVs"
  ON public.cvs FOR ALL USING (auth.uid() = user_id);

-- CV versions policies
CREATE POLICY "Users can manage own versions"
  ON public.cv_versions FOR ALL USING (auth.uid() = user_id);

-- CV shares policies
CREATE POLICY "Users can manage own shares"
  ON public.cv_shares FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public can view published shares"
  ON public.cv_shares FOR SELECT USING (is_published = true);

-- ============================================================
-- Trigger: auto-create profile on signup
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS cvs_user_id_idx ON public.cvs(user_id);
CREATE INDEX IF NOT EXISTS cvs_updated_at_idx ON public.cvs(updated_at DESC);
CREATE INDEX IF NOT EXISTS cv_versions_cv_id_idx ON public.cv_versions(cv_id);
CREATE INDEX IF NOT EXISTS cv_versions_number_idx ON public.cv_versions(cv_id, version_number DESC);
CREATE INDEX IF NOT EXISTS cv_shares_slug_idx ON public.cv_shares(slug);
CREATE INDEX IF NOT EXISTS cv_shares_cv_id_idx ON public.cv_shares(cv_id);
