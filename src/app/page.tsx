"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useSettings } from '@/lib/settings-context';
import { getSubscriptions, type Subscription } from '@/lib/api';
import { 
  Wallet, 
  TrendingUp, 
  Calendar, 
  Cloud, 
  Terminal, 
  Film, 
  Music, 
  Plus, 
  CreditCard,
  ChevronRight,
  ArrowUpRight,
  Activity,
  Globe,
  Lock
} from 'lucide-react';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function Dashboard() {
  const { formatAmount } = useSettings();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscriptions()
      .then(setSubs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeSubs = subs.filter(s => s.status === 'Active');
  const totalMonthly = activeSubs.reduce((sum, s) => {
    const amt = Number(s.amount);
    if (s.billing_cycle === 'Annual') return sum + amt / 12;
    if (s.billing_cycle === 'Quarterly') return sum + amt / 3;
    return sum + amt;
  }, 0);
  const dailyVelocity = totalMonthly / 30;

  const hasSubs = subs.length > 0;
  const displayTotal = hasSubs ? totalMonthly : 0;
  const displayDaily = hasSubs ? dailyVelocity : 0;

  const topSubs = hasSubs 
    ? activeSubs.slice(0, 4).map(s => ({
        name: s.name,
        sub: `${s.category || 'General'} • ${s.billing_cycle}`,
        price: formatAmount(Number(s.amount)),
        icon: s.category === 'Entertainment' ? Film : s.category === 'Music' ? Music : s.category === 'Cloud' ? Cloud : s.category === 'Dev' ? Terminal : CreditCard,
        status: 'ACTIVE',
      }))
    : [];

  const upcomingReminders = hasSubs
    ? activeSubs.map(s => ({
          day: (s as any).next_billing_date ? new Date((s as any).next_billing_date).getDate().toString() : ((s.name.charCodeAt(0) % 28) + 1).toString().padStart(2, '0'),
          name: s.name,
          note: `${s.billing_cycle} renewal`,
          amount: formatAmount(Number(s.amount))
        })).sort((a, b) => Number(a.day) - Number(b.day)).slice(0, 3)
    : [];

  if (loading) {
     return (
        <DashboardLayout>
           <div className="flex items-center justify-center min-h-[60vh]">
              <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin" />
           </div>
        </DashboardLayout>
     );
  }

  return (
    <DashboardLayout>
      <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-[1500px] mx-auto p-4 lg:p-8 xl:p-10 pb-20 relative z-10">
        
        {/* Header Section */}
        <motion.section variants={fadeUp} className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-blue-500 font-bold text-xs tracking-[0.4em] uppercase">
              <Globe size={14} /> Global Ledger
            </div>
            <h2 className="text-4xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] uppercase">
              Subscription <span className="primary-text-gradient">Overview</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-base lg:text-lg max-w-lg leading-relaxed">Systematic tracking of recurring liabilities and digital capital flow.</p>
          </div>
          <div className="flex gap-4">
            <div className="glass-morphism px-8 py-4 rounded-[2rem] border border-slate-200/50 dark:border-white/5 shadow-xl backdrop-blur-xl">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-1">SYSTEM STATUS</span>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                <span className="text-slate-900 dark:text-white font-black text-[11px] uppercase tracking-widest">ACTIVE SYNC</span>
              </div>
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-12 gap-8 lg:gap-10">
          {/* Total Monthly Spend Card */}
          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-8 group">
            <div className="glass-morphism p-10 lg:p-12 rounded-[3.5rem] relative overflow-hidden transition-all duration-500 hover:shadow-2xl h-full flex flex-col justify-between border-slate-200/50 dark:border-white/5">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[100px] rounded-full translate-x-1/4 -translate-y-1/4 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] block mb-2 sm:mb-0">Total Monthly Spend</span>
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-2 sm:mt-6">
                      <h3 className="text-5xl lg:text-8xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                        {formatAmount(displayTotal)}
                      </h3>
                      <div className="px-4 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center gap-2 text-[9px] font-black border border-emerald-500/20 shadow-sm uppercase">
                        <ArrowUpRight size={12} /> LIVE
                      </div>
                    </div>
                  </div>
                  <div className="w-16 h-16 glass-morphism rounded-[2rem] flex items-center justify-center group-hover:rotate-6 transition-all duration-500 shadow-2xl border border-slate-200/50 dark:border-white/10">
                    <Wallet size={32} className="text-blue-500" />
                  </div>
                </div>

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="bg-slate-500/5 dark:bg-white/[0.03] p-8 rounded-[2.5rem] border border-slate-200/50 dark:border-white/5 group/card transition-all hover:bg-slate-500/10">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">AVERAGE DAILY BURN</span>
                    <p className="text-3xl font-black text-slate-900 dark:text-white">{formatAmount(displayDaily)}</p>
                    <div className="w-full h-1 bg-slate-200 dark:bg-white/5 rounded-full mt-4 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: hasSubs ? '100%' : '0%' }} transition={{ duration: 1.5, delay: 0.5 }} className="h-full primary-gradient rounded-full" />
                    </div>
                  </div>
                  <div className="bg-slate-500/5 dark:bg-white/[0.03] p-8 rounded-[2.5rem] border border-slate-200/50 dark:border-white/5 group/card transition-all hover:bg-slate-500/10">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-3">Active Subscriptions</span>
                    <p className="text-3xl font-black text-slate-900 dark:text-white">{activeSubs.length}</p>
                    <div className="h-1 flex gap-2 mt-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className={`h-full flex-1 rounded-full ${i < activeSubs.length ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-slate-200 dark:bg-white/5'}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative mt-12 bg-slate-500/5 dark:bg-white/[0.02] p-8 rounded-[2.5rem] border border-slate-200/50 dark:border-white/5 overflow-hidden group/pulse">
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <Activity size={20} className="text-blue-500 animate-pulse" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Billing Pulse Analysis</span>
                  </div>
                  <div className="text-[10px] font-black text-slate-300 dark:text-white/20 uppercase tracking-[0.2em]">System Optimal</div>
                </div>
                <svg className="absolute bottom-0 left-0 w-full h-24 opacity-30 px-1" preserveAspectRatio="none" viewBox="0 0 400 100">
                  <motion.path 
                    d="M0,80 C50,70 100,90 150,60 C200,30 250,50 300,20 C350,10 400,40 400,40 L400,100 L0,100 Z" 
                    fill="url(#graph-grad-main)"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 2.5, ease: "easeInOut" }}
                  />
                  <defs>
                    <linearGradient id="graph-grad-main" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </motion.div>

          {/* Upcoming Renewals */}
          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-4">
             <div className="primary-gradient p-10 lg:p-12 rounded-[3.5rem] flex flex-col justify-between h-full shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-10">
                    <h4 className="text-2xl font-black text-white tracking-tighter uppercase leading-none">Upcoming<br/>Renewals</h4>
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10">
                       <Calendar size={24} className="text-white" />
                    </div>
                  </div>
                  <div className="space-y-8">
                    {upcomingReminders.length > 0 ? upcomingReminders.map((item, i) => (
                      <motion.div 
                        key={i}
                        className="flex gap-5 items-center group cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-white font-black text-lg group-hover:scale-105 transition-all shadow-xl">
                          {item.day}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-white text-lg truncate uppercase tracking-tight leading-tight">{item.name}</p>
                          <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mt-1.5">{item.note}</p>
                        </div>
                        <div className="text-right ml-2">
                          <p className="font-black text-white text-lg whitespace-nowrap">{item.amount}</p>
                        </div>
                      </motion.div>
                    )) : (
                      <div className="py-16 text-center bg-white/5 rounded-[2.5rem] border border-white/10">
                         <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">No upcoming events</p>
                      </div>
                    )}
                  </div>
                </div>
                <Link href="/subscriptions" className="mt-12 bg-white text-blue-900 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 relative z-10">
                  View Full Schedule <ArrowUpRight size={18} />
                </Link>
             </div>
          </motion.div>

          {/* Core Subscriptions List */}
          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-7">
            <div className="glass-morphism p-10 lg:p-12 rounded-[3.5rem] h-full shadow-2xl border-slate-200/50 dark:border-white/5">
              <div className="flex items-center justify-between mb-10">
                <div className="space-y-1">
                  <h4 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Active Portfolio</h4>
                  <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Currently managed nodes.</p>
                </div>
                <Link href="/subscriptions" className="group flex items-center gap-3 text-slate-400 font-bold text-[9px] uppercase tracking-[0.3em] hover:text-slate-900 dark:hover:text-white transition-all bg-slate-500/5 px-4 py-2.5 rounded-full border border-slate-200/50 dark:border-white/5">
                  Manage All <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform text-blue-500" />
                </Link>
              </div>
              <div className="space-y-4">
                {topSubs.length > 0 ? topSubs.map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ x: 5, backgroundColor: 'rgba(59, 130, 246, 0.02)' }}
                    className="flex items-center justify-between p-6 bg-slate-500/5 dark:bg-white/[0.02] rounded-[2rem] border border-slate-200 dark:border-white/5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-[1.5rem] bg-gradient-to-br from-blue-500/10 to-indigo-600/10 backdrop-blur-md flex items-center justify-center text-blue-500 group-hover:scale-105 transition-all duration-500 border border-blue-500/10">
                        <item.icon size={28} strokeWidth={1.5} />
                      </div>
                      <div>
                        <h5 className="font-black text-xl text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{item.name}</h5>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{item.sub}</p>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-black text-xl text-slate-900 dark:text-white tracking-tight">{item.price}</p>
                      <div className="flex items-center justify-end gap-1.5 mt-1">
                        <div className="w-1 h-1 rounded-full bg-emerald-500" />
                        <span className="text-[8px] font-black tracking-[0.2em] text-emerald-500 uppercase">SYNCED</span>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                   <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem]">
                      <div className="w-12 h-12 bg-slate-500/5 rounded-full flex items-center justify-center mx-auto mb-4">
                         <Plus size={24} className="text-slate-300" />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Empty Portfolio</p>
                      <Link href="/add" className="text-blue-500 text-[9px] font-black uppercase tracking-[0.2em] mt-4 inline-block hover:underline">Add Service</Link>
                   </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Optimization & Expand Metrics */}
          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-5 h-full">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 h-full">
                <div className="glass-morphism p-10 rounded-[3rem] flex flex-col justify-between shadow-2xl border-slate-200/50 dark:border-white/5 group relative overflow-hidden h-[240px]">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-3xl pointer-events-none" />
                   <div className="w-14 h-14 bg-purple-500/10 rounded-[1.5rem] flex items-center justify-center border border-purple-500/20 shadow-xl transition-transform group-hover:scale-110 duration-500">
                      <TrendingUp size={28} className="text-purple-500" />
                   </div>
                    <div className="mt-8">
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">ESTIMATED ANNUAL COST</span>
                       <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">{formatAmount(displayTotal * 12)}</p>
                    </div>
                </div>
                <div className="glass-morphism p-10 rounded-[3rem] flex flex-col justify-between shadow-2xl border-slate-200/50 dark:border-white/5 group relative overflow-hidden h-[240px]">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl pointer-events-none" />
                   <div className="w-14 h-14 bg-amber-500/10 rounded-[1.5rem] flex items-center justify-center border border-amber-500/20 shadow-xl transition-transform group-hover:scale-110 duration-500">
                      <ArrowUpRight size={28} className="text-amber-500" />
                   </div>
                    <div className="mt-8">
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">OPTIMIZATION POTENTIAL</span>
                       <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">{formatAmount(displayTotal * 0.12)}</p>
                    </div>
                </div>
                
                {/* Track New Subscription - Optimized Sizes */}
                <div className="sm:col-span-2 glass-morphism p-10 rounded-[3rem] shadow-2xl border border-slate-200/50 dark:border-white/5 group relative overflow-hidden">
                   <div className="flex flex-col sm:flex-row items-center justify-between gap-8 relative z-10 text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row items-center gap-7">
                         <div className="w-16 h-16 rounded-[1.8rem] primary-gradient flex items-center justify-center shadow-2xl transform group-hover:scale-105 group-hover:rotate-3 transition-all duration-500 border-4 border-white/10">
                            <Plus size={32} strokeWidth={3} className="text-white" />
                         </div>
                         <div>
                            <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">New Service</h4>
                            <p className="text-sm text-slate-500 font-medium leading-tight">Inject new recurring billing data into your ledger.</p>
                         </div>
                      </div>
                      <Link href="/add" className="w-14 h-14 rounded-full bg-slate-500/5 dark:bg-white/5 hover:bg-blue-500/10 flex items-center justify-center transition-all group-hover:translate-x-2 border border-slate-200/50 dark:border-white/10 shadow-inner group-hover:shadow-blue-500/10">
                         <ChevronRight size={32} className="text-blue-500" />
                      </Link>
                   </div>
                </div>
             </div>
          </motion.div>
        </div>
      </motion.div>
      
      {/* Dynamic Floating Action Button */}
      <AnimatePresence>
        <motion.a
          href="/add"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-8 right-8 lg:bottom-12 lg:right-12 h-16 w-16 rounded-[2rem] primary-gradient text-white shadow-[0_15px_40px_rgba(0,100,255,0.3)] flex items-center justify-center z-50 border-4 border-white/20 backdrop-blur-xl"
        >
          <Plus size={32} strokeWidth={3} />
        </motion.a>
      </AnimatePresence>
    </DashboardLayout>
  );
}
