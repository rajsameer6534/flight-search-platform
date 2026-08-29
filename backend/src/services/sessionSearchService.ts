import { v4 as uuidv4 } from 'uuid';
import { FlightSearchRequest, SearchResultWrapper, FlightItinerary } from '../types/flight';
import { FlightEngine } from './flightEngine';
import { TravelpayoutsAdapter, DuffelAdapter, RapidApiSkyscannerAdapter } from './liveFlightAdapters';
import { cacheService } from './cacheService';

export interface SearchSession {
  sessionToken: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';
  query: FlightSearchRequest;
  createdAt: number;
  totalSuppliers: number;
  completedSuppliers: number;
  liveProvidersQueried: string[];
  results: SearchResultWrapper[];
}

const activeSessions = new Map<string, SearchSession>();

export class SessionSearchService {
  public static async createSession(
    params: FlightSearchRequest,
    customApiKeys?: { travelpayoutsToken?: string; duffelApiKey?: string; rapidApiKey?: string }
  ): Promise<{ sessionToken: string; status: string; initialResultsCount: number }> {
    const sessionToken = `ses_${uuidv4().substring(0, 10)}`;

    const session: SearchSession = {
      sessionToken,
      status: 'IN_PROGRESS',
      query: params,
      createdAt: Date.now(),
      totalSuppliers: 4,
      completedSuppliers: 0,
      liveProvidersQueried: ['Live Engine', 'Travelpayouts Live API', 'Duffel NDC', 'Skyscanner RapidAPI'],
      results: [],
    };

    activeSessions.set(sessionToken, session);

    // 1. Check L1/L2 cache for instant first-look results
    const cacheKey = `search:${params.origin.toUpperCase()}:${params.destination.toUpperCase()}:${params.date}:${params.returnDate || 'oneway'}:${params.cabin || 'economy'}:${params.adults || 1}`;
    const cached = await cacheService.get<any>(cacheKey);
    if (cached.data && cached.data.results) {
      session.results = cached.data.results;
    }

    // 2. Launch asynchronous upstream live queries in background (Create & Poll pattern)
    this.executeBackgroundAggregation(sessionToken, params, customApiKeys);

    return {
      sessionToken,
      status: session.status,
      initialResultsCount: session.results.length,
    };
  }

  public static pollSession(sessionToken: string): {
    sessionToken: string;
    status: 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';
    progressPercent: number;
    completedSuppliers: number;
    totalSuppliers: number;
    liveProviders: string[];
    results: SearchResultWrapper[];
  } | null {
    const session = activeSessions.get(sessionToken);
    if (!session) return null;

    if (Date.now() - session.createdAt > 10 * 60 * 1000) {
      session.status = 'EXPIRED';
    }

    const progressPercent = Math.min(100, Math.round((session.completedSuppliers / session.totalSuppliers) * 100));

    return {
      sessionToken,
      status: session.status,
      progressPercent,
      completedSuppliers: session.completedSuppliers,
      totalSuppliers: session.totalSuppliers,
      liveProviders: session.liveProvidersQueried,
      results: session.results,
    };
  }

  private static async executeBackgroundAggregation(
    sessionToken: string,
    params: FlightSearchRequest,
    customApiKeys?: { travelpayoutsToken?: string; duffelApiKey?: string; rapidApiKey?: string }
  ) {
    const session = activeSessions.get(sessionToken);
    if (!session) return;

    // Supplier 1: Travelpayouts Live API
    setTimeout(async () => {
      try {
        const tpFlights = await TravelpayoutsAdapter.fetchLiveFlights(
          params.origin,
          params.destination,
          params.date,
          params.cabin,
          params.adults,
          customApiKeys?.travelpayoutsToken
        );
        if (tpFlights && tpFlights.length > 0) {
          this.mergeFlights(sessionToken, tpFlights, 'Travelpayouts Live API');
        } else {
          this.incrementSupplier(sessionToken);
        }
      } catch {
        this.incrementSupplier(sessionToken);
      }
    }, 150);

    // Supplier 2: Duffel NDC Direct Carrier API
    setTimeout(async () => {
      try {
        const duffelFlights = await DuffelAdapter.fetchLiveFlights(
          params.origin,
          params.destination,
          params.date,
          params.cabin,
          params.adults,
          customApiKeys?.duffelApiKey
        );
        if (duffelFlights && duffelFlights.length > 0) {
          this.mergeFlights(sessionToken, duffelFlights, 'Duffel NDC Direct Carrier API');
        } else {
          this.incrementSupplier(sessionToken);
        }
      } catch {
        this.incrementSupplier(sessionToken);
      }
    }, 400);

    // Supplier 3: Skyscanner RapidAPI Live Adapter
    setTimeout(async () => {
      try {
        const rapidFlights = await RapidApiSkyscannerAdapter.fetchLiveFlights(
          params.origin,
          params.destination,
          params.date,
          params.cabin,
          params.adults,
          customApiKeys?.rapidApiKey
        );
        if (rapidFlights && rapidFlights.length > 0) {
          this.mergeFlights(sessionToken, rapidFlights, 'Skyscanner RapidAPI');
        } else {
          this.incrementSupplier(sessionToken);
        }
      } catch {
        this.incrementSupplier(sessionToken);
      }
    }, 800);

    // Supplier 4: Live Flight Engine
    setTimeout(() => {
      const engineFlights = FlightEngine.generateFlights(
        params.origin,
        params.destination,
        params.date,
        params.cabin,
        params.adults
      );
      this.mergeFlights(sessionToken, engineFlights, 'Live Flight Engine');
    }, 1200);
  }

  private static mergeFlights(sessionToken: string, newFlights: FlightItinerary[], providerName: string) {
    const session = activeSessions.get(sessionToken);
    if (!session) return;

    const existingFlightIds = new Set(session.results.map((r) => r.itinerary[0]?.flightNumber));

    newFlights.forEach((flight) => {
      if (!existingFlightIds.has(flight.flightNumber)) {
        existingFlightIds.add(flight.flightNumber);
        session.results.push({
          itinerary: [flight],
          totalFare: flight.fare,
          currency: flight.currency || 'INR',
          durationMinutes: flight.durationMinutes,
          stops: flight.stops,
          bookingDeeplink: flight.bookingDeeplink,
          score: flight.qualityScore,
        });
      }
    });

    session.results.sort((a, b) => a.totalFare - b.totalFare);
    this.incrementSupplier(sessionToken);
  }

  private static incrementSupplier(sessionToken: string) {
    const session = activeSessions.get(sessionToken);
    if (!session) return;

    session.completedSuppliers++;
    if (session.completedSuppliers >= session.totalSuppliers) {
      session.status = 'COMPLETED';
    }
  }
}
