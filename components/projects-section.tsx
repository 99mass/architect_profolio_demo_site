'use client'

import { useRef, useState } from 'react'
import OptimizedImage from '@/components/optimized-image'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { ArrowUpRight, MapPin, Maximize2 } from 'lucide-react'
import type { Project } from '@/lib/supabase/types'

type Props = {
  projects: Project[]
}

export default function ProjectsSection({ projects }: Props) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [activeFilter, setActiveFilter] = useState<string>('Tous')

  const categories = ['Tous', 'Résidentiel', 'Commercial', 'Industriel', 'Rénovation']

  const filteredProjects = activeFilter === 'Tous'
    ? projects
    : projects.filter(p => p.category === activeFilter)

  return (
    <section ref={ref} className="py-24 bg-[#FAFAF8] relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid opacity-50" />

      <div className="relative max-w-screen-2xl mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Portfolio
              </span>
            </div>
            <h2 className="font-display text-4xl lg:text-6xl font-bold text-[#1C1C1C] leading-tight">
              Nos Réalisations
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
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
        </motion.div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {filteredProjects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              inView={inView}
            />
          ))}
        </div>

        {/* View All Link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <Link
            href="/projets"
            className="inline-flex items-center gap-3 font-semibold text-[#1C1C1C] hover:text-[#B87333] transition-colors group"
          >
            Voir tous les projets
            <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

function ProjectCard({
  project,
  index,
  inView
}: {
  project: Project
  index: number
  inView: boolean
}) {
  // Alternating grid spans for visual interest
  const gridClasses = [
    'md:col-span-7 md:row-span-2',
    'md:col-span-5 md:row-span-1',
    'md:col-span-5 md:row-span-1',
    'md:col-span-6 md:row-span-1',
    'md:col-span-6 md:row-span-1',
  ]

  const heightClasses = [
    'min-h-[400px] md:min-h-[500px]',
    'min-h-[240px]',
    'min-h-[240px]',
    'min-h-[280px]',
    'min-h-[280px]',
  ]

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className={`${gridClasses[index % 5]} relative group cursor-pointer overflow-hidden`}
    >
      <Link href={`/projets/${project.slug}`} className={`relative block ${heightClasses[index % 5]}`}>
        {/* Image */}
        <div className="absolute inset-0">
          <OptimizedImage
            src={project.cover_image}
            alt={project.title}
            fill
            className="object-cover img-zoom"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 40vw"
            quality={70}
            placeholderColor="#1C1C1C"
          />
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/90 via-[#1C1C1C]/20 to-transparent" />

        {/* Corner Marks */}
        <div className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#B87333] uppercase">
              {project.category}
            </span>
            <span className="w-4 h-px bg-[#B87333]/50" />
            <span className="font-mono text-[10px] text-white/50">
              {project.year}
            </span>
          </div>

          <h3 className="font-display text-2xl lg:text-3xl font-bold text-white leading-tight mb-2 group-hover:text-[#CD9B6D] transition-colors">
            {project.title}
          </h3>

          <div className="flex items-center gap-4 text-white/60">
            <span className="flex items-center gap-1.5 text-sm">
              <MapPin size={14} />
              {project.location}
            </span>
            <span className="flex items-center gap-1.5 text-sm">
              <Maximize2 size={14} />
              {project.area}
            </span>
          </div>

          <div className="absolute bottom-6 right-6 w-10 h-10 bg-[#B87333] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-20">
            <ArrowUpRight size={18} className="text-white" />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
