import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { connectDB } from './configs/db.config.js';

const app = express();

// Ensure DB connection is ready in serverless (Vercel) and long-running environments
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

const ALLOWED_ORIGINS = [
  'https://rentlo-app.vercel.app',
  'https://rentlo-landing.vercel.app',
  'https://rentlo-admin-go.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5136',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim()) : []),
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

// Global Middlewares
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    return cb(null, true); // allow preview deployments too
  },
  credentials: true,
}));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Raw body parser for Razorpay webhook (must be before express.json)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

// Root & Health Check API
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Rentlo API server is live', health: '/api/health' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Rentlo API server is healthy' });
});

// Main API Routes
app.use('/api', routes);

// Global Error Handling Middleware
app.use(errorMiddleware);

export default app;
