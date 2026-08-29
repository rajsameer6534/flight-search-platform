'use client';

import React from 'react';
import { Zap, Database, Server, Clock } from 'lucide-react';

interface MetricsBannerProps {
  cached?: boolean;
  cacheLayer?: 'L1' | 'L2' | 'None';
  latencyMs?: number;
  totalResults?: number;
}

export const MetricsBanner: React.FC<MetricsBannerProps> = ({
  cached,
  cacheLayer,
  latencyMs = 12,
  totalResults = 0,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-100/90 rounded-xl text-[11px] font-semibold text-slate-600 border border-slate-200">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-slate-800">
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          {totalResults} Flight Options Discovered
        </span>

        <span className="hidden sm:inline text-slate-300">|</span>

        <span className="hidden sm:flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          Latency: <strong className="text-slate-900">{latencyMs}ms</strong>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px]">
          <Database className="h-3 w-3 text-sky-600" />
          <span>Cache: </span>
          <strong className={cached ? 'text-emerald-600' : 'text-slate-500'}>
            {cached ? `${cacheLayer} Hit` : 'Live API Compute'}
          </strong>
        </div>
      </div>
    </div>
  );
};
