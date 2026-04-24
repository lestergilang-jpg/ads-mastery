# Rencana Implementasi: Landing Page CMS Admin

Berdasarkan analisis kode yang sudah ada (`settings.js`, semua komponen landing page, dan `admin/settings/page.tsx`), berikut rencana lengkapnya.

---

## Analisis Kondisi Saat Ini

| Komponen Landing | Sudah Pakai `settings`? | Catatan |
|---|---|---|
| `HeroSection` | ✅ Ya | Sudah pakai `settings.hero` |
| `StatsSection` | ✅ Ya | Pakai `settings.social_proof.stats` (key berbeda!) |
| `FAQSection` | ✅ Ya | Pakai `settings.faq.items` |
| `BonusSection` | ✅ Ya | Pakai `settings.bonus.items` |
| `PricingSection` | ✅ Ya | Pakai `settings.pricing` |
| `FinalCTASection` | ⚠️ Sebagian | Hanya pakai `settings.hero.slots_remaining`, teks lain hardcoded |
| `ProblemSection` | ❌ Tidak | Data hardcoded, tidak menerima `settings` |
| `SolutionSection` | ❌ Tidak | Data hardcoded, tidak menerima `settings` |
| `CurriculumSection` | ❌ Tidak | Data hardcoded, tidak menerima `settings` |
| `BenefitsSection` | ❌ Tidak | Data hardcoded, tidak menerima `settings` |

**Backend `settings.js` sudah siap** — endpoint `GET /api/settings/:key` dan `PUT /api/settings/:key` sudah ada dan berfungsi. **Tidak perlu ubah backend**.

---

## Struktur File yang Akan Dibuat / Diubah

```
client/src/app/admin/settings/
├── layout.tsx                 ← BARU: layout dengan sub-navigasi sidebar
├── page.tsx                   ← DIUBAH: redirect ke /admin/settings/hero
├── hero/page.tsx              ← BARU
├── problem/page.tsx           ← BARU
├── solution/page.tsx          ← BARU
├── curriculum/page.tsx        ← BARU
├── benefits/page.tsx          ← BARU
├── bonus/page.tsx             ← BARU
├── pricing/page.tsx           ← BARU
├── faq/page.tsx               ← BARU
├── cta/page.tsx               ← BARU
├── countdown/page.tsx         ← BARU
└── stats/page.tsx             ← BARU

client/src/components/landing/ (DIUBAH agar baca dari settings)
├── ProblemSection.tsx
├── SolutionSection.tsx
├── CurriculumSection.tsx
├── BenefitsSection.tsx
└── FinalCTASection.tsx
```

---

## Arsitektur: Pola yang Dipakai

Setiap halaman settings mengikuti pola yang sama:

1. **Load**: `GET /api/settings/[key]` saat halaman dibuka
2. **Default**: Jika belum ada di DB, tampilkan nilai default bawaan komponen
3. **Edit**: Form yang sudah terisi nilai saat ini
4. **Save**: `PUT /api/settings/[key]` dengan body `{ value: {...} }`
5. **Toast**: Notifikasi sukses/gagal

---

## Detail Per Section

### 1. Hero (`/admin/settings/hero`) → key: `hero`
```json
{
  "badge": "Batch 7 · Pendaftaran Terbatas",
  "headline": "Kuasai Shopee Ads,\nDominasi Pasar.",
  "subheadline": "Sistem beriklan terstruktur...",
  "cta_primary": "Daftar Sekarang",
  "cta_secondary": "Lihat Kurikulum",
  "url_video": "https://www.youtube.com/embed/id_video"
}
```
Form: 6 input text/textarea biasa.

---

### 2. Problem (`/admin/settings/problem`) → key: `problem`
```json
{ "items": ["string 1", "string 2", "..."] }
```
Form: **Dynamic list** — tombol tambah/hapus item. Setiap item = 1 textarea.

---

### 3. Solution (`/admin/settings/solution`) → key: `solution`
```json
{ "items": [{ "title": "...", "desc": "..." }, ...] }
```
Form: **Dynamic list** dengan 2 field per item (title + desc).

---

### 4. Curriculum (`/admin/settings/curriculum`) → key: `curriculum`
```json
{
  "items": [
    { "phase": "Fase 1: ...", "lessons": ["lesson 1", "lesson 2"] },
    ...
  ]
}
```
Form: **Nested dynamic list** — fase bisa ditambah/hapus, di dalam fase ada list pelajaran yang juga bisa ditambah/hapus.

---

### 5. Benefits (`/admin/settings/benefits`) → key: `benefits`
```json
{ "items": ["string 1", "string 2", "..."] }
```
Form: **Dynamic list** sederhana.

---

### 6. Bonus (`/admin/settings/bonus`) → key: `bonus`
```json
{
  "items": [
    { "title": "...", "description": "...", "value": 250000 },
    ...
  ],
  "total_value": "Rp 1.025.000"
}
```
Form: **Dynamic list** dengan 3 field per item (title, description, value angka). `total_value` bisa diisi manual atau dihitung otomatis dari sum `value`.

---

### 7. Pricing (`/admin/settings/pricing`) → key: `pricing`
```json
{
  "title": "INVESTASI SEUMUR HIDUP",
  "price": 129000,
  "original_price": 499000,
  "cta": "Daftar Sekarang",
  "benefits": ["...", "..."],
  "badge_text": "Terlaris!",
  "guarantee": "7 Hari Uang Kembali"
}
```
Form: Input harga (number), dynamic list untuk benefits, input text lainnya.

---

### 8. FAQ (`/admin/settings/faq`) → key: `faq`
```json
{
  "items": [
    { "q": "Pertanyaan?", "a": "Jawaban." },
    ...
  ]
}
```
Form: **Dynamic list** dengan 2 field per item (q + a).

---

### 9. Final CTA (`/admin/settings/cta`) → key: `cta`
```json
{
  "headline": "Waktunya Berhenti Membakar Uang Iklan",
  "subheadline": "Bergabunglah sekarang...",
  "cta": "Amankan Slot Saya Sekarang",
  "fine_print": "Akses instan setelah pembayaran terkonfirmasi..."
}
```
Form: 4 input text/textarea.

---

### 10. Countdown (`/admin/settings/countdown`) → key: `countdown`
```json
{
  "enabled": true,
  "text": "Hanya Tersisa X Slot dengan Harga Promo!"
}
```
Form: Toggle on/off + 1 textarea.

---

### 11. Stats (`/admin/settings/stats`) → key: `stats`
```json
{
  "items": [
    { "label": "Alumni Terdaftar", "value": "1.580" },
    { "label": "Omset Alumni Naik", "value": "+320%" },
    { "label": "Rata-rata Rating", "value": "4.9/5" }
  ]
}
```
Form: **Dynamic list** dengan 2 field per item (label + value string).

---

## Layout Sub-Navigasi (`admin/settings/layout.tsx`)

Halaman settings akan punya sidebar internal (di dalam konten utama admin) berisi daftar semua section. Setiap item menampilkan:
- Ikon section
- Nama section
- Highlight jika aktif

---

## Pertanyaan Klarifikasi

Sebelum saya mulai ngoding, ada beberapa hal yang perlu dikonfirmasi:

1. **Curriculum — struktur data**: Di `landingpagecms.md`, Anda tulis curriculum berisi `list: ['Fase 1', 'Fase 2', ...]` (hanya nama fase saja). Tapi di komponen `CurriculumSection.tsx` yang sudah ada, setiap fase punya sub-list pelajaran (`lessons`). Mana yang benar untuk CMS ini?
   - **Opsi A**: Simple — hanya nama fase + deskripsi singkat (mudah dikelola)
   - **Opsi B**: Nested — nama fase + list pelajaran di dalamnya (lebih detail, tapi form lebih kompleks)

2. **Problem & Solution — struktur data**: Di `landingpagecms.md` Anda hanya tulis `list: ['item 1', 'item 2']` (string saja). Tapi `SolutionSection.tsx` yang ada punya `{ title, desc }` per item. Untuk CMS:
   - **Problem**: Cukup string saja, atau perlu `{ title, desc }`?
   - **Solution**: Cukup string saja, atau tetap pakai `{ title, desc }` seperti komponen sekarang?

3. **Bonus — `total_value`**: Apakah nilai total bonus dihitung otomatis dari penjumlahan field `value` tiap item, atau admin bisa isi manual? Pertanyaan ini penting karena di `landingpagecms.md` Anda tulis `total_value: 'Rp 1.025.000'` (string), tapi komponen saat ini menghitung otomatis dari angka.

4. **Countdown Bar**: Komponen ini belum ada di landing page saat ini. Apakah:
   - **Opsi A**: Cukup buat CMS-nya saja, dan saya juga buatkan komponennya di landing page (misalnya bar merah di bagian paling atas/bawah)
   - **Opsi B**: CMS saja dulu, Anda yang integrasikan ke landing page nanti

5. **Key `stats` vs `social_proof`**: `StatsSection.tsx` saat ini membaca dari `settings.social_proof.stats`, tapi di `landingpagecms.md` Anda tulis routingnya `/admin/settings/stats`. Saya akan menyimpan ke key `stats` (bukan `social_proof`) dan update komponennya sekalian. **Apakah setuju?**

Setelah jawaban diterima, saya langsung mulai eksekusi tanpa perlu konfirmasi lagi.
