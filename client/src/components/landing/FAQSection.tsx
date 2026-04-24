'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQSection({ settings }: { settings: Record<string, any> }) {
  const faqData = settings?.faq?.items || [
    { q: 'Apakah saya perlu pengalaman beriklan sebelumnya?', a: 'Tidak perlu. Kurikulum kami dirancang dari level pemula hingga mahir. Selama Anda memiliki toko Shopee yang aktif, Anda bisa langsung mengikuti kelas ini.' },
    { q: 'Berapa lama akses materi berlaku?', a: 'Akses materi berlaku seumur hidup (lifetime). Termasuk semua update materi di masa mendatang tanpa biaya tambahan.' },
    { q: 'Apakah ada sesi langsung (live) dengan mentor?', a: 'Ya! Anda mendapatkan 2x sesi Q&A Live via Zoom yang dijadwalkan setiap bulan, serta akses grup Discord eksklusif untuk berdiskusi kapan saja.' },
    { q: 'Metode pembayaran apa yang tersedia?', a: 'Kami mendukung transfer bank (BCA, Mandiri, BNI, BRI), dompet digital (GoPay, OVO, DANA, ShopeePay), dan QRIS.' },
    { q: 'Apakah ada garansi uang kembali?', a: 'Ya, kami memberikan garansi 7 hari uang kembali jika Anda merasa konten tidak sesuai ekspektasi. Syarat & ketentuan berlaku.' }
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 relative px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Pertanyaan yang <br className="hidden md:block"/>
            <span className="gradient-text">Sering Diajukan</span>
          </motion.h2>
        </div>

        <div className="space-y-4">
          {faqData.map((faq: any, idx: number) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="font-bold text-lg text-white pr-8">{faq.q}</span>
                <ChevronDown 
                  className={`text-gray-400 shrink-0 transition-transform duration-300 ${openIdx === idx ? 'rotate-180' : ''}`} 
                  size={20} 
                />
              </button>
              
              <AnimatePresence>
                {openIdx === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-gray-400 leading-relaxed border-t border-white/5 pt-4 mt-2">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
