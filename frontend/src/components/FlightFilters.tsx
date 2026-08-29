'use client';

import React from 'react';
import { Filter, SlidersHorizontal, RotateCcw, Clock, Plane, DollarSign } from 'lucide-react';
import { CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';

export interface FilterState {
  stops: number[]; // e.g. [0, 1]
  timeWindows: string[]; // ['morning', 'afternoon', 'evening']
  selectedAirlines: string[];
  maxPrice: number;
  refundableOnly: boolean;
  sortBy: 'cheapest' | 'fastest' | 'score' | 'departure';
}

interface FlightFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  availableAirlines: string[];
  minPrice: number;
  maxPriceLimit: number;
  currency: CurrencyCode;
}

export const FlightFilters: React.FC<FlightFiltersProps> = ({
  filters,
  onChange,
  availableAirlines,
  minPrice,
  maxPriceLimit,
  currency,
}) => {
  const toggleStop = (stop: number) => {
    const next = filters.stops.includes(stop)
      ? filters.stops.filter((s) => s !== stop)
      : [...filters.stops, stop];
    onChange({ ...filters, stops: next });
  };

  const toggleTimeWindow = (window: string) => {
    const next = filters.timeWindows.includes(window)
      ? filters.timeWindows.filter((w) => w !== window)
      : [...filters.timeWindows, window];
    onChange({ ...filters, timeWindows: next });
  };

  const toggleAirline = (airline: string) => {
    const next = filters.selectedAirlines.includes(airline)
      ? filters.selectedAirlines.filter((a) => a !== airline)
      : [...filters.selectedAirlines, airline];
    onChange({ ...filters, selectedAirlines: next });
  };

  const handleReset = () => {
    onChange({
      stops: [],
      timeWindows: [],
      selectedAirlines: [],
      maxPrice: maxPriceLimit,
      refundableOnly: false,
      sortBy: 'cheapest',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-sky-600" />
          <h3 className="font-extrabold text-sm text-slate-900">Search Filters</h3>
        </div>
        <button
          onClick={handleReset}
          className="text-[11px] font-bold text-sky-600 hover:text-sky-850 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset All
        </button>
      </div>

      {/* Sort Option */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Sort Results By
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'cheapest', label: 'Cheapest' },
            { id: 'fastest', label: 'Fastest' },
            { id: 'score', label: 'Best Score' },
            { id: 'departure', label: 'Earliest' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange({ ...filters, sortBy: opt.id as any })}
              className={`text-xs font-bold py-2 px-2.5 rounded-xl border transition-all ${
                filters.sortBy === opt.id
                  ? 'bg-sky-50 border-sky-500 text-sky-800 shadow-2xs'
                  : 'bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Number of Stops */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Flight Stops
        </label>
        <div className="space-y-1.5">
          {[
            { label: 'Direct / Non-stop', value: 0 },
            { label: '1 Stop', value: 1 },
          ].map((item) => (
            <label
              key={item.value}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition-colors"
            >
              <span className="text-xs font-semibold text-slate-800">{item.label}</span>
              <input
                type="checkbox"
                checked={filters.stops.includes(item.value)}
                onChange={() => toggleStop(item.value)}
                className="h-4 w-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Max Price Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Max Price
          </label>
          <span className="text-xs font-black text-sky-700">
            {formatPrice(filters.maxPrice, currency)}
          </span>
        </div>
        <input
          type="range"
          min={minPrice || 2000}
          max={maxPriceLimit || 40000}
          step={500}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: parseInt(e.target.value, 10) })}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
          <span>{formatPrice(minPrice || 2000, currency)}</span>
          <span>{formatPrice(maxPriceLimit || 40000, currency)}</span>
        </div>
      </div>

      {/* Departure Time Quadrants */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Departure Time
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'early', label: 'Early Morning', time: 'Before 6 AM' },
            { id: 'morning', label: 'Morning', time: '6 AM - 12 PM' },
            { id: 'afternoon', label: 'Afternoon', time: '12 PM - 6 PM' },
            { id: 'evening', label: 'Evening', time: 'After 6 PM' },
          ].map((item) => {
            const active = filters.timeWindows.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleTimeWindow(item.id)}
                className={`p-2 text-left rounded-xl border transition-all ${
                  active
                    ? 'bg-sky-50 border-sky-400 text-sky-900'
                    : 'bg-slate-50/60 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-[11px] font-bold">{item.label}</div>
                <div className="text-[10px] text-slate-400">{item.time}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Airlines Checkboxes */}
      {availableAirlines.length > 0 && (
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Airlines ({availableAirlines.length})
          </label>
          <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
            {availableAirlines.map((airline) => (
              <label
                key={airline}
                className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700"
              >
                <span>{airline}</span>
                <input
                  type="checkbox"
                  checked={
                    filters.selectedAirlines.length === 0 ||
                    filters.selectedAirlines.includes(airline)
                  }
                  onChange={() => toggleAirline(airline)}
                  className="h-4 w-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
