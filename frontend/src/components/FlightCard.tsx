'use client';

import React from 'react';
import { Plane, Clock, ShieldCheck, Luggage, ArrowRight, ExternalLink, Leaf } from 'lucide-react';
import { SearchResultItem, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';

interface FlightCardProps {
  item: SearchResultItem;
  currency: CurrencyCode;
  onSelectBooking: (item: SearchResultItem) => void;
}

export const FlightCard: React.FC<FlightCardProps> = ({
  item,
  currency,
  onSelectBooking,
}) => {
  const isMultiLeg = item.itinerary.length > 1;

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch {
      return isoString;
    }
  };

  const formatDuration = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-sky-300 shadow-sm hover:shadow-md transition-all p-4 sm:p-5 flex flex-col justify-between gap-4 group">
      <div className="space-y-4">
        {item.itinerary.map((flight, idx) => (
          <div key={flight.id || idx} className="space-y-2">
            {isMultiLeg && (
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md inline-block">
                {idx === 0 ? 'Outbound' : 'Return'} Leg: {flight.origin} ➔ {flight.destination}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Airline details */}
              <div className="flex items-center gap-3 min-w-[160px]">
                <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 shadow-2xs">
                  {flight.airlineLogo ? (
                    <img
                      src={flight.airlineLogo}
                      alt={flight.airline}
                      className="max-h-full max-w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <Plane className="h-5 w-5 text-sky-600" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">{flight.airline}</div>
                  <div className="text-[11px] text-slate-500 font-medium">{flight.flightNumber}</div>
                </div>
              </div>

              {/* Time & Route */}
              <div className="flex-1 flex items-center justify-between sm:justify-center gap-4 sm:gap-8">
                {/* Departure */}
                <div className="text-left sm:text-right min-w-[65px]">
                  <div className="text-lg font-black text-slate-900 leading-tight">
                    {formatTime(flight.departure)}
                  </div>
                  <div className="text-xs font-bold text-slate-600">{flight.origin}</div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[80px] sm:max-w-none">
                    {flight.originCity}
                  </div>
                </div>

                {/* Duration & Stops graphic */}
                <div className="flex flex-col items-center min-w-[120px]">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {formatDuration(flight.durationMinutes)}
                  </span>
                  <div className="w-full relative flex items-center my-1">
                    <div className="h-0.5 w-full bg-slate-200" />
                    {flight.stops === 0 ? (
                      <div className="absolute left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                    ) : (
                      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1">
                        <div className="h-2 w-2 rounded-full bg-amber-500 ring-4 ring-amber-50" />
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      flight.stops === 0 ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {flight.stops === 0 ? 'Non-Stop' : `${flight.stops} Stop (${flight.segments[1]?.origin || 'Hub'})`}
                  </span>
                </div>

                {/* Arrival */}
                <div className="text-right sm:text-left min-w-[65px]">
                  <div className="text-lg font-black text-slate-900 leading-tight">
                    {formatTime(flight.arrival)}
                  </div>
                  <div className="text-xs font-bold text-slate-600">{flight.destination}</div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[80px] sm:max-w-none">
                    {flight.destinationCity}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Card Footer: Badges & Booking CTA */}
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap text-[11px]">
          {item.itinerary[0]?.refundable && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
              <ShieldCheck className="h-3 w-3" />
              Refundable
            </span>
          )}
          {item.itinerary[0]?.baggageIncluded && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              <Luggage className="h-3 w-3" />
              Cabin + Check-in
            </span>
          )}
          {item.itinerary[0]?.emissionsKg && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-medium border border-teal-200">
              <Leaf className="h-3 w-3" />
              {item.itinerary[0].emissionsKg} kg CO₂
            </span>
          )}
        </div>

        {/* Fare & CTA */}
        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="text-right">
            <div className="text-xl font-black text-slate-900">
              {formatPrice(item.totalFare, currency)}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">total per passenger</div>
          </div>

          <button
            onClick={() => onSelectBooking(item)}
            className="h-10 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs shadow-md shadow-sky-500/20 flex items-center gap-1.5 transition-all transform active:scale-95 group-hover:bg-gradient-to-r group-hover:from-sky-600 group-hover:to-indigo-600"
          >
            <span>Book Flight</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
