import express from 'express';
import session from 'express-session';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {authRouter} from './routes/auth.js';
import {goodsRouter} from './routes/goods.js';
import {ordersRouter} from './routes/orders.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 8080;

app.use(express.json());

app.use(
  session({
    name: 'gadget-hub.sid',
    secret: process.env.SESSION_SECRET || 'gadget-hub-dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }),
);

app.use('/api', authRouter);
app.use('/api/goods', goodsRouter);
app.use('/api/orders', ordersRouter);

app.use('/api', (req, res) => {
  res.status(404).json({message: 'Такого метода API не существует'});
});

if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(__dirname, '../client/dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    console.warn(
      '[server] client/dist не найден. Выполните npm run build перед npm start.',
    );
  }
}

app.use((err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const status = Number(err.status) || 500;
  if (status >= 500) {
    console.error('[server] Ошибка:', err);
  }
  res.status(status).json({
    message:
      status >= 500
        ? 'Внутренняя ошибка сервера. Попробуйте позже.'
        : err.message,
  });
});

app.listen(PORT, () => {
  console.warn(`[server] API слушает http://localhost:${PORT}`);
});
