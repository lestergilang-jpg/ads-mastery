require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const express    = require('express');
const cors       = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit  = require('express-rate-limit');

const authRoutes        = require('./routes/auth');
const courseRoutes      = require('./routes/courses');
const transactionRoutes = require('./routes/transactions');
const discordRoutes     = require('./routes/discord');
const testimonialRoutes = require('./routes/testimonials');
const voucherRoutes     = require('./routes/vouchers');
const settingsRoutes    = require('./routes/settings');
const adminRoutes       = require('./routes/admin');

const app = express();

// --------------------------------------------------------
// Global Middleware
// --------------------------------------------------------
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Terlalu banyak permintaan, coba lagi dalam 15 menit.' },
});
app.use(globalLimiter);

// --------------------------------------------------------
// Routes
// --------------------------------------------------------
app.use('/api/auth',         authRoutes);
app.use('/api/courses',      courseRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/discord',      discordRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/vouchers',     voucherRoutes);
app.use('/api/admin/vouchers', voucherRoutes); // Also mount at /api/admin/vouchers
app.use('/api/settings',     settingsRoutes);
app.use('/api/admin',        adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Shopee Ads Mastery API is running 🚀', env: process.env.NODE_ENV });
});

// --------------------------------------------------------
// 404 & Global Error Handler
// --------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

app.use((err, req, res, next) => {
  console.error('🔴 Unhandled Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada server.',
  });
});

// --------------------------------------------------------
// Start Server
// --------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});
