'use client';
import { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Tag, 
  Calendar, 
  Users, 
  CheckCircle2, 
  XCircle,
  X,
  Loader2,
  ChevronDown,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function VoucherAdminPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<any>(null);
  
  // Multi-select dropdown state
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [courseSearch, setCourseSearch] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    usage_limit: '100',
    user_limit: '1',
    expiry_date: '',
    is_active: true,
    course_ids: [] as number[]
  });

  useEffect(() => {
    fetchData();
    // Close dropdown on click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCourseDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [voucherRes, courseRes] = await Promise.all([
        api.get('/admin/vouchers'),
        api.get('/courses/admin/all')
      ]);
      setVouchers(voucherRes.data.vouchers);
      setCourses(courseRes.data.courses);
    } catch (err) {
      toast.error('Gagal mengambil data dari server.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (voucher: any = null) => {
    if (voucher) {
      setEditingVoucher(voucher);
      setFormData({
        code: voucher.code,
        type: voucher.type,
        value: voucher.value.toString(),
        usage_limit: voucher.usage_limit.toString(),
        user_limit: voucher.user_limit.toString(),
        expiry_date: voucher.expiry_date ? new Date(voucher.expiry_date).toISOString().split('T')[0] : '',
        is_active: voucher.is_active,
        course_ids: voucher.course_ids || []
      });
    } else {
      setEditingVoucher(null);
      setFormData({
        code: '',
        type: 'percentage',
        value: '',
        usage_limit: '100',
        user_limit: '1',
        expiry_date: '',
        is_active: true,
        course_ids: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        value: parseFloat(formData.value),
        usage_limit: parseInt(formData.usage_limit),
        user_limit: parseInt(formData.user_limit),
        expiry_date: formData.expiry_date || null
      };

      if (editingVoucher) {
        await api.put(`/admin/vouchers/${editingVoucher.id}`, payload);
        toast.success('Voucher berhasil diperbarui.');
      } else {
        await api.post('/admin/vouchers', payload);
        toast.success('Voucher berhasil dibuat.');
      }
      
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan voucher.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus voucher ini?')) return;
    try {
      await api.delete(`/admin/vouchers/${id}`);
      toast.success('Voucher berhasil dihapus.');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus voucher.');
    }
  };

  const toggleCourse = (courseId: number) => {
    setFormData(prev => ({
      ...prev,
      course_ids: prev.course_ids.includes(courseId)
        ? prev.course_ids.filter(id => id !== courseId)
        : [...prev.course_ids, courseId]
    }));
  };

  const filteredVouchers = vouchers.filter(v => 
    v.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(courseSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Manajemen Voucher</h1>
          <p className="text-gray-400">Buat dan kelola kode promo untuk memacu penjualan kursus.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="btn-primary inline-flex items-center gap-2 px-6 py-3"
        >
          <Plus size={20} />
          Buat Voucher Baru
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
              <Tag size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Voucher</p>
              <h3 className="text-2xl font-bold text-white">{vouchers.length}</h3>
            </div>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Voucher Aktif</p>
              <h3 className="text-2xl font-bold text-white">{vouchers.filter(v => v.is_active).length}</h3>
            </div>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Users size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Digunakan</p>
              <h3 className="text-2xl font-bold text-white">
                {vouchers.reduce((acc, curr) => acc + curr.used_count, 0)}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
        <input 
          type="text" 
          placeholder="Cari kode voucher..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#1a1a2e] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:border-orange-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="p-4 text-sm font-bold text-gray-400">KODE</th>
                <th className="p-4 text-sm font-bold text-gray-400">DISKON</th>
                <th className="p-4 text-sm font-bold text-gray-400">PENGGUNAAN</th>
                <th className="p-4 text-sm font-bold text-gray-400">STATUS</th>
                <th className="p-4 text-sm font-bold text-gray-400">EXPIRED</th>
                <th className="p-4 text-sm font-bold text-gray-400 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-500">
                    <Loader2 className="animate-spin inline-block mr-2" /> Memuat data...
                  </td>
                </tr>
              ) : filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-500">Voucher tidak ditemukan.</td>
                </tr>
              ) : (
                filteredVouchers.map((voucher) => (
                  <tr key={voucher.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-white font-bold text-lg">{voucher.code}</span>
                        <span className="text-xs text-gray-500">
                          {voucher.course_ids?.length > 0 
                            ? `${voucher.course_ids.length} Kursus Terbatas` 
                            : 'Berlaku Semua Kursus'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-300">
                      {voucher.type === 'percentage' 
                        ? `${voucher.value}%` 
                        : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(voucher.value)}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 w-24">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{voucher.used_count}</span>
                          <span>{voucher.usage_limit}</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-orange-500" 
                            style={{ width: `${Math.min(100, (voucher.used_count / voucher.usage_limit) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {voucher.is_active ? (
                        <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-bold flex items-center gap-1 w-fit">
                          <CheckCircle2 size={12} /> Aktif
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-bold flex items-center gap-1 w-fit">
                          <XCircle size={12} /> Non-aktif
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-gray-400 text-sm">
                      {voucher.expiry_date 
                        ? new Date(voucher.expiry_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '∞'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleOpenModal(voucher)}
                          className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(voucher.id)}
                          className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-[#11111d] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {editingVoucher ? 'Edit Voucher' : 'Buat Voucher Baru'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[80vh]">
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Kode Promo</label>
                    <input 
                      type="text" 
                      required
                      placeholder="CONTOH: HEMAT50"
                      value={formData.code}
                      onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none uppercase font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Tipe Diskon</label>
                    <select 
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none appearance-none"
                    >
                      <option value="percentage">Persentase (%)</option>
                      <option value="fixed">Nominal (Rp)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Nilai {formData.type === 'percentage' ? '(%)' : '(Rp)'}</label>
                    <input 
                      type="number" 
                      required
                      value={formData.value}
                      onChange={e => setFormData({...formData, value: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Tanggal Expired</label>
                    <input 
                      type="date" 
                      value={formData.expiry_date}
                      onChange={e => setFormData({...formData, expiry_date: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Kapasitas Global</label>
                    <input 
                      type="number" 
                      required
                      value={formData.usage_limit}
                      onChange={e => setFormData({...formData, usage_limit: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400">Batas per User</label>
                    <input 
                      type="number" 
                      required
                      value={formData.user_limit}
                      onChange={e => setFormData({...formData, user_limit: e.target.value})}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none"
                    />
                  </div>
                </div>

                {/* Dropdown Multi-Select untuk Kursus */}
                <div className="space-y-2 mb-8" ref={dropdownRef}>
                  <label className="text-sm font-bold text-gray-400">Pilih Kursus (Abaikan jika berlaku untuk semua)</label>
                  <div className="relative">
                    <div 
                      onClick={() => setIsCourseDropdownOpen(!isCourseDropdownOpen)}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white cursor-pointer flex items-center justify-between min-h-[52px]"
                    >
                      <div className="flex flex-wrap gap-2">
                        {formData.course_ids.length === 0 ? (
                          <span className="text-gray-500 italic">Berlaku untuk semua kursus</span>
                        ) : (
                          formData.course_ids.map(id => {
                            const course = courses.find(c => c.id === id);
                            return (
                              <span key={id} className="bg-orange-500 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                                {course?.title}
                                <X size={12} onClick={(e) => { e.stopPropagation(); toggleCourse(id); }} className="cursor-pointer hover:text-black" />
                              </span>
                            );
                          })
                        )}
                      </div>
                      <ChevronDown size={20} className={`text-gray-400 transition-transform ${isCourseDropdownOpen ? 'rotate-180' : ''}`} />
                    </div>

                    <AnimatePresence>
                      {isCourseDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute z-50 top-full left-0 right-0 mt-2 bg-[#1a1a2e] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                        >
                          <div className="p-2 border-b border-white/5">
                            <div className="relative">
                              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                              <input 
                                type="text"
                                placeholder="Cari kursus..."
                                value={courseSearch}
                                onChange={(e) => setCourseSearch(e.target.value)}
                                className="w-full bg-black/40 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-orange-500"
                              />
                            </div>
                          </div>
                          <div className="max-h-48 overflow-y-auto p-1">
                            {filteredCourses.length === 0 ? (
                              <div className="p-4 text-center text-gray-500 text-sm italic">Tidak ditemukan.</div>
                            ) : (
                              filteredCourses.map(course => {
                                const isSelected = formData.course_ids.includes(course.id);
                                return (
                                  <div 
                                    key={course.id}
                                    onClick={() => toggleCourse(course.id)}
                                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-orange-500/10 text-orange-400' : 'hover:bg-white/5 text-gray-300'}`}
                                  >
                                    <span className="text-sm font-medium">{course.title}</span>
                                    {isSelected && <Check size={16} />}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 mb-8">
                  <div>
                    <h4 className="text-white font-bold text-sm">Voucher Aktif</h4>
                    <p className="text-xs text-gray-500">Non-aktifkan jika ingin menarik promo sementara.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, is_active: !formData.is_active})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${formData.is_active ? 'bg-orange-500' : 'bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.is_active ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1 py-3 justify-center">Batal</button>
                  <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 py-3 justify-center shadow-lg shadow-orange-500/20">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (editingVoucher ? 'Simpan Perubahan' : 'Buat Voucher')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}