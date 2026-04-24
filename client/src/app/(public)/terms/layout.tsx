'use client';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#080810]">
      <Navbar />
      <div className="flex-grow pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-[#11111d] border border-white/5 rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-orange-500/10 blur-[100px] rounded-full" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-orange-600/5 blur-[100px] rounded-full" />
            
            <div className="relative z-10 prose prose-invert prose-orange max-w-none">
              {children}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
