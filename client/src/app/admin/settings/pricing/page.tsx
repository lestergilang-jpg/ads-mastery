'use client';
import { useSettingKey, SectionCard, Field, Input, LoadingSkeleton, DynamicStringList } from '@/lib/cms-utils';

const DEFAULT = {
  title: 'INVESTASI SEUMUR HIDUP',
  price: 129000,
  original_price: 499000,
  cta: 'Daftar Sekarang',
  features: [
    'Akses Materi Seumur Hidup',
    'Update Materi Gratis',
    'Komunitas Premium',
    'Sertifikat Kelulusan',
    'Garansi 7 Hari Uang Kembali',
  ],
  badge_text: 'Terlaris!',
  guarantee: '7 Hari Uang Kembali',
};

const fmt = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

export default function PricingSettingsPage() {
  const { data, setData, loading, saving, save } = useSettingKey('pricing', DEFAULT);
  if (loading) return <LoadingSkeleton />;

  return (
    <SectionCard
      title="Pricing Section"
      description="Harga, fitur, dan CTA pada kartu harga utama."
      onSave={() => save(data)}
      saving={saving}
    >
      <Field label="Label Judul (atas kartu harga)">
        <Input value={data.title} onChange={(e) => setData({ ...data, title: e.target.value })} placeholder="INVESTASI SEUMUR HIDUP" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Harga Jual (angka)" required>
          <Input type="number" value={data.price} onChange={(e) => setData({ ...data, price: Number(e.target.value) })} />
          {data.price > 0 && <p className="text-xs text-orange-400 mt-1">{fmt(data.price)}</p>}
        </Field>
        <Field label="Harga Coret (angka)">
          <Input type="number" value={data.original_price} onChange={(e) => setData({ ...data, original_price: Number(e.target.value) })} />
          {data.original_price > 0 && <p className="text-xs text-gray-500 mt-1 line-through">{fmt(data.original_price)}</p>}
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Teks Badge"><Input value={data.badge_text} onChange={(e) => setData({ ...data, badge_text: e.target.value })} placeholder="Terlaris!" /></Field>
        <Field label="Teks Garansi"><Input value={data.guarantee} onChange={(e) => setData({ ...data, guarantee: e.target.value })} placeholder="7 Hari Uang Kembali" /></Field>
      </div>
      <Field label="Teks CTA" required>
        <Input value={data.cta} onChange={(e) => setData({ ...data, cta: e.target.value })} placeholder="Daftar Sekarang" />
      </Field>
      <Field label="Daftar Fitur di Kartu Harga">
        <DynamicStringList items={data.features} onChange={(features) => setData({ ...data, features })} placeholder="Nama fitur..." addLabel="+ Tambah Fitur" />
      </Field>
    </SectionCard>
  );
}
