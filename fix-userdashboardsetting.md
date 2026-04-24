# Rencana Implementasi User Dashboard Setting

Berikut adalah rencana detail untuk mengimplementasikan fitur pengaturan profil di `/dashboard/setting` sesuai dengan permintaan Anda.

## 1. Perubahan Informasi Akun
*   **Email**:
    *   Input email tidak langsung bisa diedit.
    *   Ditambahkan tombol "Ubah Email".
    *   Flow: Klik tombol -> Kirim OTP ke email LAMA -> Verifikasi OTP -> Form Input Email BARU -> Simpan.
*   **Nama Lengkap**:
    *   Jika `discord_id` ada (terkoneksi), input nama akan di-lock (disabled) dan menampilkan nama dari Discord.
    *   Jika tidak terkoneksi, nama bisa diedit manual.
*   **Nomor WhatsApp**: Bisa diubah secara bebas.
*   **Photo Profil**:
    *   Dihapus fitur upload lokal (jika ada).
    *   Otomatis menggunakan `avatar_url` dari Discord jika terkoneksi.
    *   Jika tidak terkoneksi, menggunakan avatar default.

## 2. Fitur Keamanan (Ubah Password)
*   **Form**: Menambahkan input "Konfirmasi Password Baru".
*   **Validasi**:
    *   Minimal 8 karakter.
    *   Password baru harus sama dengan konfirmasi.
    *   Password baru tidak boleh sama dengan password lama (verifikasi di backend).
*   **Lupa Password**: Menambahkan link ke halaman `/forgot-password` (yang sudah ada).

## 3. Integrasi Discord
*   **Tombol Connect/Disconnect**:
    *   Hanya muncul untuk user dengan status `is_active = true` (Premium).
    *   Jika belum premium, tombol disabled dengan pesan "Hanya untuk Member Premium".
*   **Sync Logic**:
    *   Saat Connect: Redirect ke OAuth Discord -> Callback -> Simpan `discord_id`, `discord_username`, `avatar_url`, dan `name` (dari Discord) ke DB.
    *   Saat Disconnect: Hapus field Discord di DB dan kembalikan nama ke default (atau tetap nama terakhir).
*   **Discord Role**: Saat integrasi berhasil, backend akan memicu `assignPremiumRole` di server Discord.

---

## Pertanyaan Klarifikasi (Mohon dijawab sebelum saya mulai ngoding):

1.  **Sistem OTP Email**: Apakah endpoint backend untuk pengiriman OTP ke email lama sudah tersedia, atau saya perlu membuat logic backend-nya juga (termasuk tabel temporary untuk menyimpan kode OTP)?
2.  **Nama Default**: Jika user belum integrasi Discord, Anda menyebutkan "nama default". Apakah ini berarti nama yang mereka input saat registrasi, atau ada format khusus (misal: "User SAM")?
3.  **Sinkronisasi Nama**: Saat user merubah nama di Discord, apakah sistem harus otomatis mendeteksi (via webhook/saat login) atau hanya di-sync saat user menekan tombol "Hubungkan" ulang?
4.  **Disconnect Role**: Saat user menekan "Disconnect Discord", apakah role "Premium Student" di server Discord juga harus dicabut secara otomatis?
5.  **OTP untuk Email Baru**: Setelah verifikasi email LAMA berhasil, apakah email BARU juga perlu diverifikasi lewat OTP sebelum benar-benar diganti di database? (Standar keamanan biasanya menyarankan verifikasi keduanya).

Tolong berikan jawaban Anda, setelah itu saya akan segera memulai implementasi kodenya.
