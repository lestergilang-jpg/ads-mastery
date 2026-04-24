'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  AlertCircle,
  Lightbulb,
  BookOpen,
  CheckCircle2,
  Gift,
  Tag,
  HelpCircle,
  Megaphone,
  Timer,
  BarChart3,
  MessageCircle,
} from 'lucide-react';

const sections = [
  { href: '/admin/settings/hero',       label: 'Hero Section',       icon: <Sparkles size={16} /> },
  { href: '/admin/settings/stats',      label: 'Stats Section',      icon: <BarChart3 size={16} /> },
  { href: '/admin/settings/problem',    label: 'Problem Section',    icon: <AlertCircle size={16} /> },
  { href: '/admin/settings/solution',   label: 'Solution Section',   icon: <Lightbulb size={16} /> },
  { href: '/admin/settings/curriculum', label: 'Curriculum Section', icon: <BookOpen size={16} /> },
  { href: '/admin/settings/benefits',   label: 'Benefits Section',   icon: <CheckCircle2 size={16} /> },
  { href: '/admin/settings/bonus',      label: 'Bonus Section',      icon: <Gift size={16} /> },
  { href: '/admin/settings/pricing',    label: 'Pricing Section',    icon: <Tag size={16} /> },
  { href: '/admin/settings/faq',        label: 'FAQ Section',        icon: <HelpCircle size={16} /> },
  { href: '/admin/settings/cta',        label: 'Final CTA Section',  icon: <Megaphone size={16} /> },
  { href: '/admin/settings/countdown',  label: 'Countdown Bar',      icon: <Timer size={16} /> },
  { href: '/admin/settings/wa-floating', label: 'WA Floating',       icon: <MessageCircle size={16} /> },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Landing Page CMS</h1>
        <p className="text-gray-400 text-sm">Edit konten setiap section landing page secara real-time.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sub-nav sidebar */}
        <aside className="lg:w-56 flex-shrink-0">
          <nav className="bg-white/[0.03] border border-white/5 rounded-2xl p-2 flex flex-col gap-0.5 lg:sticky lg:top-8">
            {sections.map((s) => {
              const isActive = pathname === s.href;
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-orange-400' : 'text-gray-600'}>{s.icon}</span>
                  {s.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content area */}
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}
