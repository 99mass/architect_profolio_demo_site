-- ==========================================
-- 1. CRÉATION DE L'UTILISATEUR ADMIN MOCK
-- ==========================================
DO $$
DECLARE
    new_user_id uuid := gen_random_uuid();
BEGIN
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@demo.com') THEN
        INSERT INTO auth.users (
            instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
            confirmation_token, recovery_token, email_change_token_new, email_change
        ) VALUES (
            '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated',
            'admin@demo.com', crypt('admin', gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}', '{}', now(), now(),
            '', '', '', ''
        );

        INSERT INTO auth.identities (
            id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
        ) VALUES (
            gen_random_uuid(), new_user_id, new_user_id::text,
            jsonb_build_object('sub', new_user_id::text, 'email', 'admin@demo.com'),
            'email', now(), now(), now()
        );
    END IF;
END $$;

-- ==========================================
-- 2. INSERTION DES DONNÉES DE PROJETS MOCK
-- ==========================================
INSERT INTO public.projects (
  slug, title, category, year, location, area, description, long_description, 
  cover_image, images, plans, has_plan, featured, tags
) VALUES 
(
  'villa-mamelles',
  'Villa Les Mamelles',
  'Résidentiel',
  2024,
  'Les Mamelles, Dakar',
  '380 m²',
  'Construction d''une villa moderne R+1 avec piscine et vue sur l''océan Atlantique.',
  'Cette villa contemporaine aux Mamelles représente notre savoir-faire en construction haut de gamme. Structure en béton armé, finitions premium, et intégration parfaite au terrain en pente. La maison comprend 5 chambres, un salon double hauteur, et une terrasse panoramique avec piscine à débordement.',
  '/images/project-1.jpg',
  '{"/images/hero-1.jpg", "/images/project-1.jpg", "/images/hero-2.jpg", "/images/project-3.jpg"}',
  '[{"name": "Plan de base", "images": ["/images/plan.jpg"]}]'::jsonb,
  true,
  true,
  '{"Béton armé", "Piscine", "Vue mer", "R+1"}'
),
(
  'immeuble-plateau',
  'Immeuble Keur Gorgui',
  'Commercial',
  2024,
  'Keur Gorgui, Dakar',
  '2 800 m²',
  'Construction d''un immeuble de bureaux R+5 aux normes parasismiques.',
  'Immeuble de bureaux moderne au cœur du quartier des affaires de Keur Gorgui. Structure métallique et béton, façade rideau en verre feuilleté, climatisation centrale et groupes électrogènes. Parking souterrain de 40 places et espaces verts en terrasse.',
  '/images/project-2.jpg',
  '{"/images/project-2.jpg", "/images/hero-3.jpg", "/images/project-4.jpg"}',
  '[{"name": "Plan de base", "images": ["/images/plan.jpg"]}]'::jsonb,
  true,
  true,
  '{"R+5", "Structure métallique", "Bureaux", "Parking"}'
),
(
  'renovation-medina',
  'Rénovation Médina',
  'Rénovation',
  2024,
  'Médina, Dakar',
  '220 m²',
  'Rénovation complète d''une maison coloniale avec extension moderne.',
  'Projet de réhabilitation d''une maison coloniale des années 40 dans le quartier historique de la Médina. Conservation des éléments architecturaux d''origine (carreaux de ciment, moucharabiehs) tout en ajoutant une extension contemporaine. Mise aux normes électriques et plomberie complète.',
  '/images/project-3.jpg',
  '{"/images/project-3.jpg", "/images/hero-2.jpg", "/images/project-1.jpg"}',
  '[]'::jsonb,
  false,
  false,
  '{"Réhabilitation", "Colonial", "Extension", "Patrimoine"}'
),
(
  'entrepot-diamniadio',
  'Entrepôt Logistique Diamniadio',
  'Industriel',
  2023,
  'Diamniadio',
  '4 500 m²',
  'Construction d''un entrepôt logistique avec quais de chargement.',
  'Entrepôt logistique de dernière génération dans la zone industrielle de Diamniadio. Structure en charpente métallique, bardage isolé, 6 quais de chargement et bureaux administratifs intégrés. Sol industriel haute résistance et système anti-incendie complet.',
  '/images/project-4.jpg',
  '{"/images/project-4.jpg", "/images/hero-1.jpg", "/images/project-5.jpg"}',
  '[{"name": "Plan de base", "images": ["/images/plan.jpg"]}]'::jsonb,
  true,
  true,
  '{"Industriel", "Charpente métallique", "Logistique", "Zone franche"}'
),
(
  'residence-saly',
  'Résidence Saly Portudal',
  'Résidentiel',
  2023,
  'Saly, Petite Côte',
  '1 200 m²',
  'Ensemble de 6 villas jumelées avec espaces communs et piscine.',
  'Projet résidentiel de 6 villas mitoyennes à Saly Portudal. Chaque unité dispose de 3 chambres, terrasse privative et jardin. Espaces communs comprenant piscine, aire de jeux et local technique. Construction en parpaings avec isolation thermique et panneaux solaires.',
  '/images/project-5.jpg',
  '{"/images/project-5.jpg", "/images/hero-3.jpg", "/images/project-2.jpg"}',
  '[{"name": "Plan de base", "images": ["/images/plan.jpg"]}]'::jsonb,
  true,
  false,
  '{"Collectif", "Piscine", "Solaire", "Petite Côte"}'
);
