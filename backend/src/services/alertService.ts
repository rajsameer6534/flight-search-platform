import { v4 as uuidv4 } from 'uuid';
import { PriceAlertSubscription } from '../types/flight';

const alertsDatabase: Map<string, PriceAlertSubscription> = new Map();

export class AlertService {
  public static createAlert(data: {
    email: string;
    origin: string;
    destination: string;
    targetPrice: number;
    currency?: string;
    date: string;
  }): PriceAlertSubscription {
    const id = `alt_${uuidv4().substring(0, 8)}`;
    const subscription: PriceAlertSubscription = {
      id,
      email: data.email,
      origin: data.origin,
      destination: data.destination,
      targetPrice: data.targetPrice,
      currency: data.currency || 'INR',
      date: data.date,
      createdAt: new Date().toISOString(),
      active: true,
    };

    alertsDatabase.set(id, subscription);
    return subscription;
  }

  public static getAlertsByEmail(email: string): PriceAlertSubscription[] {
    return Array.from(alertsDatabase.values()).filter(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
  }

  public static cancelAlert(id: string): boolean {
    const alert = alertsDatabase.get(id);
    if (alert) {
      alert.active = false;
      return true;
    }
    return false;
  }
}
