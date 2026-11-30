const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config();

// Connect to database (called once; cached by Node module system between invocations)
const connectDB = require('../../server/config/db');
connectDB();

const app = express();

// Security
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'Tripora API',
    tagline: 'Stay. Explore. Navigate. Experience.',
    timestamp: new Date().toISOString(),
  });
});

// Mount all Routes
app.use('/auth', require('../../server/routes/authRoutes'));
app.use('/hotels', require('../../server/routes/hotelRoutes'));
app.use('/places', require('../../server/routes/placeRoutes'));
app.use('/reviews', require('../../server/routes/reviewRoutes'));
app.use('/bookings', require('../../server/routes/bookingRoutes'));
app.use('/trips', require('../../server/routes/tripRoutes'));
app.use('/favorites', require('../../server/routes/favoriteRoutes'));
app.use('/weather', require('../../server/routes/weatherRoutes'));
app.use('/routes', require('../../server/routes/routeRoutes'));

// Error handler
app.use(require('../../server/middleware/errorHandler'));

// 404 for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Not found: ${req.method} ${req.path}` });
});

module.exports.handler = serverless(app);
