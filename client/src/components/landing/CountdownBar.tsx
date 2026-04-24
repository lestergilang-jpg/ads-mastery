'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';

export default function CountdownBar({ settings }: { settings: Record<string, any> }) {
  const data = settings?.countdown;
  if (!data?.enabled) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="bg-gradient-to-r from-red-600/90 via-orange-600/90 to-red-600/90 border-b border-red-500/30 fixed top-16 left-0 right-0 z-40"
      >
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-center gap-2">
          <Flame size={16} className="text-yellow-300 animate-pulse flex-shrink-0" />
          <p className="text-sm font-bold text-white text-center">
            {data.text || 'Penawaran terbatas!'}
          </p>
          <Flame size={16} className="text-yellow-300 animate-pulse flex-shrink-0" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
