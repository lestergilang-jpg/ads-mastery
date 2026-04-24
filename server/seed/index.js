require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');

async function seed() {
  const client = await pool.connect();
  console.log('🌱 Starting seed process...\n');

  try {
    await client.query('BEGIN');

    // --------------------------------------------------------
    // 1. USERS
    // --------------------------------------------------------
    console.log('👤 Seeding users...');
    const adminHash = await bcrypt.hash('Admin@12345', 12);
    const userHash  = await bcrypt.hash('User@12345', 12);

    const { rows: [admin] } = await client.query(`
      INSERT INTO users (name, email, password, whatsapp_number, role, is_active, is_verified)
      VALUES ($1, $2, $3, $4, 'admin', true, true)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, ['Admin SAM', 'admin@shopeeadsmastery.com', adminHash, '081234567890']);

    const { rows: [premiumUser] } = await client.query(`
      INSERT INTO users (name, email, password, whatsapp_number, role, is_active, is_verified)
      VALUES ($1, $2, $3, $4, 'user', true, true)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, ['Budi Santoso', 'budi@example.com', userHash, '082233445566']);

    const { rows: [freeUser] } = await client.query(`
      INSERT INTO users (name, email, password, whatsapp_number, role, is_active, is_verified)
      VALUES ($1, $2, $3, $4, 'user', false, true)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, ['Siti Rahayu', 'siti@example.com', userHash, '088877665544']);

    console.log(`   ✅ Admin ID: ${admin.id}, Premium User ID: ${premiumUser.id}, Free User ID: ${freeUser.id}`);

    // --------------------------------------------------------
    // 2. COURSES
    // --------------------------------------------------------
    console.log('📚 Seeding courses...');
    const { rows: [course] } = await client.query(`
      INSERT INTO courses (title, description, thumbnail, price, original_price, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      ON CONFLICT DO NOTHING
      RETURNING id
    `, [
      'Shopee Ads Mastery: Dari 0 ke Profitable',
      'Pelajari strategi Shopee Ads dari dasar hingga mahir. Dari setup iklan pertama hingga optimasi ROAS 500%. Dilengkapi studi kasus nyata, template iklan, dan sesi Q&A live bersama mentor berpengalaman.',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
      497000,
      997000
    ]);

    // Jika kursus sudah ada, ambil id-nya
    let courseId = course?.id;
    if (!courseId) {
      const { rows: [existingCourse] } = await client.query(`SELECT id FROM courses LIMIT 1`);
      courseId = existingCourse.id;
    }
    console.log(`   ✅ Course ID: ${courseId}`);

    // --------------------------------------------------------
    // 3. LESSONS
    // --------------------------------------------------------
    console.log('🎬 Seeding lessons...');
    const lessons = [
      // Modul 1: Fondasi
      { title: 'Selamat Datang & Cara Menggunakan Platform Ini', desc: 'Panduan lengkap navigasi dan cara belajar yang efektif.', videoId: 'dQw4w9WgXcQ', duration: 300, order: 1, preview: true },
      { title: 'Memahami Ekosistem Shopee Ads', desc: 'Jenis-jenis iklan Shopee dan cara kerjanya secara keseluruhan.', videoId: 'dQw4w9WgXcQ', duration: 720, order: 2, preview: true },
      { title: 'Setup Akun & Verifikasi Toko', desc: 'Langkah-langkah persiapan toko sebelum mulai beriklan.', videoId: 'dQw4w9WgXcQ', duration: 900, order: 3, preview: false },
      // Modul 2: Search Ads
      { title: 'Anatomi Search Ads: Keyword & Bidding', desc: 'Cara kerja keyword bidding dan strategi menentukan harga bid yang optimal.', videoId: 'dQw4w9WgXcQ', duration: 1200, order: 4, preview: false },
      { title: 'Riset Keyword Kompetitor dengan Tools Gratis', desc: 'Metode reverse engineering untuk mencuri strategi keyword pesaing.', videoId: 'dQw4w9WgXcQ', duration: 1500, order: 5, preview: false },
      { title: 'Mengatur Budget & Jadwal Iklan', desc: 'Strategi mengatur anggaran harian agar tidak boros dan tetap efektif.', videoId: 'dQw4w9WgXcQ', duration: 900, order: 6, preview: false },
      // Modul 3: Discovery Ads
      { title: 'Discovery Ads & Strategi Retargeting', desc: 'Cara menjangkau calon pembeli yang sudah pernah melihat produk Anda.', videoId: 'dQw4w9WgXcQ', duration: 1350, order: 7, preview: false },
      { title: 'Membuat Creative Iklan yang Mengkonversi', desc: 'Framework pembuatan gambar dan teks iklan yang terbukti meningkatkan CTR.', videoId: 'dQw4w9WgXcQ', duration: 1800, order: 8, preview: false },
      // Modul 4: Analitik & Optimasi
      { title: 'Membaca Dashboard Analytics Shopee Ads', desc: 'Cara membaca dan menginterpretasikan data performa iklan dengan benar.', videoId: 'dQw4w9WgXcQ', duration: 1200, order: 9, preview: false },
      { title: 'Framework Optimasi ROAS 3x-5x', desc: 'Sistem optimasi mingguan untuk meningkatkan Return on Ad Spend secara konsisten.', videoId: 'dQw4w9WgXcQ', duration: 2100, order: 10, preview: false },
      // Modul 5: Studi Kasus
      { title: 'Studi Kasus: Dari ROAS 0.5 ke ROAS 4.2', desc: 'Analisis mendalam kasus nyata beserta seluruh keputusan optimasi yang diambil.', videoId: 'dQw4w9WgXcQ', duration: 2700, order: 11, preview: false },
      { title: 'Q&A Live: Pertanyaan Paling Sering Ditanyakan', desc: 'Jawaban atas 20 pertanyaan yang paling sering diajukan member.', videoId: 'dQw4w9WgXcQ', duration: 3600, order: 12, preview: false },
    ];

    for (const l of lessons) {
      await client.query(`
        INSERT INTO lessons (course_id, title, description, video_url, duration, order_index, is_preview)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT DO NOTHING
      `, [courseId, l.title, l.desc, l.videoId, l.duration, l.order, l.preview]);
    }
    console.log(`   ✅ ${lessons.length} lessons seeded`);

    // --------------------------------------------------------
    // 4. USER_COURSES (Premium access for Budi)
    // --------------------------------------------------------
    console.log('🔑 Granting premium access...');
    await client.query(`
      INSERT INTO user_courses (user_id, course_id, status)
      VALUES ($1, $2, 'active')
      ON CONFLICT (user_id, course_id) DO NOTHING
    `, [premiumUser.id, courseId]);
    console.log(`   ✅ Premium access granted to User ID: ${premiumUser.id}`);

    // --------------------------------------------------------
    // 5. TRANSACTIONS (Sample)
    // --------------------------------------------------------
    console.log('💳 Seeding transactions...');
    await client.query(`
      INSERT INTO transactions (id, user_id, course_id, amount, status, payment_type, paid_at)
      VALUES ($1, $2, $3, $4, 'success', 'bank_transfer', NOW())
      ON CONFLICT (id) DO NOTHING
    `, [`SAM-SEED-001-${Date.now()}`, premiumUser.id, courseId, 497000]);
    console.log(`   ✅ Sample transaction created`);

    // --------------------------------------------------------
    // 6. TESTIMONIALS
    // --------------------------------------------------------
    console.log('⭐ Seeding testimonials...');
    const testimonials = [
      { userId: premiumUser.id, rating: 5, content: 'Platform ini benar-benar mengubah cara saya beriklan di Shopee. Dalam 30 hari pertama, ROAS saya naik dari 1.2x ke 3.8x. Penjelasannya sangat terstruktur dan langsung bisa dipraktikkan!', occupation: 'Seller Shopee | Fashion Wanita' },
    ];
    for (const t of testimonials) {
      await client.query(`
        INSERT INTO testimonials (user_id, rating, content, occupation, is_public)
        VALUES ($1, $2, $3, $4, true)
        ON CONFLICT (user_id) DO NOTHING
      `, [t.userId, t.rating, t.content, t.occupation]);
    }
    console.log(`   ✅ ${testimonials.length} testimonials seeded`);

    // --------------------------------------------------------
    // 7. SETTINGS (Landing Page CMS)
    // --------------------------------------------------------
    console.log('⚙️  Seeding landing page settings...');
    const settingsData = [
      {
        key: 'hero',
        value: {
          badge: 'Batch 7 · Pendaftaran Terbatas',
          headline: 'Kuasai Shopee Ads,\nDominasi Pasar.',
          subheadline: 'Sistem beriklan terstruktur yang sudah membantu 2.000+ seller meningkatkan omset hingga 10x dalam 90 hari.',
          cta_primary: 'Daftar Sekarang',
          cta_secondary: 'Lihat Kurikulum',
          social_proof_students: '2.000+',
          social_proof_rating: '4.9',
          social_proof_label: 'Alumni Puas',
          is_registration_open: true,
          slots_remaining: 47
        }
      },
      {
        key: 'pricing',
        value: {
          course_id: courseId,
          price: 497000,
          original_price: 997000,
          badge: 'Harga Early Bird',
          features: [
            '12 Modul Video HD Berkualitas Tinggi',
            'Akses Seumur Hidup (Lifetime Access)',
            'Sertifikat Penyelesaian Resmi',
            'Akses Grup Komunitas Discord Eksklusif',
            'Template Riset Keyword (Rp 250.000)',
            'Template Laporan Iklan Mingguan (Rp 150.000)',
            '2x Sesi Q&A Live dengan Mentor (Rp 400.000)',
            'Update Materi Gratis Selamanya'
          ],
          guarantee: '7 Hari Uang Kembali'
        }
      },
      {
        key: 'bonus',
        value: {
          items: [
            { title: 'Template Riset Keyword Pro', description: 'Spreadsheet siap pakai untuk riset keyword kompetitor', value: 250000 },
            { title: 'Template Laporan Iklan Mingguan', description: 'Dashboard analytics otomatis untuk tracking ROAS', value: 150000 },
            { title: 'Akses Komunitas Discord VIP', description: 'Grup eksklusif member aktif + sesi sharing rutin', value: 400000 },
            { title: '2x Sesi Q&A Live', description: 'Tanya jawab langsung dengan mentor via Zoom', value: 600000 }
          ]
        }
      },
      {
        key: 'faq',
        value: {
          items: [
            { q: 'Apakah saya perlu pengalaman beriklan sebelumnya?', a: 'Tidak perlu. Kurikulum kami dirancang dari level pemula hingga mahir. Selama Anda memiliki toko Shopee yang aktif, Anda bisa langsung mengikuti kelas ini.' },
            { q: 'Berapa lama akses materi berlaku?', a: 'Akses materi berlaku seumur hidup (lifetime). Termasuk semua update materi di masa mendatang tanpa biaya tambahan.' },
            { q: 'Apakah ada sesi langsung (live) dengan mentor?', a: 'Ya! Anda mendapatkan 2x sesi Q&A Live via Zoom yang dijadwalkan setiap bulan, serta akses grup Discord eksklusif untuk berdiskusi kapan saja.' },
            { q: 'Metode pembayaran apa yang tersedia?', a: 'Kami mendukung transfer bank (BCA, Mandiri, BNI, BRI), dompet digital (GoPay, OVO, DANA, ShopeePay), dan QRIS.' },
            { q: 'Apakah ada garansi uang kembali?', a: 'Ya, kami memberikan garansi 7 hari uang kembali jika Anda merasa konten tidak sesuai ekspektasi. Syarat & ketentuan berlaku.' }
          ]
        }
      },
      {
        key: 'social_proof',
        value: {
          stats: [
            { label: 'Alumni Aktif', value: '2.000+' },
            { label: 'Rating Rata-Rata', value: '4.9/5' },
            { label: 'Peningkatan ROAS', value: '3-5x' },
            { label: 'Batch Berjalan', value: '7' }
          ]
        }
      }
    ];

    for (const s of settingsData) {
      await client.query(`
        INSERT INTO settings (key, value, updated_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
      `, [s.key, JSON.stringify(s.value)]);
    }
    console.log(`   ✅ ${settingsData.length} settings seeded`);

    // --------------------------------------------------------
    // 8. VOUCHERS
    // --------------------------------------------------------
    console.log('🎟️  Seeding vouchers...');
    await client.query(`
      INSERT INTO vouchers (code, type, value, usage_limit, expiry_date, is_active)
      VALUES 
        ('EARLYBIRD50', 'fixed', 50000, 100, NOW() + INTERVAL '30 days', true),
        ('DISKON10', 'percentage', 10, 50, NOW() + INTERVAL '14 days', true)
      ON CONFLICT (code) DO NOTHING
    `);
    console.log('   ✅ 2 vouchers seeded');

    await client.query('COMMIT');
    console.log('\n🎉 Seeding completed successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Login Credentials:');
    console.log('   👑 Admin  : admin@shopeeadsmastery.com / Admin@12345');
    console.log('   💎 Premium: budi@example.com           / User@12345');
    console.log('   👤 Free   : siti@example.com           / User@12345');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message);
    console.error(err.stack);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
