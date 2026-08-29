import request from 'supertest';
import { app } from '../src/server';

describe('Flight Search API', () => {
  it('should search one-way flights successfully', async () => {
    const res = await request(app)
      .post('/api/search')
      .send({
        origin: 'Ranchi',
        destination: 'Pune',
        date: '2026-10-15',
        adults: 1,
        cabin: 'economy'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('searchId');
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeGreaterThan(0);

    const firstResult = res.body.results[0];
    expect(firstResult).toHaveProperty('totalFare');
    expect(firstResult.itinerary[0].origin).toBe('IXR');
    expect(firstResult.itinerary[0].destination).toBe('PNQ');
  });

  it('should create and poll a search session (Skyscanner architecture)', async () => {
    const createRes = await request(app)
      .post('/api/search/create')
      .send({
        origin: 'DEL',
        destination: 'BOM',
        date: '2026-10-15',
        adults: 1,
        cabin: 'economy'
      });

    expect(createRes.status).toBe(202);
    expect(createRes.body).toHaveProperty('sessionToken');
    expect(createRes.body.status).toBe('IN_PROGRESS');

    const token = createRes.body.sessionToken;

    // Wait a brief moment and poll
    await new Promise((r) => setTimeout(r, 250));

    const pollRes = await request(app).get(`/api/search/poll/${token}`);
    expect(pollRes.status).toBe(200);
    expect(pollRes.body).toHaveProperty('progressPercent');
    expect(pollRes.body).toHaveProperty('results');
  });

  it('should return list of configured live flight data providers', async () => {
    const res = await request(app).get('/api/providers');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('providers');
    expect(res.body.providers.length).toBeGreaterThanOrEqual(4);
  });

  it('should search round-trip flights', async () => {
    const res = await request(app)
      .post('/api/search')
      .send({
        origin: 'DEL',
        destination: 'BOM',
        date: '2026-10-15',
        returnDate: '2026-10-22',
        adults: 2,
        cabin: 'business'
      });

    expect(res.status).toBe(200);
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body.results[0].itinerary.length).toBe(2); // Outbound + Return
  });

  it('should search multi-city itineraries', async () => {
    const res = await request(app)
      .post('/api/multicity_search')
      .send({
        legs: [
          { from: 'London', to: 'Paris', date: '2026-09-01' },
          { from: 'Paris', to: 'Rome', date: '2026-09-05' },
          { from: 'Rome', to: 'Athens', date: '2026-09-10' }
        ],
        adults: 1,
        cabin: 'economy'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body.results[0].itinerariesPerLeg.length).toBe(3);
  });

  it('should search airports by query or return popular ones', async () => {
    const popularRes = await request(app).get('/api/airports');
    expect(popularRes.status).toBe(200);
    expect(Array.isArray(popularRes.body)).toBe(true);
    expect(popularRes.body.length).toBeGreaterThan(0);

    const queryRes = await request(app).get('/api/airports?q=ranchi');
    expect(queryRes.status).toBe(200);
    expect(queryRes.body[0].iata).toBe('IXR');
    expect(queryRes.body[0].city).toBe('Ranchi');
  });
});
