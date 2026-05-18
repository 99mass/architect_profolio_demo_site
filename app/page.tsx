import Navbar from '@/components/navbar'
import HeroSection from '@/components/hero-section'
import ProjectsSection from '@/components/projects-section'
import ServicesSection from '@/components/services-section'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'
import { getProjects } from '@/lib/supabase/queries'

export default async function HomePage() {
  const projects = await getProjects()

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <HeroSection />
      <ProjectsSection projects={projects} />
      <ServicesSection />
      <Footer />
      <WhatsAppFAB />
    </main>
  )
}
