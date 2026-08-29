import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { MultiOriginService } from '../services/multiOriginService';

const multiOriginSchema = z.object({
  origins: z.array(z.string().min(1)).min(2, 'At least 2 origins required for comparison').max(10, 'Maximum 10 origins allowed'),
  destination: z.string().min(1, 'Destination is required'),
  date: z.string().min(1, 'Date is required'),
  adults: z.number().int().min(1).max(9).default(1),
  cabin: z.enum(['economy', 'premium_economy', 'business', 'first']).optional().default('economy'),
});

export class CompareController {
  public static async compareMultiOrigin(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = multiOriginSchema.parse(req.body);
      const results = await MultiOriginService.compareMultiOrigin(validated);
      res.json(results);
    } catch (error) {
      next(error);
    }
  }
}
