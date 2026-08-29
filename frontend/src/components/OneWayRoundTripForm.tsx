'use client';

import React, { useState } from 'react';
import { Plane, Calendar, Users, Briefcase, ArrowRightLeft, Search } from 'lucide-react';
import { AirportAutocomplete } from './AirportAutocomplete';
import { CabinClass } from '../types';

interface OneWayRoundTripFormProps {
  isRoundTrip: boolean;
  onSearch: (params: {
    origin: string;
    destination: string;
    date: string;
    returnDate?: string;
    adults: number;
    cabin: CabinClass;
  }) => void;
  loading: boolean;
}

export const OneWayRoundTripForm: React.FC<OneWayRoundTripFormProps> = ({
  isRoundTrip,
  onSearch,
  loading,
}) => {
  const [origin, setOrigin] = useState('Ranchi');
  const [destination, setDestination] = useState('Pune');
  
  const today = new Date();
  const defaultDep = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultRet = new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [date, setDate] = useState(defaultDep);
  const [returnDate, setReturnDate] = useState(defaultRet);
  const [adults, setAdults] = useState(1);
  const [cabin, setCabin] = useState<CabinClass>('economy');

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !date) return;
    onSearch({
      origin,
      destination,
      date,
      returnDate: isRoundTrip ? returnDate : undefined,
      adults,
      cabin,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        {/* Origin */}
        <div className="md:col-span-4 relative">
          <AirportAutocomplete
            label="From (Origin)"
            placeholder="e.g. Ranchi (IXR)"
            value={origin}
            onChange={(val) => setOrigin(val)}
            icon={<Plane className="h-4 w-4 text-sky-600 transform -rotate-45" />}
          />
        </div>

        {/* Swap Button */}
        <div className="hidden md:flex md:col-span-1 justify-center pb-1">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap Origin & Destination"
            className="h-10 w-10 rounded-full border border-slate-200 bg-white hover:bg-sky-50 text-slate-600 hover:text-sky-600 flex items-center justify-center transition-all shadow-sm active:scale-95"
          >
            <ArrowRightLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Destination */}
        <div className="md:col-span-4">
          <AirportAutocomplete
            label="To (Destination)"
            placeholder="e.g. Pune (PNQ)"
            value={destination}
            onChange={(val) => setDestination(val)}
            icon={<Plane className="h-4 w-4 text-emerald-600 transform rotate-45" />}
          />
        </div>

        {/* Dates */}
        <div className={isRoundTrip ? 'md:col-span-3 grid grid-cols-2 gap-2' : 'md:col-span-3'}>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Departure
            </label>
            <div className="relative flex items-center">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:outline-none transition-all"
                required
              />
            </div>
          </div>

          {isRoundTrip && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Return
              </label>
              <div className="relative flex items-center">
                <input
                  type="date"
                  value={returnDate}
                  min={date}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:outline-none transition-all"
                  required
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Passengers, Cabin & Search Button */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 items-center">
        {/* Travelers */}
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Travelers
          </label>
          <div className="relative flex items-center">
            <Users className="absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={adults}
              onChange={(e) => setAdults(parseInt(e.target.value, 10))}
              className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 font-semibold text-xs py-2.5 pl-9 pr-8 rounded-xl border border-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer transition-all"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cabin */}
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Cabin Class
          </label>
          <div className="relative flex items-center">
            <Briefcase className="absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={cabin}
              onChange={(e) => setCabin(e.target.value as CabinClass)}
              className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 font-semibold text-xs py-2.5 pl-9 pr-8 rounded-xl border border-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer transition-all"
            >
              <option value="economy">Economy</option>
              <option value="premium_economy">Premium Economy</option>
              <option value="business">Business Class</option>
              <option value="first">First Class</option>
            </select>
          </div>
        </div>

        {/* Quick Route Suggestions */}
        <div className="sm:col-span-3 hidden lg:flex flex-col justify-end">
          <span className="text-[10px] text-slate-400 font-semibold uppercase mb-1">Popular Quick Routes:</span>
          <div className="flex gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => { setOrigin('DEL'); setDestination('BOM'); }}
              className="text-[11px] bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-800 font-medium px-2 py-0.5 rounded-md transition-colors"
            >
              DEL ➔ BOM
            </button>
            <button
              type="button"
              onClick={() => { setOrigin('IXR'); setDestination('PNQ'); }}
              className="text-[11px] bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-800 font-medium px-2 py-0.5 rounded-md transition-colors"
            >
              IXR ➔ PNQ
            </button>
            <button
              type="button"
              onClick={() => { setOrigin('BLR'); setDestination('GOI'); }}
              className="text-[11px] bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-800 font-medium px-2 py-0.5 rounded-md transition-colors"
            >
              BLR ➔ GOI
            </button>
          </div>
        </div>

        {/* Search Button */}
        <div className="sm:col-span-3 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm px-6 rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Searching Live...
              </span>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Search Flights</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
