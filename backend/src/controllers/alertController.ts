import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AlertService } from '../services/alertService';

const alertSchema = z.object({
  email: z.string().email('Invalid email address'),
  origin: z.string().min(1, 'Origin is required'),
  destination: z.string().min(1, 'Destination is required'),
  targetPrice: z.number().positive('Target price must be positive'),
  currency: z.string().default('INR'),
  date: z.string().min(1, 'Date is required'),
});

export class AlertController {
  public static create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = alertSchema.parse(req.body);
      const alert = AlertService.createAlert(validated);
      res.status(201).json({
        message: 'Price alert created successfully',
        alert,
      });
    } catch (error) {
      next(error);
    }
  }

  public static getByEmail(req: Request, res: Response) {
    const email = (req.query.email as string) || '';
    if (!email) {
      return res.status(400).json({ error: 'Email parameter required' });
    }
    const alerts = AlertService.getAlertsByEmail(email);
    res.json({ alerts });
  }

  public static cancel(req: Request, res: Response) {
    const id = req.params.id;
    const success = AlertService.cancelAlert(id);
    if (!success) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json({ message: 'Alert canceled' });
  }
}
