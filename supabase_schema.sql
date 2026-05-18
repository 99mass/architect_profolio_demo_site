-- Activer l'extension pgcrypto pour le hachage du mot de passe
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ==========================================
-- 1. CRÉATION DE LA TABLE PROJECTS
-- ==========================================
DROP TABLE IF EXISTS public.projects CASCADE;

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  year INTEGER NOT NULL,
  location TEXT NOT NULL,
  area TEXT NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  images TEXT[] DEFAULT '{}',
  before_after_images TEXT[] DEFAULT '{}',
  plans JSONB DEFAULT '[]'::jsonb,
  has_plan BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Les projets sont visibles par tous" ON public.projects;
CREATE POLICY "Les projets sont visibles par tous" ON public.projects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Modifications par les administrateurs" ON public.projects;
CREATE POLICY "Modifications par les administrateurs" ON public.projects FOR ALL USING (auth.role() = 'authenticated');

-- ==========================================
-- 2. CRÉATION DE LA TABLE COMPANY_PROFILE
-- ==========================================
DROP TABLE IF EXISTS public.company_profile CASCADE;

CREATE TABLE public.company_profile (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  founder TEXT NOT NULL,
  title TEXT NOT NULL,
  bio TEXT NOT NULL,
  photo TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  years_experience TEXT NOT NULL,
  years_experience_count INTEGER NOT NULL,
  services TEXT[] DEFAULT '{}',
  total_projects INTEGER NOT NULL DEFAULT 0,
  total_square_meters TEXT NOT NULL DEFAULT '0',
  total_collaborators INTEGER NOT NULL DEFAULT 0,
  creation_year INTEGER NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Le profil entreprise est visible par tous" ON public.company_profile;
CREATE POLICY "Le profil entreprise est visible par tous" ON public.company_profile FOR SELECT USING (true);

DROP POLICY IF EXISTS "Modifications profil par les administrateurs" ON public.company_profile;
CREATE POLICY "Modifications profil par les administrateurs" ON public.company_profile FOR ALL USING (auth.role() = 'authenticated');

-- Insérer une ligne par défaut pour company_profile (obligatoire pour le front-end)
INSERT INTO public.company_profile (
  id, name, tagline, description, founder, title, bio, photo, phone, email, address, 
  years_experience, years_experience_count, services, total_projects, total_square_meters, 
  total_collaborators, creation_year
) VALUES (
  1, 
  'Rassoul Bat BTP', 
  'Architecture & Construction', 
  'Description entreprise', 
  'Cheikh Diouf', 
  'Directeur Général', 
  'Bio du fondateur', 
  '/images/profil_cheikh.jpg', 
  '+221 70 949 85 62', 
  'Cheikh2016diouf@gmail.com', 
  'Thiaroye, Pikine, Dakar\nSénégal', 
  '2015', 
  15, 
  ARRAY['Construction neuve', 'Gros œuvre', 'Second œuvre', 'Rénovation'], 
  47, 
  '28 500', 
  85, 
  2015
) ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 3. CRÉATION DE LA TABLE QUOTE_REQUESTS
-- ==========================================
DROP TABLE IF EXISTS public.quote_requests CASCADE;

CREATE TABLE public.quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  project_type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new', -- 'new', 'responded', 'rejected'
  response TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Tout le monde peut créer une demande de devis" ON public.quote_requests;
CREATE POLICY "Tout le monde peut créer une demande de devis" ON public.quote_requests FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Seuls les admins peuvent voir et gérer les demandes" ON public.quote_requests;
CREATE POLICY "Seuls les admins peuvent voir et gérer les demandes" ON public.quote_requests FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins peuvent modifier les demandes" ON public.quote_requests;
CREATE POLICY "Admins peuvent modifier les demandes" ON public.quote_requests FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins peuvent supprimer les demandes" ON public.quote_requests;
CREATE POLICY "Admins peuvent supprimer les demandes" ON public.quote_requests FOR DELETE USING (auth.role() = 'authenticated');

-- ==========================================
-- 4. CRÉATION DU BUCKET DE STOCKAGE (STORAGE)
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Lecture publique des images" ON storage.objects;
CREATE POLICY "Lecture publique des images"
ON storage.objects FOR SELECT
USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Upload d'images par les admins" ON storage.objects;
CREATE POLICY "Upload d'images par les admins"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'project-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Modification d'images par les admins" ON storage.objects;
CREATE POLICY "Modification d'images par les admins"
ON storage.objects FOR UPDATE
USING (bucket_id = 'project-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Suppression d'images par les admins" ON storage.objects;
CREATE POLICY "Suppression d'images par les admins"
ON storage.objects FOR DELETE
USING (bucket_id = 'project-images' AND auth.role() = 'authenticated');
