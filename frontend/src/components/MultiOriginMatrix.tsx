'use client';

import React, { useState } from 'react';
import { Users, DollarSign, Award, Clock, ArrowRight, Sparkles, MapPin, CheckCircle } from 'lucide-react';
import { MultiOriginResponse, MultiOriginResultPerOrigin, CurrencyCode, FlightItinerary } from '../types';
import { formatPrice } from '../utils/currency';
import { FlightCard } from './FlightCard';

interface MultiOriginMatrixProps {
  data: MultiOriginResponse;
  currency: CurrencyCode;
  onSelectBooking: (itinerary: FlightItinerary) => void;
}

export const MultiOriginMatrix: React.FC<MultiOriginMatrixProps> = ({
  data,
  currency,
  onSelectBooking,
}) => {
  const [activeOriginTab, setActiveOriginTab] = useState<string>(
    data.results.length > 0 ? data.results[0].origin : ''
  );

  const selectedOriginData = data.results.find((r) => r.origin === activeOriginTab) || data.results[0];

  return (
    <div className="space-y-6">
      {/* Top Group Summary Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-sky-950 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Group Meeting Comparison
              </span>
              <span className="text-xs text-slate-400">Date: {data.date}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Meeting in <span className="text-sky-400">{data.destination}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Comparing departures for {data.results.length} travelers from{' '}
              <span className="text-white font-bold">
                {data.results.map((r) => r.origin).join(', ')}
              </span>
              .
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <div className="text-[11px] text-slate-300 font-bold uppercase">Total Group Fare</div>
              <div className="text-xl sm:text-2xl font-black text-white mt-0.5">
                {formatPrice(data.totalCombinedFare, currency)}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <div className="text-[11px] text-slate-300 font-bold uppercase">Fair-Share Split</div>
              <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">
                {formatPrice(data.fairShareSplit, currency)}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 col-span-2 sm:col-span-1">
              <div className="text-[11px] text-slate-300 font-bold uppercase">Cheapest Origin</div>
              <div className="text-base sm:text-lg font-black text-sky-300 mt-0.5 truncate">
                {data.cheapestOrigin}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Origin Cards */}
      <div>
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-emerald-600" />
          Fares Breakdown Per Origin
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.results.map((originItem) => {
            const isCheapest = originItem.origin === data.cheapestOrigin;
            return (
              <div
                key={originItem.originCode}
                className={`bg-white rounded-2xl p-5 border transition-all relative flex flex-col justify-between ${
                  isCheapest
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                    : 'border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                {isCheapest && (
                  <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs">
                    <Award className="h-3 w-3" />
                    Best Origin Deal
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-extrabold text-base text-slate-900">
                        {originItem.origin} ({originItem.originCode})
                      </h4>
                      <p className="text-[11px] text-slate-500">➔ {data.destinationCity}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded-lg text-slate-700">
                      {originItem.itinerary.length} Flights
                    </span>
                  </div>

                  <div className="my-4 py-3 px-3.5 bg-slate-50 rounded-xl">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Lowest Fare</div>
                    <div className="text-2xl font-black text-slate-900 mt-0.5">
                      {formatPrice(originItem.cheapestFare, currency)}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 font-semibold">
                      <Clock className="h-3 w-3 text-slate-400" />
                      Fastest: {Math.floor(originItem.fastestDurationMinutes / 60)}h{' '}
                      {originItem.fastestDurationMinutes % 60}m
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveOriginTab(originItem.origin)}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                    activeOriginTab === originItem.origin
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <span>{activeOriginTab === originItem.origin ? 'Viewing Flights' : 'View Flight Options'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Origin Flight Options Roster */}
      {selectedOriginData && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Available Flights from {selectedOriginData.origin} ➔ {data.destinationCity}
              </h3>
              <p className="text-xs text-slate-500">
                Showing {selectedOriginData.itinerary.length} route options sorted by price
              </p>
            </div>

            {/* Origin switch tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {data.results.map((r) => (
                <button
                  key={r.originCode}
                  onClick={() => setActiveOriginTab(r.origin)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeOriginTab === r.origin
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.originCode}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {selectedOriginData.itinerary.map((flight) => (
              <FlightCard
                key={flight.id}
                item={{
                  itinerary: [flight],
                  totalFare: flight.fare,
                  currency: flight.currency,
                  durationMinutes: flight.durationMinutes,
                  stops: flight.stops,
                  bookingDeeplink: flight.bookingDeeplink,
                  score: flight.qualityScore,
                }}
                currency={currency}
                onSelectBooking={() => onSelectBooking(flight)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Meet-in-the-Middle Destination Suggestions */}
      {data.meetingInsights?.suggestedAlternativeDestinations &&
        data.meetingInsights.suggestedAlternativeDestinations.length > 0 && (
          <div className="mt-8 bg-gradient-to-tr from-sky-50 via-indigo-50 to-slate-50 p-6 rounded-3xl border border-sky-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h3 className="font-extrabold text-base text-slate-900">
                Open-Destination &ldquo;Meet in the Middle&rdquo; Explorer
              </h3>
            </div>
            <p className="text-xs text-slate-600 mb-4 max-w-2xl">
              If your meeting destination isn&apos;t set in stone, these alternate hubs offer the lowest
              combined travel fares for all {data.results.length} members of your group:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {data.meetingInsights.suggestedAlternativeDestinations.map((alt) => (
                <div
                  key={alt.code}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      <MapPin className="h-3.5 w-3.5 text-sky-600" />
                      {alt.city} ({alt.code})
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Avg. Travel: {Math.floor(alt.avgDurationMinutes / 60)}h{' '}
                      {alt.avgDurationMinutes % 60}m
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Group Total</div>
                      <div className="text-base font-black text-indigo-900">
                        {formatPrice(alt.combinedFare, currency)}
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800">
                      Ideal Hub ➔
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  );
};
