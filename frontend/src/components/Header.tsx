'use client';

import React, { useState, useEffect } from 'react';
import { Plane, Zap, ShieldCheck, DollarSign, Bell, Sparkles, Activity, Globe } from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCY_RATES } from '../utils/currency';

interface HeaderProps {
  currentCurrency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onOpenAlertsModal: () => void;
  onOpenLiveProvidersModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCurrency,
  onCurrencyChange,
  onOpenAlertsModal,
  onOpenLiveProvidersModal,
}) => {
  const [metrics, setMetrics] = useState<{ uptime: number; cacheHits: number } | null>(null);

  useEffect(() => {
    fetch('/api/metrics')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.cache) {
          setMetrics({
            uptime: data.uptimeSeconds,
            cacheHits: data.cache.l1Hits + data.cache.l2Hits,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-600 via-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
            <Plane className="h-5 w-5 transform -rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-700 via-blue-800 to-indigo-900">
                SkyMatrix
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
                LIVE METASEARCH
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium -mt-0.5 hidden sm:block">
              Multi-Origin & Skyscanner-Style Live Data Engine
            </p>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live Data Providers Modal Button */}
          <button
            type="button"
            onClick={onOpenLiveProvidersModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold transition-all"
            title="Configure Live Flight APIs (Duffel, Travelpayouts, RapidAPI)"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <Globe className="h-3.5 w-3.5 text-emerald-600" />
            <span className="hidden md:inline">Live Flight Sources</span>
          </button>

          {/* Price Alert Button */}
          <button
            onClick={onOpenAlertsModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors border border-slate-200"
          >
            <Bell className="h-3.5 w-3.5 text-sky-600" />
            <span className="hidden sm:inline">Price Alerts</span>
          </button>

          {/* Currency Switcher */}
          <div className="relative flex items-center">
            <select
              suppressHydrationWarning
              value={currentCurrency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="appearance-none bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-1.5 pl-3 pr-7 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer transition-all"
            >
              {Object.keys(CURRENCY_RATES).map((curr) => (
                <option key={curr} value={curr}>
                  {curr} ({CURRENCY_RATES[curr as CurrencyCode].symbol})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-2 text-slate-500 text-xs">▼</div>
          </div>
        </div>
      </div>
    </header>
  );
};
