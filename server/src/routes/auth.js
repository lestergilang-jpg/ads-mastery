const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const rateLimit = require('express-rate-limit');
const { query } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendVerificationEmail, sendResetPasswordEmail, sendEmailChangeOTP } = require('../services/mailer');

// Strict rate limiter untuk login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' },
  skipSuccessfulRequests: true,
});

// ── POST /api/auth/register ─────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, whatsapp_number } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password minimal 8 karakter.' });
    }

    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const hashedPassword   = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());
    const role = adminEmails.includes(email.toLowerCase()) ? 'admin' : 'user';

    const { rows: [user] } = await query(`
      INSERT INTO users (name, email, password, whatsapp_number, verification_token, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email
    `, [name.trim(), email.toLowerCase(), hashedPassword, whatsapp_number || null, verificationToken, role]);

    try {
      await sendVerificationEmail(user.email, user.name, verificationToken);
    } catch (mailErr) {
      console.error('Gagal mengirim email verifikasi (mungkin domain Mailtrap belum diverifikasi):', mailErr.message);
      // Auto-verify akun jika email gagal terkirim (agar tetap bisa login saat testing)
      await query('UPDATE users SET is_verified = true WHERE id = $1', [user.id]);
    }

    // Auto-login setelah register agar bisa langsung checkout
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role, is_active: false };
    const token   = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil! Mengarahkan ke pembayaran...',
      user: payload,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server saat mendaftar.' });
  }
});

// ── GET /api/auth/verify/:token ─────────────────────────
router.get('/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { rows } = await query(
      'SELECT id FROM users WHERE verification_token = $1 AND is_verified = false',
      [token]
    );
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Token tidak valid atau sudah digunakan.' });
    }
    await query(
      'UPDATE users SET is_verified = true, verification_token = NULL, updated_at = NOW() WHERE id = $1',
      [rows[0].id]
    );
    res.json({ success: true, message: 'Email berhasil diverifikasi! Silakan login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── POST /api/auth/login ────────────────────────────────
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi.' });
    }

    const { rows } = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    let user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }
    if (!user.is_verified) {
      return res.status(403).json({ success: false, message: 'Akun belum diverifikasi. Silakan cek email Anda.' });
    }

    // Periksa ADMIN_EMAILS dan auto-promote jika cocok
    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());
    if (adminEmails.includes(user.email) && user.role !== 'admin') {
      await query("UPDATE users SET role = 'admin' WHERE id = $1", [user.id]);
      user.role = 'admin';
    }

    const payload = { id: user.id, name: user.name, email: user.email, role: user.role, is_active: user.is_active };
    const token   = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      success: true,
      message: 'Login berhasil!',
      user: { id: user.id, name: user.name, email: user.email, role: user.role, is_active: user.is_active, avatar_url: user.avatar_url, discord_id: user.discord_id },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── POST /api/auth/logout ───────────────────────────────
router.post('/logout', authMiddleware, (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logout berhasil.' });
});

// ── GET /api/auth/me ────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT id, name, email, whatsapp_number, role, is_active, is_verified, discord_id, discord_username, avatar_url, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── POST /api/auth/forgot-password ─────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const { rows } = await query('SELECT id, name FROM users WHERE email = $1', [email?.toLowerCase()]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Email ini belum terdaftar di sistem kami.' });
    }
    const user  = rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 menit

    await query(
      'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE id = $3',
      [token, expiry, user.id]
    );
    await sendResetPasswordEmail(email, user.name, token);

    res.json({ success: true, message: 'Jika email terdaftar, link reset akan dikirimkan.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── POST /api/auth/reset-password ──────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Data tidak valid.' });
    }

    const { rows } = await query(
      'SELECT id FROM users WHERE reset_password_token = $1 AND reset_password_expires > NOW()',
      [token]
    );
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Token tidak valid atau sudah kedaluwarsa.' });
    }

    const hashed = await bcrypt.hash(password, 12);
    await query(
      'UPDATE users SET password = $1, reset_password_token = NULL, reset_password_expires = NULL, updated_at = NOW() WHERE id = $2',
      [hashed, rows[0].id]
    );

    res.json({ success: true, message: 'Password berhasil direset. Silakan login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── PUT /api/auth/profile ───────────────────────────────
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, whatsapp_number } = req.body;
    
    // Ambil data user saat ini untuk cek Discord
    const { rows: [user] } = await query('SELECT discord_id FROM users WHERE id = $1', [req.user.id]);

    const updateFields = [];
    const params = [];
    let paramIdx = 1;

    // Jika sudah integrasi discord, nama tidak bisa diubah (dikunci)
    if (!user.discord_id && name) {
      updateFields.push(`name = $${paramIdx++}`);
      params.push(name.trim());
    }

    if (whatsapp_number !== undefined) {
      updateFields.push(`whatsapp_number = $${paramIdx++}`);
      params.push(whatsapp_number || null);
    }

    if (updateFields.length === 0) {
      return res.json({ success: true, message: 'Tidak ada perubahan yang disimpan.' });
    }

    params.push(req.user.id);
    await query(
      `UPDATE users SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = $${paramIdx}`,
      params
    );

    res.json({ success: true, message: 'Profil berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── PUT /api/auth/change-password ──────────────────────
router.put('/change-password', authMiddleware, async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    
    if (!current_password || !new_password || new_password.length < 8) {
      return res.status(400).json({ success: false, message: 'Data tidak valid.' });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({ success: false, message: 'Konfirmasi password baru tidak cocok.' });
    }

    if (current_password === new_password) {
      return res.status(400).json({ success: false, message: 'Password baru tidak boleh sama dengan password lama.' });
    }

    const { rows } = await query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(current_password, rows[0].password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Password saat ini (lama) salah.' });

    const hashed = await bcrypt.hash(new_password, 12);
    await query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [hashed, req.user.id]);
    res.json({ success: true, message: 'Password berhasil diubah.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// ── POST /api/auth/request-email-change ────────────────
// Tahap 1: Kirim OTP ke email LAMA
router.post('/request-email-change', authMiddleware, async (req, res) => {
  try {
    const { new_email } = req.body;
    if (!new_email) return res.status(400).json({ success: false, message: 'Email baru wajib diisi.' });

    const existing = await query('SELECT id FROM users WHERE email = $1', [new_email.toLowerCase()]);
    if (existing.rows.length > 0) return res.status(409).json({ success: false, message: 'Email baru sudah digunakan.' });

    const otp    = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await query(
      'UPDATE users SET email_change_otp = $1, email_change_otp_expires = $2, new_email_pending = $3, old_email_verified = false WHERE id = $4',
      [otp, expiry, new_email.toLowerCase(), req.user.id]
    );

    const { rows: [user] } = await query('SELECT email, name FROM users WHERE id = $1', [req.user.id]);
    await sendEmailChangeOTP(user.email, user.name, otp); // Kirim ke email LAMA

    res.json({ success: true, message: 'Kode OTP telah dikirim ke email lama Anda.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// Tahap 2: Verifikasi OTP email lama & Kirim OTP ke email BARU
router.post('/verify-old-email', authMiddleware, async (req, res) => {
  try {
    const { otp } = req.body;
    const { rows } = await query(
      'SELECT email_change_otp, email_change_otp_expires, new_email_pending, name FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = rows[0];

    if (!user.email_change_otp || user.email_change_otp !== otp || new Date() > user.email_change_otp_expires) {
      return res.status(400).json({ success: false, message: 'OTP tidak valid atau sudah kedaluwarsa.' });
    }

    // OTP lama valid, kirim OTP baru ke email baru
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await query(
      'UPDATE users SET email_change_otp = $1, email_change_otp_expires = $2, old_email_verified = true WHERE id = $3',
      [newOtp, expiry, req.user.id]
    );

    await sendEmailChangeOTP(user.new_email_pending, user.name, newOtp); // Kirim ke email BARU

    res.json({ success: true, message: 'Email lama terverifikasi. Kode OTP baru dikirim ke email baru Anda.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

// Tahap 3: Verifikasi OTP email baru & Finalisasi
router.post('/confirm-new-email', authMiddleware, async (req, res) => {
  try {
    const { otp } = req.body;
    const { rows } = await query(
      'SELECT email_change_otp, email_change_otp_expires, new_email_pending, old_email_verified FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = rows[0];

    if (!user.old_email_verified) {
      return res.status(403).json({ success: false, message: 'Anda harus memverifikasi email lama terlebih dahulu.' });
    }

    if (!user.email_change_otp || user.email_change_otp !== otp || new Date() > user.email_change_otp_expires) {
      return res.status(400).json({ success: false, message: 'OTP tidak valid atau sudah kedaluwarsa.' });
    }

    await query(
      'UPDATE users SET email = $1, email_change_otp = NULL, email_change_otp_expires = NULL, new_email_pending = NULL, old_email_verified = false, updated_at = NOW() WHERE id = $2',
      [user.new_email_pending, req.user.id]
    );

    res.clearCookie('token');
    res.json({ success: true, message: 'Email berhasil diubah. Silakan login kembali dengan email baru Anda.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
});

module.exports = router;
