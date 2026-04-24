import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi dan perlindungan data pengguna Shopee Ads Mastery.',
};

export default function PrivacyPolicy() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-black mb-8 gradient-text">Kebijakan Privasi</h1>
      <p className="text-gray-400 mb-8 leading-relaxed">
        Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Informasi yang Kami Kumpulkan</h2>
        <p className="text-gray-300 mb-4">Kami mengumpulkan informasi terbatas yang diperlukan untuk memberikan layanan terbaik kepada Anda:</p>
        <ul className="list-disc list-inside text-gray-300 space-y-3 ml-2">
          <li><span className="text-white font-medium">Data Identitas:</span> Nama lengkap dan alamat email yang Anda gunakan saat mendaftar.</li>
          <li><span className="text-white font-medium">Data Autentikasi:</span> Informasi akun Discord (jika Anda menghubungkan akun) untuk keperluan sinkronisasi role komunitas.</li>
          <li><span className="text-white font-medium">Data Transaksi:</span> Riwayat pembelian Anda. Harap dicatat bahwa informasi kartu kredit/rekening diproses oleh Midtrans, kami tidak menyimpan data sensitif perbankan Anda.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Bagaimana Kami Menggunakan Data Anda</h2>
        <ul className="list-disc list-inside text-gray-300 space-y-3 ml-2">
          <li>Menyediakan akses ke dasbor pembelajaran dan materi kursus.</li>
          <li>Mengirimkan notifikasi penting terkait akun, pembaruan materi, atau pengumuman platform.</li>
          <li>Memverifikasi status member di server Discord eksklusif kami.</li>
          <li>Meningkatkan pengalaman pengguna di platform kami melalui analisis anonim.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Keamanan Data</h2>
        <p className="text-gray-300 leading-relaxed">
          Kami mengimplementasikan standar keamanan industri untuk melindungi informasi pribadi Anda dari akses yang tidak sah, perubahan, atau pengungkapan. Data Anda disimpan di server aman dan dienkripsi di mana diperlukan.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Berbagi Data dengan Pihak Ketiga</h2>
        <p className="text-gray-300 leading-relaxed">
          Kami **TIDAK AKAN** menjual, menyewakan, atau menukar data pribadi Anda kepada pihak ketiga untuk tujuan pemasaran. Kami hanya membagikan data dengan penyedia layanan pihak ketiga yang diperlukan untuk operasional platform, seperti layanan pengiriman email dan payment gateway (Midtrans).
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Hak Anda</h2>
        <p className="text-gray-300 leading-relaxed">
          Anda memiliki hak untuk mengakses, memperbarui, atau meminta penghapusan data pribadi Anda dari sistem kami. Untuk melakukannya, Anda dapat menghubungi tim dukungan kami melalui email resmi.
        </p>
      </section>
    </>
  );
}
