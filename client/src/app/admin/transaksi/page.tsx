'use client';
import { useEffect, useState } from 'react';
import { CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function TransaksiAdminPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get('/transactions/admin/all');
      setTransactions(data.transactions);
    } catch (err) {
      toast.error('Gagal mengambil data transaksi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleActivateManual = async (id: string) => {
    if (!confirm('Aktifkan kursus secara manual untuk transaksi ini? (Abaikan webhook)')) return;
    try {
      await api.post(`/transactions/${id}/activate`);
      toast.success('Transaksi diaktifkan manual');
      fetchTransactions();
    } catch (err) {
      toast.error('Gagal mengaktifkan transaksi');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'settlement':
      case 'capture':
      case 'success':
        return <span className="badge badge-success"><CheckCircle size={14} /> Lunas</span>;
      case 'pending':
        return <span className="badge badge-warning"><Clock size={14} /> Menunggu</span>;
      case 'cancel':
      case 'expire':
      case 'deny':
      case 'failed':
        return <span className="badge badge-danger"><XCircle size={14} /> Gagal</span>;
      default:
        return <span className="badge bg-gray-800 text-gray-300">{status}</span>;
    }
  };

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseFloat(price));
  };

  if (loading) return <div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Manajemen Transaksi</h1>
        <p className="text-gray-400">Pantau semua pembayaran masuk dan aktivasi manual jika perlu.</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5 text-sm uppercase tracking-wider text-gray-400">
                <th className="p-4 font-medium">Order ID / Tanggal</th>
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Kursus</th>
                <th className="p-4 font-medium text-right">Nominal</th>
                <th className="p-4 font-medium text-center">Status</th>
                <th className="p-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    Belum ada transaksi.
                  </td>
                </tr>
              ) : (
                transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="text-sm font-mono text-gray-300 mb-1">{trx.id}</div>
                      <div className="text-xs text-gray-500">{new Date(trx.created_at).toLocaleString('id-ID')}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{trx.user_name}</div>
                      <div className="text-xs text-gray-400">{trx.email}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-300">{trx.course_title}</td>
                    <td className="p-4 text-right font-bold text-orange-400 whitespace-nowrap">{formatPrice(trx.amount)}</td>
                    <td className="p-4 text-center">{getStatusBadge(trx.status)}</td>
                    <td className="p-4 text-right">
                      {trx.status === 'pending' && (
                        <button 
                          onClick={() => handleActivateManual(trx.id)}
                          className="text-xs bg-green-500/10 hover:bg-green-500/20 text-green-500 px-3 py-1.5 rounded-lg border border-green-500/20 transition-colors"
                        >
                          Aktifkan
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}