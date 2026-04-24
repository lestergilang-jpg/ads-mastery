# Rencana Implementasi: Shopee Ads Mastery Platform

> **Status**: Siap Diimplementasikan ✅
> **Stack Final**: Next.js 14 + Express.js (Monorepo) | PostgreSQL (Raw SQL) | YouTube Unlisted Embed | Midtrans | Discord Bot

---

## Keputusan Arsitektur Final

| Aspek | Keputusan |
|---|---|
| **Struktur Proyek** | Monorepo (`/client` + `/server` dalam satu folder root) |
| **Hosting Video** | YouTube Unlisted (embed via iframe, URL disembunyikan dari frontend jika tidak punya akses) |
| **Database Tooling** | Raw SQL menggunakan `pg` (node-postgres) |
| **Discord** | Sudah siap (Bot Token, Guild ID, Role ID tersedia) |
| **Sample Data** | Perlu dibuatkan seeding data awal |

---

## Struktur Folder Monorepo

```
shopee-ads-mastery/
├── client/                         # Next.js 14 App Router
│   ├── app/
│   │   ├── (public)/               # Landing, Login, Register
│   │   ├── dashboard/              # User area (layout + nested routes)
│   │   └── admin/                  # Admin area (layout + nested routes)
│   ├── components/
│   ├── lib/                        # API fetcher, auth helper
│   └── public/
│
├── server/                         # Express.js Backend
│   ├── src/
│   │   ├── config/                 # db.js (pg pool), env config
│   │   ├── middleware/             # auth.js (JWT verify), roleGuard.js
│   │   ├── routes/                 # auth, courses, transactions, discord, admin
│   │   ├── controllers/            # Business logic per domain
│   │   ├── services/               # midtrans.js, discord.js, mailer.js
│   │   └── index.js                # Entry point
│   └── seed/                       # Seeding scripts
│
├── .env                            # Shared env (root level)
└── package.json                    # Root scripts (dev, start)
```

---

## Fase Pembangunan

### ✅ Fase 0: Setup Awal & Database
- [ ] Inisialisasi monorepo dengan `package.json` root
- [ ] Buat skema PostgreSQL lengkap (semua tabel dari `prompt.md`)
- [ ] Buat script seeding:
  - 1 User Admin & 1 User biasa (sample)
  - 1 Kursus dengan 5 Modul (YouTube embed URL sample)
  - Data testimonial & settings landing page
- [ ] Setup `pg` pool di `server/src/config/db.js`

### ✅ Fase 1: Backend — Auth & Keamanan
- [ ] `POST /api/auth/register` → Hash bcrypt, kirim email verifikasi
- [ ] `POST /api/auth/login` → Cek `is_verified`, generate JWT, set Cookie HTTP-Only
- [ ] `GET /api/auth/verify/:token` → Aktifkan akun
- [ ] `POST /api/auth/forgot-password` → Generate token 15 menit, kirim email
- [ ] `POST /api/auth/reset-password` → Validasi token & update password
- [ ] Middleware `authMiddleware.js` → Validasi JWT dari Cookie
- [ ] Middleware `roleGuard.js` → Cek `role === 'admin'`
- [ ] Rate limiting: 5x gagal / 15 menit per IP

### ✅ Fase 2: Backend — Kursus & Akses Konten
- [ ] `GET /api/courses` → Daftar semua kursus aktif
- [ ] `GET /api/courses/:id/lessons` → **Kunci utama**: cek `user_courses`
  - Punya akses → kirim `video_url` (YouTube embed ID)
  - Tidak punya akses → `video_url: null`, hanya judul & durasi
- [ ] CRUD Kursus & Materi (Admin only, full endpoint)
- [ ] `GET /api/settings` → Ambil konten landing page dari tabel `settings` (JSONB)
- [ ] `PUT /api/admin/settings` → Update konten landing page

### ✅ Fase 3: Backend — Pembayaran Midtrans
- [ ] `POST /api/transactions/checkout` → Buat transaksi `pending`, generate Snap Token
- [ ] `POST /api/transactions/webhook` → Handler notifikasi Midtrans:
  1. Verifikasi `signature_key`
  2. Status `settlement` / `capture` → Update DB menjadi `success`
  3. Insert ke `user_courses` (jika belum ada)
  4. Kirim Email Invoice ke user
  5. Jika punya Discord → trigger Auto-Role
- [ ] `GET /api/transactions/my` → Riwayat transaksi milik user

### ✅ Fase 4: Backend — Discord Integration
- [ ] `GET /api/discord/auth` → Redirect ke Discord OAuth2
- [ ] `GET /api/discord/callback` → Simpan `discord_id`, `discord_username`, `avatar_url`
- [ ] `DELETE /api/discord/unlink` → Hapus data Discord dari user
- [ ] Service `discord.js`:
  - `addMemberToGuild(discordId)` → Tambahkan user ke server
  - `assignPremiumRole(discordId)` → Berikan Role ID ke user

### ✅ Fase 5: Backend — Testimonial & Voucher
- [ ] `POST /api/testimonials` → Submit testimoni (hanya user premium/aktif)
- [ ] `GET /api/testimonials/public` → Ambil testimoni yang sudah di-approve
- [ ] Admin CRUD Testimonial (approve/reject)
- [ ] CRUD Voucher (Admin)
- [ ] `POST /api/vouchers/validate` → Validasi kode promo saat checkout

### ✅ Fase 6: Frontend — Landing Page (High-Conversion)
- [ ] Setup Tailwind config: dark mode, palet warna brand, font premium (Inter/Outfit)
- [ ] Komponen yang dibangun (semua dengan Framer Motion):
  - `HeroSection` (Badge Batch, Headline gradient, CTA, Social Proof)
  - `TestimonialSection` (Card dengan rating bintang, foto Discord avatar)
  - `ProblemSection` (List "Pernah ngerasain ini?")
  - `SolutionSection`
  - `CurriculumSection` (Roadmap Fase 1-5 / Accordion)
  - `BenefitsSection`
  - `BonusSection`
  - `PricingSection` (Harga coret, badge Terlaris)
  - `FAQSection` (Accordion interaktif)
  - `FinalCTASection` (FOMO dengan countdown jika ada)
- [ ] Fetch konten dari API `settings` (CMS driven)

### ✅ Fase 7: Frontend — User Dashboard
- [ ] Layout dashboard: Sidebar (fixed desktop, off-canvas mobile) + Topbar
- [ ] User Profile Card di Sidebar (avatar Discord / inisial fallback, badge status)
- [ ] `/dashboard` → Overview: Greeting, Membership Card, Stats Grid, Quick Access
- [ ] `/dashboard/katalog-kursus` → Grid kursus + tombol Beli / Akses
- [ ] `/dashboard/katalog-kursus/[id]` → Cinema Mode Player:
  - Embed YouTube iframe kiri
  - Playlist materi kanan (icon Play/Lock)
  - Overlay "Beli Kursus" jika tidak punya akses
- [ ] `/dashboard/transaksi` → Tabel riwayat dengan status badge
- [ ] `/dashboard/testimoni` → Form kirim testimoni (hanya premium)
- [ ] `/dashboard/setting` → Update profil, ganti password, link/unlink Discord

### ✅ Fase 8: Frontend — Admin Panel
- [ ] Layout admin terpisah dengan sidebar menu admin
- [ ] `/admin/dashboard` → Chart revenue (Recharts), total user premium
- [ ] `/admin/kursus` → CRUD kursus & lesson (form tambah/edit)
- [ ] `/admin/transaksi` → Filter, list, tombol aktivasi manual
- [ ] `/admin/users` → Tabel user, ubah role, aktifkan akses
- [ ] `/admin/testimoni` → Approve/Reject testimoni
- [ ] `/admin/settings` → Editor visual landing page (WYSIWYG sederhana)
- [ ] `/admin/voucher` → CRUD kode promo

### ✅ Fase 9: Testing & Deployment
- [ ] Uji alur penuh: Register → Verifikasi Email → Login → Beli → Webhook → Akses Video → Discord Role
- [ ] Konfigurasi Nginx reverse proxy (client :3000, server :5000)
- [ ] Setup PM2 untuk auto-restart
- [ ] SSL dengan Certbot (Let's Encrypt)

---

## Urutan Pengerjaan yang Disarankan

```
1. Setup Monorepo & Database Schema → 2. Seeding → 3. Auth Backend →
4. Courses & Access Control → 5. Midtrans + Webhook → 6. Discord →
7. Landing Page → 8. User Dashboard → 9. Admin Panel → 10. Deployment
```

---

*File ini akan diperbarui seiring progress pembangunan.*