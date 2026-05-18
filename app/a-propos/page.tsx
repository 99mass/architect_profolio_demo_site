import { getCompanyProfile } from '@/lib/supabase/queries'
import AProposClient from './a-propos-client'

export default async function AProposPage() {
  const company = await getCompanyProfile()

  if (!company) {
    return <div className="flex items-center justify-center h-screen text-red-500">Erreur: Impossible de charger les données</div>
  }

  return <AProposClient company={company} />
}
