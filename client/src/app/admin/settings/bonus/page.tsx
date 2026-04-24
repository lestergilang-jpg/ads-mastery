'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicObjectList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    { title: 'Template SOP iklan', description: 'Template SOP iklan siap pakai', value: 150000 },
    { title: 'Template Naskah Video Konten', description: 'Template naskah video konten', value: 125000 },
    { title: 'Akses Eksklusif Grup WhatsApp & Komunitas', description: 'Komunitas eksklusif member aktif', value: 500000 },
    { title: 'Sesi Live Review Toko Bulanan', description: 'Sesi live review toko bulanan bersama mentor', value: 250000 },
  ],
};

const fmt = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

export default function BonusSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('bonus', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  const totalValue = (data.items as any[]).reduce((acc: number, item: any) => acc + Number(item.value || 0), 0);

  return (
    <SectionCard
      title="Bonus Section"
      description="Daftar bonus eksklusif yang didapat peserta. Total nilai dihitung otomatis."
      onSave={() => save(data)}
      saving={saving}
    >
      {/* Auto-calculated total preview */}
      <div className="flex items-center justify-between bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Total Nilai Bonus (Otomatis)</p>
          <p className="text-xl font-black text-orange-400">{fmt(totalValue)}</p>
        </div>
        <p className="text-xs text-gray-600">Dihitung dari penjumlahan<br />nilai tiap item di bawah.</p>
      </div>

      <DynamicObjectList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        fields={[
          { key: 'title', label: 'Nama Bonus', placeholder: 'Template SOP iklan...' },
          { key: 'description', label: 'Deskripsi', type: 'textarea', placeholder: 'Deskripsi singkat bonus...' },
          { key: 'value', label: 'Nilai Normal (angka, tanpa Rp)', type: 'number', placeholder: '150000' },
        ]}
        defaultItem={{ title: '', description: '', value: 0 }}
        addLabel="+ Tambah Bonus"
      />
    </SectionCard>
  );
}
