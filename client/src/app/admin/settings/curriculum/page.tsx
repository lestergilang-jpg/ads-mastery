'use client';
import { useSettingKey, SectionCard, LoadingSkeleton } from '@/lib/cms-utils';
import { Plus, Trash2, GripVertical } from 'lucide-react';

const DEFAULT = {
  items: [
    {
      phase: 'Fase 1: Fondasi & Mindset',
      lessons: ['Memahami Ekosistem Shopee Ads', 'Setup Akun & Verifikasi Toko', 'Mindset Beriklan yang Profit'],
    },
    {
      phase: 'Fase 2: Search Ads Mastery',
      lessons: ['Anatomi Search Ads: Keyword & Bidding', 'Riset Keyword Kompetitor dengan Tools Gratis', 'Mengatur Budget & Jadwal Iklan'],
    },
    {
      phase: 'Fase 3: Discovery Ads & Retargeting',
      lessons: ['Discovery Ads: Cara Kerja & Penempatan', 'Strategi Retargeting Calon Pembeli'],
    },
    {
      phase: 'Fase 4: Analitik & Optimasi',
      lessons: ['Membaca Dashboard Analytics Shopee Ads', 'Framework Optimasi ROAS 3x-5x Mingguan', 'Scale Up Iklan yang Winning'],
    },
    {
      phase: 'Fase 5: Studi Kasus & Live Q&A',
      lessons: ['Studi Kasus: Dari ROAS 0.5 ke ROAS 4.2', 'Bedah Iklan Member', 'Rekaman Q&A Live Session'],
    },
  ],
};

export default function CurriculumSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('curriculum', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  const items: { phase: string; lessons: string[] }[] = data.items;

  const addPhase = () =>
    setData({ ...data, items: [...items, { phase: 'Fase Baru', lessons: [''] }] });

  const removePhase = (i: number) =>
    setData({ ...data, items: items.filter((_, idx) => idx !== i) });

  const updatePhase = (i: number, phase: string) =>
    setData({ ...data, items: items.map((item, idx) => (idx === i ? { ...item, phase } : item)) });

  const addLesson = (i: number) =>
    setData({
      ...data,
      items: items.map((item, idx) =>
        idx === i ? { ...item, lessons: [...item.lessons, ''] } : item
      ),
    });

  const removeLesson = (i: number, li: number) =>
    setData({
      ...data,
      items: items.map((item, idx) =>
        idx === i ? { ...item, lessons: item.lessons.filter((_, lIdx) => lIdx !== li) } : item
      ),
    });

  const updateLesson = (i: number, li: number, val: string) =>
    setData({
      ...data,
      items: items.map((item, idx) =>
        idx === i
          ? { ...item, lessons: item.lessons.map((l, lIdx) => (lIdx === li ? val : l)) }
          : item
      ),
    });

  return (
    <SectionCard
      title="Curriculum Section"
      description="Susunan kurikulum per fase beserta daftar pelajaran di tiap fase."
      onSave={() => save(data)}
      saving={saving}
    >
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className="bg-black/20 border border-white/5 rounded-xl overflow-hidden">
            {/* Phase header */}
            <div className="bg-white/5 px-4 py-3 flex items-center gap-3">
              <GripVertical size={16} className="text-gray-600 flex-shrink-0" />
              <input
                value={item.phase}
                onChange={(e) => updatePhase(i, e.target.value)}
                className="flex-1 bg-transparent text-white font-bold text-sm focus:outline-none placeholder-gray-600"
                placeholder="Nama fase..."
              />
              <button
                onClick={() => removePhase(i)}
                className="text-xs text-gray-600 hover:text-red-400 transition-colors flex-shrink-0"
              >
                Hapus Fase
              </button>
            </div>

            {/* Lessons */}
            <div className="p-4 space-y-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Pelajaran</p>
              {item.lessons.map((lesson, li) => (
                <div key={li} className="flex gap-2">
                  <input
                    value={lesson}
                    onChange={(e) => updateLesson(i, li, e.target.value)}
                    placeholder={`Pelajaran ${li + 1}...`}
                    className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
                  />
                  <button
                    onClick={() => removeLesson(i, li)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => addLesson(i)}
                className="w-full py-2 border border-dashed border-white/10 hover:border-orange-500/30 hover:text-orange-400 text-gray-600 text-xs rounded-lg transition-colors"
              >
                <Plus size={12} className="inline mr-1" /> Tambah Pelajaran
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={addPhase}
          className="w-full py-3 border border-dashed border-white/10 hover:border-orange-500/40 hover:text-orange-400 text-gray-500 text-sm rounded-xl transition-colors"
        >
          + Tambah Fase Baru
        </button>
      </div>
    </SectionCard>
  );
}
