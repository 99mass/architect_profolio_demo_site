'use client'

import OptimizedImage from '@/components/optimized-image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { ArrowLeft, X, ChevronLeft, ChevronRight, MapPin, Maximize2, Calendar, Ruler } from 'lucide-react'
import type { Project } from '@/lib/supabase/types'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'
import BeforeAfterCompare from '@/components/before-after-compare'
import PlanMagnifier from '@/components/plan-magnifier'

export default function ProjectDetailClient({ project }: { project: Project }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openLightbox = (i: number) => setLightboxIndex(i)
  const closeLightbox = () => setLightboxIndex(null)
  const prevImage = () =>
    setLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + project.images.length) % project.images.length))
  const nextImage = () =>
    setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % project.images.length))

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <section className="relative w-full h-[85vh] bg-[#1C1C1C] overflow-hidden">
        <motion.div
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute inset-0"
        >
          <OptimizedImage
            src={project.cover_image}
            alt={project.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
            quality={80}
            placeholderColor="#1C1C1C"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C] via-[#1C1C1C]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1C]/60 to-transparent" />
        </motion.div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(184, 115, 51, 1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(184, 115, 51, 1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 h-full flex flex-col justify-end pb-16 px-6 lg:px-8 max-w-screen-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Link
              href="/projets"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/60 hover:text-[#B87333] transition-colors mb-8"
            >
              <ArrowLeft size={16} />
              Retour aux projets
            </Link>

            {/* Status badge */}
            {project.status && (
              <div className="mb-4">
                <span className={`font-mono text-xs tracking-wider uppercase px-4 py-2 ${
                  project.status === 'En cours'
                    ? 'bg-[#B87333] text-white'
                    : 'bg-white text-[#1C1C1C]'
                }`}>
                  {project.status}
                </span>
              </div>
            )}

            <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight">
              {project.title}
            </h1>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-6 mt-6">
              <span className="flex items-center gap-2 text-white/70">
                <MapPin size={16} className="text-[#B87333]" />
                {project.location}
              </span>
              <span className="flex items-center gap-2 text-white/70">
                <Calendar size={16} className="text-[#B87333]" />
                {project.year}
              </span>
              <span className="flex items-center gap-2 text-white/70">
                <Ruler size={16} className="text-[#B87333]" />
                {project.area}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Description */}
      <section className="py-20 px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-2"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Description
              </span>
            </div>
            <p className="font-display text-2xl lg:text-3xl font-bold text-[#1C1C1C] leading-snug mb-8">
              {project.description}
            </p>
            <p className="text-[#6B6560] leading-relaxed text-lg">
              {project.long_description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="bg-[#F0EDE8] border border-[#D4CFC6] p-8">
              <h3 className="font-display text-lg font-bold text-[#1C1C1C] mb-6">Fiche Technique</h3>
              <div className="space-y-5">
                {[
                  { label: 'Type', value: project.category },
                  { label: 'Localisation', value: project.location },
                  { label: 'Année', value: String(project.year) },
                  { label: 'Surface', value: project.area },
                  { label: 'Statut', value: project.status },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center border-b border-[#D4CFC6] pb-3">
                    <span className="font-mono text-[10px] tracking-wider text-[#6B6560] uppercase">{item.label}</span>
                    <span className="font-medium text-[#1C1C1C]">{item.value}</span>
                  </div>
                ))}
              </div>

              {project.tags && project.tags.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-[10px] tracking-wider text-[#6B6560] uppercase mb-3">Prestations</p>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span key={tag} className="font-mono text-xs bg-[#B87333]/10 text-[#B87333] px-3 py-1">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Photo Gallery */}
      {project.images && project.images.length > 0 && (
        <section className="pb-8 px-6 lg:px-8 max-w-screen-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
                Galerie
              </span>
            </div>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-[#1C1C1C]">Photos du Projet</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.images.map((img, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                onClick={() => openLightbox(i)}
                className="relative aspect-[4/3] overflow-hidden group cursor-pointer"
                aria-label={`Voir la photo ${i + 1}`}
              >
                <OptimizedImage
                  src={img}
                  alt={`${project.title} — photo ${i + 1}`}
                  fill
                  className="object-cover img-zoom"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  quality={70}
                  placeholderColor="#1C1C1C"
                />
                <div className="absolute top-3 left-3 w-5 h-5 border-l-2 border-t-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-3 right-3 w-5 h-5 border-r-2 border-b-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 bg-[#1C1C1C]/0 group-hover:bg-[#1C1C1C]/40 transition-colors duration-300 flex items-center justify-center">
                  <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={28} />
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Before / After Compare */}
      <BeforeAfterCompare project={project} />

      {/* Technical Plans */}
      {project.has_plan && project.plans && project.plans.length > 0 && (
        <PlanMagnifier plans={project.plans} />
      )}

      <Footer />
      <WhatsAppFAB />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#1C1C1C]/98 flex items-center justify-center"
            onClick={closeLightbox}
          >
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 flex items-center justify-center text-white hover:bg-[#B87333] transition-colors z-10"
              aria-label="Fermer"
            >
              <X size={20} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); prevImage() }}
              className="absolute left-6 w-12 h-12 bg-white/10 flex items-center justify-center text-white hover:bg-[#B87333] transition-colors"
              aria-label="Image précédente"
            >
              <ChevronLeft size={20} />
            </button>
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-6xl h-[80vh] mx-20"
              onClick={(e) => e.stopPropagation()}
            >
              <OptimizedImage
                src={project.images[lightboxIndex]}
                alt={`Photo ${lightboxIndex + 1}`}
                fill
                className="object-contain"
                sizes="100vw"
                quality={90}
                placeholderColor="#1C1C1C"
              />
            </motion.div>
            <button
              onClick={(e) => { e.stopPropagation(); nextImage() }}
              className="absolute right-6 w-12 h-12 bg-white/10 flex items-center justify-center text-white hover:bg-[#B87333] transition-colors"
              aria-label="Image suivante"
            >
              <ChevronRight size={20} />
            </button>
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-sm text-white/60 tracking-wider">
              {lightboxIndex + 1} / {project.images.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
