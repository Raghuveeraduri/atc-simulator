import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://atcsimulation.vercel.app'),
  title: 'ATC Academy AI — AI-Powered Aviation Radio Trainer | Developed by Justine Lopez (@justpres)',
  description: 'Master Air Traffic Control communication with FAA/ICAO phraseology, interactive speech feedback, and crew briefings. Developed by Justine Lopez (@justpres).',
  creator: 'Justine Lopez (@justpres)',
  publisher: 'Justine Lopez (@justpres)',
  authors: [{ name: 'Justine Lopez', url: 'https://github.com/JustPres' }],
  keywords: [
    'Justine Lopez',
    'justpres',
    'atc-simulator',
    'ATC Academy AI',
    'Aviation Radio Trainer',
    'Air Traffic Control Simulator',
    'SpaceX Flight Test Radio Suite',
    'FAA phraseology',
    'ICAO phraseology'
  ],
  alternates: {
    canonical: 'https://atcsimulation.vercel.app',
  },
  openGraph: {
    title: 'ATC Academy AI — AI-Powered Aviation Radio Trainer',
    description: 'Master Air Traffic Control communication with FAA/ICAO phraseology, interactive speech feedback, and crew briefings. Developed by Justine Lopez (@justpres).',
    url: 'https://atcsimulation.vercel.app',
    siteName: 'ATC Academy AI',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://atcsimulation.vercel.app/spacex_hero.jpg',
        width: 1200,
        height: 630,
        alt: 'ATC Academy AI SpaceX Hero',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ATC Academy AI — Developed by Justine Lopez (@justpres)',
    description: 'Master Air Traffic Control communication with FAA/ICAO phraseology. Created by Justine Lopez (@justpres).',
    creator: '@justpres',
    images: ['https://atcsimulation.vercel.app/spacex_hero.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    'geo.region': 'PH-NCR',
    'geo.placename': 'Manila',
    'geo.position': '14.5995;120.9842',
    'ICBM': '14.5995, 120.9842',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      "@type": "WebSite",
      "@id": "https://atcsimulation.vercel.app/#website",
      "url": "https://atcsimulation.vercel.app",
      "name": "ATC Academy AI",
      "description": "Learn to communicate with Air Traffic Control using FAA/ICAO phraseology, interactive speech feedback, and gamified progress.",
      "publisher": {
        "@id": "https://atcsimulation.vercel.app/#person"
      },
      "creator": {
        "@id": "https://atcsimulation.vercel.app/#person"
      }
    },
    {
      "@type": "Person",
      "@id": "https://atcsimulation.vercel.app/#person",
      "name": "Justine Lopez",
      "alternateName": "justpres",
      "gender": "http://schema.org/Male",
      "jobTitle": "Lead Software Engineer & Creator",
      "url": "https://github.com/JustPres",
      "sameAs": [
        "https://github.com/JustPres/atc-simulator.git",
        "https://github.com/JustPres"
      ],
      "knowsAbout": [
        "Aviation",
        "Air Traffic Control",
        "Software Engineering",
        "AI Development",
        "Aerospace Systems",
        "React",
        "Next.js"
      ]
    }
  ]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased bg-bg-primary text-text-primary min-h-screen" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
