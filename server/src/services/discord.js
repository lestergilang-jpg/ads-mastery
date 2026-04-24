/**
 * Discord Bot Service
 * Handles: Add member to guild, Assign premium role, Revoke role
 */
const DISCORD_API = 'https://discord.com/api/v10';

const botHeaders = {
  'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
  'Content-Type': 'application/json',
};

/**
 * Tambahkan user ke Discord Server (Guild)
 * @param {string} discordId - Discord user ID
 * @param {string} accessToken - Discord OAuth2 access token (dari linking)
 */
const addMemberToGuild = async (discordId, accessToken) => {
  const guildId = process.env.DISCORD_GUILD_ID;
  const url = `${DISCORD_API}/guilds/${guildId}/members/${discordId}`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: botHeaders,
    body: JSON.stringify({ access_token: accessToken }),
  });

  // 201 = added, 204 = already in guild — keduanya OK
  if (res.status !== 201 && res.status !== 204) {
    const err = await res.json();
    console.error('Discord addMemberToGuild error:', err);
    throw new Error('Gagal menambahkan user ke Discord server.');
  }
};

/**
 * Berikan Premium Role ke user Discord
 * @param {string} discordId - Discord user ID
 */
const assignPremiumRole = async (discordId) => {
  const guildId  = process.env.DISCORD_GUILD_ID;
  const roleId   = process.env.DISCORD_ROLE_ID;
  const url = `${DISCORD_API}/guilds/${guildId}/members/${discordId}/roles/${roleId}`;

  const res = await fetch(url, { method: 'PUT', headers: botHeaders });

  if (res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    console.error('Discord assignPremiumRole error:', err);
    throw new Error('Gagal memberikan role premium di Discord.');
  }
};

/**
 * Cabut Premium Role dari user Discord
 * @param {string} discordId - Discord user ID
 */
const revokePremiumRole = async (discordId) => {
  const guildId = process.env.DISCORD_GUILD_ID;
  const roleId  = process.env.DISCORD_ROLE_ID;
  const url = `${DISCORD_API}/guilds/${guildId}/members/${discordId}/roles/${roleId}`;

  const res = await fetch(url, { method: 'DELETE', headers: botHeaders });
  if (res.status !== 204) {
    console.warn('Discord revokePremiumRole: role mungkin tidak ada atau user tidak di guild.');
  }
};

/**
 * Ambil info profil Discord user menggunakan access token
 * @param {string} accessToken - Discord OAuth2 access token
 * @returns {{ id, username, avatar_url }}
 */
const getDiscordProfile = async (accessToken) => {
  const res = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Gagal mengambil profil Discord.');
  const data = await res.json();
  return {
    id: data.id,
    username: data.username,
    avatar_url: data.avatar
      ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png?size=256`
      : `https://cdn.discordapp.com/embed/avatars/${parseInt(data.discriminator || 0) % 5}.png`,
  };
};

/**
 * Exchange Discord authorization code ke access token
 * @param {string} code - Authorization code dari OAuth2 callback
 */
const exchangeDiscordCode = async (code) => {
  const params = new URLSearchParams({
    client_id:     process.env.DISCORD_CLIENT_ID,
    client_secret: process.env.DISCORD_CLIENT_SECRET,
    grant_type:    'authorization_code',
    code,
    redirect_uri:  process.env.DISCORD_REDIRECT_URI,
  });

  const res = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error_description || 'Gagal exchange Discord code.');
  }
  return res.json(); // { access_token, token_type, expires_in, refresh_token, scope }
};

module.exports = { addMemberToGuild, assignPremiumRole, revokePremiumRole, getDiscordProfile, exchangeDiscordCode };
