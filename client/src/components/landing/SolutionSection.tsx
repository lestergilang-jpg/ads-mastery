'use client';
import { motion } from 'framer-motion';
import { CheckCircle2, TrendingUp, Target, Users, Star } from 'lucide-react';

const ICONS = [<Target key="t" className="w-8 h-8 text-orange-500" />, <TrendingUp key="tr" className="w-8 h-8 text-orange-500" />, <Users key="u" className="w-8 h-8 text-orange-500" />, <Star key="s" className="w-8 h-8 text-orange-500" />];

export default function SolutionSection({ settings }: { settings: Record<string, any> }) {
  const data = settings?.solution || {};
  const items: { title: string; desc: string }[] = data.items || [
    { title: 'Learning Path Terstruktur', desc: 'Tidak ada lagi tebak-tebakan. Ikuti kurikulum langkah-demi-langkah dari fase persiapan toko hingga scale-up iklan.' },
    { title: 'Framework Optimasi Proven', desc: 'Gunakan template dan sistem bidding yang sudah terbukti menghasilkan ROAS 3-5x untuk ratusan toko.' },
    { title: 'Support Komunitas & Mentor', desc: 'Tanya langsung ke mentor jika stuck. Anda tidak belajar sendirian, tapi ditemani praktisi berpengalaman.' },
  ];

  return (
    <section className="py-24 relative px-6 bg-gradient-to-b from-transparent to-[#0f0f1a]/80">
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Memperkenalkan <br />
            <span className="gradient-text">Solusi yang Anda Butuhkan</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg"
          >
            Platform belajar Shopee Ads paling komprehensif yang didesain khusus agar Anda cepat balik modal dan mencetak profit.
          </motion.p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="glass p-8 rounded-2xl relative overflow-hidden group hover:border-orange-500/30 transition-colors"
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/10 rounded-full blur-xl group-hover:bg-orange-500/20 transition-colors" />
              <div className="mb-6 relative z-10">{ICONS[idx % ICONS.length]}</div>
              <h3 className="text-xl font-bold mb-4 text-white relative z-10">{item.title}</h3>
              <p className="text-gray-400 leading-relaxed relative z-10">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
