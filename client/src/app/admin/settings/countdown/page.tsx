'use client';
import { useSettingKey, SectionCard, Field, Input, LoadingSkeleton } from '@/lib/cms-utils';
import { ToggleLeft, ToggleRight } from 'lucide-react';

const DEFAULT = {
  enabled: false,
  text: 'Hanya Tersisa X Slot dengan Harga Promo!',
};

export default function CountdownSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('countdown', DEFAULT);
  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Countdown Bar"
      description="Bar pengumuman di bagian atas halaman untuk menciptakan urgensi. Dapat diaktifkan/nonaktifkan."
      onSave={() => save(data)}
      saving={saving}
    >
      {/* Preview */}
      {data.enabled && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-center text-sm font-bold text-red-400 animate-pulse">
          🔥 Preview: {data.text || 'Teks countdown bar akan tampil di sini'}
        </div>
      )}

      {/* Toggle */}
      <div className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-xl px-4 py-3">
        <div>
          <p className="text-sm font-medium text-white">Status Countdown Bar</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {data.enabled ? 'Bar aktif dan tampil di landing page' : 'Bar tidak tampil di landing page'}
          </p>
        </div>
        <button type="button" onClick={() => setData({ ...data, enabled: !data.enabled })} className="transition-colors">
          {data.enabled
            ? <ToggleRight size={40} className="text-red-400" />
            : <ToggleLeft size={40} className="text-gray-600" />}
        </button>
      </div>

      <Field label="Teks Countdown Bar">
        <Input
          value={data.text}
          onChange={(e) => setData({ ...data, text: e.target.value })}
          placeholder="Hanya Tersisa X Slot dengan Harga Promo!"
        />
        <p className="text-xs text-gray-600 mt-1">Gunakan angka atau teks spesifik untuk memperkuat urgensi.</p>
      </Field>
    </SectionCard>
  );
}
