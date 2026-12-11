import type { Metadata, Viewport } from 'next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({
  variable: '--font-fraunces-var',
  subsets: ['latin'],
  weight: '600',
  display: 'swap',
})

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta-var',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'VaidyaAI — AI Clinical Assistant for Ayurvedic Practitioners',
    template: '%s | VaidyaAI',
  },
  description:
    'VaidyaAI helps Ayurvedic doctors save hours per day with AI-powered consultation scribing, Prakriti (dosha) assessment, and evidence-grounded treatment recommendations sourced from classical texts like Charaka Samhita and Ashtanga Hridayam.',
  keywords: [
    'Ayurveda software',
    'Ayurvedic EMR',
    'Prakriti assessment tool',
    'AI scribe for doctors',
    'Ayurvedic clinic management',
    'dosha assessment AI',
  ],
  authors: [{ name: 'VaidyaAI Team' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'VaidyaAI',
    title: 'VaidyaAI — AI Clinical Assistant for Ayurvedic Practitioners',
    description:
      'AI-powered scribing, Prakriti assessment, and treatment recommendations for Ayurvedic doctors.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VaidyaAI platform preview' }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VaidyaAI — AI Clinical Assistant for Ayurvedic Practitioners',
    description:
      'AI-powered scribing, Prakriti assessment, and treatment recommendations for Ayurvedic doctors.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakarta.variable} bg-[var(--parchment)]`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production'}
      </body>
    </html>
  )
}