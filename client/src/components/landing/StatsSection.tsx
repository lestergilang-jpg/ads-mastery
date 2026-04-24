'use client';
import { motion } from 'framer-motion';

export default function StatsSection({ settings }: { settings: Record<string, any> }) {
  const statsData = settings?.stats?.items || [
    { label: 'Alumni Terdaftar', value: '1.580' },
    { label: 'Omset Alumni Naik', value: '+320%' },
    { label: 'Rata-rata Rating', value: '4.9/5' },
  ];

  return (
    <section className="py-10 border-y border-white/5 bg-[#0f0f1a]/50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
          {statsData.map((stat: any, index: number) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-black text-white mb-2">{stat.value}</div>
              <div className="text-sm text-gray-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
