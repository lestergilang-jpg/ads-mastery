http://localhost:3000/admin/settings dibagian admin panel ini saya mau role admin bisa landing bagian :

1. Herosection
    badge: 'Batch 7 · Pendaftaran Terbatas',
    headline: 'Kuasai Shopee Ads,\nDominasi Pasar.',
    subheadline: 'Sistem beriklan terstruktur yang sudah membantu ribuan seller meningkatkan omset.',
    cta_primary: 'Daftar Sekarang',
    cta_secondary: 'Lihat Kurikulum',
    url_video: 'https://www.youtube.com/embed/id_video',

2. Problem Section
    list: ['Pernah ngerasain ini?', 'Kesalahan Umum', 'Kurangnya Pemahaman'],

3. Solution Section
    list: ['Materi terstruktur', 'Project-based learning', 'Mentor support'],

4. Curriculum Section
    list: ['Fase 1', 'Fase 2', 'Fase 3', 'Fase 4', 'Fase 5'],

5. Benefits Section
    list: ['Omset meningkat secara konsisten tiap bulannya.', 'Biaya iklan lebih efisien dan terukur.', 'Mampu bersaing dengan brand besar di Shopee.', 'Punya keahlian high-income (bisa buka jasa kelola Shopee Ads).', 'Tidak lagi cemas saat Shopee mengubah algoritma.', 'Jaringan networking dengan sesama seller Shopee.'],

6. Bonus Section
    list: ['Template SOP iklan (Senilai Rp 150.000)', 'Template Naskah Video Konten (Senilai Rp 125.000)', 'Akses Eksklusif Grup WhatsApp & Komunitas (Senilai Rp 500.000)', 'Sesi Live Review Toko Bulanan (Senilai Rp 250.000)'],
    total_value: 'Rp 1.025.000',

7. Pricing Section
    title: 'INVESTASI SEUMUR HIDUP',
    price: 'Rp 129.000',
    original_price: 'Rp 499.000',
    cta: 'Daftar Sekarang',
    benefits: [
        'Akses Materi Seumur Hidup',
        'Update Materi Gratis',
        'Komunitas Premium',
        'Sertifikat Kelulusan',
        'Garansi 7 Hari Uang Kembali',
    ],
    badge_text: 'Terlaris!',
    badge_color: 'text-orange-500 bg-orange-500/10',

8. FAQ Section
    list: ['Apa benefit utama bergabung di Shopee Ads Mastery?', 'Apakah materi ini cocok untuk pemula yang belum pernah iklan?', 'Berapa lama akses akses materi saya setelah bergabung?', 'Apakah saya akan mendapatkan update jika ada perubahan algoritma Shopee?', 'Bagaimana jika saya merasa tidak cocok setelah bergabung?', 'Apakah saya bisa mengajukan pengembalian dana (refund)?'],

9. Final CTA Section
    headline: 'Waktunya Berhenti Membakar Uang Iklan',
    subheadline: 'Bergabunglah sekarang dan mulai hasilkan profit konsisten dari Shopee Ads seperti ribuan alumni kami lainnya.',
    cta: 'Amankan Slot Saya Sekarang',
    fine_print: 'Akses instan setelah pembayaran terkonfirmasi. Garansi 7 hari uang kembali.',

10. CountDown Bar (Opsional untuk periode tertentu)
    enabled: boolean,
    text: 'Hanya Tersisa X Slot dengan Harga Promo!',

11. Stat section
    stats: [
        { label: 'Alumni Terdaftar', value: '1.580' },
        { label: 'Omset Alumni Naik', value: '+320%' },
        { label: 'Rata-rata Rating', value: '4.9/5' },
    ]
12. CS WA Floating
    number: '085189307255',
    text: 'Ada Pertanyaan? Chat via WhatsApp!',
    jika diklik otomatis ke whatsapp :
    https://wa.me/085189307255

buat routingan nya yang rapi ya misal :

http://localhost:3000/admin/settings/hero
http://localhost:3000/admin/settings/problem
http://localhost:3000/admin/settings/solution
http://localhost:3000/admin/settings/curriculum
http://localhost:3000/admin/settings/benefits
http://localhost:3000/admin/settings/bonus
http://localhost:3000/admin/settings/pricing
http://localhost:3000/admin/settings/faq
http://localhost:3000/admin/settings/cta
http://localhost:3000/admin/settings/countdown
http://localhost:3000/admin/settings/stats

tolong buatkan implementasinya di file fix-landingpagecms.md, berikan saya pertanyaan jika ada yang perlu diklarifikasi sebelum memulai ngoding nya.