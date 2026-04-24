'use client';
import { motion } from 'framer-motion';
import { PlayCircle, Lock } from 'lucide-react';

export default function CurriculumSection({ settings }: { settings: Record<string, any> }) {
  const data = settings?.curriculum || {};
  const items: { phase: string; lessons: string[] }[] = data.items || [
    { phase: 'Fase 1: Fondasi & Mindset', lessons: ['Memahami Ekosistem Shopee Ads', 'Setup Akun & Verifikasi Toko', 'Mindset Beriklan yang Profit'] },
    { phase: 'Fase 2: Search Ads Mastery', lessons: ['Anatomi Search Ads: Keyword & Bidding', 'Riset Keyword Kompetitor dengan Tools Gratis', 'Mengatur Budget & Jadwal Iklan'] },
    { phase: 'Fase 3: Discovery Ads & Retargeting', lessons: ['Discovery Ads: Cara Kerja & Penempatan', 'Strategi Retargeting Calon Pembeli', 'Membuat Creative Iklan yang Mengkonversi'] },
    { phase: 'Fase 4: Analitik & Optimasi', lessons: ['Membaca Dashboard Analytics Shopee Ads', 'Framework Optimasi ROAS 3x-5x Mingguan', 'Scale Up Iklan yang Winning'] },
    { phase: 'Fase 5: Studi Kasus & Live Q&A', lessons: ['Studi Kasus: Dari ROAS 0.5 ke ROAS 4.2', 'Bedah Iklan Member', 'Rekaman Q&A Live Session'] },
  ];

  return (
    <section id="kurikulum" className="py-24 relative px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl md:text-5xl font-bold mb-6">
            Bocoran <span className="gradient-text">Kurikulum</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-gray-400 max-w-2xl mx-auto text-lg">
            Video materi terstruktur yang siap Anda pelajari dari mana saja dan kapan saja.
          </motion.p>
        </div>
        <div className="space-y-6">
          {items.map((item, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} className="card !p-0 overflow-hidden">
              <div className="bg-white/5 px-6 py-4 border-b border-white/5">
                <h3 className="font-bold text-lg text-white">{item.phase}</h3>
              </div>
              <div className="p-6 space-y-4">
                {(item.lessons || []).map((lesson, lIdx) => (
                  <div key={lIdx} className="flex items-start gap-4">
                    {lIdx === 0 && idx === 0
                      ? <PlayCircle className="text-orange-500 shrink-0 mt-0.5" size={20} />
                      : <Lock className="text-gray-600 shrink-0 mt-0.5" size={20} />}
                    <span className={lIdx === 0 && idx === 0 ? 'text-gray-200' : 'text-gray-400'}>{lesson}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
