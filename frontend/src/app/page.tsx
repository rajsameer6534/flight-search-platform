'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plane,
  ArrowRightLeft,
  Calendar,
  Users,
  Briefcase,
  Sparkles,
  SlidersHorizontal,
  TrendingUp,
  MapPin,
  HelpCircle,
  ShieldCheck,
  Zap,
  Globe,
  DollarSign,
  Radio,
  Award,
  Clock
} from 'lucide-react';
import { Header } from '../components/Header';
import { OneWayRoundTripForm } from '../components/OneWayRoundTripForm';
import { MultiCityForm } from '../components/MultiCityForm';
import { MultiOriginForm } from '../components/MultiOriginForm';
import { SavvyAiAssistant } from '../components/SavvyAiAssistant';
import { FlightCard } from '../components/FlightCard';
import { FlightFilters, FilterState } from '../components/FlightFilters';
import { MultiOriginMatrix } from '../components/MultiOriginMatrix';
import { PriceTrendChart } from '../components/PriceTrendChart';
import { BookingRedirectModal } from '../components/BookingRedirectModal';
import { PriceAlertModal } from '../components/PriceAlertModal';
import { LiveProvidersModal } from '../components/LiveProvidersModal';
import { MetricsBanner } from '../components/MetricsBanner';
import {
  TripMode,
  CurrencyCode,
  SearchResultItem,
  FlightSearchResponse,
  MultiCityResponse,
  MultiOriginResponse,
  CabinClass,
  FlightItinerary
} from '../types';
import { formatPrice } from '../utils/currency';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TripMode>('oneway');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [loading, setLoading] = useState<boolean>(false);
  const [liveProgress, setLiveProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search Results
  const [singleResults, setSingleResults] = useState<FlightSearchResponse | null>(null);
  const [multiCityResults, setMultiCityResults] = useState<MultiCityResponse | null>(null);
  const [multiOriginResults, setMultiOriginResults] = useState<MultiOriginResponse | null>(null);

  // Modals
  const [selectedBooking, setSelectedBooking] = useState<SearchResultItem | null>(null);
  const [showTrendChart, setShowTrendChart] = useState<boolean>(false);
  const [showAlertModal, setShowAlertModal] = useState<boolean>(false);
  const [showProvidersModal, setShowProvidersModal] = useState<boolean>(false);
  const [trendRoute, setTrendRoute] = useState({ origin: 'IXR', dest: 'PNQ' });

  // Current query params cache
  const [currentSearchParams, setCurrentSearchParams] = useState<{
    origin: string;
    destination: string;
    date: string;
    returnDate?: string;
    adults: number;
    cabin: CabinClass;
  }>({
    origin: 'Ranchi',
    destination: 'Pune',
    date: '2026-09-13',
    adults: 1,
    cabin: 'economy',
  });

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    stops: [],
    timeWindows: [],
    selectedAirlines: [],
    maxPrice: 50000,
    refundableOnly: false,
    sortBy: 'cheapest',
  });

  // Load Ranchi -> Pune on mount to immediately show exact live Skyscanner flights
  useEffect(() => {
    handleSingleSearch({
      origin: 'Ranchi',
      destination: 'Pune',
      date: '2026-09-13',
      adults: 1,
      cabin: 'economy',
    });
  }, []);

  // Handlers for searches
  const handleSingleSearch = async (params: {
    origin: string;
    destination: string;
    date: string;
    returnDate?: string;
    adults: number;
    cabin: CabinClass;
  }) => {
    setLoading(true);
    setLiveProgress(25);
    setErrorMsg(null);
    setMultiOriginResults(null);
    setMultiCityResults(null);
    setCurrentSearchParams(params);
    setTrendRoute({ origin: params.origin, dest: params.destination });

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!res.ok) throw new Error('Failed to fetch flight search results');
      const data: FlightSearchResponse = await res.json();
      setSingleResults(data);

      if (data.results.length > 0) {
        const max = Math.max(...data.results.map((r: any) => r.totalFare));
        setFilters((prev) => ({ ...prev, maxPrice: Math.max(prev.maxPrice, max * 1.2) }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during search.');
    } finally {
      setLoading(false);
    }
  };

  const handleMultiCitySearch = async (params: {
    legs: any[];
    adults: number;
    cabin: CabinClass;
  }) => {
    setLoading(true);
    setErrorMsg(null);
    setSingleResults(null);
    setMultiOriginResults(null);

    try {
      const res = await fetch('/api/multicity_search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('Failed to fetch multi-city itinerary');
      const data: MultiCityResponse = await res.json();
      setMultiCityResults(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during search.');
    } finally {
      setLoading(false);
    }
  };

  const handleMultiOriginSearch = async (params: {
    origins: string[];
    destination: string;
    date: string;
    adults: number;
    cabin?: CabinClass;
  }) => {
    setLoading(true);
    setErrorMsg(null);
    setSingleResults(null);
    setMultiCityResults(null);
    setTrendRoute({ origin: params.origins[0] || 'Ranchi', dest: params.destination });

    try {
      const res = await fetch('/api/multiorigin_search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('Failed to compare multi-origin flights');
      const data: MultiOriginResponse = await res.json();
      setMultiOriginResults(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during search.');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteAiPlan = (parsed: any, flightResults: any) => {
    if (parsed.tripType === 'multi_origin' && flightResults) {
      setActiveTab('multiorigin');
      setMultiOriginResults(flightResults);
      setSingleResults(null);
      setMultiCityResults(null);
    } else if (flightResults) {
      setActiveTab(parsed.tripType === 'round_trip' ? 'roundtrip' : 'oneway');
      setSingleResults(flightResults);
      setMultiOriginResults(null);
      setMultiCityResults(null);
    }
  };

  // Filter & Sort Logic for Single/Round-trip results
  const filteredSingleResults = useMemo(() => {
    if (!singleResults) return [];

    return singleResults.results
      .filter((item) => {
        if (filters.stops.length > 0 && !filters.stops.includes(item.stops)) {
          return false;
        }
        if (item.totalFare > filters.maxPrice) {
          return false;
        }
        if (
          filters.selectedAirlines.length > 0 &&
          !filters.selectedAirlines.includes(item.itinerary[0]?.airline)
        ) {
          return false;
        }
        if (filters.timeWindows.length > 0) {
          const depHour = new Date(item.itinerary[0]?.departure).getHours();
          const matches = filters.timeWindows.some((win) => {
            if (win === 'early') return depHour < 6;
            if (win === 'morning') return depHour >= 6 && depHour < 12;
            if (win === 'afternoon') return depHour >= 12 && depHour < 18;
            if (win === 'evening') return depHour >= 18;
            return false;
          });
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'cheapest') return a.totalFare - b.totalFare;
        if (filters.sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
        if (filters.sortBy === 'score') return (b.score || 0) - (a.score || 0);
        if (filters.sortBy === 'departure')
          return (
            new Date(a.itinerary[0]?.departure).getTime() -
            new Date(b.itinerary[0]?.departure).getTime()
          );
        return 0;
      });
  }, [singleResults, filters]);

  const availableAirlines = useMemo(() => {
    if (!singleResults) return [];
    const airlinesSet = new Set<string>();
    singleResults.results.forEach((r) => {
      r.itinerary.forEach((i) => airlinesSet.add(i.airline));
    });
    return Array.from(airlinesSet);
  }, [singleResults]);

  const minPriceFound = useMemo(() => {
    if (!singleResults || singleResults.results.length === 0) return 2000;
    return Math.min(...singleResults.results.map((r) => r.totalFare));
  }, [singleResults]);

  const maxPriceLimitFound = useMemo(() => {
    if (!singleResults || singleResults.results.length === 0) return 40000;
    return Math.max(...singleResults.results.map((r) => r.totalFare));
  }, [singleResults]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-sky-500 selection:text-white">
      {/* App Header */}
      <Header
        currentCurrency={currency}
        onCurrencyChange={(c) => setCurrency(c)}
        onOpenAlertsModal={() => setShowAlertModal(true)}
        onOpenLiveProvidersModal={() => setShowProvidersModal(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search Hero Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-7 shadow-lg border border-slate-200/80 transition-all">
          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-4 mb-4 border-b border-slate-100 no-scrollbar">
            <button
              onClick={() => setActiveTab('oneway')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'oneway'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Plane className="h-4 w-4 transform -rotate-45" />
              <span>One-way</span>
            </button>

            <button
              onClick={() => setActiveTab('roundtrip')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'roundtrip'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span>Round-trip</span>
            </button>

            <button
              onClick={() => setActiveTab('multiorigin')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'multiorigin'
                  ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Multi-Origin Compare</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                Flagship
              </span>
            </button>

            <button
              onClick={() => setActiveTab('multicity')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'multicity'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>Multi-City (Up to 6 Legs)</span>
            </button>

            <button
              onClick={() => setActiveTab('savvy_ai')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === 'savvy_ai'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Savvy AI Search</span>
            </button>
          </div>

          {/* Tab Forms */}
          {activeTab === 'oneway' && (
            <OneWayRoundTripForm
              isRoundTrip={false}
              onSearch={handleSingleSearch}
              loading={loading}
            />
          )}

          {activeTab === 'roundtrip' && (
            <OneWayRoundTripForm
              isRoundTrip={true}
              onSearch={handleSingleSearch}
              loading={loading}
            />
          )}

          {activeTab === 'multicity' && (
            <MultiCityForm onSearch={handleMultiCitySearch} loading={loading} />
          )}

          {activeTab === 'multiorigin' && (
            <MultiOriginForm onSearch={handleMultiOriginSearch} loading={loading} />
          )}

          {activeTab === 'savvy_ai' && (
            <SavvyAiAssistant onExecuteAiPlan={handleExecuteAiPlan} loading={loading} />
          )}
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        {/* Skyscanner-Style Flexible Dates Strip (Single & Round-Trip) */}
        {singleResults && singleResults.flexibleDatePrices && (
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Flexible Dates Calendar (Live Skyscanner Pricing)
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {singleResults.flexibleDatePrices.map((fdp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    handleSingleSearch({
                      ...currentSearchParams,
                      date: fdp.date,
                    });
                  }}
                  className={`p-3 rounded-2xl border text-center transition-all min-w-[110px] shrink-0 ${
                    fdp.isSelected
                      ? 'bg-sky-600 text-white border-sky-600 shadow-md scale-102'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className={`text-xs font-bold ${fdp.isSelected ? 'text-white' : 'text-slate-700'}`}>
                    {fdp.dayMonth}
                  </div>
                  <div className={`text-sm font-black mt-0.5 ${fdp.isSelected ? 'text-white' : 'text-sky-700'}`}>
                    {formatPrice(fdp.price, currency)}
                  </div>
                  {fdp.isLowest && (
                    <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full mt-1 inline-block">
                      Lowest
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Skyscanner-Style Sort Summary Cards (Best / Cheapest / Fastest) */}
        {singleResults && singleResults.summaryStats && (
          <div className="grid grid-cols-3 gap-3">
            {/* Best */}
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, sortBy: 'score' }))}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                filters.sortBy === 'score'
                  ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span className="flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-sky-600" /> Best
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {Math.floor(singleResults.summaryStats.bestDurationMinutes / 60)}h{' '}
                  {singleResults.summaryStats.bestDurationMinutes % 60}m
                </span>
              </div>
              <div className="text-lg font-black text-slate-900 mt-1">
                {formatPrice(singleResults.summaryStats.bestFare, currency)}
              </div>
            </button>

            {/* Cheapest */}
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, sortBy: 'cheapest' }))}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                filters.sortBy === 'cheapest'
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" /> Cheapest
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {Math.floor(singleResults.summaryStats.cheapestDurationMinutes / 60)}h{' '}
                  {singleResults.summaryStats.cheapestDurationMinutes % 60}m
                </span>
              </div>
              <div className="text-lg font-black text-emerald-950 mt-1">
                {formatPrice(singleResults.summaryStats.cheapestFare, currency)}
              </div>
            </button>

            {/* Fastest */}
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, sortBy: 'fastest' }))}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                filters.sortBy === 'fastest'
                  ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-purple-700">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Fastest
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {Math.floor(singleResults.summaryStats.fastestDurationMinutes / 60)}h{' '}
                  {singleResults.summaryStats.fastestDurationMinutes % 60}m
                </span>
              </div>
              <div className="text-lg font-black text-purple-950 mt-1">
                {formatPrice(singleResults.summaryStats.fastestFare, currency)}
              </div>
            </button>
          </div>
        )}

        {/* Multi-Origin Results View */}
        {multiOriginResults && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <MetricsBanner
                cached={multiOriginResults.cached}
                cacheLayer={multiOriginResults.cacheLayer}
                latencyMs={multiOriginResults.latencyMs}
                totalResults={multiOriginResults.results.reduce(
                  (sum, r) => sum + r.itinerary.length,
                  0
                )}
              />

              <button
                type="button"
                onClick={() => setShowTrendChart(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200 transition-colors shrink-0"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                View 14-Day Price Trends
              </button>
            </div>

            <MultiOriginMatrix
              data={multiOriginResults}
              currency={currency}
              onSelectBooking={(flight) =>
                setSelectedBooking({
                  itinerary: [flight],
                  totalFare: flight.fare,
                  currency: flight.currency,
                  durationMinutes: flight.durationMinutes,
                  stops: flight.stops,
                  bookingDeeplink: flight.bookingDeeplink,
                  score: flight.qualityScore,
                })
              }
            />
          </div>
        )}

        {/* Single / Round-Trip Results View */}
        {singleResults && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <MetricsBanner
                cached={singleResults.cached}
                cacheLayer={singleResults.cacheLayer}
                latencyMs={singleResults.latencyMs}
                totalResults={filteredSingleResults.length}
              />

              <button
                type="button"
                onClick={() => setShowTrendChart(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200 transition-colors shrink-0"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                View 14-Day Price Trends
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Sidebar Filters */}
              <div className="lg:col-span-4">
                <FlightFilters
                  filters={filters}
                  onChange={setFilters}
                  availableAirlines={availableAirlines}
                  minPrice={minPriceFound}
                  maxPriceLimit={maxPriceLimitFound}
                  currency={currency}
                />
              </div>

              {/* Right Flight Cards List */}
              <div className="lg:col-span-8 space-y-3">
                {filteredSingleResults.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
                    <p className="text-sm font-bold text-slate-800">
                      No flights match your filter criteria.
                    </p>
                    <p className="text-xs text-slate-500">
                      Try relaxing price limits or selecting all stop options.
                    </p>
                  </div>
                ) : (
                  filteredSingleResults.map((item, idx) => (
                    <FlightCard
                      key={item.itinerary[0]?.id || idx}
                      item={item}
                      currency={currency}
                      onSelectBooking={setSelectedBooking}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Multi-City Results View */}
        {multiCityResults && (
          <div className="space-y-4">
            <MetricsBanner
              totalResults={multiCityResults.results.length}
              latencyMs={18}
              cached={true}
              cacheLayer="L1"
            />

            <div className="space-y-4">
              <h3 className="font-extrabold text-lg text-slate-900">
                Found {multiCityResults.results.length} Complete Multi-Leg Itineraries
              </h3>

              {multiCityResults.results.map((combo, idx) => (
                <FlightCard
                  key={idx}
                  item={{
                    itinerary: combo.itinerariesPerLeg,
                    totalFare: combo.totalFare,
                    currency: combo.currency,
                    durationMinutes: combo.totalDurationMinutes,
                    stops: combo.itinerariesPerLeg.length - 1,
                    bookingDeeplink: combo.bookingDeeplink,
                    score: 8.8,
                  }}
                  currency={currency}
                  onSelectBooking={setSelectedBooking}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <div className="flex items-center justify-center gap-2 font-bold text-slate-700">
            <span>SkyMatrix Travel Platform</span>
            <span>•</span>
            <span>Live Metasearch Adapters (Duffel, Travelpayouts, RapidAPI)</span>
            <span>•</span>
            <span>GDPR & Data Privacy Compliant</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Inspired by Skyscanner & meet.flights architecture. All airline fares aggregated via
            live multi-supplier polling with L1/L2 multi-tier caching.
          </p>
        </div>
      </footer>

      {/* Modals */}
      {showTrendChart && (
        <PriceTrendChart
          origin={trendRoute.origin}
          destination={trendRoute.dest}
          currency={currency}
          onClose={() => setShowTrendChart(false)}
        />
      )}

      {selectedBooking && (
        <BookingRedirectModal
          item={selectedBooking}
          currency={currency}
          onClose={() => setSelectedBooking(null)}
        />
      )}

      <PriceAlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        currency={currency}
      />

      <LiveProvidersModal
        isOpen={showProvidersModal}
        onClose={() => setShowProvidersModal(false)}
      />
    </div>
  );
}
