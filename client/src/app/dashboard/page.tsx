'use client';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { BookOpen, CreditCard, Star, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardOverview() {
  const { user } = useAuth();
  if (!user) return null;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const nameParts = user.name.split(' ');
  const firstName = nameParts[0];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Greeting Section */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          {getGreeting()}, <span className="text-orange-500">{firstName}</span>! 👋
        </h1>
        <p className="text-gray-400">Selamat datang kembali di dashboard Shopee Ads Mastery.</p>
      </div>

      {/* Membership Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-2xl p-8 border ${
          user.is_active 
            ? 'bg-gradient-to-br from-orange-500/10 to-orange-900/20 border-orange-500/30' 
            : 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700'
        }`}
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-4 ${
              user.is_active ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300'
            }`}>
              {user.is_active ? 'Status: Premium Member' : 'Status: Free Member'}
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {user.is_active ? 'Akses Penuh Terbuka' : 'Akses Materi Terkunci'}
            </h2>
            <p className={`${user.is_active ? 'text-orange-200' : 'text-gray-400'} max-w-lg leading-relaxed`}>
              {user.is_active 
                ? 'Anda memiliki akses seumur hidup ke semua materi Shopee Ads Mastery, termasuk update materi terbaru di masa mendatang.'
                : 'Upgrade akun Anda sekarang untuk mendapatkan akses ke semua video materi, template eksklusif, dan komunitas Discord VIP.'}
            </p>
          </div>
          
          {!user.is_active && (
            <Link href="/dashboard/katalog-kursus" className="btn-primary shrink-0 whitespace-nowrap shadow-xl shadow-orange-500/20">
              Upgrade Sekarang
            </Link>
          )}
        </div>
      </motion.div>

      {/* Quick Access Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-6 rounded-2xl hover:bg-white/5 transition-colors group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/10 rounded-full blur-xl"></div>
          <div className="w-12 h-12 bg-orange-500/10 text-orange-500 rounded-xl flex items-center justify-center mb-6">
            <BookOpen size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Mulai Belajar</h3>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            Akses modul video, pelajari strategi terbaru, dan terapkan di toko Anda.
          </p>
          <Link href="/dashboard/katalog-kursus" className="inline-flex items-center gap-2 text-sm font-bold text-orange-500 group-hover:text-orange-400 transition-colors">
            Lihat Katalog <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-6 rounded-2xl hover:bg-white/5 transition-colors group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>
          <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center mb-6">
            <CreditCard size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Riwayat Transaksi</h3>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            Pantau status pembayaran dan lihat invoice dari pembelian kursus Anda.
          </p>
          <Link href="/dashboard/transaksi" className="inline-flex items-center gap-2 text-sm font-bold text-blue-500 group-hover:text-blue-400 transition-colors">
            Cek Transaksi <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-6 rounded-2xl hover:bg-white/5 transition-colors group relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-500/10 rounded-full blur-xl"></div>
          <div className="w-12 h-12 bg-yellow-500/10 text-yellow-500 rounded-xl flex items-center justify-center mb-6">
            <Star size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Beri Testimoni</h3>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            Bagikan cerita sukses Anda dan peningkatan ROAS setelah mengikuti kelas ini.
          </p>
          <Link href="/dashboard/testimoni" className="inline-flex items-center gap-2 text-sm font-bold text-yellow-500 group-hover:text-yellow-400 transition-colors">
            Tulis Cerita <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
