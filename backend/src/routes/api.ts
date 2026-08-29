import { Router } from 'express';
import { SearchController } from '../controllers/searchController';
import { CompareController } from '../controllers/compareController';
import { AiController } from '../controllers/aiController';
import { AirportController } from '../controllers/airportController';
import { AlertController } from '../controllers/alertController';
import { MetricsController } from '../controllers/metricsController';

const router = Router();

// Core Flight Searches
router.post('/search', SearchController.search);
router.post('/search/create', SearchController.createSession);
router.get('/search/poll/:sessionToken', SearchController.pollSession);
router.get('/providers', SearchController.getProviders);

router.post('/multicity_search', SearchController.multiCitySearch);
router.post('/multiorigin_search', CompareController.compareMultiOrigin);

// Agentic AI Savvy Search
router.post('/ai/savvy_search', AiController.parseAndExecute);

// Airport Auto-Complete & Trends
router.get('/airports', AirportController.listOrSearch);
router.get('/trends', AirportController.getPriceTrends);

// Price Alerts
router.post('/alerts', AlertController.create);
router.get('/alerts', AlertController.getByEmail);
router.delete('/alerts/:id', AlertController.cancel);

// Health & System Observability
router.get('/health', MetricsController.getHealth);
router.get('/metrics', MetricsController.getMetrics);

export default router;
