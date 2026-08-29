import request from 'supertest';
import { app } from '../src/server';

describe('Savvy AI Search API', () => {
  it('should parse natural language query into multi-origin comparison', async () => {
    const res = await request(app)
      .post('/api/ai/savvy_search')
      .send({
        prompt: 'Find flights for 3 friends traveling from Delhi, Mumbai and Bangalore to meet in Goa in late November in business class under 25000'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('parsedQuery');
    expect(res.body.parsedQuery.tripType).toBe('multi_origin');
    expect(res.body.parsedQuery.destination.toLowerCase()).toContain('goa');
    expect(res.body.parsedQuery.cabin).toBe('business');
    expect(res.body.parsedQuery.adults).toBe(3);
    expect(res.body.parsedQuery.budgetMax).toBe(25000);
    expect(res.body).toHaveProperty('flightResults');
  });

  it('should parse single route query', async () => {
    const res = await request(app)
      .post('/api/ai/savvy_search')
      .send({
        prompt: 'One way flight from Ranchi to Pune'
      });

    expect(res.status).toBe(200);
    expect(res.body.parsedQuery.tripType).toBe('one_way');
    expect(res.body.flightResults).not.toBeNull();
  });
});
