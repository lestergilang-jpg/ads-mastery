'use client';
import { useSettingKey, SectionCard, Field, Input, LoadingSkeleton } from '@/lib/cms-utils';
import { ToggleLeft, ToggleRight } from 'lucide-react';

const DEFAULT = {
  enabled: true,
  number: '085189307255',
  text: 'Ada Pertanyaan? Chat via WhatsApp!',
};

export default function WAFloatingSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('wa_floating', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="WA Floating Button"
      description="Tombol WhatsApp melayang di pojok layar untuk mempermudah calon pembeli bertanya."
      onSave={() => save(data)}
      saving={saving}
    >
      {/* Toggle */}
      <div className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-xl px-4 py-3">
        <div>
          <p className="text-sm font-medium text-white">Status Tombol WA</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {data.enabled ? 'Tombol aktif dan tampil di pojok layar' : 'Tombol tidak ditampilkan'}
          </p>
        </div>
        <button type="button" onClick={() => setData({ ...data, enabled: !data.enabled })} className="transition-colors">
          {data.enabled
            ? <ToggleRight size={40} className="text-green-500" />
            : <ToggleLeft size={40} className="text-gray-600" />}
        </button>
      </div>

      <Field label="Nomor WhatsApp (dengan awalan 08...)" required>
        <Input
          value={data.number}
          onChange={(e) => setData({ ...data, number: e.target.value })}
          placeholder="085189307255"
        />
        <p className="text-xs text-gray-600 mt-1">Sistem akan otomatis mengkonversi ke format link WA.</p>
      </Field>

      <Field label="Teks Tooltip / Pesan">
        <Input
          value={data.text}
          onChange={(e) => setData({ ...data, text: e.target.value })}
          placeholder="Ada Pertanyaan? Chat via WhatsApp!"
        />
      </Field>
    </SectionCard>
  );
}
