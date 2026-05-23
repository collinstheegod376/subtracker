"use client";
import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'NGN';

const currencySymbols: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  NGN: '₦',
};

interface SettingsContextType {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  compactView: boolean;
  setCompactView: (v: boolean) => void;
  currency: Currency;
  setCurrency: (v: Currency) => void;
  currencySymbol: string;
  formatAmount: (amount: number) => string;
  notifications: {
    renewals: boolean;
    priceChanges: boolean;
    weeklySummary: boolean;
    dormantWarning: boolean;
  };
  setNotification: (key: string, value: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType>({} as SettingsContextType);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkModeState] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [currency, setCurrencyState] = useState<Currency>('NGN');
  const [notifications, setNotifications] = useState({
    renewals: true,
    priceChanges: true,
    weeklySummary: false,
    dormantWarning: false,
  });
  const [isInitialized, setIsInitialized] = useState(false);

  // Load saved settings from localStorage once on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app-settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.darkMode !== undefined) setDarkModeState(parsed.darkMode);
        if (parsed.compactView !== undefined) setCompactView(parsed.compactView);
        if (parsed.currency) setCurrencyState(parsed.currency);
        if (parsed.notifications) setNotifications(parsed.notifications);
      }
    } catch (e) {
      console.error("Failed to load settings", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Persist settings to localStorage ONLY after initialization
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('app-settings', JSON.stringify({ 
        darkMode, 
        compactView, 
        currency, 
        notifications 
      }));
    }
  }, [darkMode, compactView, currency, notifications, isInitialized]);

  // Toggle dark mode on <html>
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const setDarkMode = (v: boolean) => setDarkModeState(v);
  const setCurrency = (v: Currency) => setCurrencyState(v);

  const currencySymbol = currencySymbols[currency];

  const formatAmount = useCallback((amount: number) => {
    const formatted = amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    // Use a slightly wider thin space for Naira to prevent overlap in bold tracking-tight displays
    const symbol = currency === 'NGN' ? '₦ ' : currencySymbol; // U+2009 thin space
    return `${symbol}${formatted}`;
  }, [currency, currencySymbol]);

  const setNotification = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }));
  };

  return (
    <SettingsContext.Provider value={{
      darkMode, setDarkMode,
      compactView, setCompactView,
      currency, setCurrency,
      currencySymbol, formatAmount,
      notifications, setNotification,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
