"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import Header from './Header';
import { useSettings } from '@/lib/settings-context';
import { useAuth } from '@/lib/auth-context';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { compactView } = useSettings();
  const { user, loading } = useAuth();
  const router = useRouter();

  // Protect routes when Supabase is configured
  useEffect(() => {
    if (isSupabaseConfigured && !loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  // Show loading spinner while checking auth state
  if (isSupabaseConfigured && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-[#0f1115]">
        <div className="w-8 h-8 rounded-full border-4 border-primary dark:border-blue-400 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  // Prevent flash of protected content during redirect
  if (isSupabaseConfigured && !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-[#0f1115] transition-colors duration-300 relative overflow-x-hidden">
      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="liquid-blob top-[-10%] left-[-10%] opacity-[0.2] lg:opacity-[0.3]" />
        <div className="liquid-blob bottom-[-10%] right-[-10%] opacity-[0.1] lg:opacity-[0.2] [animation-delay:-5s]" />
        <div className="liquid-blob top-[40%] right-[30%] opacity-[0.05] lg:opacity-[0.1] [animation-duration:15s] scale-150" />
      </div>

      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Header toggleMobile={() => setMobileOpen(true)} />
      
      {/* Main Content Area — compactView reduces padding */}
      <main className={`lg:ml-64 pt-16 transition-all duration-300 relative z-10 ${compactView ? 'compact-layout' : ''}`}>
        {children}
      </main>
    </div>
  );
}
