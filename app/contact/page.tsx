import { getCompanyProfile } from '@/lib/supabase/queries'
import ContactClient from './contact-client'

export default async function ContactPage() {
  const company = await getCompanyProfile()

  if (!company) {
    // Fallback if not found
    return <ContactClient company={{
      id: 1,
      name: 'Rassoul Bat BTP',
      tagline: 'Architecture & Construction',
      description: '',
      founder: 'Cheikh Diouf',
      title: 'Directeur Général',
      bio: '',
      photo: '',
      phone: '+221 70 949 85 62',
      email: 'Cheikh2016diouf@gmail.com',
      address: 'Dakar, Sénégal',
      years_experience: '2015',
      years_experience_count: 15,
      services: []
    }} />
  }

  return <ContactClient company={company} />
}
