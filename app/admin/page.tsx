"use client";

import { useState } from "react";
import OptimizedImage from "@/components/optimized-image";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      // Small delay for better UX
      setTimeout(() => {
        router.push("/admin/dashboard");
      }, 600);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Email ou mot de passe invalide";
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0F0F0F] flex items-center justify-center px-6">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(184, 115, 51, 1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(184, 115, 51, 1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-12">
          <OptimizedImage
            src="/images/logo_remove_bg.png"
            alt="Rassoul Bat BTP"
            width={180}
            height={64}
            className="h-16 w-auto mx-auto brightness-0 invert mb-4"
            priority
            sizes="180px"
            quality={85}
            placeholderColor="transparent"
          />
          <div className="w-12 h-px bg-[#B87333] mx-auto" />
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-white/30 mt-4">
            Administration
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 flex items-center gap-3"
            >
              <AlertCircle size={16} />
              <p className="font-body text-sm">{error}</p>
            </motion.div>
          )}

          {/* Email */}
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full bg-[#1A1A1A] border-2 border-[#2A2A2A] text-white placeholder-white/30 pl-12 pr-4 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="sr-only">
              Mot de passe
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                required
                className="w-full bg-[#1A1A1A] border-2 border-[#2A2A2A] text-white placeholder-white/30 pl-12 pr-12 py-4 focus:outline-none focus:border-[#B87333] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#B87333] text-white font-semibold text-sm tracking-wide py-4 flex items-center justify-center gap-3 hover:bg-[#8B5A2B] transition-colors disabled:opacity-70 mt-2"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <>
                Connexion
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="text-xs text-white/20 text-center mt-8">
          Accès réservé aux administrateurs
        </p>
      </motion.div>
    </main>
  );
}
