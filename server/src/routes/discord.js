const express = require('express');
const router  = express.Router();
const { query } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { exchangeDiscordCode, getDiscordProfile, addMemberToGuild, assignPremiumRole, revokePremiumRole } = require('../services/discord');

// ── GET /api/discord/auth ────────────────────────────────
// Redirect user ke Discord OAuth2
router.get('/auth', authMiddleware, (req, res) => {
  const params = new URLSearchParams({
    client_id:     process.env.DISCORD_CLIENT_ID,
    redirect_uri:  process.env.DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope:         'identify guilds.join',
    state:         req.user.id.toString(), // pass user id as state
  });
  res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
});

// ── GET /api/discord/callback ────────────────────────────
// Callback dari Discord OAuth2
router.get('/callback', async (req, res) => {
  try {
    const { code, state: userId, error } = req.query;

    if (error || !code || !userId) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard/setting?discord=error&msg=Akses+Discord+ditolak`);
    }

    // Exchange code ke access token
    const tokenData = await exchangeDiscordCode(code);
    const profile   = await getDiscordProfile(tokenData.access_token);

    // Simpan ke database
    await query(`
      UPDATE users 
      SET discord_id=$1, discord_username=$2, avatar_url=$3, name=$4, updated_at=NOW()
      WHERE id=$5
    `, [profile.id, profile.username, profile.avatar_url, profile.username, userId]);

    // Cek apakah user adalah premium (punya akses kursus)
    const access = await query('SELECT id FROM user_courses WHERE user_id=$1 AND status=$2', [userId, 'active']);
    const isPremium = access.rows.length > 0;

    // Tambahkan ke Guild (best effort)
    try {
      await addMemberToGuild(profile.id, tokenData.access_token);
      if (isPremium) await assignPremiumRole(profile.id);
    } catch (discordErr) {
      console.warn('Discord guild/role error (non-fatal):', discordErr.message);
    }

    res.redirect(`${process.env.FRONTEND_URL}/dashboard/setting?discord=success`);
  } catch (err) {
    console.error('Discord callback error:', err);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard/setting?discord=error&msg=Terjadi+kesalahan`);
  }
});

// ── DELETE /api/discord/unlink ───────────────────────────
router.delete('/unlink', authMiddleware, async (req, res) => {
  try {
    const { rows: [user] } = await query('SELECT discord_id FROM users WHERE id=$1', [req.user.id]);

    if (user?.discord_id) {
      revokePremiumRole(user.discord_id).catch(e => console.warn('Revoke role error:', e));
    }

    await query(
      'UPDATE users SET discord_id=NULL, discord_username=NULL, avatar_url=NULL, updated_at=NOW() WHERE id=$1',
      [req.user.id]
    );
    res.json({ success: true, message: 'Akun Discord berhasil di-unlink.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal unlink Discord.' });
  }
});

module.exports = router;
