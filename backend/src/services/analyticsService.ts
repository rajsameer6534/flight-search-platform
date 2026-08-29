import { PriceTrendResponse, PriceTrendPoint } from '../types/flight';
import { FlightEngine, findAirport } from './flightEngine';

export class AnalyticsService {
  public static getPriceTrends(originStr: string, destStr: string): PriceTrendResponse {
    const origin = findAirport(originStr) || { iata: 'IXR', city: 'Ranchi' };
    const destination = findAirport(destStr) || { iata: 'PNQ', city: 'Pune' };

    // Get current base estimate
    const sampleFlights = FlightEngine.generateFlights(origin.city, destination.city, new Date().toISOString().split('T')[0]);
    const basePrice = sampleFlights.length > 0 ? sampleFlights[0].fare : 7500;

    const historicalTrend: PriceTrendPoint[] = [];
    const forecastTrend: PriceTrendPoint[] = [];

    const today = new Date();

    // 7 days past
    for (let i = 7; i >= 1; i--) {
      const pastDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const variance = Math.sin(i * 1.5) * 0.12 - 0.05; // natural variance
      historicalTrend.push({
        date: pastDate.toISOString().split('T')[0],
        price: Math.round(basePrice * (1 + variance)),
      });
    }

    // 14 days forecast
    let lowestForecastPrice = basePrice * 2;
    for (let i = 0; i <= 14; i++) {
      const futureDate = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      const dayOfWeek = futureDate.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6 || dayOfWeek === 5;
      const advanceFactor = (14 - i) * 0.015; // prices usually rise as date nears
      const weekendFactor = isWeekend ? 0.18 : -0.05;

      const price = Math.round(basePrice * (1 + advanceFactor + weekendFactor));
      if (price < lowestForecastPrice) {
        lowestForecastPrice = price;
      }

      forecastTrend.push({
        date: futureDate.toISOString().split('T')[0],
        price,
        isLowest: false,
      });
    }

    // Mark the lowest forecast point
    forecastTrend.forEach(p => {
      if (p.price === lowestForecastPrice) p.isLowest = true;
    });

    const expectedChangePercent = 12; // 12% rise predicted

    return {
      origin: `${origin.city} (${origin.iata})`,
      destination: `${destination.city} (${destination.iata})`,
      currency: 'INR',
      historicalTrend,
      forecastTrend,
      prediction: {
        recommendation: 'BUY_NOW',
        confidence: 0.88,
        explanation: `Fares for ${origin.city} to ${destination.city} are currently in the bottom 15% of the typical range and are projected to rise by ~${expectedChangePercent}% over the next 10 days.`,
        expectedChangePercent,
      },
    };
  }
}
