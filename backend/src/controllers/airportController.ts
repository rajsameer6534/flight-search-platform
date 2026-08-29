import { Request, Response } from 'express';
import airportsData from '../data/airports.json';
import { Airport } from '../types/flight';
import { AnalyticsService } from '../services/analyticsService';

const airports = airportsData as Airport[];

export class AirportController {
  public static listOrSearch(req: Request, res: Response) {
    const q = ((req.query.q as string) || '').trim().toLowerCase();

    if (!q) {
      // Return popular airports
      const popular = airports.filter((a) => a.popular);
      return res.json(popular);
    }

    const filtered = airports.filter(
      (a) =>
        a.iata.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q)
    );

    res.json(filtered.slice(0, 15));
  }

  public static getPriceTrends(req: Request, res: Response) {
    const origin = (req.query.origin as string) || 'Ranchi';
    const destination = (req.query.destination as string) || 'Pune';

    const trends = AnalyticsService.getPriceTrends(origin, destination);
    res.json(trends);
  }
}
