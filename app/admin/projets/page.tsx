"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Plus, Pencil, Trash2, X, GripVertical, ArrowUpRight, Save, Search, Check, Loader2, FolderOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import AdminSidebar from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { SidebarProvider } from "@/lib/sidebar-context";
import { ProtectedRoute } from "@/components/protected-route";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/lib/supabase/types";

type GalleryItem = { id: string; src: string; name: string };

type Plan = { name: string; images: string[] };

type FormData = {
  title: string;
  category: string;
  year: string;
  location: string;
  area: string;
  description: string;
  long_description: string;
  featured: boolean;
  tags: string;
  images: string[];
  plans: Plan[];
  has_plan: boolean;
  before_after_images: string[];
};

const emptyForm: FormData = {
  title: "", category: "Résidentiel", year: String(new Date().getFullYear()),
  location: "", area: "", description: "", long_description: "",
  featured: false, tags: "", images: [], plans: [], has_plan: false, before_after_images: [],
};

const CATEGORIES = ["Résidentiel", "Commercial", "Industriel", "Rénovation"];

const PLAN_TYPES = [
  "Plan de masse",
  "Plan RDC",
  "Plan étages",
  "Plan toiture",
  "Plan de façade",
  "Plan de coupe",
  "Plan de fondation",
  "Plan d'armature",
  "Plan d'implantation",
  "Plan d'électricité",
  "Plan de plomberie",
  "Plan d'escalier",
  "Plan de détail",
  "Plan 3D/Perspective",
  "Plan d'accessibilité",
  "Plan de dimensionnement",
];

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [search, setSearch] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [error, setError] = useState("");
  const [selectedPlanIdx, setSelectedPlanIdx] = useState<number | null>(null);
  const [newPlanName, setNewPlanName] = useState("");

  const supabase = createClient();

  useEffect(() => {
    loadProjects();
    loadGallery();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setProjects((data as Project[]) || []);
    setLoading(false);
  };

  const loadGallery = async () => {
    const { data } = await supabase.storage.from("project-images").list("", { limit: 100 });
    if (data) {
      const items: GalleryItem[] = data
        .filter((f) => {
          // Exclure les images de profil et logo
          const fileName = f.name.toLowerCase();
          return f.name !== ".emptyFolderPlaceholder" &&
                 !fileName.includes("profil") &&
                 !fileName.includes("profile") &&
                 !fileName.includes("logo") &&
                 !fileName.includes("cheikh");
        })
        .map((file) => {
          const { data: urlData } = supabase.storage.from("project-images").getPublicUrl(file.name);
          return { id: file.id || file.name, src: urlData.publicUrl, name: file.name };
        });
      setGallery(items);
    }
  };

  const filtered = projects.filter(
    (p) => p.title.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditingId(null); setFormData(emptyForm); setSelectedPlanIdx(null); setNewPlanName(""); setError(""); setShowForm(true); };
  const openEdit = (p: Project) => {
    setEditingId(p.id);
    setFormData({
      title: p.title, category: p.category, year: String(p.year),
      location: p.location, area: p.area, description: p.description,
      long_description: p.long_description || "", featured: p.featured,
      tags: (p.tags || []).join(", "),
      images: p.images || [],
      plans: (p as any).plans || [],
      has_plan: p.has_plan || false,
      before_after_images: (p as any).before_after_images || [],
    });
    setSelectedPlanIdx(null);
    setNewPlanName("");
    setError("");
    setShowForm(true);
  };

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/\s+/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]/g, "");

  const handleSave = async () => {
    if (!formData.title.trim()) { setError("Le titre est requis."); return; }
    setSaving(true);
    setError("");

    const payload = {
      title: formData.title,
      slug: generateSlug(formData.title),
      category: formData.category,
      year: parseInt(formData.year),
      location: formData.location,
      area: formData.area,
      description: formData.description,
      long_description: formData.long_description,
      featured: formData.featured,
      tags: formData.tags.split(",").map((t) => t.trim()).filter(Boolean),
      images: formData.images,
      cover_image: formData.images[0] || "",
      plans: formData.plans,
      has_plan: formData.has_plan,
      before_after_images: formData.before_after_images,
    };

    if (editingId) {
      const { error: err } = await supabase.from("projects").update(payload).eq("id", editingId);
      if (err) { setError(err.message); setSaving(false); return; }
    } else {
      const { error: err } = await supabase.from("projects").insert(payload);
      if (err) { setError(err.message); setSaving(false); return; }
    }

    await loadProjects();
    setSaving(false);
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("projects").delete().eq("id", id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#111111]">
          <AdminSidebar />
          <div className="md:ml-64 h-screen overflow-auto">
            <AdminHeader
              title="Projets"
              action={
                <button onClick={openAdd} className="hidden md:flex items-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-4 py-2 hover:bg-[#A65E1E] transition-colors">
                  <Plus size={14} /> Nouveau projet
                </button>
              }
            />

            <main className="p-4 md:p-8">
              <div className="md:hidden flex gap-3 mb-6">
                <button onClick={openAdd} className="flex-1 flex items-center justify-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-4 py-2 hover:bg-[#A65E1E] transition-colors">
                  <Plus size={14} /> Nouveau
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 hover:border-[#CD7F32]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <FolderOpen size={16} className="text-white/30" />
                    <span className="font-body text-[10px] tracking-[0.15em] uppercase text-white/20">Total</span>
                  </div>
                  <p className="font-display text-4xl font-light text-[#CD7F32]">{loading ? '...' : projects.length}</p>
                  <p className="font-body text-xs text-white/30 mt-2">Projets dans la base</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 hover:border-[#CD7F32]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <FolderOpen size={16} className="text-white/30" />
                    <span className="font-body text-[10px] tracking-[0.15em] uppercase text-white/20">À la une</span>
                  </div>
                  <p className="font-display text-4xl font-light text-[#CD7F32]">{loading ? '...' : projects.filter(p => p.featured).length}</p>
                  <p className="font-body text-xs text-white/30 mt-2">Mis en avant</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 hover:border-[#CD7F32]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <FolderOpen size={16} className="text-white/30" />
                    <span className="font-body text-[10px] tracking-[0.15em] uppercase text-white/20">Résidentiel</span>
                  </div>
                  <p className="font-display text-4xl font-light text-[#CD7F32]">{loading ? '...' : projects.filter(p => p.category === 'Résidentiel').length}</p>
                  <p className="font-body text-xs text-white/30 mt-2">Projets</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24 }}
                  className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 hover:border-[#CD7F32]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <FolderOpen size={16} className="text-white/30" />
                    <span className="font-body text-[10px] tracking-[0.15em] uppercase text-white/20">Avec plans</span>
                  </div>
                  <p className="font-display text-4xl font-light text-[#CD7F32]">{loading ? '...' : projects.filter(p => p.has_plan).length}</p>
                  <p className="font-body text-xs text-white/30 mt-2">Projets</p>
                </motion.div>
              </div>

              {/* Search */}
              <div className="relative mb-6 max-w-sm">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text" placeholder="Rechercher..." value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#1E1E1E] border border-[#2E2E2E] text-white/80 placeholder-white/20 font-body text-sm pl-10 pr-4 py-3 focus:outline-none focus:border-[#CD7F32] transition-colors"
                />
              </div>

              {/* Table */}
              <div className="bg-[#1E1E1E] border border-[#2E2E2E]">
                <div className="hidden md:grid grid-cols-12 px-6 py-3 border-b border-[#2E2E2E]">
                  <div className="col-span-1" />
                  <p className="col-span-4 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">Titre</p>
                  <p className="col-span-2 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">Catégorie</p>
                  <p className="col-span-1 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">Année</p>
                  <p className="col-span-2 font-body text-[10px] tracking-[0.2em] uppercase text-white/30">Statut</p>
                  <p className="col-span-2 font-body text-[10px] tracking-[0.2em] uppercase text-white/30 text-right">Actions</p>
                </div>

                {loading ? (
                  <div className="py-16 flex items-center justify-center">
                    <Loader2 size={24} className="text-[#CD7F32] animate-spin" />
                  </div>
                ) : (
                  <Reorder.Group axis="y" values={filtered} onReorder={setProjects} className="divide-y divide-[#2E2E2E]">
                    {filtered.map((project) => (
                      <Reorder.Item key={project.id} value={project} className="hidden md:grid grid-cols-12 px-6 py-4 hover:bg-white/2 group items-center cursor-grab active:cursor-grabbing">
                        <div className="col-span-1"><GripVertical size={14} className="text-white/20 group-hover:text-white/40" /></div>
                        <div className="col-span-4 flex items-center gap-3">
                          <div className="w-8 h-8 overflow-hidden bg-[#2E2E2E] flex-shrink-0">
                            {project.cover_image && (
                              <Image src={project.cover_image} alt="" width={32} height={32} className="w-full h-full object-cover opacity-50 group-hover:opacity-80" />
                            )}
                          </div>
                          <p className="font-body text-sm text-white/80 truncate">{project.title}</p>
                        </div>
                        <p className="col-span-2 font-body text-xs text-white/40">{project.category}</p>
                        <p className="col-span-1 font-body text-xs text-white/40">{project.year}</p>
                        <div className="col-span-2">
                          <span className={`font-body text-[10px] px-2 py-0.5 ${project.featured ? "bg-[#CD7F32]/20 text-[#CD7F32]" : "bg-white/5 text-white/30"}`}>
                            {project.featured ? "À la une" : "Standard"}
                          </span>
                        </div>
                        <div className="col-span-2 flex items-center justify-end gap-2">
                          <Link href={`/projets/${project.slug}`} target="_blank" className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-[#CD7F32]" aria-label="Voir">
                            <ArrowUpRight size={13} />
                          </Link>
                          <button onClick={() => openEdit(project)} className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-white" aria-label="Éditer">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteConfirm(project.id)} className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-red-400" aria-label="Supprimer">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                )}

                {/* Mobile */}
                <div className="md:hidden divide-y divide-[#2E2E2E]">
                  {filtered.map((project) => (
                    <div key={project.id} className="p-4 hover:bg-white/5">
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-12 h-9 bg-[#2E2E2E] overflow-hidden flex-shrink-0">
                          {project.cover_image && <Image src={project.cover_image} alt="" width={48} height={36} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-body text-sm text-white truncate">{project.title}</h3>
                          <p className="font-body text-xs text-white/40">{project.category} • {project.year}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`font-body text-xs px-2 py-1 ${project.featured ? "bg-[#CD7F32]/20 text-[#CD7F32]" : "bg-white/5 text-white/30"}`}>
                          {project.featured ? "À la une" : "Standard"}
                        </span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(project)} className="px-2 py-1.5 text-xs text-white/40 hover:text-white">Éditer</button>
                          <button onClick={() => setDeleteConfirm(project.id)} className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {!loading && filtered.length === 0 && (
                  <div className="py-16 text-center">
                    <p className="font-body text-sm text-white/30">Aucun projet trouvé</p>
                  </div>
                )}
              </div>

              {/* Form Modal */}
              <AnimatePresence>
                {showForm && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
                    onClick={() => setShowForm(false)}
                  >
                    <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }}
                      className="bg-[#1E1E1E] border border-[#2E2E2E] w-full max-w-2xl lg:max-w-6xl h-[calc(100vh-40px)] md:h-[calc(100vh-80px)] flex flex-col"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between p-3 md:p-6 border-b border-[#2E2E2E] flex-shrink-0">
                        <h2 className="font-display text-xl md:text-2xl font-light text-white">
                          {editingId ? "Modifier le projet" : "Nouveau projet"}
                        </h2>
                        <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white">
                          <X size={18} />
                        </button>
                      </div>

                      <div className="flex flex-col lg:flex-row flex-1 min-h-0">
                        {/* Left — form fields */}
                        <div className="flex-1 overflow-y-auto p-3 md:p-6 space-y-3 md:space-y-4 lg:border-r border-[#2E2E2E]">
                          {error && (
                            <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 text-sm">
                              {error}
                            </div>
                          )}

                          <div>
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Titre *</label>
                            <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                              className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]"
                              placeholder="Nom du projet" />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Catégorie</label>
                              <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]">
                                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Année</label>
                              <input type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]" />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Lieu</label>
                              <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]"
                                placeholder="Dakar, Sénégal" />
                            </div>
                            <div>
                              <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Surface</label>
                              <input type="text" value={formData.area} onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]"
                                placeholder="250 m²" />
                            </div>
                          </div>

                          <div>
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Description courte</label>
                            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                              rows={2} className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32] resize-none"
                              placeholder="Résumé du projet..." />
                          </div>

                          <div>
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Description longue</label>
                            <textarea value={formData.long_description} onChange={(e) => setFormData({ ...formData, long_description: e.target.value })}
                              rows={4} className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32] resize-none"
                              placeholder="Description complète..." />
                          </div>

                          <div>
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2 block">Tags (séparés par virgule)</label>
                            <input type="text" value={formData.tags} onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                              className="w-full bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-sm px-3 py-2 focus:outline-none focus:border-[#CD7F32]"
                              placeholder="Béton armé, Piscine, R+2" />
                          </div>

                          <label className="flex items-center gap-3 cursor-pointer">
                            <div onClick={() => setFormData({ ...formData, featured: !formData.featured })}
                              className={`w-8 h-4 flex items-center transition-colors ${formData.featured ? "bg-[#CD7F32]" : "bg-[#3E3E3E]"}`}>
                              <motion.div animate={{ x: formData.featured ? 16 : 2 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="w-3 h-3 bg-white" />
                            </div>
                            <span className="font-body text-sm text-white/60">Mettre à la une</span>
                          </label>
                        </div>

                        {/* Right — image picker */}
                        <div className="lg:w-80 bg-[#0F0F0F] overflow-y-auto p-3 md:p-6 space-y-6 flex-shrink-0 border-t lg:border-t-0 border-[#2E2E2E] max-h-64 md:max-h-none">
                          {/* Images du projet */}
                          <div>
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3 block">Images du projet</label>
                            {gallery.length === 0 ? (
                              <p className="text-xs text-white/30">Aucune image. Uploadez d&apos;abord dans{" "}
                                <Link href="/admin/medias" className="text-[#CD7F32]">Médias</Link>.
                              </p>
                            ) : (
                              <>
                                {formData.images.length > 0 && (
                                  <div>
                                    <p className="font-body text-[10px] text-white/40 mb-2">Image de couverture</p>
                                    <div className="relative overflow-hidden bg-[#2E2E2E] h-28">
                                      <img src={formData.images[0]} alt="cover" className="w-full h-full object-cover" />
                                    </div>
                                  </div>
                                )}
                                <div>
                                  <p className="font-body text-[10px] text-white/40 mb-2">Sélectionner les images</p>
                                  <div className="grid grid-cols-2 gap-2">
                                    {gallery.map((img) => (
                                      <button key={img.id} type="button"
                                        onClick={() => {
                                          if (formData.images.includes(img.src)) {
                                            setFormData({ ...formData, images: formData.images.filter((i) => i !== img.src) });
                                          } else {
                                            setFormData({ ...formData, images: [...formData.images, img.src] });
                                          }
                                        }}
                                        className={`relative overflow-hidden border-2 transition-all h-16 ${formData.images.includes(img.src) ? "border-[#CD7F32]" : "border-[#2E2E2E]"}`}
                                      >
                                        <img src={img.src} alt={img.name} className="w-full h-full object-cover" />
                                        {formData.images.includes(img.src) && (
                                          <div className="absolute inset-0 bg-[#CD7F32]/20 flex items-center justify-center">
                                            <Check size={14} className="text-[#CD7F32]" />
                                          </div>
                                        )}
                                        {formData.images[0] === img.src && (
                                          <div className="absolute top-0.5 right-0.5 bg-[#CD7F32] text-white px-1 text-[7px] font-bold">COVER</div>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Avant / Après */}
                          <div className="border-t border-[#2E2E2E] pt-4">
                            <label className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3 block">Images Avant/Après</label>
                            <p className="text-xs text-white/40 mb-2">(Sélectionnez 2 images: avant et après)</p>
                            <div className="grid grid-cols-2 gap-2">
                              {gallery.map((img) => (
                                <button key={`before-after-${img.id}`} type="button"
                                  onClick={() => {
                                    if (formData.before_after_images.includes(img.src)) {
                                      setFormData({ ...formData, before_after_images: formData.before_after_images.filter((i) => i !== img.src) });
                                    } else if (formData.before_after_images.length < 2) {
                                      setFormData({ ...formData, before_after_images: [...formData.before_after_images, img.src] });
                                    }
                                  }}
                                  className={`relative overflow-hidden border-2 transition-all h-16 ${formData.before_after_images.includes(img.src) ? "border-[#CD7F32]" : "border-[#2E2E2E]"}`}
                                  disabled={formData.before_after_images.length >= 2 && !formData.before_after_images.includes(img.src)}
                                >
                                  <img src={img.src} alt={img.name} className="w-full h-full object-cover opacity-80" />
                                  {formData.before_after_images.includes(img.src) && (
                                    <div className="absolute inset-0 bg-[#CD7F32]/20 flex items-center justify-center">
                                      <span className="text-white text-[10px] font-bold">{formData.before_after_images.indexOf(img.src) === 0 ? "AVANT" : "APRÈS"}</span>
                                    </div>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Plans */}
                          <div className="border-t border-[#2E2E2E] pt-4">
                            <label className="flex items-center gap-3 cursor-pointer mb-3">
                              <div onClick={() => setFormData({ ...formData, has_plan: !formData.has_plan })}
                                className={`w-6 h-4 flex items-center transition-colors ${formData.has_plan ? "bg-[#CD7F32]" : "bg-[#3E3E3E]"}`}>
                                <motion.div animate={{ x: formData.has_plan ? 12 : 2 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="w-3 h-3 bg-white" />
                              </div>
                              <span className="font-body text-[10px] tracking-[0.2em] uppercase text-white/40">Ajouter les plans</span>
                            </label>
                            {formData.has_plan && (
                              <div className="space-y-3">
                                {/* Sélectionner ou ajouter un plan */}
                                <div className="flex gap-2">
                                  <select
                                    value={newPlanName}
                                    onChange={(e) => setNewPlanName(e.target.value)}
                                    className="flex-1 bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-xs px-2 py-1.5 focus:outline-none focus:border-[#CD7F32]"
                                  >
                                    <option value="">-- Sélectionner un plan --</option>
                                    {PLAN_TYPES.filter((type) => !formData.plans.some((p) => p.name === type)).map((type) => (
                                      <option key={type} value={type}>
                                        {type}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (newPlanName.trim() && !formData.plans.some((p) => p.name === newPlanName)) {
                                        setFormData({
                                          ...formData,
                                          plans: [...formData.plans, { name: newPlanName, images: [] }],
                                        });
                                        setNewPlanName("");
                                        setSelectedPlanIdx(formData.plans.length);
                                      }
                                    }}
                                    className="bg-[#CD7F32] text-white font-body text-[10px] px-3 py-1.5 hover:bg-[#A65E1E] transition-colors whitespace-nowrap"
                                  >
                                    + Ajouter
                                  </button>
                                </div>

                                {/* Input pour plan personnalisé */}
                                <div>
                                  <p className="text-[10px] text-white/40 mb-1">Ou créer un plan personnalisé:</p>
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      placeholder="Nom personnalisé (ex: Plan spécial)"
                                      className="flex-1 bg-[#2E2E2E] border border-[#3E3E3E] text-white font-body text-xs px-2 py-1.5 focus:outline-none focus:border-[#CD7F32]"
                                      id="customPlanInput"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const input = document.getElementById("customPlanInput") as HTMLInputElement;
                                        const customName = input?.value.trim();
                                        if (customName && !formData.plans.some((p) => p.name === customName)) {
                                          setFormData({
                                            ...formData,
                                            plans: [...formData.plans, { name: customName, images: [] }],
                                          });
                                          if (input) input.value = "";
                                          setSelectedPlanIdx(formData.plans.length);
                                        }
                                      }}
                                      className="bg-[#3E3E3E] text-white font-body text-[10px] px-3 py-1.5 hover:bg-[#4E4E4E] transition-colors whitespace-nowrap"
                                    >
                                      + Créer
                                    </button>
                                  </div>
                                </div>

                                {/* Liste des plans */}
                                {formData.plans.length > 0 && (
                                  <div className="space-y-2">
                                    {formData.plans.map((plan, idx) => (
                                      <div
                                        key={idx}
                                        onClick={() => setSelectedPlanIdx(selectedPlanIdx === idx ? null : idx)}
                                        className={`w-full cursor-pointer text-left flex items-center justify-between px-3 py-2 border transition-colors ${
                                          selectedPlanIdx === idx
                                            ? "border-[#CD7F32] bg-[#CD7F32]/10 text-[#CD7F32]"
                                            : "border-[#2E2E2E] bg-[#2E2E2E]/30 text-white/60 hover:text-white"
                                        }`}
                                      >
                                        <span className="font-body text-xs font-medium">{plan.name}</span>
                                        <div className="flex items-center gap-2">
                                          <span className="text-[10px] text-white/40">{plan.images.length} img</span>
                                          <div
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setFormData({
                                                ...formData,
                                                plans: formData.plans.filter((_, i) => i !== idx),
                                              });
                                              if (selectedPlanIdx === idx) setSelectedPlanIdx(null);
                                            }}
                                            className="text-white/20 hover:text-red-400 text-xs cursor-pointer"
                                          >
                                            ✕
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Sélecteur d'images pour le plan sélectionné */}
                                {selectedPlanIdx !== null && (
                                  <div className="border border-[#2E2E2E] p-2 space-y-2">
                                    <p className="text-xs text-white/40 font-medium">Images pour: <span className="text-[#CD7F32]">{formData.plans[selectedPlanIdx].name}</span></p>
                                    <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
                                      {gallery.map((img) => {
                                        const isSelected = formData.plans[selectedPlanIdx].images.includes(img.src);
                                        return (
                                          <button
                                            key={`plan-img-${selectedPlanIdx}-${img.id}`}
                                            type="button"
                                            onClick={() => {
                                              const updatedPlans = [...formData.plans];
                                              if (isSelected) {
                                                updatedPlans[selectedPlanIdx].images = updatedPlans[selectedPlanIdx].images.filter((i) => i !== img.src);
                                              } else {
                                                updatedPlans[selectedPlanIdx].images.push(img.src);
                                              }
                                              setFormData({ ...formData, plans: updatedPlans });
                                            }}
                                            className={`relative overflow-hidden border-2 transition-all h-20 ${
                                              isSelected ? "border-[#CD7F32]" : "border-[#2E2E2E]"
                                            }`}
                                            title={img.name}
                                          >
                                            <img src={img.src} alt={img.name} className="w-full h-full object-cover" />
                                            {isSelected && (
                                              <div className="absolute inset-0 bg-[#CD7F32]/20 flex items-center justify-center">
                                                <Check size={14} className="text-[#CD7F32]" />
                                              </div>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-end gap-3 p-3 md:p-6 border-t border-[#2E2E2E] flex-shrink-0 bg-[#0F0F0F]">
                        <button onClick={() => setShowForm(false)} className="font-body text-sm text-white/40 hover:text-white px-4 py-2">
                          Annuler
                        </button>
                        <button onClick={handleSave} disabled={saving}
                          className="flex items-center gap-2 bg-[#CD7F32] text-white font-body text-xs tracking-[0.15em] uppercase px-6 py-3 hover:bg-[#A65E1E] disabled:opacity-60 transition-colors">
                          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                          {saving ? "Enregistrement..." : "Enregistrer"}
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Delete confirm */}
              <AnimatePresence>
                {deleteConfirm && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6"
                    onClick={() => setDeleteConfirm(null)}
                  >
                    <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
                      className="bg-[#1E1E1E] border border-[#2E2E2E] p-8 max-w-sm w-full text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="font-display text-2xl font-light text-white mb-3">Supprimer ?</p>
                      <p className="font-body text-sm text-white/40 mb-8">Cette action est irréversible.</p>
                      <div className="flex items-center justify-center gap-4">
                        <button onClick={() => setDeleteConfirm(null)} className="font-body text-sm text-white/40 hover:text-white">Annuler</button>
                        <button onClick={() => handleDelete(deleteConfirm)} className="bg-red-500/20 text-red-400 font-body text-xs tracking-[0.15em] uppercase px-6 py-3 hover:bg-red-500/30">
                          Supprimer
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
