import express, { type ErrorRequestHandler } from 'express';
import { config } from './config.ts';
import { handle, HttpError } from './http.ts';
import { publicData } from './repository.ts';
import { adminRouter } from './routes/admin.ts';
import { authRouter } from './routes/auth.ts';
import { chatRouter } from './routes/chat.ts';
import { donationsRouter } from './routes/donations.ts';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });

  const api = express.Router();
  api.use(express.json({ limit: '100kb' }));
  api.use((req, _res, next) => {
    req.body ??= {};
    next();
  });
  api.get('/data', handle(async (_req, res) => res.json(await publicData())));
  api.use('/auth', authRouter);
  api.use('/donations', donationsRouter);
  api.use('/admin', adminRouter);
  api.use('/chat', chatRouter);
  api.use((_req, _res, next) => next(new HttpError(404, 'المسار غير موجود.')));
  app.use('/api', api);

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error.status >= 400 && error.status < 500) {
      res.status(error.status).json({ error: 'طلب غير صالح.' });
      return;
    }
    console.error(error);
    res.status(500).json({ error: 'حدث خطأ غير متوقع.' });
  };
  app.use(onError);

  return app;
}
