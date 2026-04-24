const jwt = require('jsonwebtoken');

/**
 * Middleware: Verifikasi JWT dari cookie HTTP-Only
 * Attach user payload ke req.user
 */
const authMiddleware = (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Sesi Anda telah berakhir. Silakan login kembali.' });
    }
    return res.status(401).json({ success: false, message: 'Token tidak valid.' });
  }
};

/**
 * Middleware: Cek apakah user memiliki role 'admin'
 * Gunakan SETELAH authMiddleware
 */
const adminGuard = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Akses ditolak. Hanya admin yang diizinkan.' });
  }
  next();
};

/**
 * Middleware: Cek apakah user memiliki status premium (is_active = true)
 * Gunakan SETELAH authMiddleware
 */
const premiumGuard = (req, res, next) => {
  if (!req.user?.is_active) {
    return res.status(403).json({ success: false, message: 'Fitur ini hanya tersedia untuk member premium.' });
  }
  next();
};

module.exports = { authMiddleware, adminGuard, premiumGuard };
