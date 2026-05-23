"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useSettings } from '@/lib/settings-context';
import { useAuth } from '@/lib/auth-context';
import { addSubscription } from '@/lib/api';
import { 
  CheckCircle2, 
  Lightbulb, 
  Bell, 
  Wallet,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Zap
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

export default function AddService() {
  const { currencySymbol, currency } = useSettings();
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState('Monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Software & Tools');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async () => {
    if (!name.trim() || !amount) {
      setErrorMsg('Critical fields missing: Identity and Valuation required.');
      return;
    }
    setStatus('saving');
    setErrorMsg('');
    try {
      await addSubscription({
        user_id: user?.id || '',
        name: name.trim(),
        amount: parseFloat(amount),
        currency,
        billing_cycle: billingCycle as 'Monthly' | 'Quarterly' | 'Annual',
        category,
        status: 'Active',
        start_date: startDate,
        logo_url: null,
      });
      setStatus('success');
      setTimeout(() => router.push('/subscriptions'), 1500);
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message || 'Transmission failed. Ensure network stability.');
    }
  };

  return (
    <DashboardLayout>
      <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-6xl mx-auto p-4 lg:p-12 pb-32 relative z-10">
        
        {/* Navigation Back */}
        <motion.button 
          variants={fadeUp}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors mb-8 group font-bold text-xs uppercase tracking-widest"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </motion.button>

        <motion.div variants={fadeUp} className="mb-12">
          <h2 className="text-4xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-4 uppercase">
            New <span className="primary-text-gradient">Protocol</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg max-w-xl">Register a new asset into your financial neural network. Precision is paramount.</p>
        </motion.div>

        <div className="grid grid-cols-12 gap-10">
          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-8">
            <div className="glass-morphism p-8 lg:p-12 rounded-[3.5rem] shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full pointer-events-none" />
              
              <AnimatePresence mode="wait">
                {status === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-12 text-center"
                  >
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 shadow-lg">
                      <CheckCircle2 className="text-emerald-500" size={48} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">TRANSMISSION SUCCESSFUL</h3>
                    <p className="text-slate-500 font-medium font-black uppercase tracking-widest text-[10px]">Redirecting to operations ledger...</p>
                  </motion.div>
                ) : (
                  <motion.div key="form" className="space-y-10">
                    {errorMsg && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-black uppercase tracking-widest">
                        <AlertTriangle size={18} /> {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="sm:col-span-2 space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.3em]">Asset Identity</label>
                        <input
                          className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-5 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-lg font-bold transition-all placeholder:text-slate-400/30"
                          placeholder="e.g. NETFLIX PROTOCOL"
                          type="text"
                          value={name}
                          onChange={e => setName(e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.3em]">Valuation ({currency})</label>
                        <div className="relative">
                          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 font-black text-xl">{currencySymbol}</span>
                          <input
                            className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl pl-12 pr-6 py-5 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-lg font-bold transition-all"
                            placeholder="0.00"
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.3em]">Frequency</label>
                        <div className="relative">
                          <select
                            className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-5 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-lg font-bold transition-all appearance-none cursor-pointer"
                            value={billingCycle}
                            onChange={e => setBillingCycle(e.target.value)}
                          >
                            <option value="Monthly">Monthly Cycle</option>
                            <option value="Quarterly">Quarterly Cycle</option>
                            <option value="Annual">Annual Cycle</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.3em]">Deployment Date</label>
                        <input
                          className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-5 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-lg font-bold transition-all cursor-pointer"
                          type="date"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.3em]">Sector Classification</label>
                        <div className="relative">
                          <select
                            className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-5 focus:border-blue-500/30 outline-none text-slate-900 dark:text-white text-lg font-bold transition-all appearance-none cursor-pointer"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                          >
                            <option value="Software & Tools">Software & Tools</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Information & News">Information & News</option>
                            <option value="Lifestyle & Wellness">Lifestyle & Wellness</option>
                            <option value="Logistics & Transport">Logistics & Transport</option>
                            <option value="Cloud Storage">Cloud Storage</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 border-t border-slate-200 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                      <button
                        onClick={() => router.back()}
                        className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                      >
                        ABORT SEQUENCE
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSubmit}
                        disabled={status === 'saving'}
                        className="btn-premium px-12 py-5 text-white font-black rounded-3xl text-sm shadow-xl disabled:opacity-50 flex items-center gap-3 uppercase tracking-widest"
                      >
                        {status === 'saving' ? (
                          <><Loader2 size={18} className="animate-spin" /> SYNCHRONIZING...</>
                        ) : 'COMMIT TO LEDGER'}
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="col-span-12 lg:col-span-4 space-y-8">
            <div className="glass-morphism p-8 rounded-[3rem] shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <Zap size={20} className="text-amber-500" />
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Tips</h4>
              </div>
              <div className="space-y-6">
                {[
                  { icon: Lightbulb, text: 'Amortize annual costs monthly for neural stability.' },
                  { icon: Bell, text: 'Activate renewal alerts to prevent capital leakage.' },
                  { icon: Wallet, text: 'Audit dormant nodes monthly to optimize flow.' },
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-slate-500/5 dark:bg-white/[0.03] flex items-center justify-center shrink-0 border border-slate-200 dark:border-white/5">
                      <tip.icon className="text-blue-500" size={16} />
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{tip.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-500/5 border border-blue-500/10 p-8 rounded-[3rem]">
               <h4 className="text-slate-900 dark:text-white font-black text-[10px] mb-2 uppercase tracking-widest">Security Notice</h4>
               <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-relaxed">All commitment data is encrypted in transit and at rest. Your financial fingerprint remains strictly local.</p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
