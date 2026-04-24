'use client';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Star, Send } from 'lucide-react';
import api from '@/lib/api';

export default function TestimonialPage() {
  const [formData, setFormData] = useState({
    rating: 5,
    content: '',
  });
  const [myTestimonial, setMyTestimonial] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const checkExisting = async () => {
      try {
        const { data } = await api.get('/testimonials/mine');
        if (data.testimonial) {
          setMyTestimonial(data.testimonial);
        }
      } catch (err) {
        // Normal if 404
      } finally {
        setLoading(false);
      }
    };
    checkExisting();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/testimonials', formData);
      toast.success('Testimoni berhasil dikirim dan menunggu persetujuan admin.');
      setMyTestimonial(data.testimonial);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim testimoni.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Beri Testimoni</h1>
        <p className="text-gray-400">Ceritakan pengalaman dan hasil yang Anda dapatkan setelah mengikuti kelas ini.</p>
      </div>

      <div className="glass p-8 rounded-2xl">
        {myTestimonial ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star size={32} className="fill-green-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Terima Kasih!</h3>
            <p className="text-gray-400 mb-6">Anda sudah mengirimkan testimoni. Testimoni yang terpilih akan ditampilkan di halaman utama.</p>
            
            <div className="text-left bg-black/20 p-6 rounded-xl border border-white/5">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < myTestimonial.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-600"} />
                ))}
              </div>
              <p className="text-gray-300 italic">"{myTestimonial.content}"</p>
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between text-sm">
                <span className="text-gray-500">Status:</span>
                <span className={`font-bold ${myTestimonial.is_approved ? 'text-green-500' : 'text-yellow-500'}`}>
                  {myTestimonial.is_approved ? 'Disetujui' : 'Menunggu Persetujuan'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Rating Anda</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star 
                      size={32} 
                      className={star <= formData.rating ? "text-yellow-500 fill-yellow-500 drop-shadow-md" : "text-gray-600"} 
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Cerita Anda</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="input min-h-[150px] resize-y"
                placeholder="Ceritakan bagaimana kursus ini membantu meningkatkan ROAS dan penjualan di toko Anda..."
                required
                minLength={20}
              ></textarea>
              <p className="text-xs text-gray-500 mt-2">Minimal 20 karakter.</p>
            </div>

            <button 
              type="submit" 
              disabled={submitting || formData.content.length < 20}
              className="btn-primary w-full py-3 justify-center gap-2"
            >
              {submitting ? 'Mengirim...' : (
                <>Kirim Testimoni <Send size={18} /></>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
