export type Project = {
  id: string
  slug: string
  title: string
  category: string
  year: number
  location: string
  area: string
  description: string
  long_description: string
  cover_image: string
  images: string[]
  before_after_images: string[]
  plans: { name: string; images: string[] }[]
  has_plan: boolean
  featured: boolean
  tags: string[]
  status: string
  created_at?: string
  updated_at?: string
}

export type CompanyProfile = {
  id: number
  name: string
  tagline: string
  description: string
  founder: string
  title: string
  bio: string
  photo: string
  phone: string
  email: string
  address: string
  years_experience: string
  years_experience_count: number
  services: string[]
  total_projects: number
  total_square_meters: string
  total_collaborators: number
  creation_year: number
  updated_at?: string
}

export type QuoteRequest = {
  id: string
  name: string
  email: string
  phone: string
  project_type: string
  message: string
  status: 'new' | 'responded' | 'rejected'
  created_at: string
  response?: string
  responded_at?: string
}

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: Project
        Insert: Omit<Project, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Project, 'id' | 'created_at' | 'updated_at'>>
      }
      company_profile: {
        Row: CompanyProfile
        Insert: Omit<CompanyProfile, 'updated_at'>
        Update: Partial<Omit<CompanyProfile, 'updated_at'>>
      }
      quote_requests: {
        Row: QuoteRequest
        Insert: Omit<QuoteRequest, 'id' | 'created_at'>
        Update: Partial<Omit<QuoteRequest, 'id' | 'created_at'>>
      }
    }
  }
}
