"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import OptimizedImage from "@/components/optimized-image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

const navLinks = [
  { label: "Réalisations", href: "/projets" },
  { label: "Services", href: "/services" },
  { label: "À Propos", href: "/a-propos" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [phone, setPhone] = useState("+221 70 949 85 62");
  const [address, setAddress] = useState("Dakar, Sénégal");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);

    const fetchCompanyData = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('company_profile').select('phone, address').eq('id', 1).single();
      if (data) {
        if (data.phone) setPhone(data.phone);
        if (data.address) {
          // Format the address for the navbar (e.g. keep only the first line or city)
          const shortAddress = data.address.split('\n')[0].trim();
          setAddress(shortAddress);
        }
      }
    };
    fetchCompanyData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#FAFAF8]/95 backdrop-blur-md shadow-sm"
            : "bg-transparent"
        }`}
      >
        {/* Top bar with contact */}
        <div
          className={`hidden lg:block border-b transition-all duration-500 ${
            scrolled
              ? "border-[#D4CFC6] bg-[#F0EDE8]/50"
              : "border-white/10 bg-[#1C1C1C]/30"
          }`}
        >
          <div className="max-w-screen-2xl mx-auto px-8 h-8 flex items-center justify-end gap-6">
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className={`flex items-center gap-2 text-xs font-medium transition-colors ${
                scrolled
                  ? "text-[#6B6560] hover:text-[#B87333]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Phone size={12} />
              {phone}
            </a>
            <span
              className={`text-xs ${scrolled ? "text-[#6B6560]" : "text-white/50"}`}
            >
              |
            </span>
            <span
              className={`text-xs ${scrolled ? "text-[#6B6560]" : "text-white/70"}`}
            >
              {address}
            </span>
          </div>
        </div>

        <div className="max-w-screen-2xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="relative ">
            <OptimizedImage
              src="/images/logo_remove_bg.png"
              alt="Rassoul Bat BTP"
              width={160}
              height={56}
              className={`object-contain object-left transition-all duration-300 ${
                scrolled ? "" : "brightness-0 invert"
              }`}
              priority
              sizes="160px"
              quality={85}
              placeholderColor="transparent"
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-5 py-2 font-medium text-sm tracking-wide transition-colors duration-300 ${
                  pathname === link.href
                    ? scrolled
                      ? "text-[#B87333]"
                      : "text-[#CD9B6D]"
                    : scrolled
                      ? "text-[#1C1C1C] hover:text-[#B87333]"
                      : "text-white hover:text-[#CD9B6D]"
                }`}
              >
                {link.label}
                {pathname === link.href && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute bottom-0 left-5 right-5 h-0.5 bg-[#B87333]"
                    transition={{ duration: 0.3 }}
                  />
                )}
              </Link>
            ))}
            <Link
              href="/contact"
              className={`ml-4 px-6 py-2.5 font-semibold text-sm tracking-wide transition-all duration-300 ${
                scrolled
                  ? "bg-[#B87333] text-white hover:bg-[#8B5A2B]"
                  : "bg-[#B87333] text-white hover:bg-[#CD9B6D]"
              }`}
            >
              Devis Gratuit
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`lg:hidden w-12 h-12 flex items-center justify-center transition-colors ${
              scrolled ? "text-[#1C1C1C]" : "text-white"
            }`}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-[#1C1C1C] flex flex-col"
          >
            {/* Close button area */}
            <div className="h-20 flex items-center justify-end px-6">
              <button
                onClick={() => setMenuOpen(false)}
                className="w-12 h-12 flex items-center justify-center text-white"
                aria-label="Fermer le menu"
              >
                <X size={24} />
              </button>
            </div>

            {/* Nav links */}
            <div className="flex-1 flex flex-col items-center justify-center gap-6">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`font-display text-4xl font-bold tracking-tight transition-colors ${
                      pathname === link.href
                        ? "text-[#B87333]"
                        : "text-white hover:text-[#CD9B6D]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Bottom contact */}
            <div className="p-8 border-t border-white/10">
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="flex items-center justify-center gap-3 text-[#B87333] font-semibold"
              >
                <Phone size={20} />
                {phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
