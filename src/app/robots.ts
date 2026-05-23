import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/login', '/signup', '/settings'],
    },
    sitemap: 'https://subtrack.app/sitemap.xml',
  };
}
