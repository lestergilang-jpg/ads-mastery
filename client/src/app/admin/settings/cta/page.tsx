'use client';
import { useSettingKey, SectionCard, Field, Input, Textarea, LoadingSkeleton } from '@/lib/cms-utils';

const DEFAULT = {
  headline: 'Waktunya Berhenti Membakar Uang Iklan',
  subheadline: 'Bergabunglah sekarang dan mulai hasilkan profit konsisten dari Shopee Ads seperti ribuan alumni kami lainnya.',
  cta: 'Amankan Slot Saya Sekarang',
  fine_print: 'Akses instan setelah pembayaran terkonfirmasi. Garansi 7 hari uang kembali.',
};

export default function CTASettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('cta', DEFAULT);
  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Final CTA Section"
      description="Bagian call-to-action di ujung halaman. Harus kuat dan mendorong konversi."
      onSave={() => save(data)}
      saving={saving}
    >
      <Field label="Headline" required>
        <Textarea rows={2} value={data.headline} onChange={(e) => setData({ ...data, headline: e.target.value })} placeholder="Waktunya Berhenti Membakar Uang Iklan" />
      </Field>
      <Field label="Sub-headline">
        <Textarea value={data.subheadline} onChange={(e) => setData({ ...data, subheadline: e.target.value })} placeholder="Bergabunglah sekarang dan mulai hasilkan profit..." />
      </Field>
      <Field label="Teks Tombol CTA" required>
        <Input value={data.cta} onChange={(e) => setData({ ...data, cta: e.target.value })} placeholder="Amankan Slot Saya Sekarang" />
      </Field>
      <Field label="Fine Print (teks kecil di bawah tombol)">
        <Input value={data.fine_print} onChange={(e) => setData({ ...data, fine_print: e.target.value })} placeholder="Akses instan setelah pembayaran..." />
      </Field>
    </SectionCard>
  );
}
