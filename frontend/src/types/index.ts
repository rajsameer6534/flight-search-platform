export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

export type TripMode = 'oneway' | 'roundtrip' | 'multicity' | 'multiorigin' | 'savvy_ai';

export interface Airport {
  iata: string;
  icao?: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  popular?: boolean;
}

export interface FlightSegment {
  flightNumber: string;
  airline: string;
  airlineCode: string;
  airlineLogo?: string;
  origin: string;
  originCity: string;
  originAirportName: string;
  destination: string;
  destinationCity: string;
  destinationAirportName: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  aircraft: string;
  cabin: CabinClass;
  seatsRemaining: number;
  layoverAfterMinutes?: number;
}

export interface FlightItinerary {
  id: string;
  flightNumber: string;
  airline: string;
  airlineCode: string;
  airlineLogo?: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  departure: string;
  arrival: string;
  durationMinutes: number;
  stops: number;
  fare: number;
  currency: string;
  cabin: CabinClass;
  seatsRemaining: number;
  segments: FlightSegment[];
  bookingDeeplink: string;
  refundable: boolean;
  baggageIncluded: boolean;
  emissionsKg?: number;
  qualityScore?: number;
}

export interface SearchResultItem {
  itinerary: FlightItinerary[];
  totalFare: number;
  currency: string;
  durationMinutes: number;
  stops: number;
  bookingDeeplink: string;
  score?: number;
}

export interface FlexibleDatePrice {
  date: string;
  dayMonth: string;
  price: number;
  isLowest?: boolean;
  isSelected?: boolean;
}

export interface FlightSearchResponse {
  searchId: string;
  query?: any;
  cached: boolean;
  cacheLayer?: 'L1' | 'L2' | 'None';
  latencyMs: number;
  totalResults: number;
  currency: string;
  summaryStats?: {
    cheapestFare: number;
    cheapestDurationMinutes: number;
    fastestFare: number;
    fastestDurationMinutes: number;
    bestFare: number;
    bestDurationMinutes: number;
  };
  flexibleDatePrices?: FlexibleDatePrice[];
  results: SearchResultItem[];
}

export interface MultiCityLeg {
  from: string;
  to: string;
  date: string;
}

export interface MultiCityResponse {
  searchId: string;
  legs: MultiCityLeg[];
  currency: string;
  totalResults: number;
  results: {
    itinerariesPerLeg: FlightItinerary[];
    totalFare: number;
    totalDurationMinutes: number;
    currency: string;
    bookingDeeplink: string;
  }[];
}

export interface MultiOriginResultPerOrigin {
  origin: string;
  originCode: string;
  originCity: string;
  cheapestFare: number;
  fastestDurationMinutes: number;
  fare: number;
  cheapestFlight?: FlightItinerary;
  itinerary: FlightItinerary[];
}

export interface MultiOriginResponse {
  searchId: string;
  destination: string;
  destinationCode: string;
  destinationCity: string;
  date: string;
  currency: string;
  totalCombinedFare: number;
  averageFarePerPerson: number;
  fairShareSplit: number;
  cheapestOrigin: string;
  mostExpensiveOrigin: string;
  priceSpread: number;
  cached: boolean;
  cacheLayer?: 'L1' | 'L2' | 'None';
  latencyMs: number;
  results: MultiOriginResultPerOrigin[];
  meetingInsights?: {
    recommendedOriginToMeet: string;
    totalSavingsPotential: number;
    suggestedAlternativeDestinations?: {
      destination: string;
      city: string;
      code: string;
      combinedFare: number;
      avgDurationMinutes: number;
    }[];
  };
}

export interface PriceTrendPoint {
  date: string;
  price: number;
  isLowest?: boolean;
}

export interface PriceTrendResponse {
  origin: string;
  destination: string;
  currency: string;
  historicalTrend: PriceTrendPoint[];
  forecastTrend: PriceTrendPoint[];
  prediction: {
    recommendation: 'BUY_NOW' | 'WAIT' | 'FAIR_PRICE';
    confidence: number;
    explanation: string;
    expectedChangePercent: number;
  };
}

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'CAD' | 'AUD';
