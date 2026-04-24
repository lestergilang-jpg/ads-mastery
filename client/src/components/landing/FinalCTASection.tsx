'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function FinalCTASection({ settings }: { settings: Record<string, any> }) {
  const ctaData = settings?.cta || {
    headline: 'Waktunya Berhenti Membakar Uang Iklan',
    subheadline: 'Bergabunglah sekarang dan mulai hasilkan profit konsisten dari Shopee Ads seperti ribuan alumni kami lainnya.',
    cta: 'Amankan Slot Saya Sekarang',
    fine_print: 'Akses instan setelah pembayaran terkonfirmasi. Garansi 7 hari uang kembali.',
  };

  return (
    <section className="py-24 relative px-6 overflow-hidden">
      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative glass-brand p-10 md:p-16 rounded-[2rem] border border-orange-500/30 overflow-hidden"
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-orange-500/40 blur-[100px] rounded-full pointer-events-none z-0" />

          <h2 className="relative z-10 text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            {ctaData.headline.split('Membakar Uang Iklan').length > 1 ? (
              <>
                {ctaData.headline.split('Membakar Uang Iklan')[0]}
                <span className="text-orange-500">Membakar Uang Iklan</span>
              </>
            ) : ctaData.headline}
          </h2>

          <p className="relative z-10 text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            {ctaData.subheadline}
          </p>

          <div className="relative z-10">
            <Link
              href="/register"
              className="btn-primary px-10 py-5 text-xl font-bold shadow-2xl shadow-orange-500/40 hover:scale-105 transition-transform group"
            >
              {ctaData.cta}
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <p className="mt-6 text-sm text-gray-500 relative z-10">{ctaData.fine_print}</p>
        </motion.div>
      </div>
    </section>
  );
}
