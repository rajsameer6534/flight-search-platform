'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, Sparkles, X } from 'lucide-react';
import { PriceTrendResponse, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';

interface PriceTrendChartProps {
  origin: string;
  destination: string;
  currency: CurrencyCode;
  onClose: () => void;
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({
  origin,
  destination,
  currency,
  onClose,
}) => {
  const [data, setData] = useState<PriceTrendResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/trends?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`)
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [origin, destination]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Fare Trends & Predictive Advice
              </h3>
              <p className="text-xs text-slate-500">
                {origin} ➔ {destination}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Analyzing 30-day fare volatility models...
          </div>
        ) : !data ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No price history available for this route.
          </div>
        ) : (
          <div className="space-y-6 pt-4">
            {/* Prediction Banner */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                    Recommendation: {data.prediction.recommendation}
                  </span>
                  <span className="text-xs text-emerald-800 font-bold">
                    ({Math.round(data.prediction.confidence * 100)}% confidence)
                  </span>
                </div>
                <p className="text-xs text-emerald-900 mt-1 font-medium">
                  {data.prediction.explanation}
                </p>
              </div>
            </div>

            {/* Price Chart Graphic (CSS Bar visualizer) */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-3">
                14-Day Price Forecast (Daily Lows)
              </h4>
              <div className="h-40 flex items-end justify-between gap-1.5 pt-4 pb-2 px-2 bg-slate-50 rounded-2xl border border-slate-200">
                {data.forecastTrend.map((pt, i) => {
                  const maxPrice = Math.max(...data.forecastTrend.map((p) => p.price));
                  const minPrice = Math.min(...data.forecastTrend.map((p) => p.price));
                  const heightPercent = Math.max(
                    20,
                    Math.round(((pt.price - minPrice) / (maxPrice - minPrice || 1)) * 75 + 20)
                  );

                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                      {/* Tooltip */}
                      <div className="absolute -top-9 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold py-1 px-2 rounded-md pointer-events-none whitespace-nowrap z-10">
                        {formatPrice(pt.price, currency)}
                        <br />
                        {pt.date.slice(5)}
                      </div>

                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-t-md transition-all ${
                          pt.isLowest
                            ? 'bg-emerald-500 group-hover:bg-emerald-600'
                            : 'bg-sky-400 group-hover:bg-sky-500'
                        }`}
                      />
                      <span className="text-[9px] text-slate-400 font-medium truncate">
                        {pt.date.slice(8)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 inline-block" />
                  Lowest Fare Window
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-sky-400 inline-block" />
                  Standard Fare
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all"
              >
                Close Insights
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
