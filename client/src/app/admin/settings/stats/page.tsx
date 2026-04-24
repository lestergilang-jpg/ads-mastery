'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicObjectList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    { label: 'Alumni Terdaftar', value: '1.580' },
    { label: 'Omset Alumni Naik', value: '+320%' },
    { label: 'Rata-rata Rating', value: '4.9/5' },
  ],
};

export default function StatsSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('stats', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Stats Section"
      description="Angka-angka pencapaian yang ditampilkan untuk membangun kepercayaan pengunjung."
      onSave={() => save(data)}
      saving={saving}
    >
      <DynamicObjectList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        fields={[
          { key: 'label', label: 'Label (contoh: Alumni Terdaftar)', placeholder: 'Alumni Terdaftar' },
          { key: 'value', label: 'Nilai (contoh: 1.580)', placeholder: '1.580' },
        ]}
        defaultItem={{ label: '', value: '' }}
        addLabel="+ Tambah Statistik"
      />
      <p className="text-xs text-gray-600">Maksimal 4 item statistik agar tampilan tetap rapi.</p>
    </SectionCard>
  );
}
