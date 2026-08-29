'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Plane, MapPin, Building, Search, X } from 'lucide-react';
import { Airport } from '../types';

interface AirportAutocompleteProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string, airport?: Airport) => void;
  icon?: React.ReactNode;
}

export const AirportAutocomplete: React.FC<AirportAutocompleteProps> = ({
  label,
  placeholder = 'City or Airport Code',
  value,
  onChange,
  icon,
}) => {
  const [query, setQuery] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchAirports = async (searchTerm: string) => {
    setLoading(true);
    try {
      const url = searchTerm
        ? `/api/airports?q=${encodeURIComponent(searchTerm)}`
        : `/api/airports`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    setIsOpen(true);
    searchAirports(val);
  };

  const handleFocus = () => {
    setIsOpen(true);
    searchAirports(query);
  };

  const handleSelect = (airport: Airport) => {
    const displayVal = `${airport.city} (${airport.iata})`;
    setQuery(displayVal);
    onChange(airport.city, airport);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuery('');
    onChange('');
    setIsOpen(true);
    searchAirports('');
  };

  return (
    <div className="relative flex-1" ref={wrapperRef}>
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </label>
      <div className="relative flex items-center">
        <div className="absolute left-3 text-slate-400">
          {icon || <MapPin className="h-4 w-4" />}
        </div>
        <input
          type="text"
          value={query}
          onFocus={handleFocus}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-900 font-semibold text-sm pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-64 overflow-y-auto divide-y divide-slate-100 animate-in fade-in slide-in-from-top-1 duration-150">
          {loading ? (
            <div className="p-4 text-center text-xs text-slate-500">Searching airports...</div>
          ) : results.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              No airports found. Try city or code.
            </div>
          ) : (
            results.map((airport) => (
              <button
                key={airport.iata}
                type="button"
                onClick={() => handleSelect(airport)}
                className="w-full px-3.5 py-2.5 text-left hover:bg-sky-50 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-lg bg-slate-100 group-hover:bg-sky-100 flex items-center justify-center text-slate-600 group-hover:text-sky-700 font-bold text-xs">
                    {airport.iata}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-sky-900">
                      {airport.city}
                      <span className="text-[11px] font-normal text-slate-500 ml-1.5">
                        {airport.name}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">{airport.country}</div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-slate-400 group-hover:text-sky-600">
                  Select
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
