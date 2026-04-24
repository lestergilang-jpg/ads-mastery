'use client';
import { useEffect, useState } from 'react';
import { FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function TransactionsHistory() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load Midtrans Script in case they want to continue payment
    const isProduction = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true';
    const midtransScriptUrl = isProduction 
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
      
    let scriptTag = document.createElement('script');
    scriptTag.src = midtransScriptUrl;
    scriptTag.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '');
    document.body.appendChild(scriptTag);

    return () => { document.body.removeChild(scriptTag); };
  }, []);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data } = await api.get('/transactions/my');
        setTransactions(data.transactions);
      } catch (err) {
        console.error('Failed to fetch transactions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const handleContinuePayment = (snapToken: string) => {
    // @ts-ignore
    window.snap.pay(snapToken, {
      onSuccess: function(result: any) {
        toast.success('Pembayaran berhasil! Akses dibuka.');
        window.location.reload();
      },
      onPending: function(result: any) {
        toast.success('Silakan selesaikan pembayaran Anda.');
      },
      onError: function(result: any) {
        toast.error('Pembayaran gagal. Silakan coba lagi.');
      },
      onClose: function() {
        toast.error('Anda menutup pop-up pembayaran sebelum menyelesaikan transaksi.');
      }
    });
  };

  if (loading) return <div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div>;

  const getStatusBadge = (trx: any) => {
    const status = trx.status;
    switch (status) {
      case 'settlement':
      case 'capture':
      case 'success':
        return <span className="badge badge-success"><CheckCircle size={14} /> Berhasil</span>;
      case 'pending':
        return (
          <div className="flex flex-col items-center gap-2">
            <span className="badge badge-warning"><Clock size={14} /> Menunggu</span>
            {trx.snap_token && (
              <button 
                onClick={() => handleContinuePayment(trx.snap_token)}
                className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-full font-medium transition-colors"
              >
                Bayar Sekarang
              </button>
            )}
          </div>
        );
      case 'expire':
      case 'cancel':
      case 'deny':
      case 'failed':
        return <span className="badge badge-danger"><XCircle size={14} /> Gagal/Batal</span>;
      default:
        return <span className="badge bg-gray-800 text-gray-300 border-gray-700">{status}</span>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseFloat(price));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Riwayat Transaksi</h1>
        <p className="text-gray-400">Pantau status pembayaran untuk kursus yang Anda ikuti.</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <FileText size={48} className="text-gray-600 mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">Belum Ada Transaksi</h3>
            <p className="text-gray-400">Anda belum melakukan pembelian kursus apapun.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 text-sm uppercase tracking-wider text-gray-400">
                  <th className="p-4 font-medium">Order ID</th>
                  <th className="p-4 font-medium">Tanggal</th>
                  <th className="p-4 font-medium">Kursus</th>
                  <th className="p-4 font-medium text-right">Nominal</th>
                  <th className="p-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-sm font-mono text-gray-300">{trx.id}</td>
                    <td className="p-4 text-sm text-gray-400 whitespace-nowrap">{formatDate(trx.created_at)}</td>
                    <td className="p-4 font-medium text-white">{trx.course_title}</td>
                    <td className="p-4 text-right font-bold text-orange-400 whitespace-nowrap">{formatPrice(trx.amount)}</td>
                    <td className="p-4 text-center align-middle">{getStatusBadge(trx)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
