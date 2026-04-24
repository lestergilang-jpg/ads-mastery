import { Metadata } from 'next';
import { ShieldCheck, Info, AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Legalitas',
  description: 'Informasi legalitas dan disclaimer platform Shopee Ads Mastery.',
};

export default function LegalityPage() {
  return (
    <>
      <h1 className="text-3xl md:text-4xl font-black mb-8 gradient-text">Legalitas & Disclaimer</h1>
      
      <div className="grid gap-6 mb-12">
        <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 flex gap-4">
          <Info className="text-blue-500 shrink-0" size={24} />
          <div>
            <h3 className="text-white font-bold mb-1">Status Platform</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Shopee Ads Mastery adalah platform edukasi digital mandiri yang fokus pada pengembangan skill periklanan dan pemasaran di marketplace Shopee.
            </p>
          </div>
        </div>

        <div className="bg-orange-500/5 border border-orange-500/10 rounded-2xl p-6 flex gap-4">
          <AlertTriangle className="text-orange-500 shrink-0" size={24} />
          <div>
            <h3 className="text-white font-bold mb-1">Disclaimer Afiliasi</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Kami **TIDAK** berafiliasi, disponsori, atau bekerja sama secara resmi dengan Shopee atau SEA Group. Penggunaan kata "Shopee" semata-mata sebagai referensi platform yang dipelajari.
            </p>
          </div>
        </div>

        <div className="bg-green-500/5 border border-green-500/10 rounded-2xl p-6 flex gap-4">
          <ShieldCheck className="text-green-500 shrink-0" size={24} />
          <div>
            <h3 className="text-white font-bold mb-1">Kepatuhan Hukum</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Platform ini dioperasikan dengan menjunjung tinggi etika bisnis dan kepatuhan terhadap peraturan perundang-undangan yang berlaku di Indonesia terkait transaksi elektronik dan perlindungan konsumen.
            </p>
          </div>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Hasil Siswa (Earning Disclaimer)</h2>
        <p className="text-gray-300 leading-relaxed mb-4">
          Testimoni dan hasil yang ditampilkan di landing page kami adalah hasil nyata dari alumni kami. Namun, kami tidak memberikan jaminan bahwa Anda akan mendapatkan hasil yang sama persis.
        </p>
        <p className="text-gray-300 leading-relaxed">
          Kesuksesan Anda bergantung pada banyak faktor, termasuk namun tidak terbatas pada: dedikasi belajar, kualitas produk yang dijual, modal iklan, kondisi pasar, dan kecepatan implementasi strategi yang diajarkan.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">Batasan Tanggung Jawab</h2>
        <p className="text-gray-300 leading-relaxed">
          Shopee Ads Mastery tidak bertanggung jawab atas segala kerugian finansial yang mungkin timbul akibat kesalahan strategi, perubahan algoritma Shopee secara mendadak, atau kegagalan bisnis pengguna platform. Kami menyediakan ilmu dan strategi, namun keputusan eksekusi tetap berada di tangan pengguna.
        </p>
      </section>
    </>
  );
}
