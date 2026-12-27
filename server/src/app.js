import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sessionsRouter from '../routes/sessions.js';
import wallpapersRouter from '../routes/wallpapers.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(currentDirectory, '../../client/dist');
const developmentOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.disable('x-powered-by');
app.use((_request, response, next) => {
  response.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
  next();
});

app.use('/api', (request, response, next) => {
  const origin = request.get('origin');
  if (origin && developmentOrigins.has(origin)) {
    response.set('Access-Control-Allow-Origin', origin);
    response.set('Vary', 'Origin');
    response.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (request.method === 'OPTIONS') {
    return response.sendStatus(origin && developmentOrigins.has(origin) ? 204 : 403);
  }

  return next();
});

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'focusflow-server' });
});

app.use('/api/sessions', express.json({ limit: '4kb' }), sessionsRouter);
app.use('/api', wallpapersRouter);

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found' });
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDist));
  app.use((request, response, next) => {
    if (request.method !== 'GET') return next();
    response.sendFile(path.join(clientDist, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

app.use((error, _request, response, _next) => {
  if (error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ error: 'Invalid request body' });
  }
  console.error(error);
  response.status(500).json({ error: 'Internal server error' });
});

export default app;
