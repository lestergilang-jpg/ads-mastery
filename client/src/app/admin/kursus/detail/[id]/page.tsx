'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Lock,
  Unlock,
  Video,
  Clock,
  X,
  Save,
  Loader2,
  BookOpen,
  CheckCircle2,
  Layers,
  Search,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import api from '@/lib/api';

// ──────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────
interface Lesson {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  video_url: string | null;
  duration: number; // seconds
  order_index: number;
  is_preview: boolean;
}

interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail: string | null;
  price: number;
  original_price: number;
  is_active: boolean;
}

interface LessonFormData {
  title: string;
  video_url: string;
  duration_input: string; // HH:MM:SS input string
  is_preview: boolean;
}

// ──────────────────────────────────────────────────────────
// Utility helpers
// ──────────────────────────────────────────────────────────

/** Mengekstrak video ID dari berbagai format URL YouTube */
function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Coba ekstrak dari URL penuh
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/, // Sudah berupa ID murni
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return trimmed; // Kembalikan apa adanya jika tidak cocok
}

/** Mengubah detik menjadi string HH:MM:SS */
function secondsToHms(totalSeconds: number): string {
  if (!totalSeconds || isNaN(totalSeconds)) return '';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }
  return [m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

/** Mengubah string HH:MM:SS atau MM:SS menjadi total detik */
function hmsToSeconds(hms: string): number {
  if (!hms) return 0;
  const parts = hms.split(':').map(Number);
  if (parts.some(isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0];
}

/** Memvalidasi format HH:MM:SS atau MM:SS */
function isValidDuration(val: string): boolean {
  if (!val) return true; // Kosong dianggap valid (opsional)
  return /^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(val);
}

/** Format durasi tampilan singkat */
function formatDurationDisplay(seconds: number): string {
  if (!seconds) return '–';
  return secondsToHms(seconds);
}

// ──────────────────────────────────────────────────────────
// Komponen Modal Form Materi
// ──────────────────────────────────────────────────────────
interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: LessonFormData) => Promise<void>;
  initialData?: Partial<Lesson>;
  isLoading: boolean;
}

function LessonModal({ isOpen, onClose, onSave, initialData, isLoading }: LessonModalProps) {
  const [form, setForm] = useState<LessonFormData>({
    title: '',
    video_url: '',
    duration_input: '',
    is_preview: false,
  });

  const [durationError, setDurationError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({
        title: initialData?.title || '',
        video_url: initialData?.video_url || '',
        duration_input: initialData?.duration ? secondsToHms(initialData.duration) : '',
        is_preview: initialData?.is_preview || false,
      });
      setDurationError('');
    }
  }, [isOpen, initialData]);

  const handleDurationChange = (val: string) => {
    setForm((f) => ({ ...f, duration_input: val }));
    if (val && !isValidDuration(val)) {
      setDurationError('Format durasi: MM:SS atau HH:MM:SS (contoh: 05:30 atau 1:20:00)');
    } else {
      setDurationError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (durationError) return;
    await onSave(form);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#11111a] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {initialData?.id ? 'Edit Materi' : 'Tambah Materi Baru'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Judul */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              Judul Materi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Pengenalan Shopee Ads"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
            />
          </div>

          {/* URL YouTube */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              URL / ID Video YouTube <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="https://youtube.com/watch?v=... atau ID video"
              value={form.video_url}
              onChange={(e) => setForm((f) => ({ ...f, video_url: e.target.value }))}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
            />
            {form.video_url && (
              <p className="text-xs text-orange-400/80 mt-1.5">
                ID Terdeteksi:{' '}
                <span className="font-mono bg-orange-500/10 px-1.5 py-0.5 rounded text-orange-400">
                  {extractYouTubeId(form.video_url) || '–'}
                </span>
              </p>
            )}
          </div>

          {/* Durasi */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">
              Durasi Video
            </label>
            <div className="relative">
              <Clock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                placeholder="MM:SS atau HH:MM:SS (contoh: 05:30)"
                value={form.duration_input}
                onChange={(e) => handleDurationChange(e.target.value)}
                className={`w-full bg-black/30 border rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none transition-colors font-mono ${
                  durationError
                    ? 'border-red-500/60 focus:border-red-500'
                    : 'border-white/10 focus:border-orange-500'
                }`}
              />
            </div>
            {durationError && (
              <p className="text-xs text-red-400 mt-1.5">{durationError}</p>
            )}
          </div>

          {/* Status Gratis / Premium */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Akses Materi
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, is_preview: true }))}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  form.is_preview
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'
                }`}
              >
                <Unlock size={16} />
                Gratis (Preview)
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, is_preview: false }))}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  !form.is_preview
                    ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                    : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'
                }`}
              >
                <Lock size={16} />
                Premium (Terkunci)
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-white transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || !!durationError}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Simpan Materi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Halaman Utama
// ──────────────────────────────────────────────────────────
export default function DetailKursusPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [savingLesson, setSavingLesson] = useState(false);
  const [reordering, setReordering] = useState(false);
  
  // Bundle states
  const [bundleChildren, setBundleChildren] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [showBundleSearch, setShowBundleSearch] = useState(false);
  const [bundleSearchQuery, setBundleSearchQuery] = useState('');
  const [isBundleLoading, setIsBundleLoading] = useState(false);

  // ── Fetch data ────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const [courseRes, lessonsRes, bundleRes, allCoursesRes] = await Promise.all([
        api.get(`/courses/admin/${courseId}`),
        api.get(`/courses/admin/${courseId}/lessons`),
        api.get(`/courses/admin/${courseId}/bundle`),
        api.get('/courses/admin/all'),
      ]);
      setCourse(courseRes.data.course);
      setLessons(lessonsRes.data.lessons);
      setBundleChildren(bundleRes.data.children);
      setAllCourses(allCoursesRes.data.courses.filter((c: Course) => c.id != Number(courseId)));
    } catch {
      toast.error('Gagal memuat data kursus');
    } finally {
      setPageLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Drag & Drop ───────────────────────────────────────
  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;

    const reordered = Array.from(lessons);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    // Update order_index berdasarkan posisi baru
    const updated = reordered.map((l, idx) => ({ ...l, order_index: idx }));
    setLessons(updated); // Optimistic UI

    setReordering(true);
    try {
      await api.put(`/courses/${courseId}/lessons/reorder`, {
        lessons: updated.map((l) => ({ id: l.id, order_index: l.order_index })),
      });
      toast.success('Urutan materi diperbarui!', { duration: 1500 });
    } catch {
      toast.error('Gagal menyimpan urutan, mencoba lagi...');
      fetchData(); // Rollback
    } finally {
      setReordering(false);
    }
  };

  // ── Save Lesson (Create / Update) ────────────────────
  const handleSaveLesson = async (formData: LessonFormData) => {
    setSavingLesson(true);
    try {
      const videoId = extractYouTubeId(formData.video_url);
      const durationSeconds = hmsToSeconds(formData.duration_input);
      const newOrderIndex = editingLesson ? editingLesson.order_index : lessons.length;

      const payload = {
        title: formData.title,
        video_url: videoId,
        duration: durationSeconds,
        is_preview: formData.is_preview,
        order_index: newOrderIndex,
        description: null,
      };

      if (editingLesson) {
        await api.put(`/courses/${courseId}/lessons/${editingLesson.id}`, payload);
        toast.success('Materi berhasil diperbarui!');
      } else {
        await api.post(`/courses/${courseId}/lessons`, payload);
        toast.success('Materi berhasil ditambahkan!');
      }

      setModalOpen(false);
      setEditingLesson(null);
      fetchData();
    } catch {
      toast.error('Gagal menyimpan materi');
    } finally {
      setSavingLesson(false);
    }
  };

  // ── Delete Lesson ─────────────────────────────────────
  const handleDeleteLesson = async (lessonId: number, lessonTitle: string) => {
    if (!confirm(`Hapus materi "${lessonTitle}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
      toast.success('Materi dihapus');
      fetchData();
    } catch {
      toast.error('Gagal menghapus materi');
    }
  };

  // ── Bundle Actions ─────────────────────────────────────
  const handleAddChild = async (childId: number) => {
    setIsBundleLoading(true);
    try {
      await api.post(`/courses/admin/${courseId}/bundle`, { child_id: childId });
      toast.success('Kursus ditambahkan ke bundle');
      setShowBundleSearch(false);
      setBundleSearchQuery('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menambahkan bundle');
    } finally {
      setIsBundleLoading(false);
    }
  };

  const handleRemoveChild = async (childId: number, childTitle: string) => {
    if (!confirm(`Hapus "${childTitle}" dari bundle? User tidak akan lagi otomatis dapat akses ke kursus ini jika beli parent ini.`)) return;
    setIsBundleLoading(true);
    try {
      await api.delete(`/courses/admin/${courseId}/bundle/${childId}`);
      toast.success('Kursus dihapus dari bundle');
      fetchData();
    } catch {
      toast.error('Gagal menghapus bundle');
    } finally {
      setIsBundleLoading(false);
    }
  };

  // ── Open modals ───────────────────────────────────────
  const openAddModal = () => {
    setEditingLesson(null);
    setModalOpen(true);
  };

  const openEditModal = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setModalOpen(true);
  };

  // ──────────────────────────────────────────────────────
  // Render: Loading
  // ──────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse h-10 w-64 bg-white/5 rounded-xl" />
        <div className="animate-pulse h-48 bg-white/5 rounded-2xl" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse h-20 bg-white/5 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <BookOpen size={48} className="text-gray-600 mb-4" />
        <p className="text-gray-400">Kursus tidak ditemukan.</p>
        <Link href="/admin/kursus" className="mt-4 text-orange-400 hover:underline text-sm">
          ← Kembali ke Daftar Kursus
        </Link>
      </div>
    );
  }

  const totalDuration = lessons.reduce((acc, l) => acc + (l.duration || 0), 0);

  // ──────────────────────────────────────────────────────
  // Render: Main
  // ──────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-10">
      {/* ── Breadcrumb & Title ── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link
          href="/admin/kursus"
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors w-fit"
        >
          <ArrowLeft size={16} />
          Semua Kursus
        </Link>
      </div>

      {/* ── Bundle Settings (Parent Course Feature) ── */}
      <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Bundle Kursus (Parent Course)</h2>
              <p className="text-sm text-gray-500">Jika user membeli kursus ini, mereka otomatis dapat akses ke kursus di bawah.</p>
            </div>
          </div>
          {!showBundleSearch && (
            <button
              onClick={() => setShowBundleSearch(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-bold text-white transition-all"
            >
              <Plus size={16} />
              Tambah Bundle
            </button>
          )}
        </div>

        {showBundleSearch && (
          <div className="mb-6 p-4 bg-black/30 border border-white/10 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-white">Pilih Kursus untuk Ditambahkan</p>
              <button onClick={() => setShowBundleSearch(false)} className="text-gray-500 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="text"
                placeholder="Cari kursus..."
                value={bundleSearchQuery}
                onChange={(e) => setBundleSearchQuery(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
              />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {allCourses
                .filter(c => c.title.toLowerCase().includes(bundleSearchQuery.toLowerCase()) && !bundleChildren.find(bc => bc.id === c.id))
                .map(c => (
                  <div key={c.id} className="flex items-center justify-between p-2 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/5 transition-all">
                    <div className="flex items-center gap-3">
                      {c.thumbnail ? (
                        <img src={c.thumbnail} className="w-8 h-8 object-cover rounded" />
                      ) : (
                        <div className="w-8 h-8 bg-white/5 rounded flex items-center justify-center text-gray-600">
                          <BookOpen size={14} />
                        </div>
                      )}
                      <span className="text-sm text-gray-300 font-medium">{c.title}</span>
                    </div>
                    <button
                      onClick={() => handleAddChild(c.id)}
                      disabled={isBundleLoading}
                      className="text-xs font-bold text-orange-400 hover:text-orange-300 px-3 py-1 bg-orange-500/10 rounded-lg"
                    >
                      Tambah
                    </button>
                  </div>
                ))}
              {allCourses.length === 0 && <p className="text-center py-4 text-sm text-gray-500">Tidak ada kursus lain tersedia.</p>}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {bundleChildren.map((child) => (
            <div key={child.id} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl">
              <div className="flex items-center gap-3">
                {child.thumbnail ? (
                  <img src={child.thumbnail} className="w-10 h-10 object-cover rounded-lg" />
                ) : (
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-gray-600">
                    <BookOpen size={18} />
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-white">{child.title}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Akses Otomatis</p>
                </div>
              </div>
              <button
                onClick={() => handleRemoveChild(child.id, child.title)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {bundleChildren.length === 0 && !showBundleSearch && (
            <div className="col-span-full py-6 flex flex-col items-center justify-center text-center opacity-50 border border-dashed border-white/10 rounded-xl">
              <Layers size={24} className="text-gray-600 mb-2" />
              <p className="text-xs text-gray-500">Kursus ini bukan Parent Course (tidak punya bundle).</p>
            </div>
          )}
        </div>
      </div>


      {/* ── Info Kursus ── */}
      <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 flex flex-col sm:flex-row gap-5">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full sm:w-32 h-32 object-cover rounded-xl flex-shrink-0"
          />
        ) : (
          <div className="w-full sm:w-32 h-32 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen size={32} className="text-gray-600" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="text-2xl font-bold text-white leading-tight">{course.title}</h1>
            <span
              className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg border ${
                course.is_active
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-gray-500/10 border-gray-500/30 text-gray-400'
              }`}
            >
              {course.is_active ? 'Aktif' : 'Draft'}
            </span>
          </div>
          <p className="text-sm text-gray-400 mb-4 line-clamp-2">{course.description}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-gray-400">
              <Video size={14} className="text-orange-400" />
              <span className="font-semibold text-white">{lessons.length}</span> Materi
            </div>
            <div className="flex items-center gap-1.5 text-gray-400">
              <Clock size={14} className="text-orange-400" />
              Total{' '}
              <span className="font-semibold text-white ml-1">
                {formatDurationDisplay(totalDuration)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Header Materi ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Daftar Materi</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Seret kartu untuk mengurutkan ulang materi.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20"
        >
          <Plus size={17} />
          Tambah Materi
        </button>
      </div>

      {/* ── Reorder hint ── */}
      {reordering && (
        <div className="flex items-center gap-2 text-sm text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-2.5">
          <Loader2 size={14} className="animate-spin" />
          Menyimpan urutan baru...
        </div>
      )}

      {/* ── Daftar Materi (Drag & Drop) ── */}
      {lessons.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-2xl text-center">
          <Video size={40} className="text-gray-600 mb-3" />
          <p className="text-gray-400 font-medium">Belum ada materi</p>
          <p className="text-sm text-gray-600 mt-1">
            Klik "Tambah Materi" untuk menambahkan video pertama.
          </p>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="lessons-list">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-2 transition-all ${
                  snapshot.isDraggingOver ? 'rounded-2xl ring-2 ring-orange-500/20 bg-orange-500/5 p-2' : ''
                }`}
              >
                {lessons.map((lesson, index) => (
                  <Draggable
                    key={lesson.id}
                    draggableId={String(lesson.id)}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                          snapshot.isDragging
                            ? 'bg-[#1a1a2e] border-orange-500/40 shadow-2xl shadow-orange-500/10 scale-[1.02]'
                            : 'bg-white/[0.03] border-white/5 hover:border-white/10'
                        }`}
                      >
                        {/* Drag Handle */}
                        <div
                          {...provided.dragHandleProps}
                          className="text-gray-600 hover:text-gray-300 cursor-grab active:cursor-grabbing flex-shrink-0 transition-colors"
                          title="Seret untuk mengurutkan"
                        >
                          <GripVertical size={20} />
                        </div>

                        {/* Nomor Urut */}
                        <div className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-white/5 text-xs font-bold text-gray-400">
                          {index + 1}
                        </div>

                        {/* Info Materi */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="font-semibold text-white text-sm truncate">
                              {lesson.title}
                            </p>
                            {lesson.is_preview ? (
                              <span className="flex-shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                <Unlock size={10} /> Gratis
                              </span>
                            ) : (
                              <span className="flex-shrink-0 flex items-center gap-1 text-xs font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full">
                                <Lock size={10} /> Premium
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            {lesson.video_url && (
                              <span className="flex items-center gap-1">
                                <CheckCircle2 size={11} className="text-emerald-500" />
                                Video terhubung
                              </span>
                            )}
                            {lesson.duration > 0 && (
                              <span className="flex items-center gap-1">
                                <Clock size={11} />
                                {formatDurationDisplay(lesson.duration)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => openEditModal(lesson)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                            title="Edit materi"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Hapus materi"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* ── Modal ── */}
      <LessonModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingLesson(null);
        }}
        onSave={handleSaveLesson}
        initialData={editingLesson ?? undefined}
        isLoading={savingLesson}
      />
    </div>
  );
}
