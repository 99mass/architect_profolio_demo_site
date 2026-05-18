import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, Poppins } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Rassoul Bat BTP — Architecture & Construction',
  description:
    "Entreprise de BTP basée au Sénégal. Construction, architecture et rénovation de qualité à Dakar et dans tout le pays. Villas, immeubles, centres commerciaux.",
  keywords: ['BTP', 'Sénégal', 'Dakar', 'construction', 'architecture', 'Rassoul Bat', 'bâtiment', 'travaux publics'],
}

export const viewport: Viewport = {
  themeColor: '#B87333',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${spaceGrotesk.variable} ${poppins.variable} bg-background`}>
      <body className="font-body antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
