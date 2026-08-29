'use client';

import React, { useState } from 'react';
import { Users, Plus, X, Sparkles, MapPin, Search, Compass, Share2 } from 'lucide-react';
import { AirportAutocomplete } from './AirportAutocomplete';
import { CabinClass } from '../types';

interface MultiOriginFormProps {
  onSearch: (params: {
    origins: string[];
    destination: string;
    date: string;
    adults: number;
    cabin?: CabinClass;
  }) => void;
  loading: boolean;
}

export const MultiOriginForm: React.FC<MultiOriginFormProps> = ({ onSearch, loading }) => {
  const [origins, setOrigins] = useState<string[]>(['Ranchi', 'Jharsuguda', 'Bhubaneswar']);
  const [destination, setDestination] = useState('Pune');
  
  const today = new Date();
  const defaultDate = new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [date, setDate] = useState(defaultDate);
  const [adults, setAdults] = useState(1);
  const [cabin, setCabin] = useState<CabinClass>('economy');

  const addOrigin = () => {
    if (origins.length >= 8) return;
    setOrigins([...origins, '']);
  };

  const updateOrigin = (index: number, val: string) => {
    const next = [...origins];
    next[index] = val;
    setOrigins(next);
  };

  const removeOrigin = (index: number) => {
    if (origins.length <= 2) return;
    setOrigins(origins.filter((_, i) => i !== index));
  };

  const handleApplyPreset = (presetOrigins: string[], presetDest: string) => {
    setOrigins(presetOrigins);
    setDestination(presetDest);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOrigins = origins.filter((o) => o.trim().length > 0);
    if (validOrigins.length < 2) {
      alert('Please specify at least 2 origin cities.');
      return;
    }
    if (!destination) {
      alert('Please specify a destination city.');
      return;
    }
    onSearch({
      origins: validOrigins,
      destination,
      date,
      adults,
      cabin,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Blueprint Feature Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50 to-purple-50 border border-sky-200/80">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-sky-600 text-white flex items-center justify-center">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-sky-950">
              Multi-Origin to One Destination Comparison
            </div>
            <div className="text-[11px] text-sky-700">
              Concurrently query multiple friend locations and calculate group total, per-origin split & fair shares.
            </div>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Presets:</span>
          <button
            type="button"
            onClick={() => handleApplyPreset(['Ranchi', 'Jharsuguda', 'Bhubaneswar'], 'Pune')}
            className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-white border border-sky-300 text-sky-800 hover:bg-sky-50 transition-colors shadow-xs"
          >
            Ranchi + Jharsuguda + BBI ➔ Pune
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset(['Delhi', 'Mumbai', 'Bengaluru'], 'Goa')}
            className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-white border border-indigo-300 text-indigo-800 hover:bg-indigo-50 transition-colors shadow-xs"
          >
            Delhi + Mumbai + BLR ➔ Goa
          </button>
        </div>
      </div>

      {/* Grid: Multiple Origins on Left, Single Destination on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Origin Cities List */}
        <div className="lg:col-span-7 space-y-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-sky-600" />
              Origin Cities ({origins.length})
            </label>
            {origins.length < 8 && (
              <button
                type="button"
                onClick={addOrigin}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Origin
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {origins.map((origin, idx) => (
              <div key={idx} className="relative flex items-center gap-1.5 bg-white p-2 rounded-xl border border-slate-200">
                <span className="h-6 w-6 rounded-md bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <AirportAutocomplete
                    label={`Origin ${idx + 1}`}
                    placeholder={`e.g. Origin ${idx + 1}`}
                    value={origin}
                    onChange={(val) => updateOrigin(idx, val)}
                  />
                </div>
                {origins.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOrigin(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Common Destination & Date */}
        <div className="lg:col-span-5 space-y-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Common Meeting Destination
          </label>

          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <AirportAutocomplete
              label="Meeting City (Destination)"
              placeholder="e.g. Pune (PNQ)"
              value={destination}
              onChange={(val) => setDestination(val)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Travel Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Cabin
              </label>
              <select
                value={cabin}
                onChange={(e) => setCabin(e.target.value as CabinClass)}
                className="w-full bg-white text-slate-800 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none"
              >
                <option value="economy">Economy</option>
                <option value="premium_economy">Premium</option>
                <option value="business">Business</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex flex-col sm:flex-row justify-end items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto h-12 bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 hover:from-sky-700 hover:to-purple-700 text-white font-extrabold text-sm px-8 rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2.5 transition-all transform active:scale-95 disabled:opacity-70"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Comparing Multi-Origin Fares Concurrently...
            </span>
          ) : (
            <>
              <Users className="h-4 w-4" />
              <span>Compare All Origins & Total Cost</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
