"use client";
import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useSettings } from '@/lib/settings-context';
import { getSubscriptions, type Subscription } from '@/lib/api';
import { 
  BarChart3, 
  Activity,
  Globe
} from 'lucide-react';

export default function Analytics() {
  const { formatAmount } = useSettings();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscriptions()
      .then(setSubs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const activeSubs = subs.filter(s => s.status === 'Active');
    
    const totalMonthly = activeSubs.reduce((sum, s) => {
      const amt = Number(s.amount);
      if (s.billing_cycle === 'Annual') return sum + amt / 12;
      if (s.billing_cycle === 'Quarterly') return sum + amt / 3;
      return sum + amt;
    }, 0);

    const currentMonth = new Date().getMonth();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    const monthlyProjection = Array.from({ length: 12 }, (_, i) => {
      const monthIndex = (currentMonth + i) % 12;
      return {
        month: months[monthIndex],
        amount: totalMonthly
      };
    });

    return {
      totalMonthly,
      monthlyProjection,
    };
  }, [subs]);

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
      <div className="max-w-[1400px] mx-auto p-4 lg:p-8 xl:p-10 pb-20 space-y-12 relative z-10">
        
        {/* Header Section */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-blue-500 font-bold text-xs tracking-[0.4em] uppercase">
              <Globe size={14} /> Intelligence Engine
            </div>
            <h2 className="text-4xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] uppercase">
              Financial <span className="primary-text-gradient">Audit</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-base lg:text-lg max-w-lg leading-relaxed">
              Real-time audit of monthly capital flow and billing velocity.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-12 gap-8 lg:gap-10">
          {/* Main Expenditure Graph - Only Thing on Page */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="col-span-12 group"
          >
            <div className="glass-morphism p-10 lg:p-14 rounded-[4rem] shadow-2xl border-slate-200/50 dark:border-white/5 h-full min-h-[600px] flex flex-col relative overflow-hidden">
               <div className="absolute top-0 right-0 w-[1000px] h-full bg-blue-600/5 blur-[150px] pointer-events-none" />
               
               <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-16 relative z-10">
                  <div className="space-y-4">
                    <h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">
                      Monthly Burn Dynamics
                    </h3>
                    <p className="text-[10px] sm:text-xs text-slate-400 font-black uppercase tracking-[0.3em]">Current capital velocity across sectors</p>
                  </div>
                  <div className="text-left sm:text-right w-full sm:w-auto">
                    <p className="text-4xl sm:text-5xl lg:text-8xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                      {formatAmount(stats.totalMonthly)}
                    </p>
                    <div className="flex items-center justify-start sm:justify-end gap-3 mt-4">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black tracking-[0.2em] text-emerald-500 uppercase">LIVE SYNC ACTIVE</span>
                    </div>
                  </div>
               </div>

               {/* Bars */}
               <div className="flex-1 flex items-end justify-between gap-4 sm:gap-8 pt-10 min-h-[350px] relative z-10 px-4 lg:px-12">
                {stats.monthlyProjection.map((item, i) => {
                  const maxVal = stats.totalMonthly * 1.5;
                  const barMaxHeight = 350;
                  const barHeight = maxVal > 0 ? (stats.totalMonthly / maxVal) * barMaxHeight : 20;
                  
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 sm:gap-8 group">
                      <div className="relative w-full flex flex-col items-center justify-end h-[350px]">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: Math.max(barHeight, 5) }}
                          transition={{ duration: 1, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                          className={`w-full max-w-[40px] rounded-t-xl sm:rounded-t-3xl transition-all duration-500 group-hover:max-w-[45px] relative shadow-2xl ${i === 0 ? 'primary-gradient shadow-blue-500/30' : 'bg-slate-500/20 dark:bg-white/[0.08] hover:bg-slate-500/30 dark:hover:bg-white/15'}`}
                        >
                           <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[9px] sm:text-xs font-black px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 transition-all transform group-hover:scale-110 -translate-y-2 whitespace-nowrap uppercase shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-20">
                              {stats.totalMonthly > 0 ? formatAmount(stats.totalMonthly) : 'NO DATA'}
                           </div>
                        </motion.div>
                      </div>
                      <span className={`text-[9px] sm:text-xs font-black uppercase tracking-[0.1em] sm:tracking-[0.2em] transition-colors ${i === 0 ? 'text-blue-500' : 'text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
