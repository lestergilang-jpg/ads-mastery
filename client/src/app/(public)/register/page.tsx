'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Mail, Lock, User, Phone, Zap } from 'lucide-react';
import api from '@/lib/api';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp_number: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Password dan konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    
    try {
      // 1. Register User
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        whatsapp_number: formData.whatsapp_number,
        password: formData.password,
      });

      // 2. Fetch Active Course
      const coursesRes = await api.get('/courses');
      const courses = coursesRes.data.courses;
      
      if (!courses || courses.length === 0) {
        toast.error('Tidak ada kursus aktif. Pendaftaran berhasil, silakan login.');
        router.push('/login');
        return;
      }
      
      // Ambil kursus utama (Shopee Ads Mastery yang harganya 497000 atau fallback ke course pertama)
      const mainCourse = courses.find((c: any) => c.price === "497000" || c.price === 497000) || courses[courses.length - 1];
      const courseId = mainCourse.id;

      // 3. Checkout
      const checkoutRes = await api.post('/transactions/checkout', { course_id: courseId });
      
      if (checkoutRes.data.snap_redirect_url) {
        toast.loading('Mengarahkan ke pembayaran...');
        window.location.href = checkoutRes.data.snap_redirect_url;
      } else {
        toast.success('Pendaftaran berhasil!');
        router.push('/dashboard');
      }

    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col p-6 relative overflow-y-auto">
      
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
          <div className="card p-8 md:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Buat Akun Baru</h1>
            <p className="text-gray-400 text-sm">Bergabunglah dengan ribuan seller sukses lainnya.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-500" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input pl-11"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={18} className="text-gray-500" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input pl-11"
                  placeholder="nama@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Nomor WhatsApp (Opsional)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone size={18} className="text-gray-500" />
                </div>
                <input
                  type="text"
                  name="whatsapp_number"
                  value={formData.whatsapp_number}
                  onChange={handleChange}
                  className="input pl-11"
                  placeholder="081234567890"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-gray-500" />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input pl-11"
                  placeholder="Minimal 8 karakter"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Konfirmasi Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-gray-500" />
                </div>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input pl-11"
                  placeholder="Masukkan ulang password"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs text-gray-400 text-center">
                Dengan mendaftar, saya menerima <Link href="/terms/syarat-ketentuan" className="text-orange-500 hover:underline">terms</Link> & <Link href="/terms/kebijakan-privasi" className="text-orange-500 hover:underline">privacy policy</Link> di Marketplace Empire
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full mt-6 py-3 justify-center"
            >
              {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-orange-500 hover:text-orange-400 font-medium">
              Masuk di sini
            </Link>
          </p>
        </div>
      </motion.div>
      </div>
    </main>
  );
}
