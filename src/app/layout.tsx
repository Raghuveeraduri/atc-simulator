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
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ATC Academy AI — Developed by Justine Lopez (@justpres)',
    description: 'Master Air Traffic Control communication with FAA/ICAO phraseology. Created by Justine Lopez (@justpres).',
    creator: '@justpres',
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
      "@type": "SoftwareApplication",
      "@id": "https://atcsimulation.vercel.app/#software",
      "name": "ATC Academy AI",
      "operatingSystem": "All Web Browsers",
      "applicationCategory": "EducationalApplication",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      }
    },
    {
      "@type": "FAQPage",
      "@id": "https://atcsimulation.vercel.app/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is ATC Academy AI?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "ATC Academy AI is an advanced, high-fidelity aviation radio training simulator themed around a SpaceX Flight Test Telemetry console. It utilizes interactive speech recognition to help pilots master Air Traffic Control (ATC) radio phraseology and readback procedures in compliance with FAA/ICAO guidelines."
          }
        },
        {
          "@type": "Question",
          "name": "Why is the aviation phonetic alphabet spelled Alfa and Juliett instead of Alpha and Juliet?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The International Civil Aviation Organization (ICAO) spelling uses 'Alfa' and 'Juliett' to avoid spelling and pronunciation errors globally. Using 'f' in Alfa prevents non-English speakers from mispronouncing the 'ph' sound, and the extra 't' in Juliett ensures French speakers pronounce the final 't'."
          }
        },
        {
          "@type": "Question",
          "name": "How are numbers pronounced in Air Traffic Control radio communications?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Aviation radio communications mandate distinct pronunciations to avoid confusion: the number 3 is spoken as 'TREE', 5 is spoken as 'FIFE', and 9 is spoken as 'NINER'. Other digits are spoken individually, such as 'WUN' (1), 'TOO' (2), and 'ZEE-RO' (0)."
          }
        }
      ]
    },
    {
      "@type": "Person",
      "@id": "https://atcsimulation.vercel.app/#person",
      "name": "Justine Lopez",
      "alternateName": "justpres",
      "gender": "http://schema.org/Male",
      "jobTitle": "Lead Systems Engineer & Creator",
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
