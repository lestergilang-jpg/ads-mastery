'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Mail, ArrowLeft, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setIsSuccess(true);
      toast.success('Link reset password berhasil dikirim!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi nanti.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col p-6 relative overflow-y-auto">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-[400px] bg-orange-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>
      
      {/* Header Logo */}
      <div className="relative z-20 pt-4">
        <Link href="/" className="inline-flex items-center gap-2 font-black text-xl hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="gradient-text">SAM</span>
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center w-full relative z-10 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="card p-8 md:p-10 glass-brand">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Lupa Password?</h1>
              <p className="text-gray-400 text-sm">
                Masukkan email yang terdaftar. Kami akan mengirimkan instruksi untuk mengatur ulang password Anda.
              </p>
            </div>

            {isSuccess ? (
              <div className="text-center">
                <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6 text-sm">
                  Cek kotak masuk email Anda (atau folder Spam) untuk menemukan tautan reset password.
                </div>
                <Link href="/login" className="btn-primary w-full py-3 justify-center">
                  Kembali ke Halaman Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail size={18} className="text-gray-500" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input pl-11"
                      placeholder="nama@email.com"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="btn-primary w-full mt-6 py-3 justify-center"
                >
                  {isLoading ? 'Memproses...' : 'Kirim Link Reset'}
                </button>
              </form>
            )}

            {!isSuccess && (
              <div className="mt-8 text-center">
                <Link href="/login" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-orange-500 transition-colors">
                  <ArrowLeft size={16} />
                  Kembali ke Login
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
