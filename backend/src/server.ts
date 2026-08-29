import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import apiRoutes from './routes/api';
import { rateLimiter } from './middleware/rateLimiter';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

// Security and Performance Middlewares
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(requestLogger);
app.use(rateLimiter);

// API Routes
app.use('/api', apiRoutes);

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to SkyMatrix Flight Search & Multi-Origin Comparison API',
    documentation: '/api/health',
    version: '1.0.0'
  });
});

// Central Error Handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`====================================================`);
    console.log(`🚀 SkyMatrix API running at http://localhost:${config.port}`);
    console.log(`🌐 Environment: ${config.nodeEnv}`);
    console.log(`⚡ L1 LRU Cache active, L2 Redis enabled: ${config.enableRedis}`);
    console.log(`====================================================`);
  });
}
