import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan',
  description: 'Syarat dan ketentuan penggunaan platform Shopee Ads Mastery.',
};

export default function TermsAndConditions() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-black mb-8 gradient-text">Syarat & Ketentuan</h1>
      <p className="text-gray-400 mb-8 leading-relaxed">
        Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-sm">01</span>
          Penerimaan Ketentuan
        </h2>
        <p className="text-gray-300 leading-relaxed">
          Dengan mendaftar, mengakses, atau menggunakan platform Shopee Ads Mastery, Anda dianggap telah membaca, memahami, dan menyetujui untuk terikat oleh seluruh Syarat & Ketentuan ini. Jika Anda tidak menyetujui bagian apapun dari ketentuan ini, Anda tidak diperkenankan menggunakan layanan kami.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-sm">02</span>
          Akses dan Akun
        </h2>
        <ul className="list-disc list-inside text-gray-300 space-y-3 ml-2">
          <li>Akses materi bersifat "Lifetime" selama platform Shopee Ads Mastery beroperasi secara aktif.</li>
          <li>Satu akun hanya berlaku untuk satu pengguna. Dilarang keras membagikan detail login (sharing account) kepada orang lain.</li>
          <li>Anda bertanggung jawab menjaga kerahasiaan password dan aktivitas yang terjadi di dalam akun Anda.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-sm">03</span>
          Hak Kekayaan Intelektual
        </h2>
        <p className="text-gray-300 leading-relaxed">
          Seluruh konten di dalam platform ini, termasuk namun tidak terbatas pada video tutorial, modul teks, grafik, logo, dan aset digital lainnya adalah hak milik intelektual Shopee Ads Mastery. Anda diberikan lisensi terbatas, non-eksklusif, dan tidak dapat dipindahtangankan untuk mengakses materi untuk tujuan pembelajaran pribadi.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-sm">04</span>
          Larangan Penggunaan
        </h2>
        <p className="text-gray-300 mb-4">Anda dilarang keras untuk:</p>
        <ul className="list-disc list-inside text-gray-300 space-y-3 ml-2">
          <li>Merekam, mengunduh secara ilegal, atau menyebarluaskan konten video tanpa izin tertulis.</li>
          <li>Menjual kembali (resell) akses materi dalam bentuk apapun.</li>
          <li>Menggunakan materi untuk membuka kursus serupa yang bersaing secara langsung dengan Shopee Ads Mastery.</li>
        </ul>
        <p className="mt-4 text-orange-400 font-medium italic">
          *Pelanggaran terhadap poin ini akan mengakibatkan penutupan akun secara permanen tanpa pengembalian dana dan kemungkinan tuntutan hukum.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center text-sm">05</span>
          Perubahan Layanan
        </h2>
        <p className="text-gray-300 leading-relaxed">
          Kami berhak untuk memperbarui, mengubah, atau menghapus bagian dari materi kursus kapan saja guna memastikan relevansi konten dengan update algoritma Shopee terbaru.
        </p>
      </section>
    </>
  );
}
