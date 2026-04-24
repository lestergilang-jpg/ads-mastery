'use client';
import { motion } from 'framer-motion';
import { XCircle } from 'lucide-react';

export default function ProblemSection({ settings }: { settings: Record<string, any> }) {
  const data = settings?.problem || {};
  const items: { title: string; desc: string }[] = data.items || [
    { title: 'Sudah bakar uang jutaan', desc: 'ROAS masih boncos atau di bawah 1x.' },
    { title: 'Bingung menentukan bid', desc: 'Harga keyword yang tepat, seringnya kemahalan.' },
    { title: 'CTR tinggi tapi konversi rendah', desc: 'Iklan banyak klik tapi yang beli sedikit.' },
    { title: 'Tidak bisa baca data', desc: 'Bingung cara membaca dan mengoptimasi dashboard iklan.' },
    { title: 'Belajar mandiri tidak terstruktur', desc: 'Materi dari YouTube terpotong-potong dan tidak terstruktur.' },
    { title: 'Toko sepi', desc: 'Pengunjung sedikit padahal sudah pakai berbagai strategi organik.' },
  ];

  return (
    <section className="py-24 relative px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Pernah ngerasain <span className="text-red-500">ini?</span>
          </motion.h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass p-6 rounded-xl border border-red-500/10 flex gap-4 items-start"
            >
              <XCircle className="text-red-500 shrink-0 mt-1" />
              <div>
                {item.title && <p className="font-bold text-white mb-1">{item.title}</p>}
                <p className="text-gray-300 leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
