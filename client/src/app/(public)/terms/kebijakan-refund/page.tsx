import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kebijakan Refund',
  description: 'Kebijakan pengembalian dana untuk layanan Shopee Ads Mastery.',
};

export default function RefundPolicy() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-black mb-8 gradient-text">Kebijakan Refund</h1>
      <p className="text-gray-400 mb-8 leading-relaxed">
        Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Sifat Produk Digital</h2>
        <p className="text-gray-300 leading-relaxed">
          Shopee Ads Mastery menyediakan produk digital berupa akses ke area member, video tutorial, dan modul pembelajaran yang dapat langsung diakses dan dipelajari segera setelah pembayaran dikonfirmasi. Karena sifat produk digital yang tidak dapat "dikembalikan" secara fisik, kami memberlakukan kebijakan refund yang ketat.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Kebijakan Tidak Ada Refund</h2>
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-6 mb-6">
          <p className="text-orange-200 leading-relaxed font-medium">
            Secara umum, kami tidak memberikan pengembalian dana (refund) atas pembelian kursus Shopee Ads Mastery dengan alasan apapun, termasuk namun tidak terbatas pada:
          </p>
        </div>
        <ul className="list-disc list-inside text-gray-300 space-y-3 ml-2">
          <li>Kesalahan pembelian karena kurang teliti membaca kurikulum atau deskripsi produk.</li>
          <li>Ketidakcocokan gaya mengajar atau materi yang dirasa sudah diketahui sebelumnya.</li>
          <li>Perubahan kondisi finansial pembeli setelah transaksi.</li>
          <li>Ketidakmampuan pembeli untuk meluangkan waktu belajar.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Pengecualian Khusus</h2>
        <p className="text-gray-300 mb-4">Refund hanya akan dipertimbangkan dalam kondisi berikut:</p>
        <ul className="list-decimal list-inside text-gray-300 space-y-3 ml-2">
          <li>Terjadi kesalahan sistem fatal yang menyebabkan akses materi tidak dapat dibuka sama sekali meskipun pembayaran sudah valid, dan tim teknis kami tidak dapat memperbaikinya dalam waktu 7 hari kerja.</li>
          <li>Terjadi pembayaran ganda (double payment) untuk akun yang sama.</li>
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Proses Pengajuan</h2>
        <p className="text-gray-300 leading-relaxed">
          Untuk pengajuan refund berdasarkan pengecualian di atas, harap kirimkan email ke dukungan kami dengan melampirkan bukti pembayaran dan deskripsi masalah secara mendetail. Keputusan akhir atas pengajuan refund sepenuhnya merupakan hak prerogatif Shopee Ads Mastery.
        </p>
      </section>
    </>
  );
}
