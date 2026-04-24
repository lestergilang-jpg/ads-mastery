'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PlayCircle, Lock, ChevronLeft, ShieldCheck, Tag } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function CoursePlayer() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Checkout states
  const [voucherCode, setVoucherCode] = useState('');
  const [discountInfo, setDiscountInfo] = useState<any>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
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
    const fetchCourseData = async () => {
      try {
        const [courseRes, lessonsRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/courses/${id}/lessons`)
        ]);
        
        setCourse(courseRes.data.course);
        setLessons(lessonsRes.data.lessons);
        setHasAccess(lessonsRes.data.has_access);
        
        // Auto select first available video
        const firstAvailable = lessonsRes.data.lessons.find((l: any) => l.video_url);
        if (firstAvailable) setActiveLesson(firstAvailable);
        else if (lessonsRes.data.lessons.length > 0) setActiveLesson(lessonsRes.data.lessons[0]);
        
      } catch (err) {
        console.error('Failed to fetch:', err);
        router.push('/dashboard/katalog-kursus');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [id, router]);

  const handleValidateVoucher = async () => {
    if (!voucherCode) return;
    try {
      const { data } = await api.post('/vouchers/validate', { code: voucherCode, course_id: id });
      setDiscountInfo(data);
      toast.success('Voucher berhasil digunakan!');
    } catch (err: any) {
      setDiscountInfo(null);
      toast.error(err.response?.data?.message || 'Voucher tidak valid.');
    }
  };

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const { data } = await api.post('/transactions/checkout', { 
        course_id: id, 
        voucher_code: discountInfo ? voucherCode : undefined 
      });
      
      // @ts-ignore
      window.snap.pay(data.snap_token, {
        onSuccess: function(result: any) {
          toast.success('Pembayaran berhasil! Akses dibuka.');
          window.location.reload();
        },
        onPending: function(result: any) {
          toast.success('Silakan selesaikan pembayaran Anda.');
          router.push('/dashboard/transaksi');
        },
        onError: function(result: any) {
          toast.error('Pembayaran gagal. Silakan coba lagi.');
        },
        onClose: function() {
          toast.error('Anda menutup pop-up pembayaran sebelum menyelesaikan transaksi.');
        }
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memproses checkout.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (loading || !course) return <div className="animate-pulse h-96 bg-white/5 rounded-2xl"></div>;

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseFloat(price.toString()));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <Link href="/dashboard/katalog-kursus" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
        <ChevronLeft size={16} /> Kembali ke Katalog
      </Link>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Left Col: Player & Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video bg-black rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl">
            {activeLesson?.video_url ? (
              <iframe
                src={`https://www.youtube.com/embed/${activeLesson.video_url}?autoplay=0&rel=0&modestbranding=1`}
                title={activeLesson.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 p-6 text-center">
                <Lock size={48} className="text-gray-600 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Materi Terkunci</h3>
                <p className="text-gray-400 max-w-sm">Anda harus membeli kursus ini terlebih dahulu untuk menonton materi secara lengkap.</p>
              </div>
            )}
          </div>

          <div className="glass p-6 rounded-2xl">
            <h1 className="text-2xl font-bold text-white mb-2">{activeLesson?.title || course.title}</h1>
            <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">{activeLesson?.description || course.description}</p>
          </div>
        </div>

        {/* Right Col: Playlist & Checkout */}
        <div className="space-y-6">
          {!hasAccess && (
            <div className="glass-brand p-6 rounded-2xl border-orange-500/30">
              <h3 className="font-bold text-white mb-4">Dapatkan Akses Penuh</h3>
              
              <div className="mb-4">
                {discountInfo ? (
                  <>
                    <div className="flex justify-between text-sm text-gray-400 mb-1 line-through">
                      <span>Harga Normal</span>
                      <span>{formatPrice(course.price)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-400 mb-2">
                      <span>Diskon ({discountInfo.voucher.code})</span>
                      <span>-{formatPrice(discountInfo.discount)}</span>
                    </div>
                    <div className="flex justify-between font-black text-2xl text-orange-500">
                      <span>Total</span>
                      <span>{formatPrice(discountInfo.final_price)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col">
                    <span className="text-3xl font-black text-orange-500">{formatPrice(course.price)}</span>
                    {parseFloat(course.original_price) > parseFloat(course.price) && (
                      <span className="text-sm text-gray-500 line-through">Normal: {formatPrice(course.original_price)}</span>
                    )}
                  </div>
                )}
              </div>

              {!discountInfo && (
                <div className="flex gap-2 mb-6">
                  <div className="relative flex-1">
                    <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input 
                      type="text" 
                      placeholder="Kode Promo" 
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:border-orange-500 outline-none uppercase"
                    />
                  </div>
                  <button onClick={handleValidateVoucher} className="btn-secondary px-4 py-2 text-sm !rounded-lg shrink-0">Terapkan</button>
                </div>
              )}

              <button 
                onClick={handleCheckout} 
                disabled={isCheckingOut}
                className="btn-primary w-full py-4 text-base justify-center shadow-lg shadow-orange-500/20"
              >
                {isCheckingOut ? 'Memproses...' : 'Beli Sekarang'}
              </button>
              
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <ShieldCheck size={14} className="text-green-500" />
                <span>Transaksi aman & garansi 7 hari</span>
              </div>
            </div>
          )}

          <div className="glass rounded-2xl overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 border-b border-white/5 bg-white/5">
              <h3 className="font-bold text-white">Daftar Materi ({lessons.length})</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {lessons.map((lesson, idx) => {
                const isLocked = !hasAccess && !lesson.is_preview;
                const isActive = activeLesson?.id === lesson.id;
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => !isLocked && setActiveLesson(lesson)}
                    className={`w-full text-left p-3 rounded-xl flex items-start gap-3 transition-colors ${
                      isActive 
                        ? 'bg-orange-500/10 border border-orange-500/20' 
                        : isLocked 
                          ? 'opacity-60 cursor-not-allowed hover:bg-white/5' 
                          : 'hover:bg-white/5 cursor-pointer'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isLocked ? (
                        <Lock size={18} className="text-gray-500" />
                      ) : isActive ? (
                        <PlayCircle size={18} className="text-orange-500" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-gray-500 ml-0.5 mt-0.5"></div>
                      )}
                    </div>
                    <div>
                      <div className={`font-medium text-sm ${isActive ? 'text-orange-400' : isLocked ? 'text-gray-500' : 'text-gray-300'}`}>
                        {idx + 1}. {lesson.title}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {Math.floor(lesson.duration / 60)} mnt {lesson.duration % 60} dtk
                        {lesson.is_preview && !hasAccess && <span className="ml-2 text-green-500 font-medium">PREVIEW</span>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
