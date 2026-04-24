'use client';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

export default function BenefitsSection({ settings }: { settings: Record<string, any> }) {
  const data = settings?.benefits || {};
  const items: string[] = data.items || [
    'Omset toko meningkat secara konsisten tiap bulannya.',
    'Biaya iklan lebih efisien dan terukur.',
    'Mampu bersaing dengan brand besar di Shopee.',
    'Punya keahlian high-income (bisa buka jasa kelola Shopee Ads).',
    'Tidak lagi cemas saat Shopee mengubah algoritma.',
    'Jaringan networking dengan sesama seller Shopee.',
  ];

  return (
    <section className="py-24 relative px-6 bg-gradient-to-t from-transparent to-[#0f0f1a]/80">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Apa yang Berubah <br className="hidden md:block" />
            <span className="gradient-text">Setelah Ikut Kelas Ini?</span>
          </motion.h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 relative z-10">
          {items.map((benefit, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors"
            >
              <CheckCircle className="text-green-500 shrink-0 mt-1" size={24} />
              <p className="text-lg text-gray-300">{benefit}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
