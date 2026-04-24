'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicObjectList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    { title: 'Learning Path Terstruktur', desc: 'Tidak ada lagi tebak-tebakan. Ikuti kurikulum langkah-demi-langkah dari fase persiapan toko hingga scale-up iklan.' },
    { title: 'Framework Optimasi Proven', desc: 'Gunakan template dan sistem bidding yang sudah terbukti menghasilkan ROAS 3-5x untuk ratusan toko.' },
    { title: 'Support Komunitas & Mentor', desc: 'Tanya langsung ke mentor jika stuck. Anda tidak belajar sendirian, tapi ditemani praktisi berpengalaman.' },
  ],
};

export default function SolutionSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('solution', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Solution Section"
      description="Daftar solusi yang ditawarkan program. Biasanya 3 poin utama."
      onSave={() => save(data)}
      saving={saving}
    >
      <DynamicObjectList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        fields={[
          { key: 'title', label: 'Judul Solusi', placeholder: 'Learning Path Terstruktur' },
          { key: 'desc', label: 'Deskripsi', type: 'textarea', placeholder: 'Tidak ada lagi tebak-tebakan...' },
        ]}
        defaultItem={{ title: '', desc: '' }}
        addLabel="+ Tambah Solusi"
      />
    </SectionCard>
  );
}
