'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, CreditCard, TrendingUp, ShieldAlert, Activity } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

export default function AdminDashboardOverview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !data) {
    return <div className="animate-pulse flex gap-6"><div className="w-full h-32 bg-white/5 rounded-2xl"></div></div>;
  }

  const { stats, recent_transactions } = data;

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseFloat(price.toString()));
  };

  const statCards = [
    { 
      title: 'Total Pendapatan', 
      value: formatPrice(stats.total_revenue), 
      icon: <TrendingUp size={24} />, 
      color: 'text-green-400', 
      bg: 'bg-green-500/10' 
    },
    { 
      title: 'Total Pengguna', 
      value: stats.total_users, 
      icon: <Users size={24} />, 
      color: 'text-blue-400', 
      bg: 'bg-blue-500/10' 
    },
    { 
      title: 'Member Premium', 
      value: stats.total_premium, 
      icon: <ShieldAlert size={24} />, 
      color: 'text-orange-400', 
      bg: 'bg-orange-500/10' 
    },
    { 
      title: 'Pendapatan Hari Ini', 
      value: formatPrice(stats.revenue_today), 
      icon: <CreditCard size={24} />, 
      color: 'text-purple-400', 
      bg: 'bg-purple-500/10' 
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Ikhtisar Bisnis</h1>
        <p className="text-gray-400">Pantau performa platform secara real-time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass p-6 rounded-2xl flex items-center gap-4 border border-white/5"
          >
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${card.bg} ${card.color}`}>
              {card.icon}
            </div>
            <div>
              <div className="text-gray-400 text-sm font-medium mb-1">{card.title}</div>
              <div className="text-2xl font-black text-white">{card.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl overflow-hidden flex flex-col h-full border border-white/5">
          <div className="p-6 border-b border-white/5 flex items-center gap-2">
            <Activity className="text-orange-400" size={20} />
            <h2 className="text-xl font-bold text-white">Transaksi Terbaru</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {recent_transactions && recent_transactions.length > 0 ? (
              <div className="divide-y divide-white/5">
                {recent_transactions.map((trx: any) => (
                  <div key={trx.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                    <div>
                      <div className="font-bold text-white text-sm">{trx.user_name}</div>
                      <div className="text-xs text-gray-500">{trx.course_title}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-400">+{formatPrice(trx.amount)}</div>
                      <div className="text-xs text-gray-500">{new Date(trx.created_at).toLocaleDateString('id-ID')}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500">Belum ada transaksi terbaru.</div>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5">
          <h2 className="text-xl font-bold text-white mb-6">Aksi Cepat</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/admin/kursus" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left transition-colors border border-white/5 block">
              <div className="font-bold text-white mb-1">Manajemen Kursus</div>
              <div className="text-xs text-gray-400">Tambah atau edit modul kelas</div>
            </Link>
            <Link href="/admin/settings" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left transition-colors border border-white/5 block">
              <div className="font-bold text-white mb-1">Update Landing Page</div>
              <div className="text-xs text-gray-400">Ubah info dan FAQ utama</div>
            </Link>
            <Link href="/admin/testimoni" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left transition-colors border border-white/5 block">
              <div className="font-bold text-white mb-1">Moderasi Review</div>
              <div className="text-xs text-gray-400">Ada {stats.pending_testimonials} review menunggu</div>
            </Link>
            <Link href="/admin/transaksi" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left transition-colors border border-white/5 block">
              <div className="font-bold text-white mb-1">Cek Transaksi</div>
              <div className="text-xs text-gray-400">Validasi pembayaran manual</div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
