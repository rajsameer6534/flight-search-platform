import { Request, Response } from 'express';
import { cacheService } from '../services/cacheService';

const serverStartTime = Date.now();

export class MetricsController {
  public static getHealth(req: Request, res: Response) {
    res.json({
      status: 'healthy',
      service: 'SkyMatrix Flight Platform',
      version: '1.0.0',
      uptimeSeconds: Math.floor((Date.now() - serverStartTime) / 1000),
      timestamp: new Date().toISOString(),
    });
  }

  public static getMetrics(req: Request, res: Response) {
    const memory = process.memoryUsage();
    const cacheMetrics = cacheService.getMetrics();

    res.json({
      uptimeSeconds: Math.floor((Date.now() - serverStartTime) / 1000),
      memory: {
        rssMb: Math.round(memory.rss / (1024 * 1024)),
        heapUsedMb: Math.round(memory.heapUsed / (1024 * 1024)),
        heapTotalMb: Math.round(memory.heapTotal / (1024 * 1024)),
      },
      cache: cacheMetrics,
      services: {
        flightSearch: 'UP',
        multiOriginCompare: 'UP',
        savvyAI: 'UP',
        analytics: 'UP',
      },
    });
  }
}
