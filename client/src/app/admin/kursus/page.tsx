'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Plus, Edit, Trash2, Video, Settings2, ToggleLeft, ToggleRight, Layers } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function KursusAdminPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    thumbnail: '',
    price: '',
    original_price: '',
    is_active: true,
  });

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses/admin/all');
      setCourses(data.courses);
    } catch {
      toast.error('Gagal mengambil data kursus');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openAddModal = () => {
    setEditingCourse(null);
    setFormData({ title: '', description: '', thumbnail: '', price: '', original_price: '', is_active: true });
    setIsModalOpen(true);
  };

  const openEditModal = (course: any) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description || '',
      thumbnail: course.thumbnail || '',
      price: course.price,
      original_price: course.original_price,
      is_active: course.is_active !== false,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, formData);
        toast.success('Kursus berhasil diperbarui');
      } else {
        await api.post('/courses', formData);
        toast.success('Kursus berhasil ditambahkan');
      }
      setIsModalOpen(false);
      fetchCourses();
    } catch {
      toast.error('Gagal menyimpan kursus');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus kursus "${title}"? Seluruh materi di dalamnya akan ikut terhapus.`)) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Kursus dihapus');
      fetchCourses();
    } catch {
      toast.error('Gagal menghapus kursus');
    }
  };

  const formatPrice = (price: string | number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(parseFloat(String(price)));

  if (loading)
    return (
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse h-72 bg-white/5 rounded-2xl" />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Manajemen Kursus</h1>
          <p className="text-gray-400 text-sm">Atur katalog kursus, harga, dan materi video.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 whitespace-nowrap"
        >
          <Plus size={17} /> Tambah Kursus
        </button>
      </div>

      {/* ── Grid Kursus ── */}
      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 border border-dashed border-white/10 rounded-2xl text-center">
          <BookOpen size={48} className="text-gray-600 mb-3" />
          <p className="text-gray-400 font-medium">Belum ada kursus</p>
          <p className="text-sm text-gray-600 mt-1">Klik "Tambah Kursus" untuk memulai.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {courses.map((c) => (
            <div key={c.id} className="bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-2xl overflow-hidden flex flex-col transition-colors">
              {/* Thumbnail */}
              <div className="h-40 bg-gray-800 relative flex-shrink-0">
                {c.thumbnail ? (
                  <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600">
                    <BookOpen size={40} />
                  </div>
                )}
                {/* Badge status */}
                <div
                  className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold ${
                    c.is_active
                      ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
                      : 'bg-gray-500/20 border border-gray-500/30 text-gray-400'
                  }`}
                >
                  {c.is_active ? 'Aktif' : 'Draft'}
                </div>
                {/* Badge Parent (Bundle) */}
                {c.total_bundle > 0 && (
                  <div className="absolute top-3 left-[70px] px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-500/20 border border-blue-500/30 text-blue-400 uppercase tracking-wider flex items-center gap-1">
                    <Layers size={10} />
                    Parent
                  </div>
                )}
                {/* Badge jumlah materi */}
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 flex items-center gap-1.5 text-xs font-medium text-white">
                  <Video size={13} className="text-orange-400" />
                  {c.total_lessons || 0} Materi
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-base text-white mb-1 line-clamp-1">{c.title}</h3>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">{c.description}</p>

                {/* Harga */}
                <div className="mt-auto mb-4 flex items-end gap-2">
                  <div className="text-xl font-black text-orange-400">{formatPrice(c.price)}</div>
                  {parseFloat(c.original_price) > parseFloat(c.price) && (
                    <div className="text-xs text-gray-500 line-through pb-0.5">
                      {formatPrice(c.original_price)}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/5">
                  {/* Kelola Materi */}
                  <button
                    onClick={() => router.push(`/admin/kursus/detail/${c.id}`)}
                    className="col-span-3 flex items-center justify-center gap-2 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 text-orange-400 py-2 text-xs font-bold rounded-xl transition-colors"
                  >
                    <Settings2 size={13} /> Kelola Materi
                  </button>
                  {/* Edit Kursus */}
                  <button
                    onClick={() => openEditModal(c)}
                    className="col-span-2 flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-white py-2 text-xs font-semibold rounded-xl transition-colors"
                  >
                    <Edit size={13} /> Edit Info
                  </button>
                  {/* Hapus */}
                  <button
                    onClick={() => handleDelete(c.id, c.title)}
                    className="flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 py-2 text-xs rounded-xl transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal Tambah / Edit Kursus ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#11111a] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingCourse ? 'Edit Kursus' : 'Tambah Kursus Baru'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors text-lg leading-none"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Judul Kursus <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-orange-500 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Deskripsi Singkat</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-orange-500 outline-none transition-colors resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Harga Jual (Rp) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-orange-500 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Harga Coret</label>
                  <input
                    type="number"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-orange-500 outline-none transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">URL Thumbnail (Opsional)</label>
                <input
                  type="text"
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-orange-500 outline-none transition-colors"
                />
              </div>

              {/* Toggle Aktif */}
              <div className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-white">Status Kursus</p>
                  <p className="text-xs text-gray-500">
                    {formData.is_active ? 'Kursus ditampilkan ke publik' : 'Kursus tersimpan sebagai draft'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                  className="transition-colors"
                >
                  {formData.is_active ? (
                    <ToggleRight size={36} className="text-emerald-400" />
                  ) : (
                    <ToggleLeft size={36} className="text-gray-600" />
                  )}
                </button>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-white transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}