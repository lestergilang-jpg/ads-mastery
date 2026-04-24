'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

// ── Shared hook ─────────────────────────────────────────
export function useSettingKey(key: string, defaultValue: any) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Stabilkan referensi defaultValue agar tidak memicu loop
  const defaultRef = useRef(defaultValue);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/settings/${key}`);
      setData(res.data.value ?? defaultRef.current);
    } catch {
      setData(defaultRef.current);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => { load(); }, [load]);

  const save = async (value: any) => {
    setSaving(true);
    try {
      await api.put(`/settings/${key}`, { value });
      toast.success('Perubahan berhasil disimpan!');
    } catch {
      toast.error('Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  return { data, setData, loading, saving, save };
}

// ── Shared UI components ─────────────────────────────────

export function SectionCard({ title, description, children, onSave, saving }: {
  title: string;
  description: string;
  children: React.ReactNode;
  onSave: () => void;
  saving: boolean;
}) {
  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-white/5">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{description}</p>
      </div>
      <div className="p-6 space-y-5">
        {children}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors resize-none"
    />
  );
}

export function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="animate-pulse h-10 bg-white/5 rounded-xl" />
      <div className="animate-pulse h-24 bg-white/5 rounded-xl" />
      <div className="animate-pulse h-10 bg-white/5 rounded-xl" />
    </div>
  );
}

// ── Dynamic string list (tambah/hapus item string) ───────
export function DynamicStringList({
  items,
  onChange,
  placeholder = 'Tulis item...',
  addLabel = '+ Tambah Item',
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  const add = () => onChange([...items, '']);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, val: string) => onChange(items.map((v, idx) => (idx === i ? val : v)));

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <input
            value={item}
            onChange={(e) => update(i, e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
          />
          <button
            onClick={() => remove(i)}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="w-full py-2.5 border border-dashed border-white/10 hover:border-orange-500/40 hover:text-orange-400 text-gray-500 text-sm rounded-xl transition-colors"
      >
        {addLabel}
      </button>
    </div>
  );
}

// ── Dynamic object list (tambah/hapus item object) ───────
export function DynamicObjectList<T extends Record<string, any>>({
  items,
  onChange,
  fields,
  addLabel = '+ Tambah Item',
  defaultItem,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  fields: { key: keyof T; label: string; type?: 'text' | 'number' | 'textarea'; placeholder?: string }[];
  addLabel?: string;
  defaultItem: T;
}) {
  const add = () => onChange([...items, { ...defaultItem }]);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, key: keyof T, val: any) =>
    onChange(items.map((item, idx) => (idx === i ? { ...item, [key]: val } : item)));

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="bg-black/20 border border-white/5 rounded-xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Item #{i + 1}</span>
            <button
              onClick={() => remove(i)}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors"
            >
              Hapus
            </button>
          </div>
          {fields.map((f) => (
            <div key={String(f.key)}>
              <label className="block text-xs text-gray-500 mb-1">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={2}
                  value={item[f.key] ?? ''}
                  placeholder={f.placeholder}
                  onChange={(e) => update(i, f.key, e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors resize-none"
                />
              ) : (
                <input
                  type={f.type || 'text'}
                  value={item[f.key] ?? ''}
                  placeholder={f.placeholder}
                  onChange={(e) => update(i, f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
                />
              )}
            </div>
          ))}
        </div>
      ))}
      <button
        onClick={add}
        className="w-full py-2.5 border border-dashed border-white/10 hover:border-orange-500/40 hover:text-orange-400 text-gray-500 text-sm rounded-xl transition-colors"
      >
        {addLabel}
      </button>
    </div>
  );
}
