'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { Play } from 'lucide-react';

export default function HeroSection({ settings }: { settings: Record<string, any> }) {
  const heroData = settings?.hero || {
    badge: 'Batch 7 · Pendaftaran Terbatas',
    headline: 'Kuasai Shopee Ads,\nDominasi Pasar.',
    subheadline: 'Sistem beriklan terstruktur yang sudah membantu ribuan seller meningkatkan omset.',
    cta_primary: 'Daftar Sekarang',
    cta_secondary: 'Lihat Kurikulum',
    url_video: '',
  };

  const [videoPlaying, setVideoPlaying] = useState(false);

  // Ekstrak embed URL — terima format embed lengkap atau hanya video ID
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('embed/')) return url;
    // Coba ekstrak ID dari youtube.com/watch?v= atau youtu.be/
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    if (match) return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
    // Sudah berupa ID murni (11 karakter)
    if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) return `https://www.youtube.com/embed/${url.trim()}?autoplay=1&rel=0`;
    return url;
  };

  const embedUrl = getEmbedUrl(heroData.url_video);
  const hasVideo = !!embedUrl;

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-6 overflow-hidden">
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 text-sm font-medium mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          {heroData.badge}
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-black mb-6 leading-tight"
        >
          {(heroData.headline || '').split('\n').map((line: string, i: number) => (
            <span key={i} className={i === 0 ? 'text-white' : 'gradient-text'}>
              {line}
              {i === 0 && <br />}
            </span>
          ))}
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          {heroData.subheadline}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="#harga" className="btn-primary w-full sm:w-auto px-8 py-4 text-lg">
            {heroData.cta_primary}
          </Link>
          <Link href="#kurikulum" className="btn-secondary w-full sm:w-auto px-8 py-4 text-lg">
            {heroData.cta_secondary}
          </Link>
        </motion.div>
      </div>

      {/* Video / Mockup Section */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.5 }}
        className="max-w-5xl mx-auto mt-16 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#080810] via-transparent to-transparent z-10 pointer-events-none" />
        <div className="glass rounded-2xl p-2 md:p-4 border border-white/10 shadow-2xl overflow-hidden relative">
          {/* Fake browser chrome */}
          <div className="absolute top-0 left-0 right-0 h-8 bg-white/5 border-b border-white/5 flex items-center px-4 gap-2 z-20">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>

          <div className="aspect-video bg-black rounded-lg mt-6 overflow-hidden relative group">
            {hasVideo && videoPlaying ? (
              /* Embedded YouTube player */
              <iframe
                src={embedUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Video Shopee Ads Mastery"
              />
            ) : (
              /* Thumbnail / Play button */
              <div
                className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950 cursor-pointer"
                onClick={() => hasVideo && setVideoPlaying(true)}
              >
                {/* Subtle background glow */}
                <div className="absolute inset-0 bg-orange-600/5" />
                {hasVideo ? (
                  <div className="relative z-10 flex flex-col items-center gap-3 group-hover:scale-105 transition-transform">
                    <div className="w-20 h-20 rounded-full bg-orange-500/20 border-2 border-orange-500/40 flex items-center justify-center text-orange-400 shadow-2xl shadow-orange-500/20">
                      <Play size={32} fill="currentColor" />
                    </div>
                    <span className="text-sm text-gray-400 font-medium">Klik untuk putar video</span>
                  </div>
                ) : (
                  /* Placeholder when no video is set */
                  <div className="relative z-10 flex flex-col items-center gap-3 opacity-40">
                    <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-600">
                      <Play size={32} />
                    </div>
                    <span className="text-sm text-gray-600 font-medium">Video belum dikonfigurasi</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
