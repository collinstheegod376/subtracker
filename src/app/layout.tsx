import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';
import { SettingsProvider } from '@/lib/settings-context';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

import JsonLd from '@/components/SEO/JsonLd';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: {
    default: 'Sub Track | Premium Subscription Management',
    template: '%s | Sub Track'
  },
  description: 'Master your recurring expenses with Sub Track. A premium dashboard to visualize spending, manage renewals, and optimize your financial portfolio.',
  keywords: ['subscription tracker', 'finance dashboard', 'saas management', 'expense tracker', 'budgeting tool'],
  authors: [{ name: 'Itachi' }],
  creator: 'Itachi',
  metadataBase: new URL('https://subtrack.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://subtrack.app',
    title: 'Sub Track | Premium Subscription Management',
    description: 'Track renewals, optimize spending, and take control of your subscriptions.',
    siteName: 'Sub Track',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sub Track',
    description: 'Master your recurring expenses with premium visualizations.',
    creator: '@itachi',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd />
      </head>
      <body className={`${inter.variable} ${manrope.variable} bg-surface dark:bg-[#0f1115] font-body text-on-surface dark:text-slate-200 antialiased transition-colors duration-300 overflow-x-hidden`}>
        <AuthProvider>
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </AuthProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
