import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { SavvyAiService } from '../services/savvyAiService';
import { FlightSearchService } from '../services/flightSearchService';
import { MultiOriginService } from '../services/multiOriginService';

const aiQuerySchema = z.object({
  prompt: z.string().min(3, 'Prompt must be at least 3 characters long'),
});

export class AiController {
  public static async parseAndExecute(req: Request, res: Response, next: NextFunction) {
    try {
      const { prompt } = aiQuerySchema.parse(req.body);
      const parsed = SavvyAiService.parsePrompt(prompt);

      let flightResults: any = null;

      if (parsed.tripType === 'multi_origin' && parsed.origins.length >= 2 && parsed.destination) {
        flightResults = await MultiOriginService.compareMultiOrigin({
          origins: parsed.origins,
          destination: parsed.destination,
          date: parsed.date || new Date().toISOString().split('T')[0],
          adults: parsed.adults,
          cabin: parsed.cabin,
        });
      } else if (parsed.origins.length >= 1 && parsed.destination) {
        flightResults = await FlightSearchService.searchFlights({
          origin: parsed.origins[0],
          destination: parsed.destination,
          date: parsed.date || new Date().toISOString().split('T')[0],
          returnDate: parsed.returnDate,
          adults: parsed.adults,
          cabin: parsed.cabin,
        });
      }

      res.json({
        parsedQuery: parsed,
        flightResults,
      });
    } catch (error) {
      next(error);
    }
  }
}
