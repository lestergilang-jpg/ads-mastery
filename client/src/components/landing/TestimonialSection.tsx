'use client';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import Image from 'next/image';

export default function TestimonialSection({ testimonials }: { testimonials: any[] }) {
  if (!testimonials || testimonials.length === 0) return null;

  return (
    <section className="py-24 relative px-6 bg-[#0f0f1a] border-y border-white/5 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Kata Mereka yang <br className="hidden md:block"/>
            <span className="gradient-text">Sudah Bergabung</span>
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testi, idx) => (
            <motion.div
              key={testi.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass p-8 rounded-2xl flex flex-col justify-between hover:border-white/10 transition-colors"
            >
              <div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className={i < testi.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-600"} />
                  ))}
                </div>
                <p className="text-gray-300 italic mb-6 leading-relaxed">"{testi.content}"</p>
              </div>
              
              <div className="flex items-center gap-4 mt-auto">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-800 shrink-0">
                  {testi.avatar_url ? (
                    <Image src={testi.avatar_url} alt={testi.name} width={48} height={48} className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-500 bg-gray-800">
                      {testi.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <div className="font-bold text-white">{testi.name}</div>
                  <div className="text-sm text-gray-500">{testi.occupation || 'Member SAM'}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
