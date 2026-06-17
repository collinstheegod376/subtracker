import type { Metadata, Viewport } from 'next';
import { Inter, Manrope } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';
import { SettingsProvider } from '@/lib/settings-context';
import DevServiceWorkerCleanup from '@/components/DevServiceWorkerCleanup';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'SUB TRACK',
  description: 'Manage and analyze your subscriptions. Next-gen monitoring for your spendings.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SUB TRACK',
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#002B5C',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${manrope.variable} bg-surface dark:bg-[#0f1115] font-body text-on-surface dark:text-slate-200 antialiased transition-colors duration-300 overflow-x-hidden`}>
        <DevServiceWorkerCleanup />
        <AuthProvider>
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </AuthProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
