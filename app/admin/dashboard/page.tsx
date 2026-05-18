'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { FolderOpen, Image as ImageIcon, TrendingUp, ArrowUpRight, Eye, Clock, Mail } from 'lucide-react'
import Link from 'next/link'
import AdminSidebar from '@/components/admin/admin-sidebar'
import { AdminHeader } from '@/components/admin/admin-header'
import { SidebarProvider } from '@/lib/sidebar-context'
import { ProtectedRoute } from '@/components/protected-route'
import { createClient } from '@/lib/supabase/client'
import type { Project } from '@/lib/supabase/types'

export default function AdminDashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectCount, setProjectCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [requestCount, setRequestCount] = useState<number | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [lastRequestTime, setLastRequestTime] = useState<string | null>(null)
  const [loadingRequests, setLoadingRequests] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data as Project[]) || []
        setProjects(list)
        setProjectCount(list.length)
        setLoading(false)
      })

    // Fetch quote requests summary
    ;(async () => {
      setLoadingRequests(true)
      try {
        const res = await fetch('/api/admin/quote-requests')
        const json = await res.json()
        if (res.ok && Array.isArray(json.data)) {
          const list = json.data as any[]
          setRequestCount(list.length)
          const newCount = list.filter(r => r.status === 'new').length
          setUnreadCount(newCount)
          if (list.length > 0 && list[0].created_at) {
            setLastRequestTime(new Date(list[0].created_at).toLocaleString('fr-FR'))
          }
        } else {
          setRequestCount(0)
          setUnreadCount(0)
        }
      } catch (err) {
        console.error('Erreur fetching demandes:', err)
        setRequestCount(0)
        setUnreadCount(0)
      }
      setLoadingRequests(false)
    })()
  }, [])

  const statCards = [
    { icon: Mail, label: 'Demandes', value: loadingRequests ? '...' : (requestCount ?? 0), sub: lastRequestTime ? `Dernière: ${lastRequestTime}` : 'Aucune', color: 'text-[#CD7F32]' },
    { icon: FolderOpen, label: 'Projets', value: loading ? '...' : projectCount, sub: 'dans la base', color: 'text-[#CD7F32]' },
    // { icon: ImageIcon, label: 'Médias', value: '—', sub: 'Supabase Storage', color: 'text-[#CD7F32]' },
    // { icon: TrendingUp, label: 'Visites', value: '—', sub: 'Analytics', color: 'text-[#CD7F32]' },
    // { icon: Eye, label: 'Projets en une', value: loading ? '...' : projects.filter(p => p.featured).length, sub: 'mis en avant', color: 'text-[#CD7F32]' },
  ]

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#111111]">
          <AdminSidebar />

          <div className="md:ml-64 h-screen overflow-auto">
            <AdminHeader
              title="Dashboard"
              action={
                <Link
                  href="/"
                  target="_blank"
                  className="hidden md:flex items-center gap-2 font-body text-xs tracking-[0.15em] uppercase text-white/40 hover:text-[#CD7F32] transition-colors"
                >
                  Voir le site
                  <ArrowUpRight size={12} />
                </Link>
              }
            />

            <main className="p-4 md:p-8 space-y-8">
              {/* Stat cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => {
                  const isDemandesCard = card.label === 'Demandes'
                  const hasUnread = isDemandesCard && unreadCount > 0
                  
                  return (
                    <motion.div
                      key={card.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className={`bg-[#1E1E1E] border border-[#2E2E2E] p-6 hover:border-[#CD7F32]/30 transition-colors ${hasUnread ? 'animate-pulse-blink' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <card.icon size={16} className="text-white/30" />
                        <span className="font-body text-[10px] tracking-[0.15em] uppercase text-white/20">{card.label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className={`font-display text-4xl font-light ${card.color}`}>{card.value}</p>
                        {hasUnread && (
                          <span className="inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-red-500 text-white animate-pulse"></span>
                        )}
                      </div>
                      <p className="font-body text-xs text-white/30 mt-2">{card.sub}</p>
                    </motion.div>
                  )
                })}
              </div>

              {/* Projects list */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="lg:col-span-2 bg-[#1E1E1E] border border-[#2E2E2E]"
                >
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[#2E2E2E]">
                    <h2 className="font-body text-xs tracking-[0.2em] uppercase text-white/60">Projets récents</h2>
                    <Link href="/admin/projets" className="font-body text-xs text-[#CD7F32] hover:text-white transition-colors">
                      Voir tout →
                    </Link>
                  </div>
                  <div className="divide-y divide-[#2E2E2E]">
                    {loading ? (
                      [...Array(4)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4 px-6 py-4 animate-pulse">
                          <div className="w-10 h-10 bg-[#2E2E2E]" />
                          <div className="flex-1">
                            <div className="h-3 bg-[#2E2E2E] w-48 mb-2" />
                            <div className="h-2 bg-[#2E2E2E] w-32" />
                          </div>
                        </div>
                      ))
                    ) : (
                      projects.slice(0, 5).map((project) => (
                        <div key={project.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#2E2E2E] overflow-hidden flex-shrink-0">
                              {project.cover_image && (
                                <Image
                                  src={project.cover_image}
                                  alt=""
                                  width={40}
                                  height={40}
                                  className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-body text-sm text-white/80">{project.title}</p>
                              <p className="font-body text-xs text-white/30">{project.category} · {project.year}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Link href={`/admin/projets`} className="font-body text-xs text-white/30 hover:text-[#CD7F32] transition-colors opacity-0 group-hover:opacity-100">
                              Éditer
                            </Link>
                            <span className={`font-body text-[10px] px-2 py-0.5 ${project.featured ? 'bg-[#CD7F32]/20 text-[#CD7F32]' : 'bg-white/5 text-white/30'}`}>
                              {project.featured ? 'À la une' : 'Standard'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>

                {/* Quick actions */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E]"
                >
                  <div className="px-6 py-4 border-b border-[#2E2E2E]">
                    <h2 className="font-body text-xs tracking-[0.2em] uppercase text-white/60">Actions rapides</h2>
                  </div>
                  <div className="p-6 space-y-3">
                    <Link
                      href="/admin/projets"
                      className="flex items-center gap-3 w-full bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-4 py-3 hover:bg-[#A65E1E] transition-colors"
                    >
                      <FolderOpen size={14} />
                      Nouveau projet
                    </Link>
                    <Link
                      href="/admin/medias"
                      className="flex items-center gap-3 w-full bg-[#2E2E2E] text-white/60 font-body text-xs tracking-[0.15em] uppercase px-4 py-3 hover:bg-[#3E3E3E] transition-colors"
                    >
                      <ImageIcon size={14} />
                      Uploader des médias
                    </Link>
                    <Link
                      href="/"
                      target="_blank"
                      className="flex items-center gap-3 w-full bg-[#2E2E2E] text-white/60 font-body text-xs tracking-[0.15em] uppercase px-4 py-3 hover:bg-[#3E3E3E] transition-colors"
                    >
                      <ArrowUpRight size={14} />
                      Voir le site public
                    </Link>
                  </div>

                  <div className="px-6 pb-6">
                    <div className="border border-[#2E2E2E] p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock size={12} className="text-[#CD7F32]" />
                        <p className="font-body text-xs text-white/40">Base de données Supabase</p>
                      </div>
                      <p className="font-body text-xs text-green-400">● Connecté</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
