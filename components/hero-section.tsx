'use client'

import { useRef, useEffect, useState } from 'react'
import OptimizedImage from '@/components/optimized-image'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Ruler, Building2, HardHat } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { CompanyProfile } from '@/lib/supabase/types'

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [stats, setStats] = useState<{ projects: number; squareMeters: string; yearsExperience: number; collaborators: number } | null>(null)
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [0, 200])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      })
    }
    window.addEventListener('mousemove', handleMouseMove)

    const fetchCompanyAndProjects = async () => {
      const supabase = createClient()
      
      // Fetch company profile
      const { data: companyData } = await supabase.from('company_profile').select('*').eq('id', 1).single()
      
      // Fetch all projects to calculate total square meters
      const { data: projectsData } = await supabase.from('projects').select('area, created_at')
      
      if (companyData) {
        const company = companyData as CompanyProfile
        
        // Calculate years of experience from creation_year
        const yearsOfExperience = company.creation_year ? new Date().getFullYear() - company.creation_year : company.years_experience_count
        
        // Calculate total square meters from projects
        const totalSquareMeters = (projectsData || []).reduce((sum: number, project: any) => {
          const areaNumber = parseInt(project.area.replace(/\D/g, '') || '0', 10)
          return sum + areaNumber
        }, 0)
        
        setStats({
          projects: (projectsData || []).length,
          squareMeters: totalSquareMeters.toLocaleString('fr-FR'),
          yearsExperience: yearsOfExperience,
          collaborators: company.total_collaborators || 0
        })
      }
    }
    fetchCompanyAndProjects()

    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <section ref={containerRef} className="relative min-h-screen overflow-hidden bg-[#1C1C1C]">
      {/* Background Image with Parallax */}
      <motion.div 
        style={{ y, scale }}
        className="absolute inset-0"
      >
        <div className="relative w-full h-full">
          <OptimizedImage
            src="/images/hero-1.jpg"
            alt="Construction"
            fill
            priority
            className="object-cover"
            sizes="100vw"
            quality={80}
            placeholderColor="#1C1C1C"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1C] via-[#1C1C1C]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C] via-transparent to-[#1C1C1C]/30" />
      </motion.div>

      {/* Blueprint Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(184, 115, 51, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184, 115, 51, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          transform: `translate(${mousePos.x * 0.3}px, ${mousePos.y * 0.3}px)`,
        }}
      />

      {/* Construction Corner Marks */}
      <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-[#B87333]/40" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r-2 border-t-2 border-[#B87333]/40" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l-2 border-b-2 border-[#B87333]/40" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-[#B87333]/40" />

      {/* Main Content */}
      <motion.div 
        style={{ opacity }}
        className="relative z-10 min-h-screen flex items-center"
      >
        <div className="w-full max-w-screen-2xl mx-auto px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text Content */}
            <div>
              {/* Technical Label */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-3 mb-8"
              >
                <div className="w-12 h-px bg-[#B87333]" />
                <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                  BTP / Architecture
                </span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-[0.9] tracking-tight mb-8"
              >
                <span className="block">Nous</span>
                <span className="block text-[#B87333]">Construisons</span>
                <span className="block">Vos Rêves</span>
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-lg text-white/60 leading-relaxed max-w-lg mb-10"
              >
                Entreprise sénégalaise de BTP spécialisée dans la construction 
                de bâtiments résidentiels, commerciaux et industriels. 
                De la conception à la livraison.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-wrap gap-4"
              >
                <Link
                  href="/contact"
                  className="group flex items-center gap-3 bg-[#B87333] text-white px-8 py-4 font-semibold text-sm tracking-wide hover:bg-[#CD9B6D] transition-colors"
                >
                  Demander un Devis
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/projets"
                  className="flex items-center gap-3 border-2 border-white/30 text-white px-8 py-4 font-semibold text-sm tracking-wide hover:border-[#B87333] hover:text-[#B87333] transition-colors"
                >
                  Voir nos Projets
                </Link>
              </motion.div>
            </div>

            {/* Right: Stats Cards */}
            {stats && (
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="hidden lg:grid grid-cols-2 gap-4"
              >
                <StatCard 
                  icon={Building2}
                  value={stats.projects.toString()}
                  label="Projets Réalisés"
                  delay={0.5}
                />
                <StatCard 
                  icon={Ruler}
                  value={stats.squareMeters}
                  label="m² Construits"
                  delay={0.6}
                />
                <StatCard 
                  icon={HardHat}
                  value={stats.collaborators.toString()}
                  label="Collaborateurs"
                  delay={0.7}
                />
                <StatCard 
                  icon={Building2}
                  value={`${stats.yearsExperience}+`}
                  label="Années d'Expérience"
                  delay={0.8}
                />
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <span className="font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-px h-12 bg-gradient-to-b from-[#B87333] to-transparent"
        />
      </motion.div>
    </section>
  )
}

function StatCard({ 
  icon: Icon, 
  value, 
  label, 
  delay 
}: { 
  icon: typeof Building2
  value: string
  label: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className="relative bg-white/5 backdrop-blur-sm border border-white/10 p-6 group hover:bg-white/10 hover:border-[#B87333]/50 transition-all duration-300"
    >
      {/* Corner accent */}
      <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-[#B87333]" />
      
      <Icon className="text-[#B87333] mb-4" size={24} />
      <p className="font-display text-4xl font-bold text-white mb-1">{value}</p>
      <p className="font-mono text-xs tracking-wider text-white/50 uppercase">{label}</p>
    </motion.div>
  )
}
