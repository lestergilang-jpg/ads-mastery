# Prompt Lengkap Pembuatan Platform "Shopee Ads Mastery"

## 1. Tech Stack (Teknologi yang Digunakan)
Bangunlah platform LMS ini menggunakan kombinasi teknologi modern agar performa cepat dan skalabel:
- **Frontend**: Next.js 14 (App Router) + TypeScript.
- **Styling**: Tailwind CSS + Framer Motion (untuk animasi smooth).
- **Backend**: Node.js + Express.js.
- **Database**: PostgreSQL (untuk handling data relasional & JSONB).
- **Authentication**: JWT (JSON Web Tokens) disimpan di Cookies + Bcryptjs untuk hashing password.
- **Payment Gateway**: Midtrans Snap API (untuk pembayaran otomatis via E-wallet, VA, dll).
- **Email**: Nodemailer (Gunakan Gmail SMTP dengan App Password atau Resend API).
- **Integrasi Komunitas**: Discord OAuth2 & Discord Bot API (untuk sinkronisasi role member).

## 2. Struktur Database (PostgreSQL - Detailed Analysis)
Gunakan skema database relasional berikut dengan tipe data yang tepat:

- **users**: 
    - `id` (SERIAL PK), `name` (VARCHAR), `email` (VARCHAR UNIQUE), `password` (VARCHAR), `whatsapp_number` (VARCHAR).
    - `role` (VARCHAR: 'admin'/'user'), `is_active` (BOOLEAN), `is_verified` (BOOLEAN).
    - `discord_id`, `discord_username`, `avatar_url` (Untuk integrasi komunitas).
    - `verification_token`, `reset_password_token`, `reset_password_expires` (Keamanan).
- **courses**: 
    - `id` (SERIAL PK), `title`, `description` (TEXT), `thumbnail`, `price` (DECIMAL), `original_price` (DECIMAL), `is_active`.
- **lessons**: 
    - `id` (SERIAL PK), `course_id` (FK), `title`, `description`, `video_url`, `duration` (INT), `order_index` (INT), `is_preview` (BOOLEAN).
- **user_courses**: (Mapping akses user ke kelas)
    - `id` (SERIAL PK), `user_id` (FK), `course_id` (FK), `status` (active/expired).
- **transactions**: 
    - `id` (VARCHAR PK - Midtrans Order ID), `user_id` (FK), `course_id` (FK), `amount` (DECIMAL), `status` (pending/success/failed), `snap_token`.
- **testimonials**: 
    - `id` (SERIAL PK), `user_id` (FK), `rating` (INT 1-5), `content` (TEXT), `occupation`, `is_public` (BOOLEAN).
- **settings**: (CMS Dynamic)
    - `key` (VARCHAR PK), `value` (JSONB), `updated_at`. Digunakan untuk simpan konten landing page secara fleksibel.
- **vouchers** & **Usage**: 
    - `vouchers`: `id`, `code` (UNIQUE), `type` (fixed/percentage), `value`, `usage_limit`, `expiry_date`.
    - `voucher_usage`: `id`, `voucher_id` (FK), `user_id` (FK), `order_id` (FK).

> [!NOTE]
> Gunakan `JSONB` pada tabel **settings** agar Admin bisa menambah atau mengurangi field Landing Page (seperti Hero Title, Video URL, atau jumlah Batch pendaftaran) langsung dari Dashboard tanpa migrasi database ulang.

## 3. Desain & UI/UX (Estetika Premium)
Tampilan harus terlihat mahal dan profesional:
- **Landing Page (High-Conversion Structure)**:
    - **Visual Style**: Dark mode premium dengan aksen warna brand yang kuat, glassmorphism, dan background blur blobs yang dinamis. Gunakan `framer-motion` untuk efek *fade-in* dan *staggered children*.
    - **Hero Section**:
        - Badge pendaftaran (misal: "Batch 7 - Slot Terbatas").
        - Headline utama menggunakan font black/extra-bold dengan teks gradien.
        - Sub-headline persuasif dan CTA utama (tombol Daftar & Lihat Kurikulum).
        - Social Proof Mini (misal: "2.000+ Alumni", "4.9/5 Rating").
        - Hero Media: Kontainer video/image bergaya mockup browser dengan detail progres belajar di dalamnya.
    - **Social Proof Section**: Card testimonials yang menampilkan rating bintang, isi testimoni, foto profil, nama, dan pekerjaan alumni.
    - **Problem Section**: List "Pernah ngerasain ini?" yang menampilkan poin-poin kegagalan belajar mandiri untuk menciptakan *urgency*.
    - **Solution Section**: Penjelasan mengapa platform ini berbeda (Learning Path terstruktur, Project-based learning, Mentor support).
    - **Curriculum Section**: Roadmap belajar per fase (Fase 1 - Fase 5) dengan daftar topik yang akan dipelajari di setiap fase.
    - **Benefits Section**: Menonjolkan keuntungan finansial/karier setelah belajar (Freelance, Remote Kerja, Sertifikat).
    - **Bonus Section**: List bonus eksklusif (Template, Grup Komunitas, Sesi Mentor) beserta nilai nominalnya (Rp 800.000+).
    - **Pricing Section**: Satu card harga utama yang menonjol (Pricing Strategy: Harga Coret), list benefit lengkap, dan badge "Terlaris".
    - **FAQ Section**: Accordion yang interaktif untuk menjawab pertanyaan umum calon member.
    - **Final CTA Section**: Kalimat penutup yang memicu FOMO (Fear of Missing Out), misal: "Hanya tersisa X slot lagi dengan harga ini!".
- **User Dashboard (Modern Dashboard Experience)**:
    - **Dashboard Layout**:
        - **Sidebar Navigation**: Sidebar premium yang responsif (desktop fixed, mobile off-canvas). 
        - **User Profile Card di Sidebar**: Menampilkan Avatar (dengan fallback inisial), Nama User, dan Badge Status ("Member Premium" atau "Member Biasa").
        - **Menu Items**: Overview, Katalog Kursus, Riwayat Transaksi, Testimoni, Pengaturan Profil, dan Tombol Keluar.
    - **Dashboard Overview**:
        - **Greeting Section**: Pesan salam dinamis sesuai waktu (Pagi/Siang/Malam) dan nama panggilan user.
        - **Membership Status Card**: Card yang menonjol dengan warna berbeda (Hijau untuk Premium, Kuning untuk Biasa) yang memberikan info hak akses user.
        - **Stats Grid**: Barisan card statistik (Jumlah Kursus Tersedia, Total Materi Diakses, Role User).
        - **Quick Access Cards**: Navigasi cepat ke area penting menggunakan card bergaya glassmorphism dengan gradien halus.
    - **Course Player Interface**:
        - **Cinema Mode Layout**: Video player besar di tengah dengan daftar materi (playlist) di sisi kanan.
        - **Content Protection**: Overlay atau pesan khusus jika user mencoba mengakses materi yang terkunci (belum bayar).
        - **Material List**: Accordion materi per modul dengan indikator ikon (Play untuk video, Lock untuk terkunci).
    - **Account Settings**: 
        - Update profil (Nama, WhatsApp, Bio).
        - Ganti Password dengan verifikasi password lama.
        - Integrasi Discord: Tombol "Link Discord" yang menghilang jika sudah terhubung.
- **Admin Panel (Control Center)**:
    - **Admin Layout**: Sidebar khusus admin dengan akses ke seluruh modul manajemen.
    - **Dashboard Summary**: Menampilkan statistik utama seperti Total Revenue (Bulanan/Harian), Total User Premium, dan Kursus Terlaris menggunakan Chart.js atau Recharts.
    - **Course & Lesson Management**: 
        - CRUD Kursus (Judul, Deskripsi, Thumbnail, Harga).
        - CRUD Modul & Materi (Upload video URL, atur urutan/index materi, toggle status preview).
    - **Transaction Management**: List transaksi masuk dengan filter status (Pending/Success). Tombol aktivasi manual jika diperlukan.
    - **User Management**: Lihat daftar user, ubah role (Admin/User), atau aktifkan akses kursus secara manual.
    - **Landing Page Dynamic Editor**: Halaman khusus untuk mengubah isi teks, gambar, video hero, dan status pendaftaran tanpa perlu menyentuh kode program.
    - **Testimonial Moderation**: Dashboard untuk menyetujui atau menolak testimoni yang dikirimkan oleh user agar bisa tampil di landing page.
    - **Voucher & Discount System**: Fitur untuk membuat kode promo yang bisa digunakan user saat checkout.

## 4. Fitur & Logika Backend (Business Logic - Deep Dive)
Platform ini harus menangani logika bisnis yang kompleks dengan sangat aman:

- **Authentication Flow (Register & Security)**:
    - **Register**: User mendaftar -> Simpan password dengan `bcrypt` -> Generate `verification_token` -> Kirim email verifikasi via Nodemailer. Akun belum aktif (`is_active: false`) sampai email diverifikasi.
    - **Login**: Verifikasi email & password -> Generate JWT (7 hari) -> Simpan di Cookie HTTP-Only. Terapkan `express-rate-limit` (Maks 5x gagal dalam 15 menit) untuk mencegah Brute Force.
    - **Forgot Password**: Generate `reset_password_token` (berlaku 15 menit) -> Kirim link reset ke email.
    - **Ganti Email**: Kirim kode OTP ke email **LAMA** user untuk memverifikasi bahwa perubahan dilakukan oleh pemilik akun asli.

- **Payment Workflow (Midtrans Integration)**:
    - **Order Creation**: Saat user klik 'Beli', backend membuat entri di tabel `transactions` dengan `order_id` unik dan status `pending`. Hit API Midtrans Snap untuk mendapatkan `snap_token`.
    - **Webhook Handler**: Buat endpoint POST `/api/transactions/webhook`. Logika handling:
        1. Verifikasi `signature_key` dari Midtrans (Keamanan).
        2. Jika `transaction_status` == 'settlement' atau 'capture':
            - Update status transaksi di database menjadi `success`.
            - Cek apakah entri di `user_courses` sudah ada, jika belum -> **Insert akses kelas untuk user tersebut**.
            - Otomatis kirim **Email Invoice** sukses ke user.
            - Jika user sudah link Discord, jalankan fungsi **Auto-Role Discord**.

- **Discord Automation & Avatar Sync**:
    - **OAuth2 Linking**: Gunakan scope `identify` dan `guilds.join`. 
    - **Avatar Sync**: Ambil `avatar_hash` dari Discord -> Simpan sebagai `avatar_url` (Format: `https://cdn.discordapp.com/avatars/{user_id}/{hash}.png`).
    - **Auto-Role**: Gunakan **Discord Bot Token**. Jika user adalah 'Premium Member' (punya akses di `user_courses`), bot harus:
        1. Menambahkan user ke Server/Guild (jika belum join).
        2. Memberikan Role khusus (Premium Role ID) secara otomatis.

- **Content Protection Logic**:
    - API `GET /api/courses/:id/lessons` tidak boleh mengembalikan `video_url` yang asli secara bebas.
    - Backend harus mengecek tabel `user_courses`:
        - Jika user punya akses -> Kirim data materi lengkap.
        - Jika user TIDAK punya akses -> Hanya kirim judul & durasi, `video_url` harus diset `null` atau disembunyikan.

- **Testimonial System**:
    - Hanya user yang `is_active` (Premium) yang bisa mengirim testimoni.
    - Admin memiliki dashboard untuk meninjau (`Approve`/`Reject`) testimoni tersebut sebelum tampil secara publik.

---

## 5. Konfigurasi Environment (.env File)
Pastikan file `.env` diisi dengan variabel berikut agar semua integrasi berjalan:

```env
# Server Configuration
PORT=
NODE_ENV=development
FRONTEND_URL=
BACKEND_URL=

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shopee_ads_mastery
DB_USER=postgres
DB_PASSWORD=123456

# Authentication
JWT_SECRET=your_32_character_secret_key
JWT_EXPIRES_IN=7d

# Midtrans Payment Gateway
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx...
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxx...
MIDTRANS_IS_PRODUCTION=false

# Discord Integration (OAuth2 & Bot)
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
DISCORD_BOT_TOKEN=your_bot_token
DISCORD_GUILD_ID=your_server_id
DISCORD_ROLE_ID=your_premium_role_id

# Email Service (Mailtrap / SMTP Gmail)
MAILTRAP_HOST=live.smtp.mailtrap.io
MAILTRAP_PORT=587
MAILTRAP_USER=your_user
MAILTRAP_PASS=your_pass
```

---

## 6. Routing Structure & Security (Next.js App Router)
Implementasikan struktur routing yang terorganisir dengan nested layouts:

### A. Public Routes (Tanpa Auth)
- `/`: Landing Page utama.
- `/login` & `/register`: Halaman autentikasi.
- `/forgot-password` & `/reset-password`: Alur pemulihan akun.

### B. User Dashboard Routes (Proteksi: `useAuth` Guard)
Gunakan `layout.jsx` di `/dashboard` untuk sidebar dan navbar dashboard.
- `/dashboard`: Overview (Statistik user & Quick Links).
- `/dashboard/katalog-kursus`: Daftar kelas yang tersedia untuk dibeli.
- `/dashboard/katalog-kursus/[id]`: **Learning Page (Course Player)**. Hanya bisa diakses jika user sudah membayar kursus tersebut.
- `/dashboard/transaksi`: Riwayat pembayaran dan status (Pending/Success).
- `/dashboard/testimoni`: Form kirim testimoni untuk user premium.
- `/dashboard/setting`: Update profil, password, dan link akun Discord.

### C. Admin Panel Routes (Proteksi: `useAuth` + `role === 'admin'`)
Gunakan `layout.jsx` di `/admin` untuk sidebar khusus admin.
- `/admin/dashboard`: Statistik pendapatan dan jumlah user.
- `/admin/kursus`: CRUD kursus dan materi pelajaran.
- `/admin/transaksi`: Manajemen dan validasi pembayaran.
- `/admin/users`: Daftar semua user dan pengaturan role.
- `/admin/testimoni`: Moderasi testimoni masuk.
- `/admin/settings`: Konfigurasi Landing Page (CMS sederhana).

### D. Security Guard Logic
- **Frontend Guard**: Buatlah High Order Component (HOC) atau logic di `layout.jsx` yang mengecek status login. Jika tidak ada token/user, redirect ke `/login`. Untuk rute `/admin`, cek juga apakah `user.role === 'admin'`.
- **Backend Guard**: Gunakan middleware di setiap rute API yang sensitif untuk memvalidasi JWT dari cookies dan mengecek role user sebelum memberikan data.

---

**Cara Menggunakan Prompt Ini**:
"Gunakan prompt di atas pada AI coding assistant (seperti Antigravity/Claude/GPT-4) untuk men-generate kode secara modular. Mulailah dari Setup Database, lalu Backend API, kemudian UI Frontend, dan terakhir Integrasi Payment."

http://localhost:3000/admin/kursus disini saya hanya bisa menambahkan kursus doang tanpa bisa mengedi atau menambahkan materi yang bersi judul vidio dll, tolong buatkan untuk masalah ini ya  