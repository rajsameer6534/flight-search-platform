'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Search, Plane, Calendar, Users, Briefcase } from 'lucide-react';
import { AirportAutocomplete } from './AirportAutocomplete';
import { MultiCityLeg, CabinClass } from '../types';

interface MultiCityFormProps {
  onSearch: (params: { legs: MultiCityLeg[]; adults: number; cabin: CabinClass }) => void;
  loading: boolean;
}

export const MultiCityForm: React.FC<MultiCityFormProps> = ({ onSearch, loading }) => {
  const today = new Date();
  const date1 = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const date2 = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const date3 = new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [legs, setLegs] = useState<MultiCityLeg[]>([
    { from: 'London', to: 'Paris', date: date1 },
    { from: 'Paris', to: 'Rome', date: date2 },
    { from: 'Rome', to: 'Athens', date: date3 },
  ]);

  const [adults, setAdults] = useState(1);
  const [cabin, setCabin] = useState<CabinClass>('economy');

  const handleLegChange = (index: number, field: keyof MultiCityLeg, value: string) => {
    const updated = [...legs];
    updated[index] = { ...updated[index], [field]: value };
    // Auto populate next leg's 'from' with this leg's 'to'
    if (field === 'to' && index < legs.length - 1 && !updated[index + 1].from) {
      updated[index + 1].from = value;
    }
    setLegs(updated);
  };

  const addLeg = () => {
    if (legs.length >= 6) return;
    const lastLeg = legs[legs.length - 1];
    const nextDate = new Date(new Date(lastLeg.date).getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setLegs([...legs, { from: lastLeg.to || '', to: '', date: nextDate }]);
  };

  const removeLeg = (index: number) => {
    if (legs.length <= 2) return;
    setLegs(legs.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const leg of legs) {
      if (!leg.from || !leg.to || !leg.date) {
        alert('Please fill out all origin, destination and date fields for all legs.');
        return;
      }
    }
    onSearch({ legs, adults, cabin });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {legs.map((leg, index) => (
          <div
            key={index}
            className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-all flex flex-col md:flex-row gap-3 items-end"
          >
            <div className="flex items-center gap-2 pb-2 md:pb-0">
              <span className="h-6 w-6 rounded-full bg-sky-100 text-sky-800 font-bold text-xs flex items-center justify-center">
                {index + 1}
              </span>
              <span className="text-xs font-bold text-slate-700 md:hidden">Leg {index + 1}</span>
            </div>

            <div className="flex-1 w-full">
              <AirportAutocomplete
                label={`Leg ${index + 1} From`}
                placeholder="Origin City / Code"
                value={leg.from}
                onChange={(val) => handleLegChange(index, 'from', val)}
              />
            </div>

            <div className="flex-1 w-full">
              <AirportAutocomplete
                label={`Leg ${index + 1} To`}
                placeholder="Destination City / Code"
                value={leg.to}
                onChange={(val) => handleLegChange(index, 'to', val)}
              />
            </div>

            <div className="w-full md:w-44">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Date
              </label>
              <input
                type="date"
                value={leg.date}
                onChange={(e) => handleLegChange(index, 'date', e.target.value)}
                className="w-full bg-white text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:outline-none"
                required
              />
            </div>

            {legs.length > 2 && (
              <button
                type="button"
                onClick={() => removeLeg(index)}
                className="h-10 w-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors mb-0.5"
                title="Remove Leg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add Leg button */}
      {legs.length < 6 && (
        <button
          type="button"
          onClick={addLeg}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/50 hover:bg-sky-50 text-sky-700 font-bold text-xs transition-all"
        >
          <Plus className="h-4 w-4" />
          Add Another Leg (Up to 6)
        </button>
      )}

      {/* Row 2: Passengers & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 items-center border-t border-slate-200">
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Travelers
          </label>
          <div className="relative flex items-center">
            <Users className="absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={adults}
              onChange={(e) => setAdults(parseInt(e.target.value, 10))}
              className="w-full bg-slate-50 text-slate-800 font-semibold text-xs py-2.5 pl-9 pr-8 rounded-xl border border-slate-200 focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Cabin Class
          </label>
          <div className="relative flex items-center">
            <Briefcase className="absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={cabin}
              onChange={(e) => setCabin(e.target.value as CabinClass)}
              className="w-full bg-slate-50 text-slate-800 font-semibold text-xs py-2.5 pl-9 pr-8 rounded-xl border border-slate-200 focus:outline-none"
            >
              <option value="economy">Economy</option>
              <option value="premium_economy">Premium Economy</option>
              <option value="business">Business Class</option>
              <option value="first">First Class</option>
            </select>
          </div>
        </div>

        <div className="sm:col-span-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto h-11 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm px-8 rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
          >
            {loading ? (
              <span>Solving Itinerary Routes...</span>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Search Multi-City Itinerary</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
