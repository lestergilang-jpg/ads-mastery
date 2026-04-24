const fs = require('fs');
const path = require('path');

const routes = ['kursus', 'transaksi', 'users', 'testimoni', 'settings', 'voucher'];

routes.forEach(r => {
  const dir = path.join(__dirname, 'src/app/admin', r);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
  const title = r.charAt(0).toUpperCase() + r.slice(1);
  const content = `'use client';
import { FileText } from 'lucide-react';

export default function ${title}AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Manajemen ${title}</h1>
        <p className="text-gray-400">Halaman ini sedang dalam tahap pengembangan.</p>
      </div>

      <div className="glass p-12 rounded-2xl flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10">
        <FileText size={48} className="text-gray-600 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Segera Hadir</h2>
        <p className="text-gray-400 max-w-sm">
          Fitur pengelolaan ${r} akan segera tersedia di pembaruan berikutnya.
        </p>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(dir, 'page.tsx'), content);
});

console.log('Admin routes scaffolded successfully!');
