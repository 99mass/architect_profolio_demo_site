'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Building2, Hammer, PaintBucket, Wrench, Shovel, FileText, ArrowRight } from 'lucide-react'
import Link from 'next/link'

const services = [
  {
    icon: Building2,
    title: 'Construction Neuve',
    description: 'Réalisation complète de bâtiments résidentiels, commerciaux et industriels.',
    features: ['Villas', 'Immeubles', 'Bureaux', 'Entrepôts'],
  },
  {
    icon: Hammer,
    title: 'Gros Œuvre',
    description: "Structure en béton armé, fondations, murs porteurs et charpente.",
    features: ['Fondations', 'Béton armé', 'Maçonnerie', 'Charpente'],
  },
  {
    icon: PaintBucket,
    title: 'Second Œuvre',
    description: 'Finitions intérieures et extérieures de qualité professionnelle.',
    features: ['Plâtrerie', 'Peinture', 'Carrelage', 'Menuiserie'],
  },
  {
    icon: Wrench,
    title: 'Rénovation',
    description: 'Réhabilitation et modernisation de bâtiments existants.',
    features: ['Extension', 'Surélévation', 'Mise aux normes', 'Ravalement'],
  },
  {
    icon: Shovel,
    title: 'Terrassement & VRD',
    description: 'Préparation de terrain et réseaux divers.',
    features: ['Terrassement', 'Voirie', 'Assainissement', 'Réseaux'],
  },
  {
    icon: FileText,
    title: 'Études Techniques',
    description: "Accompagnement de l'étude à la livraison du projet.",
    features: ['Plans', 'Permis', 'Suivi chantier', 'Réception'],
  },
]

export default function ServicesSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 bg-[#1C1C1C] relative overflow-hidden">
      {/* Blueprint grid background */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(184, 115, 51, 0.8) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184, 115, 51, 0.8) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative max-w-screen-2xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#B87333]" />
            <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
              Nos Services
            </span>
            <div className="w-8 h-px bg-[#B87333]" />
          </div>
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
            Une Expertise Complète en BTP
          </h2>
          <p className="text-white/60 leading-relaxed">
            Du terrassement aux finitions, nous maîtrisons tous les corps de métier 
            pour garantir la réussite de vos projets de construction.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, i) => (
            <ServiceCard key={i} service={service} index={i} inView={inView} />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8 }}
          className="mt-16 text-center"
        >
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 bg-[#B87333] text-white px-8 py-4 font-semibold text-sm tracking-wide hover:bg-[#CD9B6D] transition-colors group"
          >
            Discutons de Votre Projet
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

function ServiceCard({ 
  service, 
  index, 
  inView 
}: { 
  service: typeof services[0]
  index: number
  inView: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative bg-white/5 border border-white/10 p-8 hover:border-[#B87333]/50 hover:bg-white/10 transition-all duration-300"
    >
      {/* Corner marks */}
      <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-[#B87333]" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-[#B87333] opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Icon */}
      <div className="w-14 h-14 bg-[#B87333]/10 flex items-center justify-center mb-6 group-hover:bg-[#B87333]/20 transition-colors">
        <service.icon className="text-[#B87333]" size={28} />
      </div>

      {/* Title */}
      <h3 className="font-display text-xl font-bold text-white mb-3">
        {service.title}
      </h3>

      {/* Description */}
      <p className="text-white/50 text-sm leading-relaxed mb-6">
        {service.description}
      </p>

      {/* Features */}
      <div className="flex flex-wrap gap-2">
        {service.features.map((feature, i) => (
          <span 
            key={i}
            className="font-mono text-[10px] tracking-wider text-[#B87333] bg-[#B87333]/10 px-2 py-1"
          >
            {feature}
          </span>
        ))}
      </div>
    </motion.div>
  )
}
