"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useSettings, Currency } from '@/lib/settings-context';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { uploadAvatar } from '@/lib/api';
import { 
  User, 
  Sliders, 
  Bell, 
  CreditCard, 
  Lock,
  Camera,
  Loader2,
  Check,
  ChevronRight,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import OPayCard from '@/components/OPayCard';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none ${checked ? 'bg-blue-500' : 'bg-slate-200 dark:bg-white/10'}`}
    >
      <motion.span 
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg mt-1 ${checked ? 'ml-6' : 'ml-1'}`}
      />
    </button>
  );
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState('account');
  const { darkMode, setDarkMode, compactView, setCompactView, currency, setCurrency, notifications, setNotification } = useSettings();
  const { user, profile, refreshProfile } = useAuth();

  const [firstName, setFirstName] = useState(user?.user_metadata?.full_name?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(user?.user_metadata?.full_name?.split(' ')[1] || '');
  const [saveStatus, setSaveStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [newPw, setNewPw] = useState('');
  const [pwStatus, setPwStatus] = useState('');

  const tabs = [
    { id: 'account', label: 'Identity', icon: User },
    { id: 'preferences', label: 'Interface', icon: Sliders },
    { id: 'notifications', label: 'Alerts', icon: Bell },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      await uploadAvatar(user.id, file);
      await refreshProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveAccount = async () => {
    setSaveStatus('saving');
    try {
      const { error } = await supabase.auth.updateUser({ 
        data: { full_name: `${firstName} ${lastName}` }
      });
      if (error) throw error;
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2000);
    } catch {
      setSaveStatus('error');
    }
  };

  const handlePasswordChange = async () => {
    if (newPw.length < 6) {
      setPwStatus('Password must be at least 6 characters');
      return;
    }
    setPwStatus('saving');
    try {
      const { error } = await supabase.auth.updateUser({ password: newPw });
      if (error) throw error;
      setPwStatus('Password updated!');
      setNewPw('');
      setTimeout(() => setPwStatus(''), 3000);
    } catch (err: any) {
      setPwStatus(err.message || 'Failed to update');
    }
  };

  return (
    <DashboardLayout>
      <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-6xl mx-auto p-4 lg:p-12 pb-32 relative z-10 min-h-screen flex flex-col">
        <motion.div variants={fadeUp} className="mb-12">
          <h2 className="text-4xl lg:text-7xl font-black font-headline tracking-tighter text-slate-900 dark:text-white leading-none uppercase">Settings</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Configure your subscription tracking environment.</p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 flex-1 items-start">
          <motion.div variants={fadeUp} className="md:col-span-3">
            <div className="flex flex-row md:flex-col gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0 sticky top-24">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-bold text-sm whitespace-nowrap md:whitespace-normal group ${
                    activeTab === tab.id 
                      ? 'primary-gradient text-white shadow-2xl scale-[1.05] z-10' 
                      : 'text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-500/5 backdrop-blur-sm'
                  }`}
                >
                  <tab.icon size={20} className={activeTab === tab.id ? "opacity-100" : "opacity-40 group-hover:opacity-100 transition-opacity"} />
                  <span className="flex-1 text-left uppercase tracking-widest text-[10px]">{tab.label}</span>
                  {activeTab === tab.id && <ChevronRight size={14} className="opacity-50" />}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="md:col-span-9 h-full">
            <div className="glass-morphism rounded-[3rem] shadow-xl border-slate-200 dark:border-white/5 overflow-hidden min-h-[600px] flex flex-col">
              <AnimatePresence mode="wait">
                {/* Account Tab */}
                {activeTab === 'account' && (
                  <motion.div 
                    key="account"
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }}
                    className="p-8 lg:p-12 space-y-10 flex-1"
                  >
                    <div>
                      <h3 className="font-headline font-black text-3xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Personal Identity</h3>
                      <p className="text-sm text-slate-500">Manage your profile visibility and authentication data.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-10 bg-slate-500/5 dark:bg-white/[0.03] p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-inner">
                      <div className="relative group">
                        <div className="w-32 h-32 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 relative transform group-hover:scale-105 transition-all">
                          {profile?.avatar_url ? (
                            <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-black">
                              {user?.user_metadata?.full_name?.[0]?.toUpperCase() || 'U'}
                            </div>
                          )}
                          
                          <AnimatePresence>
                            {uploading && (
                              <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-slate-900/60 flex items-center justify-center backdrop-blur-sm"
                              >
                                <Loader2 className="text-white animate-spin" size={40} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <label className="absolute -bottom-2 -right-2 w-12 h-12 primary-gradient rounded-2xl flex items-center justify-center text-white shadow-2xl cursor-pointer hover:scale-110 active:scale-95 transition-all z-10 border-4 border-white dark:border-slate-800">
                          <Camera size={20} />
                          <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
                        </label>
                      </div>
                      
                      <div className="text-center sm:text-left flex-1">
                        <h4 className="font-black text-2xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight truncate max-w-[300px]">{user?.user_metadata?.full_name || 'Anonymous User'}</h4>
                        <p className="text-sm text-slate-400 mb-5 font-medium">{user?.email}</p>
                        <div className="flex flex-wrap justify-center sm:justify-start gap-3">
                          <span className="px-4 py-1.5 bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest rounded-full border border-blue-500/20 flex items-center gap-1.5 shadow-sm">
                            <Check size={12} strokeWidth={3} /> Verified Member
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.2em]">First Name</label>
                        <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-4 focus:border-blue-500/50 outline-none text-base text-slate-900 dark:text-white transition-all font-bold placeholder:text-slate-300 shadow-sm" placeholder="e.g. John" />
                      </div>
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-[0.2em]">Last Name</label>
                        <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-4 focus:border-blue-500/50 outline-none text-base text-slate-900 dark:text-white transition-all font-bold placeholder:text-slate-300 shadow-sm" placeholder="e.g. Doe" />
                      </div>
                    </div>

                    <div className="pt-10 flex items-center justify-between border-t border-slate-200 dark:border-white/5 mt-auto">
                      <div className="text-[10px] uppercase font-black tracking-widest text-slate-300">Sync Status: Ready</div>
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSaveAccount} 
                        disabled={saveStatus === 'saving'} 
                        className="btn-premium px-10 py-4 text-white font-black rounded-2xl text-xs shadow-xl disabled:opacity-50 uppercase tracking-widest"
                      >
                        {saveStatus === 'saving' ? (
                          <span className="flex items-center gap-2 font-black uppercase"><Loader2 size={16} className="animate-spin" /> SYNCHRONIZING</span>
                        ) : saveStatus === 'saved' ? 'SYNC COMPLETE ✓' : 'SAVE CHANGES'}
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Preferences Tab */}
                {activeTab === 'preferences' && (
                  <motion.div 
                    key="preferences"
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }}
                    className="p-8 lg:p-12 space-y-8 flex-1"
                  >
                    <div>
                      <h3 className="font-headline font-black text-2xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Interface Configuration</h3>
                      <p className="text-sm text-slate-500">Fine-tune the visual experience of your dashboard.</p>
                    </div>

                    <div className="space-y-4">
                      {[
                        { key: 'dark', title: 'Midnight Protocol', desc: 'Activate dark-themed UI for low-light environments.', checked: darkMode, toggle: setDarkMode },
                        { key: 'compact', title: 'Dense Data View', desc: 'Reduce padding to display more information at once.', checked: compactView, toggle: setCompactView }
                      ].map(pref => (
                        <div key={pref.key} className="flex justify-between items-center bg-slate-500/5 dark:bg-white/[0.02] p-8 rounded-3xl border border-slate-200 dark:border-white/5 hover:bg-slate-500/10 transition-all shadow-sm">
                          <div>
                            <h4 className="font-black text-slate-900 dark:text-white text-lg uppercase tracking-tight">{pref.title}</h4>
                            <p className="text-sm text-slate-500 font-medium">{pref.desc}</p>
                          </div>
                          <Toggle checked={pref.checked} onChange={pref.toggle} />
                        </div>
                      ))}
                    </div>

                    <div className="pt-6 bg-slate-500/5 dark:bg-white/[0.02] p-8 rounded-3xl border border-slate-200 dark:border-white/5">
                      <label className="block text-[10px] font-black text-slate-400 mb-3 px-1 uppercase tracking-widest">Base Currency Designation</label>
                      <div className="relative">
                        <select 
                          value={currency} 
                          onChange={e => setCurrency(e.target.value as Currency)} 
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl px-6 py-4 outline-none text-base font-bold text-slate-900 dark:text-white appearance-none cursor-pointer group hover:border-blue-500/30 transition-all shadow-sm"
                        >
                          <option value="USD">USD — US Dollar ($)</option>
                          <option value="EUR">EUR — Euro (€)</option>
                          <option value="GBP">GBP — British Pound (£)</option>
                          <option value="NGN">NGN — Nigerian Naira (₦)</option>
                        </select>
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                          <ChevronRight size={20} className="rotate-90 text-slate-400" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1" /> {/* Spacer */}
                  </motion.div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                  <motion.div 
                    key="notifications"
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }}
                    className="p-8 lg:p-12 space-y-8 flex-1"
                  >
                    <div>
                      <h3 className="font-headline font-black text-2xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Renewal Alerts</h3>
                      <p className="text-sm text-slate-500">Configure how you receive billing and price change notifications.</p>
                    </div>

                    <div className="space-y-4">
                      {[
                        { key: 'renewals', title: 'Renewal Reminders', desc: 'Get notified 3 days before any subscription renews.' },
                        { key: 'priceChanges', title: 'Price Change Alerts', desc: 'Get notified if a subscription price increases.' },
                        { key: 'weeklySummary', title: 'Weekly Spend Recap', desc: 'Receive a summary of your weekly expenditure every Sunday.' },
                        { key: 'dormantWarning', title: 'Unused Service Tracker', desc: 'Identify services you haven\'t used in over a month.' }
                      ].map((notif) => (
                        <div key={notif.key} className="flex justify-between items-center p-6 bg-slate-500/5 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl hover:bg-slate-500/10 transition-all shadow-sm">
                          <div>
                            <h4 className="font-black text-slate-900 dark:text-white text-base uppercase tracking-tight">{notif.title}</h4>
                            <p className="text-xs text-slate-500 font-medium">{notif.desc}</p>
                          </div>
                          <Toggle checked={(notifications as any)[notif.key]} onChange={(v) => setNotification(notif.key, v)} />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                 )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                  <motion.div 
                    key="security"
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    className="p-8 lg:p-12 space-y-10 flex-1 flex flex-col"
                  >
                    <div>
                      <h3 className="font-headline font-black text-2xl text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Security & Privacy</h3>
                      <p className="text-sm text-slate-500">Secure your database access and manage credential keys.</p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-slate-400 px-1 uppercase tracking-widest">Update Password</label>
                        <input 
                          type="password" 
                          value={newPw} 
                          onChange={e => setNewPw(e.target.value)} 
                          className="w-full bg-slate-500/5 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl px-6 py-4 focus:border-blue-500/50 outline-none text-slate-900 dark:text-white transition-all font-bold placeholder:text-slate-300" 
                          placeholder="Min. 6 characters" 
                        />
                      </div>
                      {pwStatus && (
                        <p className={`text-xs font-black uppercase tracking-tight ${pwStatus.includes('updated') ? 'text-emerald-500' : 'text-red-500'}`}>{pwStatus}</p>
                      )}
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePasswordChange} 
                        disabled={pwStatus === 'saving'} 
                        className="w-full py-5 bg-slate-500/5 dark:bg-white/5 hover:shadow-lg text-slate-900 dark:text-white font-black rounded-[2rem] border border-slate-200 dark:border-white/10 transition-all text-[10px] tracking-widest uppercase shadow-sm"
                      >
                        {pwStatus === 'saving' ? 'UPDATING SECURE KEYS...' : 'REFRESH ACCESS KEYS'}
                      </motion.button>
                    </div>

                    <div className="pt-10 border-t border-slate-200 dark:border-white/5 mt-auto">
                      <div className="bg-red-500/5 p-8 rounded-[2.5rem] border border-red-500/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm hover:shadow-md transition-all">
                        <div className="text-center md:text-left">
                          <h4 className="font-black text-red-500 text-lg mb-1 uppercase tracking-tight">Purge Data Node</h4>
                          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Permanently delete your entire subscription history.</p>
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="bg-red-500 text-white font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg hover:shadow-red-500/20 transition-all"
                        >
                          <Trash2 size={16} /> INITIALIZE PURGE
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
