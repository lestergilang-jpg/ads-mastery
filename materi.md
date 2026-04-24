# Rencana Implementasi Manajemen Materi Kursus

Berdasarkan permintaan Anda di `adminkursus.md`, berikut adalah rencana implementasi untuk fitur manajemen materi (tambah, edit, hapus, dan urutkan) di panel admin.

## 1. Perubahan Backend (Node.js)

### A. Endpoint Baru untuk Reorder
Menambahkan endpoint untuk memperbarui urutan materi secara massal saat drag-and-drop selesai.
- **Route**: `PUT /api/courses/:id/lessons/reorder`
- **Logic**: Melakukan update `order_index` untuk setiap materi yang dikirim dalam array.

### B. Penyesuaian Detail Kursus untuk Admin
Memastikan admin bisa melihat detail kursus meskipun statusnya `is_active = false`.
- Menambahkan route `GET /api/admin/courses/:id` di `server/src/routes/admin.js`.

### C. Utilitas Konversi Durasi
- Membuat fungsi pembantu untuk mengubah format `MM:SS` (input user) menjadi `detik` (database) dan sebaliknya.

---

## 2. Perubahan Frontend (Next.js)

### A. Navigasi & Route Baru
- **Navigasi**: Menambahkan tombol **"Kelola Materi"** di setiap card kursus pada halaman `admin/kursus/page.tsx`.
- **Halaman Baru**: Membuat file `client/src/app/admin/kursus/detail/[id]/page.tsx` untuk menampilkan detail kursus dan daftar materi.

### B. Library Drag and Drop
- Menginstal `@hello-pangea/dnd` untuk fitur drag-and-drop yang mulus dan responsif.

### C. Komponen UI Baru
- **MaterialList**: Komponen untuk menampilkan daftar materi dengan handle untuk drag-and-drop.
- **MaterialModal**: Modal form untuk tambah/edit materi dengan field:
    - Judul Materi (Input Text)
    - Durasi (Input Mask/Text format `00:00`)
    - URL Embed YouTube (Input Text)
    - Status (Checkbox: Gratis/Premium)

---

## 3. Alur Kerja Pengguna (UX)

1.  **Masuk ke Detail**: Admin membuka menu Kursus, lalu klik tombol "Kelola Materi" pada kursus yang diinginkan.
2.  **Lihat Daftar**: Admin melihat daftar materi yang sudah ada, terurut berdasarkan `order_index`.
3.  **Tambah/Edit**: Admin klik "Tambah Materi" atau ikon edit. Modal muncul, admin mengisi data. Durasi diinput dalam format menit:detik (misal `05:30`).
4.  **Urutkan**: Admin bisa menahan (hold) satu materi dan menggesernya ke atas atau bawah. Setelah dilepas, sistem otomatis mengirimkan urutan baru ke backend.
5.  **Hapus**: Admin bisa menghapus materi dengan konfirmasi terlebih dahulu.

---

## Pertanyaan Klarifikasi

Sebelum saya lanjut ke eksekusi kode, ada beberapa hal yang ingin saya pastikan:
1. **Library DND**: Apakah Anda setuju saya menginstal `@hello-pangea/dnd`? Ini adalah library standar untuk fitur drag-and-drop di React.
2. **Format URL YouTube**: Apakah Anda ingin sistem otomatis mengambil ID video jika admin memasukkan link lengkap (misal `https://www.youtube.com/watch?v=...`), atau admin harus memasukkan ID-nya saja?
3. **Durasi**: Jika video memiliki jam (misal 1 jam 30 menit), apakah formatnya tetap `MM:SS` (90:00) atau perlu mendukung `HH:MM:SS`?

Setelah Anda memberikan konfirmasi atau masukan, saya akan langsung memulai implementasi kodenya.

jawaban untuk pertanyaan kamu 
1. ya setuju 
2. otomatis mengambil id video aja
3. perlu mendukung `HH:MM:SS`?
