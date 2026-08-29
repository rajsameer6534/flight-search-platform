import request from 'supertest';
import { app } from '../src/server';
import { cacheService } from '../src/services/cacheService';

describe('Multi-Tier Cache & Metrics API', () => {
  beforeEach(async () => {
    await cacheService.flush();
  });

  it('should serve second request from L1 cache faster with cached=true', async () => {
    const payload = {
      origin: 'DEL',
      destination: 'BLR',
      date: '2026-10-20',
      adults: 1,
      cabin: 'economy'
    };

    // First request: Cache Miss
    const res1 = await request(app).post('/api/search').send(payload);
    expect(res1.status).toBe(200);
    expect(res1.body.cached).toBe(false);

    // Second request: Cache Hit
    const res2 = await request(app).post('/api/search').send(payload);
    expect(res2.status).toBe(200);
    expect(res2.body.cached).toBe(true);
    expect(res2.body.cacheLayer).toBe('L1');
  });

  it('should return system metrics and health status', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('healthy');

    const metricsRes = await request(app).get('/api/metrics');
    expect(metricsRes.status).toBe(200);
    expect(metricsRes.body).toHaveProperty('cache');
    expect(metricsRes.body).toHaveProperty('memory');
  });
});
