"use client";

import Link from "next/link";
import OptimizedImage from "@/components/optimized-image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  ImagePlus,
  Settings,
  Mail as MailIcon,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useSidebar } from "@/lib/sidebar-context";
import { motion } from "framer-motion";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
  { icon: FolderOpen, label: "Projets", href: "/admin/projets" },
  { icon: ImagePlus, label: "Médias", href: "/admin/medias" },
  { icon: MailIcon, label: "Demandes", href: "/admin/demandes" },
  { icon: Settings, label: "Paramètres", href: "/admin/parametres" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { isOpen, close } = useSidebar();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const res = await fetch('/api/admin/quote-requests');
        const json = await res.json();
        if (res.ok && json.data) {
          const newCount = json.data.filter((r: any) => r.status === 'new').length;
          setUnreadCount(newCount);
        }
      } catch (err) {
        console.error('Error fetching quote requests:', err);
      }
    };

    fetchUnreadCount();
    // Refresh every 30 seconds to check for new requests
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/admin");
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="px-6 py-6 border-b border-[#2A2A2A] shrink-0">
        <OptimizedImage
          src="/images/logo_remove_bg.png"
          alt="Rassoul Bat BTP"
          width={140}
          height={50}
          className="h-10 w-auto brightness-0 invert"
          sizes="140px"
          quality={80}
          placeholderColor="transparent"
        />
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/20 mt-3">
          Administration
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 overflow-hidden">
        <div className="space-y-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const isDemandes = item.label === "Demandes";
            const hasUnread = isDemandes && unreadCount > 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={`relative flex items-center justify-between px-4 py-3 text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "bg-[#B87333]/10 text-[#B87333] border-l-2 border-[#B87333]"
                    : "text-white/50 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon size={16} />
                  <span>{item.label}</span>
                  {hasUnread && (
                    <span className={`inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-red-500 text-white ${hasUnread ? 'animate-pulse-blink' : ''}`}>
                      {unreadCount}
                    </span>
                  )}
                </div>
                <ChevronRight
                  size={14}
                  className={`transition-opacity ${active ? "opacity-100" : "opacity-0 group-hover:opacity-40"}`}
                />
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User */}
      <div className="px-4 py-5 border-t border-[#2A2A2A] shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-[#B87333] flex items-center justify-center font-display text-white text-sm font-bold">
            R
          </div>
          <div>
            <p className="text-sm text-white font-medium">Rassoul Bat</p>
            <p className="text-[10px] text-white/30">Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition-colors"
        >
          <LogOut size={14} />
          Déconnexion
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:fixed md:flex md:flex-col left-0 top-0 w-64 h-screen bg-[#0F0F0F] border-r border-[#2A2A2A] overflow-hidden z-50">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className={`fixed inset-0 bg-black/50 md:hidden z-40 ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        onClick={close}
      />

      {/* Mobile sidebar */}
      <motion.aside
        initial={{ x: "-100%" }}
        animate={{ x: isOpen ? "0%" : "-100%" }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed left-0 top-0 w-64 h-screen bg-[#0F0F0F] border-r border-[#2A2A2A] md:hidden flex flex-col overflow-hidden z-50"
      >
        {/* Close button */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-[#2A2A2A] shrink-0">
          <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-white/40">
            Menu
          </h2>
          <button
            onClick={close}
            className="text-white/40 hover:text-white transition-colors"
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>
        {sidebarContent}
      </motion.aside>
    </>
  );
}
