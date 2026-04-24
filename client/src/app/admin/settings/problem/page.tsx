'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicObjectList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    { title: 'Pernah ngerasain ini?', desc: 'Sudah bakar uang jutaan tapi ROAS masih boncos atau di bawah 1x.' },
    { title: 'Kesalahan Umum', desc: 'Bingung menentukan bid harga keyword yang tepat, seringnya kemahalan.' },
    { title: 'Kurangnya Pemahaman', desc: 'Tidak tahu cara membaca dan mengoptimasi data dari dashboard iklan.' },
  ],
};

export default function ProblemSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('problem', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Problem Section"
      description="Daftar permasalahan yang dirasakan target audience. Buat relatable dan spesifik."
      onSave={() => save(data)}
      saving={saving}
    >
      <DynamicObjectList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        fields={[
          { key: 'title', label: 'Judul Problem', placeholder: 'Pernah ngerasain ini?' },
          { key: 'desc', label: 'Deskripsi', type: 'textarea', placeholder: 'Sudah bakar uang jutaan tapi...' },
        ]}
        defaultItem={{ title: '', desc: '' }}
        addLabel="+ Tambah Problem"
      />
    </SectionCard>
  );
}
