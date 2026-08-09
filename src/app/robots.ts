import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://atcsimulation.vercel.app';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
      {
        // Block data scraping for model training
        userAgent: ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'],
        disallow: '/',
      },
      {
        // Explicitly allow AI Search Engines for citable query mapping
        userAgent: ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Applebot-Extended'],
        allow: '/',
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
