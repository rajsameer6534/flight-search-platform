import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { FlightSearchService } from '../services/flightSearchService';
import { SessionSearchService } from '../services/sessionSearchService';

const searchSchema = z.object({
  origin: z.string().min(1, 'Origin is required'),
  destination: z.string().min(1, 'Destination is required'),
  date: z.string().min(1, 'Departure date is required'),
  returnDate: z.string().optional(),
  adults: z.number().int().min(1).max(9).default(1),
  children: z.number().int().min(0).max(9).optional(),
  cabin: z.enum(['economy', 'premium_economy', 'business', 'first']).default('economy'),
  nearby: z.boolean().optional().default(false),
  apiKeys: z
    .object({
      travelpayoutsToken: z.string().optional(),
      duffelApiKey: z.string().optional(),
      rapidApiKey: z.string().optional(),
    })
    .optional(),
});

const multiCityLegSchema = z.object({
  from: z.string().min(1, 'Leg from is required'),
  to: z.string().min(1, 'Leg to is required'),
  date: z.string().min(1, 'Leg date is required'),
});

const multiCitySchema = z.object({
  legs: z.array(multiCityLegSchema).min(2, 'At least 2 legs required').max(6, 'Maximum 6 legs allowed'),
  adults: z.number().int().min(1).max(9).default(1),
  cabin: z.enum(['economy', 'premium_economy', 'business', 'first']).default('economy'),
});

export class SearchController {
  // Standard instant search
  public static async search(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = searchSchema.parse(req.body);
      const results = await FlightSearchService.searchFlights(validated);
      res.json(results);
    } catch (error) {
      next(error);
    }
  }

  // Skyscanner Create & Poll: Step 1 (Create Search Session)
  public static async createSession(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = searchSchema.parse(req.body);
      const session = await SessionSearchService.createSession(validated, validated.apiKeys);
      res.status(202).json(session);
    } catch (error) {
      next(error);
    }
  }

  // Skyscanner Create & Poll: Step 2 (Poll Session for streamed live results)
  public static pollSession(req: Request, res: Response) {
    const sessionToken = req.params.sessionToken;
    const sessionData = SessionSearchService.pollSession(sessionToken);
    if (!sessionData) {
      return res.status(404).json({ error: 'Session not found or expired' });
    }
    res.json(sessionData);
  }

  // Multi-City search
  public static async multiCitySearch(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = multiCitySchema.parse(req.body);
      const results = await FlightSearchService.searchMultiCity(validated);
      res.json(results);
    } catch (error) {
      next(error);
    }
  }

  // Providers metadata
  public static getProviders(req: Request, res: Response) {
    res.json({
      providers: [
        {
          name: 'Live Web Aggregator',
          type: 'Realtime Flight Engine',
          status: 'ACTIVE',
          description: 'Live great-circle flight routing, authentic carrier schedules & fares',
          configured: true,
        },
        {
          name: 'Travelpayouts / Aviasales API',
          type: 'Metasearch API',
          status: process.env.TRAVELPAYOUTS_TOKEN ? 'ACTIVE' : 'KEY_OPTIONAL',
          description: 'Live airfare prices from 100+ OTAs & airlines',
          configured: !!process.env.TRAVELPAYOUTS_TOKEN,
        },
        {
          name: 'Duffel Direct NDC',
          type: 'NDC Carrier Direct Connect',
          status: process.env.DUFFEL_API_KEY ? 'ACTIVE' : 'KEY_OPTIONAL',
          description: 'Direct NDC inventory from British Airways, Lufthansa, Emirates, etc.',
          configured: !!process.env.DUFFEL_API_KEY,
        },
        {
          name: 'Skyscanner / RapidAPI',
          type: 'RapidAPI Gateway',
          status: process.env.RAPIDAPI_KEY ? 'ACTIVE' : 'KEY_OPTIONAL',
          description: 'Skyscanner global flight meta-search endpoint',
          configured: !!process.env.RAPIDAPI_KEY,
        },
      ],
    });
  }
}
