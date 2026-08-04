'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  ArrowRight, 
  LayoutDashboard, 
  ShoppingBag,
  RefreshCcw,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order_id');
  const statusCode = searchParams.get('status_code');
  const transactionStatus = searchParams.get('transaction_status');

  const [status, setStatus] = useState<'success' | 'pending' | 'error' | 'loading'>('loading');

  useEffect(() => {
    console.log('Payment Status Params:', { orderId, statusCode, transactionStatus });
    
    if (transactionStatus || statusCode) {
      if (transactionStatus === 'settlement' || transactionStatus === 'capture' || statusCode === '200') {
        setStatus('success');
      } else if (transactionStatus === 'pending' || statusCode === '201') {
        setStatus('pending');
      } else if (transactionStatus === 'deny' || transactionStatus === 'cancel' || transactionStatus === 'expire' || statusCode === '407' || statusCode === '202') {
        setStatus('error');
      } else {
        // Default to error if unknown but present
        setStatus('error');
      }
    } else {
      // If no params, default to loading then error if it stays empty
      const timer = setTimeout(() => {
        setStatus('error');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [transactionStatus, statusCode, orderId]);

  const renderContent = () => {
    switch (status) {
      case 'success':
        return (
          <div className="text-center space-y-6">
            <div className="relative inline-block">
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto"
              >
                <CheckCircle2 size={48} className="text-green-500" />
              </motion.div>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-green-500/30 rounded-full blur-xl"
              />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-2">Pembayaran Berhasil!</h1>
              <p className="text-gray-400">Terima kasih. Akses kursus Anda telah diaktifkan secara otomatis.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm font-mono text-gray-500">
              Order ID: <span className="text-white">{orderId}</span>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/katalog-kursus" className="btn-primary py-4 justify-center">
                Mulai Belajar Sekarang <ArrowRight size={18} className="ml-2" />
              </Link>
              <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">
                Kembali ke Dashboard
              </Link>
            </div>
          </div>
        );
      case 'pending':
        return (
          <div className="text-center space-y-6">
            <div className="relative inline-block">
              <motion.div 
                initial={{ rotate: 0 }} 
                animate={{ rotate: 360 }} 
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-orange-500/50"
              >
                <Clock size={48} className="text-orange-500" />
              </motion.div>
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-2">Menunggu Pembayaran</h1>
              <p className="text-gray-400 leading-relaxed">
                Segera selesaikan pembayaran Anda agar akses kursus dapat segera dibuka. Cek instruksi di aplikasi pembayaran Anda.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm font-mono text-gray-500">
              Order ID: <span className="text-white">{orderId}</span>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/transaksi" className="btn-primary py-4 justify-center bg-orange-600 hover:bg-orange-700">
                Cek Status Transaksi <ArrowRight size={18} className="ml-2" />
              </Link>
              <button 
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium"
              >
                <RefreshCcw size={14} /> Refresh Halaman
              </button>
            </div>
          </div>
        );
      case 'error':
        return (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <XCircle size={48} className="text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-2">Pembayaran Gagal</h1>
              <p className="text-gray-400">Terjadi kesalahan atau transaksi telah dibatalkan. Silakan coba lagi atau hubungi dukungan kami.</p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/katalog-kursus" className="btn-primary py-4 justify-center bg-gray-800 hover:bg-gray-700">
                Coba Lagi <ShoppingBag size={18} className="ml-2" />
              </Link>
              <Link href="/" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center py-12">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Memproses status transaksi...</p>
          </div>
        );
    }
  };

  return (
    <main className="min-h-screen bg-[#080810] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full relative z-10"
      >
        <div className="glass p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          {renderContent()}
          
          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={14} className="text-green-500" />
            <span>Sistem Pembayaran Terenkripsi & Aman</span>
          </div>
        </div>
      </motion.div>
    </main>
  );
}

function Loader2({ className, ...props }: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 2v4" />
      <path d="m16.2 7.8 2.9-2.9" />
      <path d="M18 12h4" />
      <path d="m16.2 16.2 2.9 2.9" />
      <path d="M12 18v4" />
      <path d="m4.9 19.1 2.9-2.9" />
      <path d="M2 12h4" />
      <path d="m4.9 4.9 2.9 2.9" />
    </svg>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
      </div>
    }>
      <PaymentStatusContent />
    </Suspense>
  );
}
