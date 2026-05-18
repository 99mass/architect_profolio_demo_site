"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, Loader2, Check } from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { SidebarProvider } from "@/lib/sidebar-context";
import { ProtectedRoute } from "@/components/protected-route";
import { createClient } from "@/lib/supabase/client";
import type { CompanyProfile } from "@/lib/supabase/types";

export default function AdminParametresPage() {
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [gallery, setGallery] = useState<{ src: string }[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [totalSquareMeters, setTotalSquareMeters] = useState<number>(0);

  const supabase = createClient();

  useEffect(() => {
    loadProfile();
    loadGallery();
    loadProjects();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    const { data } = await supabase.from("company_profile").select("*").eq("id", 1).single();
    if (data) setProfile(data as CompanyProfile);
    setLoading(false);
  };

  const loadProjects = async () => {
    const { data } = await supabase.from("projects").select("area");
    if (data) {
      setProjects(data);
      const total = data.reduce((sum: number, project: any) => {
        const areaNumber = parseInt(project.area.replace(/\D/g, '') || '0', 10);
        return sum + areaNumber;
      }, 0);
      setTotalSquareMeters(total);
      // Update profile with calculated values
      if (profile) {
        setProfile({
          ...profile,
          total_projects: data.length,
          total_square_meters: total.toLocaleString('fr-FR')
        });
      }
    }
  };

  const loadGallery = async () => {
    const { data } = await supabase.storage.from("project-images").list("", { limit: 50 });
    if (data) {
      const items = data
        .filter((f) => f.name !== ".emptyFolderPlaceholder")
        .map((file) => {
          const { data: urlData } = supabase.storage.from("project-images").getPublicUrl(file.name);
          return { src: urlData.publicUrl };
        });
      setGallery(items);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setError("");
    setSuccess(false);

    // Format services (split by comma if it's a string from an input, but here we'll handle it as string for the form)
    // Wait, the state `profile.services` is an array. Let's join it for editing.
    
    const { error: err } = await supabase
      .from("company_profile")
      .update({
        ...profile,
        services: Array.isArray(profile.services) ? profile.services : (profile.services as unknown as string).split(",").map((s) => s.trim()).filter(Boolean),
      })
      .eq("id", 1);

    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#111111]">
          <AdminSidebar />
          <div className="md:ml-64 h-screen overflow-auto">
            <AdminHeader title="Paramètres du profil" />

            <main className="p-4 md:p-8 max-w-4xl">
              {loading ? (
                <div className="py-16 flex items-center justify-center">
                  <Loader2 size={24} className="text-[#CD7F32] animate-spin" />
                </div>
              ) : profile ? (
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 space-y-8">
                  {error && (
                    <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 text-sm">
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="bg-green-500/20 border border-green-500/30 text-green-400 px-4 py-3 text-sm">
                      Profil mis à jour avec succès !
                    </div>
                  )}

                  {/* Section Admin (Fondateur) */}
                  <div>
                    <h2 className="font-display text-xl text-white mb-4 border-b border-[#2E2E2E] pb-2">Informations de l'administrateur</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Nom Complet</label>
                        <input type="text" value={profile.founder} onChange={(e) => setProfile({ ...profile, founder: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Titre (ex: Directeur Général)</label>
                        <input type="text" value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Biographie</label>
                        <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} rows={4}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                    </div>

                    {/* Sélection Photo */}
                    <div className="mt-4">
                      <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Photo de profil</label>
                      <div className="flex gap-4 mb-4">
                        <div className="w-24 h-24 bg-[#2E2E2E] border border-[#3E3E3E] overflow-hidden flex-shrink-0">
                          {profile.photo && <img src={profile.photo} alt="Photo de profil" className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1">
                           <p className="text-xs text-white/40 mb-2">Sélectionnez une image existante ou uploadez-en une nouvelle via la page Médias.</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 max-h-40 overflow-y-auto p-2 bg-[#2E2E2E] border border-[#3E3E3E]">
                         {gallery.map((img, i) => (
                           <button key={i} type="button"
                             onClick={() => setProfile({ ...profile, photo: img.src })}
                             className={`relative aspect-square overflow-hidden border-2 transition-all ${profile.photo === img.src ? "border-[#CD7F32]" : "border-transparent hover:border-white/20"}`}
                           >
                             <img src={img.src} alt="" className="w-full h-full object-cover" />
                             {profile.photo === img.src && (
                               <div className="absolute inset-0 bg-[#CD7F32]/20 flex items-center justify-center">
                                 <Check size={14} className="text-[#CD7F32]" />
                               </div>
                             )}
                           </button>
                         ))}
                      </div>
                    </div>
                  </div>

                  {/* Section Entreprise */}
                  <div>
                    <h2 className="font-display text-xl text-white mb-4 border-b border-[#2E2E2E] pb-2 mt-8">Informations de l'entreprise</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Nom de l'entreprise</label>
                        <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Slogan</label>
                        <input type="text" value={profile.tagline} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Numéro de téléphone</label>
                        <input type="text" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Email</label>
                        <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Adresse</label>
                        <textarea value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} rows={2}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Description de l'entreprise</label>
                        <textarea value={profile.description} onChange={(e) => setProfile({ ...profile, description: e.target.value })} rows={3}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Services proposés (séparés par des virgules)</label>
                        <input type="text" value={Array.isArray(profile.services) ? profile.services.join(", ") : profile.services} 
                          onChange={(e) => setProfile({ ...profile, services: e.target.value as any })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                    </div>
                  </div>

                  {/* Section Statistiques */}
                  <div>
                    <h2 className="font-display text-xl text-white mb-4 border-b border-[#2E2E2E] pb-2 mt-8">Statistiques de l'entreprise</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Année de création</label>
                        <input type="number" value={profile.creation_year} onChange={(e) => setProfile({ ...profile, creation_year: parseInt(e.target.value) })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Nombre total de projets <span className="text-[#CD7F32]">(Automatique)</span></label>
                        <input type="number" value={profile.total_projects} disabled
                          className="w-full bg-[#1E1E1E] border border-[#2E2E2E] text-white/60 font-body text-sm px-3 py-2 cursor-not-allowed opacity-60" />
                        <p className="font-body text-[9px] text-white/30 mt-1">Calculé automatiquement depuis les projets</p>
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Total m² construits <span className="text-[#CD7F32]">(Automatique)</span></label>
                        <input type="text" value={profile.total_square_meters} disabled
                          className="w-full bg-[#1E1E1E] border border-[#2E2E2E] text-white/60 font-body text-sm px-3 py-2 cursor-not-allowed opacity-60" />
                        <p className="font-body text-[9px] text-white/30 mt-1">Calculé automatiquement depuis les projets</p>
                      </div>
                      <div>
                        <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Nombre de collaborateurs</label>
                        <input type="number" value={profile.total_collaborators} onChange={(e) => setProfile({ ...profile, total_collaborators: parseInt(e.target.value) })}
                          className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button onClick={handleSave} disabled={saving}
                      className="flex items-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-6 py-3 hover:bg-[#A65E1E] disabled:opacity-60 transition-colors">
                      {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                      {saving ? "Enregistrement..." : "Enregistrer"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-white/40 text-center py-12">Erreur de chargement du profil.</div>
              )}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
