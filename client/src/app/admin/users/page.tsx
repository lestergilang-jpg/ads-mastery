'use client';
import { useEffect, useState } from 'react';
import { Users, CheckCircle, XCircle, Shield, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function UsersAdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users);
    } catch (err) {
      toast.error('Gagal mengambil data user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleRole = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Ubah role menjadi ${newRole}?`)) return;
    try {
      await api.patch(`/admin/users/${id}/role`, { role: newRole });
      toast.success('Role berhasil diubah');
      fetchUsers();
    } catch (err) {
      toast.error('Gagal mengubah role');
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      toast.success('Status berhasil diubah');
      fetchUsers();
    } catch (err) {
      toast.error('Gagal mengubah status');
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-white/5 rounded-2xl"></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Manajemen User</h1>
        <p className="text-gray-400">Atur role dan status langganan semua user.</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5 text-sm uppercase tracking-wider text-gray-400">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium text-center">Status Premium</th>
                <th className="p-4 font-medium text-center">Role</th>
                <th className="p-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : <Users size={16} className="text-gray-500" />}
                      </div>
                      <div>
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-xs text-gray-400">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleToggleActive(u.id)}
                      className={`badge cursor-pointer ${u.is_active ? 'badge-success' : 'bg-gray-800 text-gray-400 border-gray-700'}`}
                    >
                      {u.is_active ? <CheckCircle size={14} /> : <XCircle size={14} />}
                      {u.is_active ? 'Premium' : 'Gratis'}
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`badge ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}`}>
                      {u.role === 'admin' ? <ShieldCheck size={14} /> : <Shield size={14} />}
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleToggleRole(u.id, u.role)}
                      className="text-xs bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-lg transition-colors border border-white/10"
                    >
                      Ubah Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}