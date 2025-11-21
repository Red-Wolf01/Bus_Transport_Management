import type React from "react"
import { Geist, Geist_Mono } from "next/font/google"
import type { Metadata } from "next"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BusLine Tunisia - Réservation de Billets de Bus en Ligne",
  description: "Réservez vos billets de bus en ligne facilement. Transport fiable entre les villes tunisiennes.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${geist.className} ${geistMono.className}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
