'use client';
import { useEffect, useState } from 'react';
import { MessageSquareQuote, Check, X, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function TestimoniAdminPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTestimonials = async () => {
    try {
      const { data } = await api.get('/testimonials/admin/all');
      setTestimonials(data.testimonials);
    } catch (err) {
      toast.error('Gagal mengambil data testimoni');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleAction = async (id: string, action: 'approve' | 'reject' | 'delete') => {
    if (action === 'delete' && !confirm('Yakin ingin menghapus testimoni ini?')) return;
    try {
      if (action === 'delete') {
        await api.delete(`/testimonials/${id}`);
      } else {
        await api.patch(`/testimonials/${id}/${action}`);
      }
      toast.success('Berhasil diperbarui');
      fetchTestimonials();
    } catch (err) {
      toast.error('Gagal memproses aksi');
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Manajemen Testimoni</h1>
        <p className="text-gray-400">Setujui testimoni pengguna agar tampil di Landing Page.</p>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {testimonials.length === 0 ? (
          <div className="col-span-full glass p-12 text-center rounded-2xl">
            <MessageSquareQuote size={48} className="text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Belum ada testimoni.</p>
          </div>
        ) : (
          testimonials.map((t) => (
            <div key={t.id} className="glass p-6 rounded-2xl flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden">
                    {t.avatar_url ? <img src={t.avatar_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-orange-500/20"></div>}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.occupation}</div>
                  </div>
                </div>
                <div className={`text-xs px-2 py-1 rounded-md font-bold ${t.is_public ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {t.is_public ? 'APPROVED' : 'PENDING'}
                </div>
              </div>
              
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className={i < t.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-600'} />
                ))}
              </div>
              
              <p className="text-sm text-gray-300 flex-1 mb-6">"{t.content}"</p>
              
              <div className="flex gap-2 pt-4 border-t border-white/5">
                {!t.is_public ? (
                  <button onClick={() => handleAction(t.id, 'approve')} className="flex-1 btn-primary py-2 text-xs !rounded-lg flex items-center justify-center gap-1">
                    <Check size={14} /> Setujui
                  </button>
                ) : (
                  <button onClick={() => handleAction(t.id, 'reject')} className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2 text-xs rounded-lg flex items-center justify-center gap-1 transition-colors">
                    <X size={14} /> Sembunyikan
                  </button>
                )}
                <button onClick={() => handleAction(t.id, 'delete')} className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-3 py-2 text-xs rounded-lg transition-colors">
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}