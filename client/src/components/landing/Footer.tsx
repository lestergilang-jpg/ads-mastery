import { Zap } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080810] pt-16 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-black text-2xl mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="gradient-text">SAM</span>
            </Link>
            <p className="text-gray-400 max-w-sm leading-relaxed mb-6">
              Platform belajar Shopee Ads paling komprehensif. Didesain khusus agar Anda cepat balik modal (ROI) dan mencetak profit konsisten.
            </p>
            <div className="text-sm text-gray-500">
              © {new Date().getFullYear()} Shopee Ads Mastery. All rights reserved.
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Navigasi</h4>
            <ul className="space-y-4">
              <li><Link href="#kurikulum" className="text-gray-400 hover:text-orange-500 transition-colors">Kurikulum</Link></li>
              <li><Link href="#bonus" className="text-gray-400 hover:text-orange-500 transition-colors">Bonus</Link></li>
              <li><Link href="#harga" className="text-gray-400 hover:text-orange-500 transition-colors">Harga</Link></li>
              <li><Link href="#faq" className="text-gray-400 hover:text-orange-500 transition-colors">FAQ</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Legal</h4>
            <ul className="space-y-4">
              <li><Link href="/terms/legalitas" className="text-gray-400 hover:text-orange-500 transition-colors">Legalitas</Link></li>
              <li><Link href="/terms/syarat-ketentuan" className="text-gray-400 hover:text-orange-500 transition-colors">Syarat & Ketentuan</Link></li>
              <li><Link href="/terms/kebijakan-privasi" className="text-gray-400 hover:text-orange-500 transition-colors">Kebijakan Privasi</Link></li>
              <li><Link href="/terms/kebijakan-refund" className="text-gray-400 hover:text-orange-500 transition-colors">Kebijakan Refund</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/5 pt-8 text-center text-xs text-gray-600">
          *Shopee Ads Mastery tidak berafiliasi secara resmi dengan Shopee. Ini adalah platform edukasi independen.
        </div>
      </div>
    </footer>
  );
}
