import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.ts';
import { config, isProduction } from './config.ts';
import { closeDatabase, migrate } from './db.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function start() {
  await migrate();
  const app = createApp();

  if (isProduction) {
    const dist = path.join(root, 'dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  const server = app.listen(config.port, () => console.log(`wishes is running on http://localhost:${config.port}`));
  const stop = () => server.close(() => closeDatabase().then(() => process.exit(0)));
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
}

start().catch((error) => {
  console.error('Failed to start the server:', error);
  process.exit(1);
});
