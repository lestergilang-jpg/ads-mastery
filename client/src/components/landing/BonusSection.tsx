'use client';
import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';

export default function BonusSection({ settings }: { settings: Record<string, any> }) {
  const bonusData = settings?.bonus?.items || [
    { title: 'Template Riset Keyword Pro', description: 'Spreadsheet siap pakai untuk riset keyword kompetitor', value: 250000 },
    { title: 'Template Laporan Iklan Mingguan', description: 'Dashboard analytics otomatis untuk tracking ROAS', value: 150000 },
    { title: 'Akses Komunitas Discord VIP', description: 'Grup eksklusif member aktif + sesi sharing rutin', value: 400000 },
    { title: '2x Sesi Q&A Live', description: 'Tanya jawab langsung dengan mentor via Zoom', value: 600000 },
  ];

  const totalValue = bonusData.reduce((acc: number, item: any) => acc + item.value, 0);
  const formattedTotal = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(totalValue);

  return (
    <section id="bonus" className="py-24 relative px-6 bg-[#0f0f1a] border-y border-white/5">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-orange-500/20"
          >
            <Gift size={32} className="text-white" />
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Bonus Eksklusif <span className="gradient-text">Senilai {formattedTotal}</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg"
          >
            Daftar hari ini dan dapatkan semua bonus di bawah ini secara GRATIS!
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {bonusData.map((bonus: any, idx: number) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-brand p-6 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-bold text-white mb-2">{bonus.title}</h3>
                <p className="text-gray-400">{bonus.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
                <span className="text-sm text-gray-500">Nilai Normal:</span>
                <span className="font-bold text-orange-400 line-through">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(bonus.value)}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
