import request from 'supertest';
import { app } from '../src/server';

describe('Multi-Origin Flight Compare API', () => {
  it('should compare flights from Ranchi, Jharsuguda, and Bhubaneswar to Pune', async () => {
    const res = await request(app)
      .post('/api/multiorigin_search')
      .send({
        origins: ['Ranchi', 'Jharsuguda', 'Bhubaneswar'],
        destination: 'Pune',
        date: '2026-11-01',
        adults: 1,
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalCombinedFare');
    expect(res.body).toHaveProperty('averageFarePerPerson');
    expect(res.body).toHaveProperty('fairShareSplit');
    expect(res.body).toHaveProperty('cheapestOrigin');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results.length).toBe(3);

    // Verify per-origin fare data
    const originNames = res.body.results.map((r: any) => r.origin);
    expect(originNames).toContain('Ranchi');
    expect(originNames).toContain('Jharsuguda');
    expect(originNames).toContain('Bhubaneswar');

    // Verify meeting insights
    expect(res.body).toHaveProperty('meetingInsights');
    expect(res.body.meetingInsights.suggestedAlternativeDestinations.length).toBeGreaterThan(0);
  });

  it('should validate invalid multi-origin requests', async () => {
    const res = await request(app)
      .post('/api/multiorigin_search')
      .send({
        origins: ['Ranchi'], // Only 1 origin
        destination: 'Pune',
        date: '2026-11-01',
      });

    expect(res.status).toBe(400);
  });
});
