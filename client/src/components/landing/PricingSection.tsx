'use client';
import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function PricingSection({ settings }: { settings: Record<string, any> }) {
  const pricingData = settings?.pricing || {
    title: 'INVESTASI SEUMUR HIDUP',
    price: 129000,
    original_price: 499000,
    badge_text: 'Terlaris!',
    cta: 'Daftar Sekarang',
    features: [
      'Akses Materi Seumur Hidup',
      'Update Materi Gratis',
      'Komunitas Premium',
      'Sertifikat Kelulusan',
      'Garansi 7 Hari Uang Kembali',
    ],
    guarantee: '7 Hari Uang Kembali',
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  };

  return (
    <section id="harga" className="py-24 relative px-6">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Investasi Terbaik untuk <span className="gradient-text">Bisnis Anda</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg"
          >
            Biaya kelas ini jauh lebih kecil dibandingkan budget iklan yang Anda bakar karena trial & error.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-md mx-auto"
        >
          <div className="rounded-[22px] bg-gradient-to-b from-orange-500/30 to-transparent p-[2px]">
            <div className="bg-[#1a1a2e] rounded-[20px] p-8 md:p-10 border border-white/5 shadow-2xl relative overflow-hidden">
              
              {/* Pricing Header */}
              <div className="text-center border-b border-white/10 pb-8 mb-8">
                {pricingData.title && (
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">{pricingData.title}</p>
                )}
                <div className="inline-block bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold py-1.5 px-5 rounded-full text-sm shadow-lg mb-6">
                  {pricingData.badge_text || 'Terlaris!'}
                </div>
                
                <div className="text-gray-500 line-through text-xl font-medium mb-2">
                  {formatPrice(pricingData.original_price)}
                </div>
                <div className="text-5xl font-black text-white mb-4">
                  {formatPrice(pricingData.price)}
                </div>
                <p className="text-sm text-gray-400">Bayar sekali, akses selamanya.</p>
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-10">
                {pricingData.features.map((feature: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} className="text-orange-500" />
                    </div>
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div className="text-center">
                <Link href="/register" className="btn-primary w-full py-4 text-lg justify-center shadow-lg shadow-orange-500/30">
                  {pricingData.cta || 'Daftar Sekarang'}
                </Link>
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400">
                  <ShieldCheck size={16} className="text-green-500" />
                  <span>Garansi {pricingData.guarantee}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
