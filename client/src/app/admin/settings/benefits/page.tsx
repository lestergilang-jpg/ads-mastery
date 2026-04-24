'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicStringList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    'Omset meningkat secara konsisten tiap bulannya.',
    'Biaya iklan lebih efisien dan terukur.',
    'Mampu bersaing dengan brand besar di Shopee.',
    'Punya keahlian high-income (bisa buka jasa kelola Shopee Ads).',
    'Tidak lagi cemas saat Shopee mengubah algoritma.',
    'Jaringan networking dengan sesama seller Shopee.',
  ],
};

export default function BenefitsSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('benefits', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Benefits Section"
      description="Daftar manfaat konkret yang didapat peserta setelah mengikuti program."
      onSave={() => save(data)}
      saving={saving}
    >
      <DynamicStringList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        placeholder="Tulis manfaat yang didapat..."
        addLabel="+ Tambah Manfaat"
      />
    </SectionCard>
  );
}
