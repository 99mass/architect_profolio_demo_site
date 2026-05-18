'use client'

import OptimizedImage from '@/components/optimized-image'
import { motion } from 'framer-motion'
import { Building2, HardHat, Target, Shield } from 'lucide-react'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'
import type { CompanyProfile } from '@/lib/supabase/types'

const valeurs = [
  {
    icon: Building2,
    title: 'Qualité',
    text: "Des matériaux de premier choix et un savoir-faire rigoureux pour des constructions durables.",
  },
  {
    icon: Target,
    title: 'Respect des Délais',
    text: "Une planification minutieuse et un suivi quotidien pour livrer vos projets dans les temps.",
  },
  {
    icon: Shield,
    title: 'Sécurité',
    text: "Application stricte des normes de sécurité sur tous nos chantiers.",
  },
  {
    icon: HardHat,
    title: 'Expertise',
    text: "Une équipe de professionnels qualifiés avec plus de 15 ans d'expérience.",
  },
]

export default function AProposClient({ company }: { company: CompanyProfile }) {
  // Calculer les années d'expérience basées sur l'année de création
  const yearsOfExperience = company.creation_year ? new Date().getFullYear() - company.creation_year : company.years_experience_count

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <section className="pt-40 pb-24 px-6 lg:px-8 bg-[#1C1C1C] relative overflow-hidden">
        {/* Grid background */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(184, 115, 51, 1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(184, 115, 51, 1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        
        {/* Corner marks */}
        <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-[#B87333]/40" />
        <div className="absolute top-8 right-8 w-16 h-16 border-r-2 border-t-2 border-[#B87333]/40" />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-screen-2xl mx-auto relative z-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#B87333]" />
            <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
              Notre Entreprise
            </span>
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight max-w-4xl">
            {yearsOfExperience} ans de construction au Sénégal
          </h1>
          <p className="text-lg text-white/50 mt-6 max-w-2xl leading-relaxed">
            {company.description}
          </p>
        </motion.div>
      </section>

      {/* Company Profile */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Photo */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <OptimizedImage
                src={company.photo}
                alt={company.founder}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                quality={75}
                placeholderColor="#E8E4DD"
              />
            </div>

            {/* Corner accents */}
            <div className="absolute -top-3 -left-3 w-8 h-8 border-l-2 border-t-2 border-[#B87333]" />
            <div className="absolute -bottom-3 -right-3 w-8 h-8 border-r-2 border-b-2 border-[#B87333]" />

            {/* Floating stat */}
            <div className="absolute bottom-6 -right-6 lg:-right-10 bg-[#B87333] px-8 py-6 shadow-2xl">
              <p className="font-display text-4xl font-bold text-white leading-none">{company.total_projects}</p>
              <p className="font-mono text-[10px] tracking-wider text-white/80 mt-1 uppercase">Projets</p>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Qui Sommes-Nous
              </span>
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#1C1C1C] mb-2">
              {company.name}
            </h2>
            <p className="text-[#6B6560] font-medium mb-8">{company.tagline}</p>

            <div className="space-y-5">
              {(company.bio || '').split('\n\n').map((para, i) => (
                <p key={i} className="text-[#6B6560] leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            {/* Stats row */}
            <div className="mt-10 flex items-center gap-8">
              <div className="text-center">
                <p className="font-display text-4xl font-bold text-[#B87333]">{company.total_projects}</p>
                <p className="font-mono text-[10px] tracking-wider text-[#6B6560] mt-1 uppercase">Projets</p>
              </div>
              <div className="w-px h-12 bg-[#D4CFC6]" />
              <div className="text-center">
                <p className="font-display text-4xl font-bold text-[#B87333]">{company.total_square_meters}</p>
                <p className="font-mono text-[10px] tracking-wider text-[#6B6560] mt-1 uppercase">m² Construits</p>
              </div>
              <div className="w-px h-12 bg-[#D4CFC6]" />
              <div className="text-center">
                <p className="font-display text-4xl font-bold text-[#B87333]">{yearsOfExperience}+</p>
                <p className="font-mono text-[10px] tracking-wider text-[#6B6560] mt-1 uppercase">Années</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 px-6 lg:px-8 bg-[#F0EDE8]">
        <div className="max-w-screen-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Nos Engagements
              </span>
              <div className="w-8 h-px bg-[#B87333]" />
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#1C1C1C]">Nos Valeurs</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {valeurs.map((valeur, i) => (
              <motion.div
                key={valeur.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group bg-white p-8 border border-[#D4CFC6] hover:border-[#B87333] transition-colors"
              >
                <div className="w-12 h-12 bg-[#B87333]/10 flex items-center justify-center mb-6 group-hover:bg-[#B87333] transition-colors">
                  <valeur.icon size={24} className="text-[#B87333] group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#1C1C1C] mb-3">{valeur.title}</h3>
                <p className="text-sm text-[#6B6560] leading-relaxed">{valeur.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services List */}
      <section className="py-24 px-6 lg:px-8 bg-[#1C1C1C]">
        <div className="max-w-screen-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Nos Métiers
              </span>
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white">Services</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {company.services.map((service, i) => (
              <motion.div
                key={service}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-white/5 border border-white/10 p-6 hover:border-[#B87333]/50 hover:bg-white/10 transition-all group"
              >
                <div className="w-3 h-3 bg-[#B87333] mb-4 group-hover:w-6 transition-all" />
                <p className="font-medium text-white">{service}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppFAB />
    </main>
  )
}
