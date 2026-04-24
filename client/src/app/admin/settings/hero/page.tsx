'use client';
import { useSettingKey, SectionCard, Field, Input, Textarea, LoadingSkeleton } from '@/lib/cms-utils';

const DEFAULT = {
  badge: 'Batch 7 · Pendaftaran Terbatas',
  headline: 'Kuasai Shopee Ads,\nDominasi Pasar.',
  subheadline: 'Sistem beriklan terstruktur yang sudah membantu ribuan seller meningkatkan omset.',
  cta_primary: 'Daftar Sekarang',
  cta_secondary: 'Lihat Kurikulum',
  url_video: 'https://www.youtube.com/embed/id_video',
};

export default function HeroSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('hero', DEFAULT);

  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Hero Section"
      description="Bagian pertama yang dilihat pengunjung. Pastikan headline kuat dan menarik."
      onSave={() => save(data)}
      saving={saving}
    >
      <Field label="Badge Text" required>
        <Input
          value={data.badge}
          onChange={(e) => setData({ ...data, badge: e.target.value })}
          placeholder="Batch 7 · Pendaftaran Terbatas"
        />
      </Field>

      <Field label="Headline Utama" required>
        <Textarea
          rows={2}
          value={data.headline}
          onChange={(e) => setData({ ...data, headline: e.target.value })}
          placeholder={'Kuasai Shopee Ads,\nDominasi Pasar.'}
        />
        <p className="text-xs text-gray-600 mt-1">Gunakan baris baru (Enter) untuk memisahkan baris — bagian pertama putih, bagian kedua oranye.</p>
      </Field>

      <Field label="Sub-headline">
        <Textarea
          value={data.subheadline}
          onChange={(e) => setData({ ...data, subheadline: e.target.value })}
          placeholder="Sistem beriklan terstruktur..."
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Teks CTA Utama" required>
          <Input
            value={data.cta_primary}
            onChange={(e) => setData({ ...data, cta_primary: e.target.value })}
            placeholder="Daftar Sekarang"
          />
        </Field>
        <Field label="Teks CTA Sekunder">
          <Input
            value={data.cta_secondary}
            onChange={(e) => setData({ ...data, cta_secondary: e.target.value })}
            placeholder="Lihat Kurikulum"
          />
        </Field>
      </div>

      <Field label="URL Embed Video YouTube">
        <Input
          value={data.url_video}
          onChange={(e) => setData({ ...data, url_video: e.target.value })}
          placeholder="https://www.youtube.com/embed/VIDEO_ID"
        />
        <p className="text-xs text-gray-600 mt-1">Format: https://www.youtube.com/embed/[VIDEO_ID]</p>
      </Field>
    </SectionCard>
  );
}
