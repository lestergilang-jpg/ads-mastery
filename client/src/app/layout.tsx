import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Shopee Ads Mastery - Kuasai Iklan Shopee & Dominasi Pasar',
    template: '%s | Shopee Ads Mastery',
  },
  description:
    'Platform belajar Shopee Ads terlengkap. Dari setup iklan pertama hingga optimasi ROAS 500%. Bergabung dengan 2.000+ alumni sukses.',
  keywords: ['shopee ads', 'belajar iklan shopee', 'shopee marketing', 'ROAS shopee', 'kursus shopee'],
  openGraph: {
    type: 'website',
    siteName: 'Shopee Ads Mastery',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased bg-[#080810] text-white`}>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a1a2e',
                color: '#fff',
                border: '1px solid rgba(249,115,22,0.3)',
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
