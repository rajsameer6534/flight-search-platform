'use client';

import React, { useState, useEffect } from 'react';
import { ExternalLink, ShieldCheck, Check, Plane, Luggage, X, AlertTriangle, ArrowRight } from 'lucide-react';
import { SearchResultItem, CurrencyCode } from '../types';
import { formatPrice } from '../utils/currency';

interface BookingRedirectModalProps {
  item: SearchResultItem | null;
  currency: CurrencyCode;
  onClose: () => void;
}

export const BookingRedirectModal: React.FC<BookingRedirectModalProps> = ({
  item,
  currency,
  onClose,
}) => {
  const [redirectProgress, setRedirectProgress] = useState(0);
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    if (!item) return;
    const interval = setInterval(() => {
      setRedirectProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setRedirected(true);
          return 100;
        }
        return prev + 25;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [item]);

  if (!item) return null;

  const baseFare = Math.round(item.totalFare * 0.82);
  const taxesAndFees = item.totalFare - baseFare;
  const primaryFlight = item.itinerary[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-600 text-white flex items-center justify-center">
              <ExternalLink className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Partner Booking Redirection
              </h3>
              <p className="text-xs text-slate-500">
                Skyscanner-Style Zero Markup Booking Referral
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

        {/* Redirect progress bar */}
        <div className="my-5 p-4 rounded-2xl bg-sky-50/80 border border-sky-100 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-sky-900">
            <span>
              {redirected
                ? `Ready to transfer to ${primaryFlight.airline}!`
                : `Locking in lowest fare with ${primaryFlight.airline}...`}
            </span>
            <span>{redirectProgress}%</span>
          </div>
          <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-600 to-indigo-600 transition-all duration-300 rounded-full"
              style={{ width: `${redirectProgress}%` }}
            />
          </div>
        </div>

        {/* Flight summary */}
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">
                {primaryFlight.airline} • {primaryFlight.flightNumber}
              </span>
              <span className="font-bold uppercase text-sky-700 bg-sky-100 px-2 py-0.5 rounded-md text-[10px]">
                {primaryFlight.cabin}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-black text-slate-900">
              <span>
                {primaryFlight.origin} ({primaryFlight.originCity})
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
              <span>
                {primaryFlight.destination} ({primaryFlight.destinationCity})
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <Luggage className="h-3 w-3 text-slate-400" /> 7kg Cabin + 15kg Check-in
              </span>
              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" /> Instant Confirmation
              </span>
            </div>
          </div>

          {/* Price breakdown */}
          <div className="space-y-1.5 pt-2 text-xs border-t border-slate-100">
            <div className="flex justify-between text-slate-500">
              <span>Base Airfare</span>
              <span>{formatPrice(baseFare, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Aviation Security & Taxes</span>
              <span>{formatPrice(taxesAndFees, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-900 font-black text-base pt-2 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-sky-700">{formatPrice(item.totalFare, currency)}</span>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
          >
            Cancel
          </button>
          <a
            href={item.bookingDeeplink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex-2 py-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 text-center"
          >
            <span>Proceed to Official {primaryFlight.airline} Checkout</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
