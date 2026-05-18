'use client'

import { motion } from 'framer-motion'
import OptimizedImage from '@/components/optimized-image'
import { Building2, Hammer, PaintBucket, Wrench, Shovel, FileText, ArrowRight, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'

const services = [
  {
    icon: Building2,
    title: 'Construction Neuve',
    description: 'Réalisation complète de bâtiments résidentiels, commerciaux et industriels.',
    features: ['Villas individuelles', 'Immeubles collectifs', 'Bureaux', 'Entrepôts', 'Locaux commerciaux'],
    image: '/images/project-1.jpg',
  },
  {
    icon: Hammer,
    title: 'Gros Œuvre',
    description: "Structure en béton armé, fondations, murs porteurs et charpente métallique.",
    features: ['Fondations profondes', 'Béton armé', 'Maçonnerie traditionnelle', 'Charpente métallique', 'Dalles et planchers'],
    image: '/images/project-2.jpg',
  },
  {
    icon: PaintBucket,
    title: 'Second Œuvre & Finitions',
    description: 'Finitions intérieures et extérieures de qualité professionnelle.',
    features: ['Plâtrerie', 'Peinture décorative', 'Carrelage et faïence', 'Menuiserie', 'Faux plafonds'],
    image: '/images/project-3.jpg',
  },
  {
    icon: Wrench,
    title: 'Rénovation & Extension',
    description: 'Réhabilitation et modernisation de bâtiments existants.',
    features: ['Rénovation complète', 'Extension horizontale', 'Surélévation', 'Mise aux normes', 'Ravalement de façade'],
    image: '/images/project-4.jpg',
  },
  {
    icon: Shovel,
    title: 'Terrassement & VRD',
    description: 'Préparation de terrain et réseaux divers.',
    features: ['Terrassement', 'Voirie', 'Assainissement', 'Adduction eau', 'Réseaux électriques'],
    image: '/images/project-5.jpg',
  },
  {
    icon: FileText,
    title: 'Études & Suivi',
    description: "Accompagnement de l'étude à la livraison du projet.",
    features: ['Plans architecturaux', 'Permis de construire', 'Études techniques', 'Suivi de chantier', 'Réception des travaux'],
    image: '/images/hero-3.jpg',
  },
]

export default function ServicesPage() {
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
              Nos Services
            </span>
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight max-w-4xl">
            Une expertise complète en BTP
          </h1>
          <p className="text-lg text-white/50 mt-6 max-w-2xl leading-relaxed">
            Du terrassement aux finitions, nous maîtrisons tous les corps de métier 
            pour garantir la réussite de vos projets de construction au Sénégal.
          </p>
        </motion.div>
      </section>

      {/* Services List */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-screen-2xl mx-auto space-y-24">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
                i % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              {/* Content */}
              <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-[#B87333] flex items-center justify-center">
                    <service.icon size={28} className="text-white" />
                  </div>
                  <span className="font-mono text-xs tracking-wider text-[#6B6560] uppercase">
                    Service {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-[#1C1C1C] mb-4">
                  {service.title}
                </h2>
                <p className="text-[#6B6560] leading-relaxed mb-8 text-lg">
                  {service.description}
                </p>

                <ul className="space-y-3 mb-8">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-[#1C1C1C]">
                      <CheckCircle2 size={18} className="text-[#B87333]" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3 bg-[#1C1C1C] text-white font-semibold text-sm tracking-wide px-6 py-3 hover:bg-[#B87333] transition-colors group"
                >
                  Demander un Devis
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Image — now using next/image instead of CSS backgroundImage */}
              <div className={`relative aspect-[4/3] overflow-hidden ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                <OptimizedImage
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  quality={75}
                  placeholderColor="#E8E4DD"
                />
                {/* Corner marks */}
                <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-[#B87333] z-10" />
                <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-[#B87333] z-10" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-8 bg-[#B87333]">
        <div className="max-w-screen-xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Prêt à démarrer votre projet ?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
              Contactez-nous pour obtenir un devis gratuit et personnalisé pour votre projet de construction.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-white text-[#B87333] font-bold text-sm tracking-wide px-8 py-4 hover:bg-[#1C1C1C] hover:text-white transition-colors group"
            >
              Demander un Devis Gratuit
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
      <WhatsAppFAB />
    </main>
  )
}
