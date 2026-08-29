export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

export type TripType = 'one_way' | 'round_trip' | 'multi_city' | 'multi_origin';

export interface Airport {
  iata: string;
  icao?: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  timezone: string;
  popular?: boolean;
}

export interface Airline {
  code: string;
  name: string;
  logo?: string;
  alliance?: 'Star Alliance' | 'SkyTeam' | 'Oneworld' | 'None';
  isLCC?: boolean;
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

export interface SearchResultWrapper {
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
  currency: string;
  cached: boolean;
  cacheLayer?: 'L1' | 'L2' | 'None';
  latencyMs: number;
  totalResults: number;
  summaryStats?: {
    cheapestFare: number;
    cheapestDurationMinutes: number;
    fastestFare: number;
    fastestDurationMinutes: number;
    bestFare: number;
    bestDurationMinutes: number;
  };
  flexibleDatePrices?: FlexibleDatePrice[];
  results: SearchResultWrapper[];
}

export interface FlightSearchRequest {
  origin: string;
  destination: string;
  date: string;
  returnDate?: string;
  adults: number;
  children?: number;
  cabin: CabinClass;
  nearby?: boolean;
  apiKeys?: {
    travelpayoutsToken?: string;
    duffelApiKey?: string;
    rapidApiKey?: string;
  };
}

export interface MultiCityLeg {
  from: string;
  to: string;
  date: string;
}

export interface MultiCitySearchRequest {
  legs: MultiCityLeg[];
  adults: number;
  cabin: CabinClass;
}

export interface MultiCitySearchResponse {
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

export interface MultiOriginSearchRequest {
  origins: string[];
  destination: string;
  date: string;
  adults: number;
  cabin?: CabinClass;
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

export interface MultiOriginSearchResponse {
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

export interface PriceAlertSubscription {
  id: string;
  email: string;
  origin: string;
  destination: string;
  targetPrice: number;
  currency: string;
  date: string;
  createdAt: string;
  active: boolean;
}

export interface SavvyAiParsedQuery {
  tripType: TripType;
  origins: string[];
  destination?: string;
  destinations?: string[];
  date?: string;
  returnDate?: string;
  legs?: MultiCityLeg[];
  adults: number;
  cabin: CabinClass;
  budgetMax?: number;
  currency?: string;
  preferences?: string[];
  naturalLanguageSummary: string;
  intentConfidence: number;
}
