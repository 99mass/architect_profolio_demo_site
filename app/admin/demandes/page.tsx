'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trash2, Mail, CheckCircle, Clock, X, Loader2 } from 'lucide-react'
import AdminSidebar from '@/components/admin/admin-sidebar'
import { AdminHeader } from '@/components/admin/admin-header'
import { SidebarProvider } from '@/lib/sidebar-context'
import { Toaster } from '@/components/ui/toaster'
import { ProtectedRoute } from '@/components/protected-route'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'

interface QuoteRequest {
  id: string
  name: string
  email: string
  phone: string
  project_type: string
  message: string
  status: 'new' | 'responded' | 'rejected'
  created_at: string
  response?: string
  responded_at?: string
}

export default function DemandesPage() {
  const [requests, setRequests] = useState<QuoteRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<QuoteRequest | null>(null)
  const [responseText, setResponseText] = useState('')
  const [sendingResponse, setSendingResponse] = useState(false)

  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/quote-requests')
      const json = await res.json()
      if (!res.ok) {
        console.error('Erreur fetching requests:', json)
        setRequests([])
      } else {
        setRequests((json.data as QuoteRequest[]) || [])
      }
    } catch (err) {
      console.error('Erreur:', err)
      setRequests([])
    }
    setLoading(false)
  }

  const sendResponse = async (id: string) => {
    if (!responseText.trim()) return
    setSendingResponse(true)
    try {
      const res = await fetch('/api/admin/quote-requests/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, response: responseText }),
      })
      const json = await res.json()
      if (!res.ok) {
        console.error('Erreur envoi reponse:', json)
        toast({ title: 'Erreur', description: json?.error || 'Échec envoi de la réponse' })
      } else {
        // update local state
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'responded', response: responseText, responded_at: new Date().toISOString() } : r))
        )
        if (selectedRequest && selectedRequest.id === id) {
          setSelectedRequest({ ...selectedRequest, status: 'responded', response: responseText, responded_at: new Date().toISOString() })
        }
        setResponseText('')
        await loadRequests()
        toast({ title: json?.message || 'Réponse envoyée', description: 'La réponse a été enregistrée et envoyée au client.' })
      }
    } catch (err) {
      console.error('Erreur:', err)
      toast({ title: 'Erreur', description: "Erreur serveur lors de l'envoi de la réponse" })
    }
    setSendingResponse(false)
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/quote-requests/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setRequests((prev) => prev.filter((r) => r.id !== id))
        setDeleteConfirm(null)
      } else {
        console.error('Delete failed:', await res.json())
      }
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  const updateStatus = async (id: string, newStatus: 'new' | 'responded' | 'rejected') => {
    try {
      const res = await fetch(`/api/admin/quote-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
        )
      } else {
        console.error('Status update failed:', await res.json())
      }
    } catch (err) {
      console.error('Status update error:', err)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock, label: 'Nouveau' }
      case 'responded':
        return { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle, label: 'Répondu' }
      case 'rejected':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: X, label: 'Rejeté' }
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', icon: Clock, label: status }
    }
  }

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#111111]">
          <AdminSidebar />
          <Toaster />
          <div className="md:ml-64 h-screen overflow-auto">
            <AdminHeader
              title="Demandes de Devis"
              action={
                <button
                  onClick={() => {
                    setRequests([])
                    loadRequests()
                  }}
                  className="hidden md:flex items-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-4 py-2 hover:bg-[#A65E1E] transition-colors"
                >
                  Actualiser
                </button>
              }
            />

            <main className="p-4 md:p-8">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6">
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2">
                    Total
                  </p>
                  <p className="text-3xl font-bold text-white">{requests.length}</p>
                </div>
                <div className={`bg-[#1E1E1E] border border-[#2E2E2E] p-6 ${requests.filter((r) => r.status === 'new').length > 0 ? 'animate-pulse-blink' : ''}`}>
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-blue-400 mb-2">
                    Nouveaux
                  </p>
                  <div className="flex items-center gap-3">
                    <p className="text-3xl font-bold text-blue-400">
                      {requests.filter((r) => r.status === 'new').length}
                    </p>
                    {requests.filter((r) => r.status === 'new').length > 0 && (
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-400 animate-pulse"></span>
                    )}
                  </div>
                </div>
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6">
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-green-400 mb-2">
                    Répondus
                  </p>
                  <p className="text-3xl font-bold text-green-400">
                    {requests.filter((r) => r.status === 'responded').length}
                  </p>
                </div>
              </div>

              {/* Table */}
              <div className="bg-[#1E1E1E] border border-[#2E2E2E]">
                {loading ? (
                  <div className="py-16 flex items-center justify-center">
                    <Loader2 size={24} className="text-[#CD7F32] animate-spin" />
                  </div>
                ) : requests.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="font-body text-sm text-white/30">Aucune demande</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#2E2E2E]">
                          <th className="text-left p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Nom
                          </th>
                          <th className="text-left p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Email
                          </th>
                          <th className="text-left p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Projet
                          </th>
                          <th className="text-left p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Statut
                          </th>
                          <th className="text-left p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Date
                          </th>
                          <th className="text-right p-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {requests.map((request) => {
                          const statusInfo = getStatusBadge(request.status)
                          const StatusIcon = statusInfo.icon
                          return (
                            <tr
                              key={request.id}
                              className="border-b border-[#2E2E2E] hover:bg-[#151515] transition-colors"
                            >
                              <td className="p-4">
                                <p className="font-body text-sm text-white font-medium">{request.name}</p>
                              </td>
                              <td className="p-4">
                                <p className="font-body text-sm text-white/60">{request.email}</p>
                              </td>
                              <td className="p-4">
                                <p className="font-body text-sm text-white/60">{request.project_type}</p>
                              </td>
                              <td className="p-4">
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${statusInfo.bg} ${statusInfo.text}`}>
                                  <StatusIcon size={12} />
                                  <span className="font-body text-[10px] font-medium">{statusInfo.label}</span>
                                </div>
                              </td>
                              <td className="p-4">
                                <p className="font-body text-xs text-white/40">
                                  {new Date(request.created_at).toLocaleDateString('fr-FR')}
                                </p>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                            onClick={() => {
                                              setSelectedRequest(request)
                                              setResponseText(request.response || '')
                                            }}
                                    className="px-2 py-1 text-xs text-white/40 hover:text-[#CD7F32] transition-colors"
                                    title="Voir détails"
                                  >
                                    Voir
                                  </button>
                                  <select
                                    value={request.status}
                                    onChange={(e) =>
                                      updateStatus(request.id, e.target.value as any)
                                    }
                                    className="bg-[#2E2E2E] text-white text-xs px-2 py-1 rounded border border-[#3E3E3E] focus:outline-none focus:border-[#CD7F32]"
                                  >
                                    <option value="new">Nouveau</option>
                                    <option value="responded">Répondu</option>
                                    <option value="rejected">Rejeté</option>
                                  </select>
                                  <button
                                    onClick={() => setDeleteConfirm(request.id)}
                                    className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-red-400 transition-colors"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </main>

            {/* Detail Modal */}
            {selectedRequest && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
                onClick={() => setSelectedRequest(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] w-full max-w-2xl p-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-display text-xl font-bold text-white">Demande de devis</h2>
                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="text-white/30 hover:text-white"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                        Nom
                      </p>
                      <p className="font-body text-sm text-white">{selectedRequest.name}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                          Email
                        </p>
                        <p className="font-body text-sm text-white/80">{selectedRequest.email}</p>
                      </div>
                      <div>
                        <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                          Téléphone
                        </p>
                        <p className="font-body text-sm text-white/80">{selectedRequest.phone}</p>
                      </div>
                    </div>
                    <div>
                      <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                        Type de projet
                      </p>
                      <p className="font-body text-sm text-white">{selectedRequest.project_type}</p>
                    </div>
                    <div>
                      <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                        Message
                      </p>
                      <p className="font-body text-sm text-white/80 whitespace-pre-wrap">
                        {selectedRequest.message}
                      </p>
                    </div>
                    {selectedRequest.response && (
                      <div>
                        <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-1">
                          Réponse envoyée
                        </p>
                        <p className="font-body text-sm text-white/80 whitespace-pre-wrap">
                          {selectedRequest.response}
                        </p>
                        {selectedRequest.responded_at && (
                          <p className="font-body text-xs text-white/40 mt-2">Répondu le {new Date(selectedRequest.responded_at).toLocaleString('fr-FR')}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 mt-8">
                    <div className="w-full">
                      <p className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2">Réponse</p>
                      <textarea
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        placeholder="Écrivez votre réponse ici..."
                        className="w-full min-h-[120px] p-3 bg-[#2E2E2E] border border-[#3E3E3E] text-white rounded"
                      />
                      <div className="flex gap-3 mt-3">
                        <button
                          onClick={() => sendResponse(selectedRequest.id)}
                          disabled={sendingResponse}
                          className="flex-1 flex items-center justify-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-4 py-3 hover:bg-[#A65E1E] transition-colors disabled:opacity-60"
                        >
                          <Mail size={14} />
                          Envoyer la réponse
                        </button>
                        <button
                          onClick={() => setSelectedRequest(null)}
                          className="flex-1 text-white/40 hover:text-white font-body text-xs tracking-[0.15em] uppercase border border-[#2E2E2E] py-3 transition-colors"
                        >
                          Fermer
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Delete confirm */}
            {deleteConfirm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6"
                onClick={() => setDeleteConfirm(null)}
              >
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] p-8 max-w-sm w-full text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="font-display text-2xl font-light text-white mb-3">Supprimer ?</p>
                  <p className="font-body text-sm text-white/40 mb-8">Cette action est irréversible.</p>
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="font-body text-sm text-white/40 hover:text-white"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirm)}
                      className="bg-red-500/20 text-red-400 font-body text-xs tracking-[0.15em] uppercase px-6 py-3 hover:bg-red-500/30"
                    >
                      Supprimer
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
