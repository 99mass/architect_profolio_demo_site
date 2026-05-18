"use client";

import { Menu } from "lucide-react";
import { useSidebar } from "@/lib/sidebar-context";

export function AdminHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  const { toggle } = useSidebar();

  return (
    <header className="h-16 border-b border-[#2E2E2E] px-4 md:px-8 flex items-center justify-between bg-[#111111]">
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="md:hidden text-white/40 hover:text-white transition-colors"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-2xl font-light text-white">{title}</h1>
      </div>
      {action}
    </header>
  );
}
