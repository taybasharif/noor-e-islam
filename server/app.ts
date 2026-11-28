import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import { initializeDatabase } from './db.js';
import { seedInitialContent } from './seedData.js';
import { apiRouter } from './routes.js';
import { seoRouter } from './seo.js';

let initialized = false;

export function createApp() {
  if (!initialized) {
    initializeDatabase();
    seedInitialContent();
    initialized = true;
  }

  const app = express();
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', apiRouter);
  app.use('/', seoRouter);

  return app;
}
