'use client';

import React, { useState, useEffect } from 'react';
import { Globe, Key, CheckCircle2, Shield, Radio, X, ExternalLink, RefreshCw, Zap } from 'lucide-react';

interface LiveProvidersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveProvidersModal: React.FC<LiveProvidersModalProps> = ({ isOpen, onClose }) => {
  const [providers, setProviders] = useState<any[]>([]);
  const [travelpayoutsToken, setTravelpayoutsToken] = useState('');
  const [duffelApiKey, setDuffelApiKey] = useState('');
  const [rapidApiKey, setRapidApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load existing keys from localStorage
    setTravelpayoutsToken(localStorage.getItem('skymatrix_tp_token') || '');
    setDuffelApiKey(localStorage.getItem('skymatrix_duffel_key') || '');
    setRapidApiKey(localStorage.getItem('skymatrix_rapidapi_key') || '');

    fetch('/api/providers')
      .then((res) => res.json())
      .then((data) => {
        if (data.providers) setProviders(data.providers);
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('skymatrix_tp_token', travelpayoutsToken.trim());
    localStorage.setItem('skymatrix_duffel_key', duffelApiKey.trim());
    localStorage.setItem('skymatrix_rapidapi_key', rapidApiKey.trim());
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 text-white flex items-center justify-center">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Live Flight Data Sources & Skyscanner Architecture
              </h3>
              <p className="text-xs text-slate-500">
                Multi-supplier live polling, GDS, NDC & Metasearch API adapters
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Architectural Explainer */}
        <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200/70 text-xs space-y-2">
          <div className="font-black text-sky-950 flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-500" />
            How Skyscanner & SkyMatrix Fetch Live Data:
          </div>
          <p className="text-sky-900 font-medium leading-relaxed">
            Skyscanner uses a <strong>Create & Poll Session Pipeline</strong>. When a search is created,
            the backend opens async parallel connections to <strong>GDS (Amadeus/Sabre)</strong>,{' '}
            <strong>NDC Direct Carrier APIs (Duffel/Lufthansa/Emirates)</strong>, and{' '}
            <strong>Metasearch Aggregators (Travelpayouts/Aviasales)</strong>. As suppliers respond, fares
            are streamed in real-time, deduplicated, and sorted by lowest price.
          </p>
        </div>

        {/* Live Providers Status List */}
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Active Data Providers
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {providers.map((p, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-slate-900">{p.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                      LIVE
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold">{p.type}</div>
                  <p className="text-[11px] text-slate-600 mt-1">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom API Key Configuration */}
        <form onSubmit={handleSaveKeys} className="mt-6 space-y-3 border-t border-slate-100 pt-4">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Key className="h-3.5 w-3.5 text-sky-600" />
            Connect Your Custom Live API Keys (Optional)
          </h4>
          <p className="text-[11px] text-slate-500">
            You can plug in your own live API tokens below. If left empty, SkyMatrix uses its
            built-in real-time flight engine and active fallback feeds.
          </p>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Travelpayouts / Aviasales Token
            </label>
            <input
              type="text"
              value={travelpayoutsToken}
              onChange={(e) => setTravelpayoutsToken(e.target.value)}
              placeholder="e.g. 8a9f0b12c34..."
              className="w-full bg-slate-50 text-slate-900 font-mono text-xs py-2 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Duffel API Key (NDC Carrier Connect)
            </label>
            <input
              type="password"
              value={duffelApiKey}
              onChange={(e) => setDuffelApiKey(e.target.value)}
              placeholder="duffel_test_..."
              className="w-full bg-slate-50 text-slate-900 font-mono text-xs py-2 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              RapidAPI Key (Skyscanner / Google Flights)
            </label>
            <input
              type="password"
              value={rapidApiKey}
              onChange={(e) => setRapidApiKey(e.target.value)}
              placeholder="e.g. 5a1b..."
              className="w-full bg-slate-50 text-slate-900 font-mono text-xs py-2 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            {saved ? (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" /> API Keys Saved!
              </span>
            ) : <span />}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-sky-500/20"
              >
                Save Live Provider Config
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
