# Setup Guide - Shopee Ads Mastery

## 1. Setup Database PostgreSQL

Buka pgAdmin atau terminal, buat database baru:
```sql
CREATE DATABASE shopee_ads_mastery;
```

Lalu jalankan schema:
```bash
# Via psql command
psql -U postgres -d shopee_ads_mastery -f server/src/config/schema.sql
```

Atau copy-paste isi file `server/src/config/schema.sql` ke pgAdmin Query Tool.

---

## 2. Isi File `.env` (Root Folder)

Edit file `.env` yang sudah dibuat di root folder:
- Isi `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, `DISCORD_ROLE_ID`
- Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` (dari Midtrans Dashboard)
- Isi `MAILTRAP_USER` dan `MAILTRAP_PASS`

Juga edit `client/.env.local`:
- Isi `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`

---

## 3. Jalankan Seeding Data

```bash
npm run seed
```

Output yang diharapkan:
```
✅ Admin   : admin@shopeeadsmastery.com / Admin@12345
💎 Premium : budi@example.com          / User@12345
👤 Free    : siti@example.com          / User@12345
```

---

## 4. Jalankan Development Server

```bash
# Dari root folder - jalankan keduanya sekaligus
npm run dev
```

Atau terpisah:
```bash
npm run dev:server   # http://localhost:5000
npm run dev:client   # http://localhost:3000
```

---

## Checklist Konfigurasi Discord

1. Buat aplikasi di https://discord.com/developers/applications
2. Di OAuth2 → Tambahkan redirect URI: `http://localhost:5000/api/discord/callback`
3. Scope yang dibutuhkan: `identify`, `guilds.join`
4. Bot → Enable "Server Members Intent"
5. Invite bot ke server dengan permission: Manage Roles, Kick Members

---

## Checklist Konfigurasi Midtrans

1. Login ke https://dashboard.midtrans.com
2. Gunakan mode Sandbox untuk development
3. Settings → Access Keys → Copy Server Key & Client Key
4. Settings → Payment → Enable Snap
5. Settings → Snap → Notification URL: `http://your-domain.com/api/transactions/webhook`
