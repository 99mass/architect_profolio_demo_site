'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, MapPin, Mail, Phone, Clock } from 'lucide-react'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import WhatsAppFAB from '@/components/whatsapp-fab'
import type { CompanyProfile } from '@/lib/supabase/types'

export default function ContactClient({ company }: { company: CompanyProfile }) {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '',
    projectType: '',
    message: '' 
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/send-devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi')
      }

      setSent(true)
      setForm({ name: '', email: '', phone: '', projectType: '', message: '' })
      setTimeout(() => setSent(false), 5000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <Navbar />

      {/* Hero */}
      <section className="pt-40 pb-20 px-6 lg:px-8 bg-[#1C1C1C] relative overflow-hidden">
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
        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-screen-2xl mx-auto relative z-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#B87333]" />
            <span className="font-mono text-xs tracking-[0.3em] text-[#B87333] uppercase">
              Contact
            </span>
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight max-w-3xl">
            Démarrons votre projet ensemble
          </h1>
          <p className="text-lg text-white/50 mt-6 max-w-xl">
            Demandez votre devis gratuit. Notre équipe vous répondra sous 24h.
          </p>
        </motion.div>
      </section>

      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-20 text-center bg-[#F0EDE8] border border-[#D4CFC6]"
              >
                <div className="w-16 h-16 bg-[#B87333] flex items-center justify-center mx-auto mb-6">
                  <Send size={24} className="text-white" />
                </div>
                <h2 className="font-display text-3xl font-bold text-[#1C1C1C] mb-4">Demande envoyée</h2>
                <p className="text-[#6B6560]">Nous vous contacterons dans les 24 heures.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm"
                  >
                    ❌ {error}
                  </motion.div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="font-mono text-xs tracking-wider text-[#6B6560] uppercase mb-2 block">
                      Nom complet *
                    </label>
                    <input
                      id="name" type="text" required value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-white border-2 border-[#D4CFC6] text-[#1C1C1C] px-5 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
                      placeholder="Mamadou Diallo"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="font-mono text-xs tracking-wider text-[#6B6560] uppercase mb-2 block">
                      Téléphone *
                    </label>
                    <input
                      id="phone" type="tel" required value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full bg-white border-2 border-[#D4CFC6] text-[#1C1C1C] px-5 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
                      placeholder="+221 77 000 00 00"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="font-mono text-xs tracking-wider text-[#6B6560] uppercase mb-2 block">
                    Email
                  </label>
                  <input
                    id="email" type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white border-2 border-[#D4CFC6] text-[#1C1C1C] px-5 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
                    placeholder="mamadou@exemple.sn"
                  />
                </div>
                <div>
                  <label htmlFor="projectType" className="font-mono text-xs tracking-wider text-[#6B6560] uppercase mb-2 block">
                    Type de projet *
                  </label>
                  <select
                    id="projectType" required value={form.projectType}
                    onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                    className="w-full bg-white border-2 border-[#D4CFC6] text-[#1C1C1C] px-5 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
                  >
                    <option value="">Sélectionnez...</option>
                    <option value="villa">Construction de Villa</option>
                    <option value="immeuble">Immeuble / Bâtiment</option>
                    <option value="commercial">Local Commercial</option>
                    <option value="industriel">Bâtiment Industriel</option>
                    <option value="renovation">Rénovation</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="font-mono text-xs tracking-wider text-[#6B6560] uppercase mb-2 block">
                    Description du projet
                  </label>
                  <textarea
                    id="message" rows={5} value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-white border-2 border-[#D4CFC6] text-[#1C1C1C] px-5 py-4 focus:outline-none focus:border-[#B87333] transition-colors resize-none"
                    placeholder="Décrivez votre projet : type de construction, surface souhaitée, localisation..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-3 bg-[#B87333] text-white font-semibold text-sm tracking-wide px-8 py-4 hover:bg-[#8B5A2B] transition-colors group disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Envoi en cours...' : 'Demander un Devis Gratuit'}
                  <Send size={16} className={loading ? '' : 'group-hover:translate-x-1 transition-transform'} />
                </button>
              </form>
            )}
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div className="bg-[#1C1C1C] p-8">
              <h3 className="font-display text-xl font-bold text-white mb-6">Contactez-nous</h3>
              <div className="space-y-6">
                <a
                  href={`tel:${company.phone.replace(/\s/g, '')}`}
                  className="flex items-start gap-4 text-white/70 hover:text-[#B87333] transition-colors group"
                >
                  <Phone size={20} className="text-[#B87333] mt-0.5" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-white/40 uppercase mb-1">Téléphone</p>
                    <p className="font-semibold">{company.phone}</p>
                  </div>
                </a>
                <a
                  href={`mailto:${company.email}`}
                  className="flex items-start gap-4 text-white/70 hover:text-[#B87333] transition-colors group"
                >
                  <Mail size={20} className="text-[#B87333] mt-0.5" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-white/40 uppercase mb-1">Email</p>
                    <p className="font-semibold">{company.email}</p>
                  </div>
                </a>
                <div className="flex items-start gap-4 text-white/70">
                  <MapPin size={20} className="text-[#B87333] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-white/40 uppercase mb-1">Adresse</p>
                    <p className="whitespace-pre-line">{company.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 text-white/70">
                  <Clock size={20} className="text-[#B87333] mt-0.5" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-white/40 uppercase mb-1">Horaires</p>
                    <div className="mt-1 text-xs text-white/50 italic">Disponible 7j/7 pour répondre à vos demandes</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick contact */}
            <div className="bg-[#B87333] p-8 text-white">
              <h3 className="font-display text-xl font-bold mb-3">Besoin urgent ?</h3>
              <p className="text-white/80 text-sm mb-4">Appelez-nous directement pour une réponse immédiate.</p>
              <a
                href={`tel:${company.phone.replace(/\s/g, '')}`}
                className="inline-flex items-center gap-2 bg-white text-[#B87333] font-semibold px-6 py-3 hover:bg-[#1C1C1C] hover:text-white transition-colors"
              >
                <Phone size={16} />
                Appeler maintenant
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <WhatsAppFAB />
    </main>
  )
}
