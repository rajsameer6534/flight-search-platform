import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const clientLimits = new Map<string, RateLimitRecord>();

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();

  const record = clientLimits.get(ip);

  if (!record || now > record.resetTime) {
    clientLimits.set(ip, {
      count: 1,
      resetTime: now + config.rateLimitWindowMs,
    });
    res.setHeader('X-RateLimit-Limit', config.rateLimitMaxRequests);
    res.setHeader('X-RateLimit-Remaining', config.rateLimitMaxRequests - 1);
    return next();
  }

  if (record.count >= config.rateLimitMaxRequests) {
    res.setHeader('Retry-After', Math.ceil((record.resetTime - now) / 1000));
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please retry in a few seconds.',
      retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000),
    });
  }

  record.count++;
  res.setHeader('X-RateLimit-Limit', config.rateLimitMaxRequests);
  res.setHeader('X-RateLimit-Remaining', config.rateLimitMaxRequests - record.count);
  next();
}
