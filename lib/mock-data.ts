export type Project = {
  id: string
  slug: string
  title: string
  category: 'Résidentiel' | 'Commercial' | 'Industriel' | 'Rénovation'
  year: number
  location: string
  area: string
  description: string
  longDescription: string
  coverImage: string
  images: string[]
  planImages: string[]
  hasPlan: boolean
  featured: boolean
  tags: string[]
}

export const projects: Project[] = [
  {
    id: '1',
    slug: 'villa-mamelles',
    title: 'Villa Les Mamelles',
    category: 'Résidentiel',
    year: 2024,
    location: 'Les Mamelles, Dakar',
    area: '380 m²',
    description: "Construction d'une villa moderne R+1 avec piscine et vue sur l'océan Atlantique.",
    longDescription:
      "Cette villa contemporaine aux Mamelles représente notre savoir-faire en construction haut de gamme. Structure en béton armé, finitions premium, et intégration parfaite au terrain en pente. La maison comprend 5 chambres, un salon double hauteur, et une terrasse panoramique avec piscine à débordement.",
    coverImage: '/images/project-1.jpg',
    images: ['/images/hero-1.jpg', '/images/project-1.jpg', '/images/hero-2.jpg', '/images/project-3.jpg'],
    planImages: ['/images/plan.jpg'],
    hasPlan: true,
    featured: true,
    tags: ['Béton armé', 'Piscine', 'Vue mer', 'R+1'],
  },
  {
    id: '2',
    slug: 'immeuble-plateau',
    title: 'Immeuble Keur Gorgui',
    category: 'Commercial',
    year: 2024,
    location: 'Keur Gorgui, Dakar',
    area: '2 800 m²',
    description: "Construction d'un immeuble de bureaux R+5 aux normes parasismiques.",
    longDescription:
      "Immeuble de bureaux moderne au cœur du quartier des affaires de Keur Gorgui. Structure métallique et béton, façade rideau en verre feuilleté, climatisation centrale et groupes électrogènes. Parking souterrain de 40 places et espaces verts en terrasse.",
    coverImage: '/images/project-2.jpg',
    images: ['/images/project-2.jpg', '/images/hero-3.jpg', '/images/project-4.jpg'],
    planImages: ['/images/plan.jpg'],
    hasPlan: true,
    featured: true,
    tags: ['R+5', 'Structure métallique', 'Bureaux', 'Parking'],
  },
  {
    id: '3',
    slug: 'renovation-medina',
    title: 'Rénovation Médina',
    category: 'Rénovation',
    year: 2024,
    location: 'Médina, Dakar',
    area: '220 m²',
    description: "Rénovation complète d'une maison coloniale avec extension moderne.",
    longDescription:
      "Projet de réhabilitation d'une maison coloniale des années 40 dans le quartier historique de la Médina. Conservation des éléments architecturaux d'origine (carreaux de ciment, moucharabiehs) tout en ajoutant une extension contemporaine. Mise aux normes électriques et plomberie complète.",
    coverImage: '/images/project-3.jpg',
    images: ['/images/project-3.jpg', '/images/hero-2.jpg', '/images/project-1.jpg'],
    planImages: [],
    hasPlan: false,
    featured: false,
    tags: ['Réhabilitation', 'Colonial', 'Extension', 'Patrimoine'],
  },
  {
    id: '4',
    slug: 'entrepot-diamniadio',
    title: 'Entrepôt Logistique Diamniadio',
    category: 'Industriel',
    year: 2023,
    location: 'Diamniadio',
    area: '4 500 m²',
    description: "Construction d'un entrepôt logistique avec quais de chargement.",
    longDescription:
      "Entrepôt logistique de dernière génération dans la zone industrielle de Diamniadio. Structure en charpente métallique, bardage isolé, 6 quais de chargement et bureaux administratifs intégrés. Sol industriel haute résistance et système anti-incendie complet.",
    coverImage: '/images/project-4.jpg',
    images: ['/images/project-4.jpg', '/images/hero-1.jpg', '/images/project-5.jpg'],
    planImages: ['/images/plan.jpg'],
    hasPlan: true,
    featured: true,
    tags: ['Industriel', 'Charpente métallique', 'Logistique', 'Zone franche'],
  },
  {
    id: '5',
    slug: 'residence-saly',
    title: 'Résidence Saly Portudal',
    category: 'Résidentiel',
    year: 2023,
    location: 'Saly, Petite Côte',
    area: '1 200 m²',
    description: "Ensemble de 6 villas jumelées avec espaces communs et piscine.",
    longDescription:
      "Projet résidentiel de 6 villas mitoyennes à Saly Portudal. Chaque unité dispose de 3 chambres, terrasse privative et jardin. Espaces communs comprenant piscine, aire de jeux et local technique. Construction en parpaings avec isolation thermique et panneaux solaires.",
    coverImage: '/images/project-5.jpg',
    images: ['/images/project-5.jpg', '/images/hero-3.jpg', '/images/project-2.jpg'],
    planImages: ['/images/plan.jpg'],
    hasPlan: true,
    featured: false,
    tags: ['Collectif', 'Piscine', 'Solaire', 'Petite Côte'],
  },
]

export const stats = {
  projects: 47,
  squareMeters: '28 500',
  yearsExperience: 15,
  workers: 85,
}

export const company = {
  name: 'Rassoul Bat BTP',
  tagline: 'Architecture & Construction',
  description: "Entreprise de BTP sénégalaise spécialisée dans la construction de bâtiments résidentiels, commerciaux et industriels. Nous vous accompagnons dans vos projets de la conception à la livraison.",
  founder: 'Cheikh Diouf',
  title: 'Directeur Général',
  bio: "Fort de 15 années d'expérience dans le secteur du BTP au Sénégal, Rassoul Bat BTP s'est imposé comme un acteur majeur de la construction dans toute le sénégal.\n\nNous mettons notre expertise au service de projets ambitieux, du simple pavillon à l'immeuble de grande hauteur.\n\nNous intervenons sur l'ensemble du cycle de construction : études, gros œuvre, second œuvre, et finitions. La satisfaction client et le respect des délais sont au cœur de notre engagement.",
  photo: '/images/profil_cheikh.jpg',
  phone: '+221 70 949 85 62',
  email: 'Cheikh2016diouf@gmail.com',
  address: 'Thiaroye, Pikine, Dakar\nSénégal',
  yearsExperience: '2015',
  yearsExperienceCount: 15,
  services: [
    'Construction neuve',
    'Gros œuvre',
    'Second œuvre',
    'Rénovation',
    'Extension',
    'Terrassement',
    'VRD',
    'Études techniques',
  ],
}
