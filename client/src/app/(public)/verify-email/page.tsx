'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Sedang memverifikasi email Anda...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Token verifikasi tidak ditemukan.');
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await api.get(`/auth/verify/${token}`);
        setStatus('success');
        setMessage(res.data.message || 'Email berhasil diverifikasi! Anda sudah bisa login.');
      } catch (err: any) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Link tidak valid atau sudah kedaluwarsa.');
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="card w-full max-w-md p-8 md:p-10 text-center relative z-10 glass-brand">
      <div className="flex justify-center mb-6">
        {status === 'loading' && <Loader2 size={64} className="text-orange-500 animate-spin" />}
        {status === 'success' && <CheckCircle size={64} className="text-green-500 animate-bounce" />}
        {status === 'error' && <XCircle size={64} className="text-red-500" />}
      </div>
      
      <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
        {status === 'loading' && 'Memverifikasi...'}
        {status === 'success' && 'Verifikasi Berhasil!'}
        {status === 'error' && 'Verifikasi Gagal'}
      </h1>
      
      <p className="text-gray-400 mb-8">{message}</p>
      
      {status !== 'loading' && (
        <Link href="/login" className="btn-primary w-full py-3 justify-center text-lg">
          Lanjut ke Login
        </Link>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <Suspense fallback={<div className="text-orange-500 flex flex-col items-center"><Loader2 size={40} className="animate-spin mb-4" /><span>Memuat...</span></div>}>
        <VerifyEmailContent />
      </Suspense>
    </main>
  );
}
