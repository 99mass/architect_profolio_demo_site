'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'
import OptimizedImage from '@/components/optimized-image'
import { ArrowUpRight, MapPin, Maximize2, Calendar, Search, SlidersHorizontal } from 'lucide-react'
import type { Project } from '@/lib/supabase/types'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'
import { createClient } from '@/lib/supabase/client'

const categories = ['Tous', 'Résidentiel', 'Commercial', 'Industriel', 'Rénovation']

export default function ProjetsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<string>('Tous')
  const [searchQuery, setSearchQuery] = useState('')
  const gridRef = useRef(null)
  const gridInView = useInView(gridRef, { once: true, margin: '-50px' })
  const [yearsExperience, setYearsExperience] = useState<number>(0)

  useEffect(() => {
    const supabase = createClient()
    
    // Fetch projects
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setProjects((data as Project[]) || [])
        setLoading(false)
      })
    
    // Fetch company profile for years_experience calculation
    supabase
      .from('company_profile')
      .select('creation_year')
      .eq('id', 1)
      .single()
      .then(({ data }) => {
        if (data && data.creation_year) {
          setYearsExperience(new Date().getFullYear() - data.creation_year)
        }
      })
  }, [])

  // Calculate total area from projects
  const totalArea = projects.reduce((sum, project) => {
    const areaNumber = parseInt(project.area.replace(/\D/g, '') || '0', 10)
    return sum + areaNumber
  }, 0)

  const filteredProjects = projects
    .filter(p => activeFilter === 'Tous' || p.category === activeFilter)
    .filter(p =>
      searchQuery === '' ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase())
    )

  const projectCount = filteredProjects.length

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <section className="pt-40 pb-24 px-6 lg:px-8 bg-[#1C1C1C] relative overflow-hidden">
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

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-screen-2xl mx-auto relative z-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#B87333]" />
            <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
              Portfolio
            </span>
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight max-w-4xl">
            Nos Réalisations
          </h1>
          <p className="text-lg text-white/50 mt-6 max-w-2xl leading-relaxed">
            Découvrez l&apos;ensemble de nos projets de construction, rénovation et aménagement
            réalisés à Dakar et dans tout le Sénégal.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap gap-12 mt-12">
            {[
              { value: `${loading ? '...' : projects.length}+`, label: 'Projets réalisés' },
              { value: `${loading ? '...' : (totalArea).toLocaleString('fr-FR')}`, label: 'm² construits' },
              { value: `${yearsExperience || '15'}+`, label: "Années d'expertise" },
            ].map((stat) => (
              <div key={stat.label}>
                <span className="font-display text-3xl lg:text-4xl font-bold text-[#B87333]">
                  {stat.value}
                </span>
                <p className="font-mono text-[10px] tracking-wider text-white/40 uppercase mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Filters & Search Bar */}
      <section className="z-30 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#D4CFC6]">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              <SlidersHorizontal size={16} className="text-[#6B6560] mr-1" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-5 py-2.5 text-sm font-medium tracking-wide transition-all duration-300 ${
                    activeFilter === cat
                      ? 'bg-[#1C1C1C] text-white'
                      : 'bg-[#F0EDE8] text-[#6B6560] hover:bg-[#E8E4DD]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full lg:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6560]" />
              <input
                type="text"
                placeholder="Rechercher un projet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-[#F0EDE8] text-[#1C1C1C] text-sm font-medium placeholder:text-[#6B6560]/60 outline-none focus:ring-2 focus:ring-[#B87333] transition-all"
              />
            </div>
          </div>

          {/* Results count */}
          <p className="font-mono text-[10px] tracking-wider text-[#6B6560] uppercase mt-3">
            {loading ? 'Chargement...' : `${projectCount} projet${projectCount > 1 ? 's' : ''} trouvé${projectCount > 1 ? 's' : ''}`}
            {activeFilter !== 'Tous' && ` — ${activeFilter}`}
          </p>
        </div>
      </section>

      {/* Projects Grid */}
      <section ref={gridRef} className="py-16 px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-grid opacity-30" />

        <div className="relative max-w-screen-2xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-[#E8E4DD] mb-4" />
                  <div className="h-4 bg-[#E8E4DD] w-2/3 mb-2" />
                  <div className="h-3 bg-[#E8E4DD] w-full" />
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="font-display text-2xl text-[#1C1C1C] mb-2">Aucun projet trouvé</p>
              <p className="text-[#6B6560]">Essayez un autre filtre ou terme de recherche.</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((project, i) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={i}
                  inView={gridInView}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-8 bg-[#1C1C1C] relative overflow-hidden">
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
        <div className="max-w-screen-xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Votre projet
              </span>
              <div className="w-8 h-px bg-[#B87333]" />
            </div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Vous avez un projet en tête ?
            </h2>
            <p className="text-white/50 text-lg mb-8 max-w-xl mx-auto leading-relaxed">
              Partagez-nous votre vision. Nous transformons vos idées en réalisations
              concrètes, du plan à la clé en main.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-[#B87333] text-white font-bold text-sm tracking-wide px-8 py-4 hover:bg-[#CD9B6D] transition-colors group"
            >
              Demander un Devis Gratuit
              <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
      <WhatsAppFAB />
    </main>
  )
}

function ProjectCard({
  project,
  index,
  inView,
}: {
  project: Project
  index: number
  inView: boolean
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      className="group cursor-pointer"
    >
      <Link href={`/projets/${project.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E4DD]">
          <OptimizedImage
            src={project.cover_image}
            alt={project.title}
            fill
            className="object-cover img-zoom"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            quality={70}
            placeholderColor="#1C1C1C"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/80 via-[#1C1C1C]/10 to-transparent" />

          {/* Corner Marks */}
          <div className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-4 left-4 w-6 h-6 border-l-2 border-b-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-4 right-4 w-6 h-6 border-r-2 border-b-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Category badge */}
          <div className="absolute top-4 left-4 group-hover:left-12 transition-all duration-300">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white uppercase bg-[#1C1C1C]/70 backdrop-blur-sm px-3 py-1.5">
              {project.category}
            </span>
          </div>

          {/* Hover Arrow */}
          <div className="absolute bottom-4 right-4 w-10 h-10 bg-[#B87333] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <ArrowUpRight size={18} className="text-white" />
          </div>
        </div>

        {/* Card Content */}
        <div className="pt-5 pb-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#B87333] uppercase">
              {project.category}
            </span>
            <span className="w-4 h-px bg-[#B87333]/40" />
            <span className="font-mono text-[10px] text-[#6B6560]">
              {project.year}
            </span>
          </div>

          <h3 className="font-display text-xl font-bold text-[#1C1C1C] leading-tight mb-3 group-hover:text-[#B87333] transition-colors">
            {project.title}
          </h3>

          <p className="text-sm text-[#6B6560] leading-relaxed mb-4 line-clamp-2">
            {project.description}
          </p>

          <div className="flex items-center gap-4 text-[#6B6560]">
            <span className="flex items-center gap-1.5 text-xs">
              <MapPin size={12} className="text-[#B87333]" />
              {project.location}
            </span>
            <span className="flex items-center gap-1.5 text-xs">
              <Maximize2 size={12} className="text-[#B87333]" />
              {project.area}
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
