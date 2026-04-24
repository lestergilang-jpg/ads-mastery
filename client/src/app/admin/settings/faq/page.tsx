'use client';
import { useSettingKey, SectionCard, LoadingSkeleton, DynamicObjectList } from '@/lib/cms-utils';

const DEFAULT = {
  items: [
    { q: 'Apa benefit utama bergabung di Shopee Ads Mastery?', a: 'Anda akan menguasai sistem beriklan Shopee Ads secara terstruktur dari nol hingga mahir.' },
    { q: 'Apakah materi ini cocok untuk pemula?', a: 'Ya, kurikulum dirancang dari level pemula hingga mahir.' },
    { q: 'Berapa lama akses materi saya?', a: 'Akses materi berlaku seumur hidup (lifetime), termasuk semua update mendatang.' },
    { q: 'Apakah ada garansi uang kembali?', a: 'Ya, kami memberikan garansi 7 hari uang kembali.' },
  ],
};

export default function FAQSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('faq', DEFAULT);
  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="FAQ Section"
      description="Daftar pertanyaan dan jawaban yang sering diajukan calon peserta."
      onSave={() => save(data)}
      saving={saving}
    >
      <DynamicObjectList
        items={data.items}
        onChange={(items) => setData({ ...data, items })}
        fields={[
          { key: 'q', label: 'Pertanyaan', placeholder: 'Apa benefit utama bergabung?' },
          { key: 'a', label: 'Jawaban', type: 'textarea', placeholder: 'Jawaban lengkap di sini...' },
        ]}
        defaultItem={{ q: '', a: '' }}
        addLabel="+ Tambah FAQ"
      />
    </SectionCard>
  );
}
