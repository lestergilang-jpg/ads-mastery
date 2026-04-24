'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, PlayCircle, Lock } from 'lucide-react';
import api from '@/lib/api';

export default function CourseCatalog() {
  const [courses, setCourses] = useState<any[]>([]);
  const [access, setAccess] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const [coursesRes, accessRes] = await Promise.all([
          api.get('/courses'),
          api.get('/courses/my/access')
        ]);
        setCourses(coursesRes.data.courses);
        setAccess(accessRes.data.courses.map((c: any) => c.id));
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) {
    return <div className="animate-pulse flex gap-6"><div className="w-full h-64 bg-white/5 rounded-2xl"></div></div>;
  }

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseFloat(price));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Katalog Kursus</h1>
        <p className="text-gray-400">Pilih dan ikuti materi yang tersedia untuk meningkatkan omset Anda.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => {
          const hasAccess = access.includes(course.id);

          return (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl overflow-hidden flex flex-col hover:border-orange-500/30 transition-colors group"
            >
              <div className="relative aspect-video overflow-hidden bg-gray-800">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500"><BookOpen size={40} /></div>
                )}
                
                {hasAccess ? (
                  <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <PlayCircle size={14} /> Terbuka
                  </div>
                ) : (
                  <div className="absolute top-3 right-3 bg-gray-900/80 backdrop-blur-sm border border-white/10 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Lock size={14} /> Terkunci
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h2 className="text-xl font-bold text-white mb-2 line-clamp-2">{course.title}</h2>
                <p className="text-gray-400 text-sm mb-6 line-clamp-3">{course.description}</p>
                
                <div className="mt-auto">
                  {!hasAccess && (
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-lg font-black text-orange-500">{formatPrice(course.price)}</span>
                      {parseFloat(course.original_price) > parseFloat(course.price) && (
                        <span className="text-sm text-gray-500 line-through">{formatPrice(course.original_price)}</span>
                      )}
                    </div>
                  )}

                  <Link 
                    href={`/dashboard/katalog-kursus/${course.id}`}
                    className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      hasAccess 
                        ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20' 
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/5'
                    }`}
                  >
                    {hasAccess ? (
                      <>Lanjut Belajar <PlayCircle size={16} /></>
                    ) : (
                      <>Lihat Detail Modul <BookOpen size={16} /></>
                    )}
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}

        {courses.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500">
            Belum ada kursus yang tersedia saat ini.
          </div>
        )}
      </div>
    </div>
  );
}
