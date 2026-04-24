'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

export default function WAFloating({ settings }: { settings: Record<string, any> }) {
  const [isHovered, setIsHovered] = useState(false);
  const data = settings?.wa_floating;
  
  if (!data?.enabled || !data?.number) return null;

  // Format number: remove non-digits, replace leading 0 with 62
  const cleanNumber = data.number.replace(/\D/g, '');
  const waNumber = cleanNumber.startsWith('0') ? '62' + cleanNumber.slice(1) : cleanNumber;
  const waLink = `https://wa.me/${waNumber}`;

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3 pointer-events-none">
      <AnimatePresence>
        {isHovered && data.text && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.8 }}
            className="bg-white text-gray-900 px-4 py-2 rounded-2xl shadow-2xl text-sm font-bold border border-gray-100 whitespace-nowrap"
          >
            {data.text}
            {/* Arrow */}
            <div className="absolute -bottom-1 right-5 w-2 h-2 bg-white rotate-45 border-r border-b border-gray-100"></div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.1, rotate: 10 }}
        whileTap={{ scale: 0.9 }}
        className="pointer-events-auto w-14 h-14 bg-green-500 rounded-full flex items-center justify-center text-white shadow-2xl shadow-green-500/40 relative group"
      >
        <MessageCircle size={28} fill="currentColor" className="relative z-10" />
        
        {/* Ring animation */}
        <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-25 group-hover:hidden"></div>
      </motion.a>
    </div>
  );
}
