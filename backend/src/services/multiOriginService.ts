import { v4 as uuidv4 } from 'uuid';
import {
  MultiOriginSearchRequest,
  MultiOriginSearchResponse,
  MultiOriginResultPerOrigin,
  Airport,
  FlightItinerary
} from '../types/flight';
import { FlightEngine, findAirport } from './flightEngine';
import { TravelpayoutsAdapter } from './liveFlightAdapters';
import { cacheService } from './cacheService';
import airportsData from '../data/airports.json';

const allAirports = airportsData as Airport[];

export class MultiOriginService {
  public static async compareMultiOrigin(params: MultiOriginSearchRequest): Promise<MultiOriginSearchResponse> {
    const startTime = Date.now();
    const searchId = `morig_${uuidv4().substring(0, 8)}`;
    const destinationAirport = findAirport(params.destination);

    const normDest = destinationAirport ? destinationAirport.iata : params.destination.toUpperCase();
    const sortedOrigins = [...params.origins].map(o => {
      const a = findAirport(o);
      return a ? a.iata : o.toUpperCase();
    }).sort().join('-');

    const cacheKey = `multiorigin:${sortedOrigins}:${normDest}:${params.date}:${params.cabin || 'economy'}:${params.adults || 1}`;

    const cached = await cacheService.get<MultiOriginSearchResponse>(cacheKey);
    if (cached.data) {
      return {
        ...cached.data,
        searchId,
        cached: true,
        cacheLayer: cached.layer,
        latencyMs: Date.now() - startTime,
      };
    }

    // 1. Parallel search for each origin to the common destination
    const originResults: MultiOriginResultPerOrigin[] = await Promise.all(
      params.origins.map(async (originQuery) => {
        const originAirport = findAirport(originQuery);
        const originName = originAirport ? originAirport.city : originQuery;
        const originCode = originAirport ? originAirport.iata : originQuery.substring(0, 3).toUpperCase();

        const liveFlights = await TravelpayoutsAdapter.fetchLiveFlights(
          originQuery,
          params.destination,
          params.date,
          params.cabin || 'economy',
          params.adults || 1
        );

        const flights =
          liveFlights.length > 0
            ? liveFlights
            : FlightEngine.generateFlights(
                originQuery,
                params.destination,
                params.date,
                params.cabin || 'economy',
                params.adults || 1
              );

        const cheapestFlight = flights.length > 0 ? flights[0] : undefined;
        const fastestFlight = flights.length > 0
          ? [...flights].sort((a, b) => a.durationMinutes - b.durationMinutes)[0]
          : undefined;

        const fare = cheapestFlight ? cheapestFlight.fare : 0;
        const fastestDuration = fastestFlight ? fastestFlight.durationMinutes : 0;

        return {
          origin: originName,
          originCode,
          originCity: originName,
          cheapestFare: fare,
          fastestDurationMinutes: fastestDuration,
          fare,
          cheapestFlight,
          itinerary: flights,
        };
      })
    );

    // 2. Aggregate costs & calculations
    const validFares = originResults.map((r) => r.fare).filter((f) => f > 0);
    const totalCombinedFare = validFares.reduce((sum, f) => sum + f, 0);
    const count = validFares.length || 1;
    const averageFarePerPerson = Math.round(totalCombinedFare / count);
    const fairShareSplit = averageFarePerPerson;

    // Identify cheapest and most expensive origins
    const sortedByPrice = [...originResults].filter(r => r.fare > 0).sort((a, b) => a.fare - b.fare);
    const cheapestOrigin = sortedByPrice.length > 0 ? sortedByPrice[0].origin : 'N/A';
    const mostExpensiveOrigin = sortedByPrice.length > 0 ? sortedByPrice[sortedByPrice.length - 1].origin : 'N/A';
    const priceSpread = sortedByPrice.length > 1
      ? sortedByPrice[sortedByPrice.length - 1].fare - sortedByPrice[0].fare
      : 0;

    // 3. Meet-in-the-Middle / Common Destination Explorer
    const candidateHubs = ['Goa', 'Mumbai', 'New Delhi', 'Bengaluru', 'Dubai']
      .filter((hub) => hub.toLowerCase() !== (destinationAirport?.city || '').toLowerCase());

    const suggestedAlternativeDestinations = candidateHubs.map((hubName) => {
      const hubAirport = findAirport(hubName);
      if (!hubAirport) return null;

      let combinedFare = 0;
      let totalDuration = 0;

      params.origins.forEach((orig) => {
        const flightsToHub = FlightEngine.generateFlights(orig, hubName, params.date, params.cabin || 'economy', 1);
        if (flightsToHub.length > 0) {
          combinedFare += flightsToHub[0].fare * (params.adults || 1);
          totalDuration += flightsToHub[0].durationMinutes;
        }
      });

      return {
        destination: `${hubAirport.city} (${hubAirport.iata})`,
        city: hubAirport.city,
        code: hubAirport.iata,
        combinedFare,
        avgDurationMinutes: Math.round(totalDuration / params.origins.length),
      };
    }).filter(Boolean) as {
      destination: string;
      city: string;
      code: string;
      combinedFare: number;
      avgDurationMinutes: number;
    }[];

    const response: MultiOriginSearchResponse = {
      searchId,
      destination: destinationAirport ? `${destinationAirport.city} (${destinationAirport.iata})` : params.destination,
      destinationCode: destinationAirport ? destinationAirport.iata : params.destination.substring(0, 3).toUpperCase(),
      destinationCity: destinationAirport ? destinationAirport.city : params.destination,
      date: params.date,
      currency: 'INR',
      totalCombinedFare,
      averageFarePerPerson,
      fairShareSplit,
      cheapestOrigin,
      mostExpensiveOrigin,
      priceSpread,
      cached: false,
      cacheLayer: 'None',
      latencyMs: Date.now() - startTime,
      results: originResults,
      meetingInsights: {
        recommendedOriginToMeet: cheapestOrigin,
        totalSavingsPotential: Math.round(priceSpread * 0.4),
        suggestedAlternativeDestinations,
      },
    };

    await cacheService.set(cacheKey, response, 300);
    return response;
  }
}
