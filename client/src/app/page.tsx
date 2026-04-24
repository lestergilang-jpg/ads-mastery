'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';

// Section Components
import CountdownBar from '@/components/landing/CountdownBar';
import HeroSection from '@/components/landing/HeroSection';
import StatsSection from '@/components/landing/StatsSection';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import CurriculumSection from '@/components/landing/CurriculumSection';
import BenefitsSection from '@/components/landing/BenefitsSection';
import BonusSection from '@/components/landing/BonusSection';
import PricingSection from '@/components/landing/PricingSection';
import TestimonialSection from '@/components/landing/TestimonialSection';
import FAQSection from '@/components/landing/FAQSection';
import FinalCTASection from '@/components/landing/FinalCTASection';
import WAFloating from '@/components/landing/WAFloating';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

export default function HomePage() {
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [testimonials, setTestimonials] = useState([]);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Redirect if Midtrans redirect params are found on landing page
    if (searchParams.get('order_id')) {
      router.replace(`/payment/status?${searchParams.toString()}`);
    }

    api.get('/settings').then(r => setSettings(r.data.settings || {})).catch(() => {});
    api.get('/testimonials/public').then(r => setTestimonials(r.data.testimonials || [])).catch(() => {});
  }, [searchParams, router]);

  return (
    <main className="relative overflow-hidden">
      <Navbar />
      <CountdownBar settings={settings} />
      <HeroSection settings={settings} />
      <StatsSection settings={settings} />
      <ProblemSection settings={settings} />
      <SolutionSection settings={settings} />
      <CurriculumSection settings={settings} />
      <BenefitsSection settings={settings} />
      <BonusSection settings={settings} />
      <PricingSection settings={settings} />
      <TestimonialSection testimonials={testimonials} />
      <FAQSection settings={settings} />
      <FinalCTASection settings={settings} />
      <WAFloating settings={settings} />
      <Footer />
    </main>
  );
}
