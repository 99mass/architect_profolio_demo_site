"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { UploadCloud, X, Check, GripVertical, Image as ImageIcon, Film, Trash2, AlertCircle } from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { SidebarProvider } from "@/lib/sidebar-context";
import { ProtectedRoute } from "@/components/protected-route";
import { createClient } from "@/lib/supabase/client";

type UploadFile = {
  id: string;
  name: string;
  size: string;
  type: "image" | "video";
  progress: number;
  done: boolean;
  error?: string;
  preview?: string;
  publicUrl?: string;
};

type GalleryItem = {
  id: string;
  src: string;
  name: string;
};

export default function AdminMediasPage() {
  const [uploads, setUploads] = useState<UploadFile[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Load gallery from Supabase Storage
  useEffect(() => {
    loadGallery();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadGallery = async () => {
    setLoadingGallery(true);
    const { data, error } = await supabase.storage
      .from("project-images")
      .list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

    if (error) {
      console.error("Storage list error:", error.message);
      setLoadingGallery(false);
      return;
    }

    const items: GalleryItem[] = (data || [])
      .filter((f) => f.name !== ".emptyFolderPlaceholder")
      .map((file) => {
        const { data: urlData } = supabase.storage
          .from("project-images")
          .getPublicUrl(file.name);
        return { id: file.id || file.name, src: urlData.publicUrl, name: file.name };
      });

    setGallery(items);
    setLoadingGallery(false);
  };

  const uploadFiles = useCallback(async (files: File[]) => {
    const newUploads: UploadFile[] = files.map((file) => ({
      id: Date.now().toString() + Math.random(),
      name: file.name,
      size: `${(file.size / 1024).toFixed(0)} KB`,
      type: file.type.startsWith("video") ? "video" : "image",
      progress: 0,
      done: false,
      preview: file.type.startsWith("image") ? URL.createObjectURL(file) : undefined,
    }));

    setUploads((prev) => [...prev, ...newUploads]);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const upload = newUploads[i];
      const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;

      // Simulate progress
      let prog = 0;
      const interval = setInterval(() => {
        prog += 20;
        if (prog < 80) {
          setUploads((prev) => prev.map((u) => u.id === upload.id ? { ...u, progress: prog } : u));
        }
      }, 150);

      const { data, error } = await supabase.storage
        .from("project-images")
        .upload(fileName, file, { upsert: false });

      clearInterval(interval);

      if (error) {
        setUploads((prev) =>
          prev.map((u) => u.id === upload.id ? { ...u, progress: 100, done: true, error: error.message } : u)
        );
      } else {
        const { data: urlData } = supabase.storage.from("project-images").getPublicUrl(data.path);
        setUploads((prev) =>
          prev.map((u) => u.id === upload.id ? { ...u, progress: 100, done: true, publicUrl: urlData.publicUrl } : u)
        );
        // Add to gallery
        const newItem: GalleryItem = { id: data.path, src: urlData.publicUrl, name: fileName };
        setGallery((prev) => [newItem, ...prev]);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) uploadFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) uploadFiles(files);
  };

  const removeGalleryItem = async (item: GalleryItem) => {
    const { error } = await supabase.storage.from("project-images").remove([item.name]);
    if (!error) {
      setGallery((prev) => prev.filter((g) => g.id !== item.id));
    }
  };

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen bg-[#111111]">
          <AdminSidebar />
          <div className="md:ml-64 h-screen overflow-auto">
            <AdminHeader title="Médias" />
            <main className="p-4 md:p-8 space-y-8">
              {/* Dropzone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => inputRef.current?.click()}
                className={`border-2 border-dashed transition-colors duration-300 cursor-pointer p-16 flex flex-col items-center justify-center gap-4 ${
                  dragOver ? "border-[#CD7F32] bg-[#CD7F32]/5" : "border-[#2E2E2E] hover:border-[#CD7F32]/50 bg-[#1E1E1E]"
                }`}
              >
                <input ref={inputRef} type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleFileInput} />
                <motion.div animate={{ y: dragOver ? -8 : 0 }} transition={{ type: "spring", stiffness: 300 }}>
                  <UploadCloud size={40} className={`transition-colors ${dragOver ? "text-[#CD7F32]" : "text-white/20"}`} />
                </motion.div>
                <div className="text-center">
                  <p className="font-body text-sm text-white/60">
                    Glissez vos fichiers ici ou{" "}
                    <span className="text-[#CD7F32] underline underline-offset-2">parcourir</span>
                  </p>
                  <p className="font-body text-xs text-white/25 mt-1">JPG, PNG, WebP, MP4 — Max 50 MB</p>
                </div>
              </div>

              {/* Upload queue */}
              <AnimatePresence>
                {uploads.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#1E1E1E] border border-[#2E2E2E]">
                    <div className="px-6 py-4 border-b border-[#2E2E2E] flex items-center justify-between">
                      <h2 className="font-body text-xs tracking-[0.2em] uppercase text-white/60">
                        Transferts ({uploads.filter((u) => !u.done).length} en cours)
                      </h2>
                      <button onClick={() => setUploads([])} className="font-body text-xs text-white/30 hover:text-white transition-colors">
                        Effacer
                      </button>
                    </div>
                    <div className="divide-y divide-[#2E2E2E]">
                      {uploads.map((upload) => (
                        <motion.div key={upload.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="px-6 py-4 flex items-center gap-4">
                          <div className="w-8 h-8 bg-[#2E2E2E] flex items-center justify-center flex-shrink-0">
                            {upload.type === "image" ? <ImageIcon size={14} className="text-[#CD7F32]" /> : <Film size={14} className="text-[#CD7F32]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-body text-sm text-white/80 truncate">{upload.name}</p>
                              <span className="font-body text-xs text-white/30 ml-4 flex-shrink-0">{upload.size}</span>
                            </div>
                            <div className="h-0.5 bg-[#2E2E2E] overflow-hidden">
                              <motion.div
                                animate={{ width: `${upload.progress}%` }}
                                className={`h-full transition-colors ${upload.error ? "bg-red-500" : upload.done ? "bg-green-500" : "bg-[#CD7F32]"}`}
                              />
                            </div>
                            <p className="font-body text-[10px] text-white/25 mt-1">
                              {upload.error ? upload.error : upload.done ? "Terminé ✓" : `${Math.round(upload.progress)}%`}
                            </p>
                          </div>
                          {upload.error ? (
                            <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                          ) : upload.done ? (
                            <Check size={14} className="text-green-500 flex-shrink-0" />
                          ) : (
                            <button onClick={() => setUploads((prev) => prev.filter((u) => u.id !== upload.id))} className="text-white/20 hover:text-white flex-shrink-0">
                              <X size={14} />
                            </button>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Gallery */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-body text-xs tracking-[0.2em] uppercase text-white/60">
                    Galerie Supabase ({gallery.length} fichiers)
                  </h2>
                  <button onClick={loadGallery} className="font-body text-xs text-white/30 hover:text-[#CD7F32] transition-colors">
                    Actualiser
                  </button>
                </div>
                {loadingGallery ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="aspect-square bg-[#1E1E1E] animate-pulse" />
                    ))}
                  </div>
                ) : gallery.length === 0 ? (
                  <div className="bg-[#1E1E1E] border border-[#2E2E2E] py-16 text-center">
                    <p className="font-body text-sm text-white/30">Aucun fichier. Uploadez des images ci-dessus.</p>
                  </div>
                ) : (
                  <Reorder.Group axis="y" values={gallery} onReorder={setGallery} className="space-y-2">
                    {gallery.map((item) => (
                      <Reorder.Item
                        key={item.id}
                        value={item}
                        className="bg-[#1E1E1E] border border-[#2E2E2E] flex items-center gap-4 px-4 py-3 cursor-grab active:cursor-grabbing hover:border-[#CD7F32]/30 transition-colors group"
                      >
                        <GripVertical size={14} className="text-white/20 group-hover:text-white/40 flex-shrink-0" />
                        <div className="w-12 h-9 bg-[#2E2E2E] overflow-hidden flex-shrink-0">
                          <img src={item.src} alt={item.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-90 transition-opacity" />
                        </div>
                        <p className="font-body text-sm text-white/60 flex-1 truncate">{item.name}</p>
                        <button
                          onClick={() => removeGalleryItem(item)}
                          className="text-white/20 hover:text-red-400 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                          aria-label="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                )}
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
