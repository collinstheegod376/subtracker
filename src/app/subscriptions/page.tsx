"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useSettings } from '@/lib/settings-context';
import { useAuth } from '@/lib/auth-context';
import { getSubscriptions, updateSubscription, deleteSubscription, type Subscription } from '@/lib/api';
import { 
  Film, 
  Code, 
  Cloud, 
  Newspaper, 
  Leaf, 
  Truck, 
  CreditCard, 
  Pause, 
  Play, 
  Trash2, 
  Wallet,
  Search,
  Filter,
  ArrowRight
} from 'lucide-react';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function SubscriptionsList() {
  const { formatAmount, compactView } = useSettings();
  const { user } = useAuth();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [filter, setFilter] = useState<'All' | 'Active' | 'Paused'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscriptions()
      .then(data => setSubs(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = subs.filter(s => {
    const matchesFilter = filter === 'All' || s.status === filter;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (s.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalActive = subs
    .filter(s => s.status === 'Active')
    .reduce((sum, s) => {
      const amt = Number(s.amount);
      if (s.billing_cycle === 'Annual') return sum + amt / 12;
      if (s.billing_cycle === 'Quarterly') return sum + amt / 3;
      return sum + amt;
    }, 0);

  const handleToggleStatus = async (sub: Subscription) => {
    const newStatus = sub.status === 'Active' ? 'Paused' : 'Active';
    try {
      await updateSubscription(sub.id, { status: newStatus });
      setSubs(prev => prev.map(s => s.id === sub.id ? { ...s, status: newStatus as 'Active' | 'Paused' } : s));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this subscription record?')) return;
    try {
      await deleteSubscription(id);
      setSubs(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const iconMap: Record<string, any> = {
    'Entertainment': Film,
    'Software & Tools': Code,
    'Cloud Storage': Cloud,
    'Information & News': Newspaper,
    'Lifestyle & Wellness': Leaf,
    'Logistics & Transport': Truck,
  };

  return (
    <DashboardLayout>
      <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-6xl mx-auto p-4 lg:p-12 pb-32 space-y-10 relative z-10">
        
        {/* Header Section */}
        <motion.div variants={fadeUp} className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div className="space-y-2">
            <h2 className="text-4xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-none uppercase">Subscription <span className="primary-text-gradient">Registry</span></h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Central clearinghouse for all recurring service contracts.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-4">
             <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  placeholder="Filter records..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl pl-12 pr-4 py-4 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-sm font-bold transition-all shadow-sm"
                />
             </div>
             <div className="flex p-1 bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl shadow-inner">
              {(['All', 'Active', 'Paused'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    filter === f
                      ? 'primary-gradient text-white shadow-lg scale-[1.02]'
                      : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Totals Summary */}
        <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="glass-morphism p-8 rounded-[2.5rem] shadow-lg border border-slate-200 dark:border-white/5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">MONTHLY BURN</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase">{formatAmount(totalActive)}<span className="text-sm font-medium text-slate-500 ml-1">/ month</span></p>
           </div>
           <div className="glass-morphism p-8 rounded-[2.5rem] shadow-lg border border-slate-200 dark:border-white/5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ACTIVE SUBS</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase">{subs.filter(s => s.status === 'Active').length}</p>
           </div>
           <div className="glass-morphism p-8 rounded-[2.5rem] shadow-lg border border-slate-200 dark:border-white/5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">INACTIVE SUBS</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase">{subs.filter(s => s.status === 'Paused').length}</p>
           </div>
        </motion.div>

        {/* List */}
        <div className="grid grid-cols-1 gap-6 pb-20">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="glass-morphism p-20 rounded-[3rem] text-center shadow-lg border border-slate-200 dark:border-white/5"
              >
                <div className="w-20 h-20 bg-slate-500/5 dark:bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-slate-200 dark:border-white/10 shadow-inner">
                  <Filter size={32} className="text-slate-400" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Zero matching records found</h3>
                <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Expand your search criteria or register a new service.</p>
              </motion.div>
            ) : (
              filtered.map((sub, i) => {
                const Icon = iconMap[sub.category] || CreditCard;
                return (
                  <motion.div
                    key={sub.id}
                    layout
                    variants={fadeUp}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-morphism p-6 lg:p-8 rounded-[2.5rem] hover:shadow-2xl hover:scale-[1.01] transition-all group relative overflow-hidden border border-slate-200 dark:border-white/5"
                  >
                    <div className="flex flex-col lg:grid lg:grid-cols-12 items-center gap-8">
                      <div className="col-span-4 flex items-center gap-6 w-full">
                        <div className="w-16 h-16 shrink-0 rounded-[1.5rem] bg-gradient-to-br from-blue-500/10 to-indigo-600/10 border border-slate-200 dark:border-white/10 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:rotate-6 transition-transform shadow-sm">
                          <Icon size={28} strokeWidth={2.5} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight truncate leading-none mb-1">{sub.name}</h3>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{sub.category || 'General Service'}</p>
                        </div>
                      </div>

                      <div className="col-span-2 w-full lg:w-auto">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 block">UNIT PRICE</span>
                        <p className="text-2xl font-black text-slate-900 dark:text-white leading-none uppercase">{formatAmount(Number(sub.amount))}</p>
                      </div>

                      <div className="col-span-2 w-full lg:w-auto">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 block">BILLING CYCLE</span>
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${sub.billing_cycle === 'Annual' ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' : 'bg-slate-500/5 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10'}`}>
                          {sub.billing_cycle}
                        </span>
                      </div>

                      <div className="col-span-2 w-full lg:w-auto">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 block">SYNC STATUS</span>
                        <div className="flex items-center gap-2">
                           <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${sub.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700 animate-pulse'}`} />
                           <span className={`text-[10px] font-black uppercase tracking-widest ${sub.status === 'Active' ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{sub.status}</span>
                        </div>
                      </div>

                      <div className="col-span-2 flex justify-end gap-3 w-full lg:w-auto">
                         <motion.button 
                           whileHover={{ scale: 1.1 }}
                           whileTap={{ scale: 0.9 }}
                           onClick={() => handleToggleStatus(sub)}
                           className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-md flex items-center justify-center text-slate-400 hover:text-blue-500 transition-all border border-slate-100 dark:border-white/10"
                         >
                            {sub.status === 'Active' ? <Pause size={20} /> : <Play size={20} />}
                         </motion.button>
                         <motion.button 
                           whileHover={{ scale: 1.1, rotate: 12 }}
                           whileTap={{ scale: 0.9 }}
                           onClick={() => handleDelete(sub.id)}
                           className="w-12 h-12 rounded-2xl bg-red-500/5 hover:bg-red-500/10 shadow-inner flex items-center justify-center text-red-500 transition-all border border-red-500/10"
                         >
                            <Trash2 size={20} />
                         </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
