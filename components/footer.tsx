"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import OptimizedImage from "@/components/optimized-image";
import { Phone, Mail, MapPin, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const footerLinks = [
  {
    title: "Navigation",
    links: [
      { label: "Accueil", href: "/" },
      { label: "Réalisations", href: "/projets" },
      { label: "Services", href: "/services" },
      { label: "À Propos", href: "/a-propos" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Construction Neuve", href: "/services" },
      { label: "Gros Œuvre", href: "/services" },
      { label: "Rénovation", href: "/services" },
      { label: "Terrassement", href: "/services" },
    ],
  },
];

export default function Footer() {
  const [company, setCompany] = useState({
    name: 'Rassoul Bat BTP',
    description: '',
    phone: '',
    email: '',
    address: '',
    creation_year: 2009
  });

  useEffect(() => {
    const fetchCompany = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('company_profile').select('*').eq('id', 1).single();
      if (data) setCompany(data as any);
    };
    fetchCompany();
  }, []);

  // Calculer les années depuis la création
  const yearsOfExperience = new Date().getFullYear() - (company.creation_year || 2009)

  return (
    <footer className="bg-[#1C1C1C] text-white relative overflow-hidden">
      {/* Blueprint grid */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(184, 115, 51, 1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184, 115, 51, 1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative max-w-screen-2xl mx-auto px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="block mb-6">
              <OptimizedImage
                src="/images/logo_remove_bg.png"
                alt="Rassoul Bat BTP"
                width={160}
                height={56}
                className="h-14 w-auto brightness-0 invert"
                loading="lazy"
                sizes="160px"
                quality={80}
                placeholderColor="transparent"
              />
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              {company.description}
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-px bg-[#B87333]" />
              <span className="font-mono text-xs tracking-wider text-[#B87333]">
                Depuis {yearsOfExperience} ans
              </span>
            </div>
          </div>

          {/* Links Columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider mb-6">
                {group.title}
              </h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-white/50 text-sm hover:text-[#B87333] transition-colors flex items-center gap-2 group"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={12}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact Column */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider mb-6">
              Contact
            </h4>
            <ul className="space-y-4">
              <li>
                <a
                  href={`tel:${company.phone.replace(/\s/g, "")}`}
                  className="flex items-start gap-3 text-white/50 hover:text-[#B87333] transition-colors group"
                >
                  <Phone size={16} className="mt-0.5 text-[#B87333]" />
                  <span className="text-sm">{company.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${company.email}`}
                  className="flex items-start gap-3 text-white/50 hover:text-[#B87333] transition-colors group"
                >
                  <Mail size={16} className="mt-0.5 text-[#B87333]" />
                  <span className="text-sm">{company.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-white/50">
                <MapPin
                  size={16}
                  className="mt-0.5 text-[#B87333] flex-shrink-0"
                />
                <span className="text-sm whitespace-pre-line">
                  {company.address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-xs">
            &copy; {new Date().getFullYear()} {company.name}. Tous droits
            réservés.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/mentions-legales"
              className="text-white/30 text-xs hover:text-white/60 transition-colors"
            >
              Mentions légales
            </Link>
            <span className="text-white/20">|</span>
            <span className="font-mono text-[10px] text-[#B87333]/60 tracking-wider">
              ARCHITECTURE & CONSTRUCTION
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
