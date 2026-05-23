"use client";
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNotifications, markAllNotificationsRead, subscribeToNotifications, type Notification } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { 
  Menu, 
  Search, 
  Bell, 
  BellOff, 
  HelpCircle, 
  Plus, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  Info,
  X
} from 'lucide-react';

export default function Header({ toggleMobile }: { toggleMobile: () => void }) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { user, profile } = useAuth();

  useEffect(() => {
    getNotifications()
      .then(n => {
        setNotifs(n);
        setUnreadCount(n.filter(x => !x.is_read).length);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const sub = subscribeToNotifications(user.id, (newNotif) => {
      setNotifs(prev => [newNotif, ...prev]);
      setUnreadCount(prev => prev + 1);
    });
    return () => sub.unsubscribe();
  }, [user?.id]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    try {
      await markAllNotificationsRead(user.id);
      setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  };

  return (
    <header className="fixed top-0 right-0 w-full lg:w-[calc(100%-16rem)] h-16 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl flex justify-between items-center px-4 lg:px-8 border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
      <div className="flex items-center gap-4 flex-1">
        <button className="lg:hidden text-slate-400 hover:text-slate-900 transition-colors" onClick={toggleMobile}>
          <Menu size={24} />
        </button>
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            className="w-full pl-10 pr-4 py-2 bg-slate-500/5 dark:bg-slate-800 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-slate-900 dark:text-slate-200 placeholder:text-slate-400" 
            placeholder="Search subscriptions..." 
            type="text" 
          />
        </div>
      </div>

      <div className="flex items-center gap-3 lg:gap-6">
        {/* Notifications */}
        <div className="relative" ref={ref}>
          <button 
            className="text-slate-400 hover:text-blue-500 transition-colors active:scale-90 relative"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={22} className={unreadCount > 0 ? "fill-blue-500/10" : ""} />
            {unreadCount > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center"
              >
                {unreadCount}
              </motion.span>
            )}
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div 
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="absolute right-0 top-12 w-80 glass-morphism rounded-2xl shadow-2xl overflow-hidden z-50 border border-slate-200 dark:border-white/5"
              >
                <div className="p-4 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-white/50 dark:bg-transparent">
                  <h4 className="font-black text-slate-900 dark:text-white text-xs uppercase tracking-widest">Protocol Alerts</h4>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-blue-500 text-[10px] font-black uppercase tracking-widest hover:underline">
                      Flush All
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto custom-scrollbar bg-white/50 dark:bg-transparent">
                  {notifs.length === 0 ? (
                    <div className="p-8 text-center">
                      <BellOff className="mx-auto text-slate-300 dark:text-slate-600 mb-2" size={32} />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Zero active alerts</p>
                    </div>
                  ) : (
                    notifs.map((n, i) => (
                      <motion.div 
                        key={n.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 border-b border-slate-50 dark:border-white/5 last:border-0 transition-colors ${!n.is_read ? 'bg-blue-500/5' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 text-blue-500">
                            {n.type === 'renewal' ? <Calendar size={14} /> : 
                             n.type === 'price_change' ? <TrendingUp size={14} /> : 
                             n.type === 'dormant' ? <AlertTriangle size={14} /> : 
                             <Info size={14} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">{n.title}</p>
                            <p className="text-[10px] font-medium text-slate-500 mt-0.5">{n.message}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button className="text-slate-400 hover:text-blue-500 transition-colors active:scale-90 hidden sm:block">
          <HelpCircle size={22} />
        </button>
        
        <div className="flex items-center gap-3">
          <a href="/add" className="px-4 py-2 lg:px-5 primary-gradient text-white text-xs font-black uppercase tracking-widest rounded-full active:scale-[0.95] transition-all shadow-lg flex items-center gap-2">
            <span className="hidden sm:inline">Add Record</span>
            <Plus size={18} strokeWidth={3} />
          </a>
          <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-slate-500/5 dark:bg-slate-800 overflow-hidden border-2 border-white dark:border-slate-800 shadow-lg shrink-0">
            {profile?.avatar_url ? (
               <img src={profile.avatar_url} alt="User Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xs">
                {user?.user_metadata?.full_name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
