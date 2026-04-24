'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/settings/hero');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-40">
      <div className="w-8 h-8 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
    </div>
  );
}