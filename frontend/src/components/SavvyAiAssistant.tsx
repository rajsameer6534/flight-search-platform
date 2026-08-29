'use client';

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Bot, Lightbulb, CheckCircle2, Compass } from 'lucide-react';
import { CabinClass } from '../types';

interface SavvyAiAssistantProps {
  onExecuteAiPlan: (parsed: any, flightResults: any) => void;
  loading: boolean;
}

export const SavvyAiAssistant: React.FC<SavvyAiAssistantProps> = ({
  onExecuteAiPlan,
  loading,
}) => {
  const [prompt, setPrompt] = useState(
    'Find flights for 3 friends traveling from Delhi, Mumbai and Bangalore to meet in Goa in late November in business class under 25000'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<any>(null);

  const samplePrompts = [
    '3 friends from Ranchi, Jharsuguda and Bhubaneswar meeting in Pune in November',
    'Round trip flight from Delhi to Dubai for 2 people in business class next month',
    'One way flight from Bengaluru to Goa for next weekend in economy',
    'Multi-city trip: London to Paris, then Paris to Rome, then Rome to Athens in September',
  ];

  const handleAnalyze = async (customPrompt?: string) => {
    const textToQuery = customPrompt || prompt;
    if (!textToQuery.trim()) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/savvy_search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToQuery }),
      });

      if (res.ok) {
        const data = await res.json();
        setParsedPreview(data.parsedQuery);
        onExecuteAiPlan(data.parsedQuery, data.flightResults);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUsePrompt = (text: string) => {
    setPrompt(text);
    handleAnalyze(text);
  };

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex items-center gap-3 p-3.5 bg-gradient-to-r from-purple-50 via-indigo-50 to-sky-50 rounded-2xl border border-purple-200">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/20">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-sm text-purple-950">
              Savvy AI Flight & Group Itinerary Assistant
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-200 text-purple-800">
              Agentic NLP Engine
            </span>
          </div>
          <p className="text-xs text-purple-800/80">
            Type anything in plain English — like multi-person trips, budget constraints, or open destination goals.
          </p>
        </div>
      </div>

      {/* Input Box */}
      <div className="relative">
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your trip e.g. 'We are 3 friends in Ranchi, Jharsuguda, and Bhubaneswar wanting to fly to Pune on Nov 1st in economy'..."
          className="w-full p-4 rounded-2xl bg-white border border-slate-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 text-slate-800 font-medium text-sm focus:outline-none shadow-sm transition-all"
        />

        <div className="mt-2 flex flex-col sm:flex-row justify-between items-center gap-2">
          {/* Example prompt pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Lightbulb className="h-3 w-3 text-amber-500" />
              Try asking:
            </span>
            {samplePrompts.slice(0, 2).map((sp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleUsePrompt(sp)}
                className="text-[11px] bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 font-medium px-2.5 py-1 rounded-lg border border-slate-200 transition-colors truncate max-w-[280px]"
              >
                &ldquo;{sp}&rdquo;
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleAnalyze()}
            disabled={isAnalyzing || loading}
            className="w-full sm:w-auto h-11 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-600 hover:from-purple-700 hover:to-sky-700 text-white font-extrabold text-xs shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
          >
            {isAnalyzing || loading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI Parsing & Querying...
              </span>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Parse & Execute Flight Search</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Parsed Query Banner */}
      {parsedPreview && (
        <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200 animate-in fade-in duration-200">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="font-extrabold text-emerald-950">
                AI Extracted Search Intent:
              </div>
              <div className="text-emerald-800 font-medium">
                {parsedPreview.naturalLanguageSummary}
              </div>
              <div className="flex gap-2 flex-wrap pt-1 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-bold">
                  Mode: {parsedPreview.tripType}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-bold">
                  Cabin: {parsedPreview.cabin}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-bold">
                  Travelers: {parsedPreview.adults}
                </span>
                {parsedPreview.budgetMax && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-bold">
                    Budget Cap: ₹{parsedPreview.budgetMax.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
