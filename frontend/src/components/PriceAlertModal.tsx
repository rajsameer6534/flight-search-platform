'use client';

import React, { useState } from 'react';
import { Bell, CheckCircle2, Mail, X } from 'lucide-react';
import { AirportAutocomplete } from './AirportAutocomplete';
import { CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';

interface PriceAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  const [email, setEmail] = useState('');
  const [origin, setOrigin] = useState('Ranchi');
  const [destination, setDestination] = useState('Pune');
  const [targetPrice, setTargetPrice] = useState(6500);
  const [date, setDate] = useState(
    new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !origin || !destination || !targetPrice) return;

    setLoading(true);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          origin,
          destination,
          targetPrice: Number(targetPrice),
          currency,
          date,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Set Flight Price Alert</h3>
              <p className="text-xs text-slate-500">Get notified when fares drop below target</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
            <h4 className="font-extrabold text-base text-slate-900">Price Alert Activated!</h4>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              We&apos;ll notify <span className="font-bold text-slate-800">{email}</span> immediately
              when tickets for {origin} ➔ {destination} drop below{' '}
              <span className="font-bold text-emerald-700">{formatPrice(targetPrice, currency)}</span>.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Your Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 text-slate-900 font-semibold text-xs py-2.5 pl-9 pr-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <AirportAutocomplete
                label="Origin"
                value={origin}
                onChange={(val) => setOrigin(val)}
              />
              <AirportAutocomplete
                label="Destination"
                value={destination}
                onChange={(val) => setDestination(val)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Target Max Price
                </label>
                <input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
                  required
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-sky-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
              >
                <Bell className="h-4 w-4" />
                <span>Activate Free Alert</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
