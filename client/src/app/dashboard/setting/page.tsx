'use client';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { User, Phone, Lock, Save, Mail, ShieldCheck, RefreshCw, LogOut, ExternalLink, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { useRouter, useSearchParams } from 'next/navigation';

type EmailStep = 'idle' | 'verify_old' | 'verify_new';

export default function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Profile States
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    whatsapp_number: user?.whatsapp_number || '',
  });
  
  // Email Change States
  const [emailStep, setEmailStep] = useState<EmailStep>('idle');
  const [newEmail, setNewEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  // Password States
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [isUnlinking, setIsUnlinking] = useState(false);

  // Sync state when user context changes
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        whatsapp_number: user.whatsapp_number || '',
      });
    }
  }, [user]);

  // Handle Discord Callback messages
  useEffect(() => {
    const discord = searchParams.get('discord');
    const msg = searchParams.get('msg');
    if (discord === 'success') {
      toast.success('Integrasi Discord Berhasil!');
      refreshUser();
      // Clear params
      router.replace('/dashboard/setting');
    } else if (discord === 'error') {
      toast.error(msg || 'Integrasi Discord Gagal.');
      router.replace('/dashboard/setting');
    }
  }, [searchParams, refreshUser, router]);

  if (!user) return null;

  // ── Profile Actions ────────────────────────────────────
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      await api.put('/auth/profile', profileData);
      toast.success('Profil berhasil diperbarui!');
      refreshUser();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui profil.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  // ── Email Change Actions ───────────────────────────────
  const handleRequestEmailChange = async () => {
    if (!newEmail || !newEmail.includes('@')) return toast.error('Masukkan email baru yang valid.');
    setIsEmailLoading(true);
    try {
      await api.post('/auth/request-email-change', { new_email: newEmail });
      toast.success('OTP dikirim ke email LAMA Anda.');
      setEmailStep('verify_old');
      setOtp('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim OTP.');
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleVerifyOldEmail = async () => {
    if (otp.length < 6) return toast.error('Masukkan 6 digit kode OTP.');
    setIsEmailLoading(true);
    try {
      await api.post('/auth/verify-old-email', { otp });
      toast.success('Email lama terverifikasi! OTP dikirim ke email BARU.');
      setEmailStep('verify_new');
      setOtp('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Kode OTP salah.');
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleConfirmNewEmail = async () => {
    if (otp.length < 6) return toast.error('Masukkan 6 digit kode OTP.');
    setIsEmailLoading(true);
    try {
      await api.post('/auth/confirm-new-email', { otp });
      toast.success('Email berhasil diubah! Silakan login kembali.');
      logout();
      router.push('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Kode OTP salah.');
    } finally {
      setIsEmailLoading(false);
    }
  };

  // ── Password Actions ───────────────────────────────────
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.new_password.length < 8) {
      return toast.error('Password baru minimal 8 karakter.');
    }
    if (passwordData.new_password !== passwordData.confirm_password) {
      return toast.error('Konfirmasi password tidak cocok.');
    }
    setUpdatingPassword(true);
    try {
      await api.put('/auth/change-password', passwordData);
      toast.success('Password berhasil diubah!');
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengubah password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  // ── Discord Actions ────────────────────────────────────
  const handleDiscordLink = () => {
    if (!user.is_active) {
      return toast.error('Hanya Member Premium yang bisa integrasi Discord.');
    }
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/discord/auth`;
  };

  const handleDiscordUnlink = async () => {
    if (!confirm('Apakah Anda yakin ingin memutuskan koneksi Discord? Anda akan kehilangan role Premium di server Discord.')) return;
    setIsUnlinking(true);
    try {
      await api.delete('/discord/unlink');
      toast.success('Koneksi Discord diputuskan.');
      refreshUser();
    } catch (err: any) {
      toast.error('Gagal memutus koneksi.');
    } finally {
      setIsUnlinking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Pengaturan Akun</h1>
        <p className="text-gray-400">Kelola identitas, keamanan, dan integrasi komunitas Anda.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-8">
          {/* Section: Informasi Profil */}
          <div className="glass p-6 rounded-2xl space-y-6">
            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
              <div className="relative group">
                <img 
                  src={user.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name) + '&background=f97316&color=fff'} 
                  className="w-20 h-20 rounded-2xl object-cover ring-2 ring-orange-500/20"
                  alt="Avatar"
                />
                {user.discord_id && (
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-[#5865F2] rounded-full flex items-center justify-center border-2 border-[#11111a]" title="Terkoneksi Discord">
                    <ShieldCheck size={14} className="text-white" />
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{user.name}</h2>
                <p className="text-sm text-gray-500">{user.email}</p>
                {user.discord_id && (
                  <span className="inline-block mt-1 text-[10px] uppercase font-black tracking-widest text-orange-400">Sync with Discord</span>
                )}
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center justify-between">
                  <span>Nama Lengkap</span>
                  {user.discord_id && (
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <AlertCircle size={10} /> Ubah via Discord
                    </span>
                  )}
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className={`input pl-11 ${user.discord_id ? 'bg-white/5 text-gray-500 cursor-not-allowed' : ''}`}
                    disabled={!!user.discord_id}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Nomor WhatsApp</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    value={profileData.whatsapp_number}
                    onChange={(e) => setProfileData({ ...profileData, whatsapp_number: e.target.value })}
                    className="input pl-11"
                    placeholder="Contoh: 081234567890"
                  />
                </div>
              </div>

              <button type="submit" disabled={updatingProfile} className="btn-primary w-full justify-center gap-2">
                {updatingProfile ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
                Simpan Perubahan
              </button>
            </form>
          </div>

          {/* Section: Email Setting (OTP Flow) */}
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                <Mail size={20} />
              </div>
              <h2 className="text-lg font-bold text-white">Ubah Email</h2>
            </div>

            {emailStep === 'idle' ? (
              <div className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input type="email" value={user.email} disabled className="input pl-11 bg-white/5 text-gray-500 cursor-not-allowed" />
                </div>
                <div className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input 
                      type="email" 
                      placeholder="Masukkan Email Baru" 
                      className="input pl-11" 
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleRequestEmailChange}
                    disabled={isEmailLoading}
                    className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-bold transition-all flex items-center justify-center gap-2"
                  >
                    {isEmailLoading ? <RefreshCw className="animate-spin" size={16} /> : <ExternalLink size={16} />}
                    Lanjut Verifikasi Email Lama
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 bg-blue-500/5 border border-blue-500/10 p-5 rounded-2xl">
                <div className="text-center space-y-2">
                  <h3 className="font-bold text-white">Verifikasi OTP</h3>
                  <p className="text-xs text-gray-400">
                    {emailStep === 'verify_old' 
                      ? 'Masukkan kode 6 digit yang dikirim ke email LAMA Anda.' 
                      : 'Masukkan kode 6 digit yang dikirim ke email BARU Anda.'}
                  </p>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  className="w-full bg-black/40 border border-blue-500/30 rounded-xl px-4 py-3 text-center text-2xl font-black tracking-[10px] text-blue-400 focus:border-blue-500 focus:outline-none transition-colors"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setEmailStep('idle')} 
                    className="py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-gray-400 transition-all"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={emailStep === 'verify_old' ? handleVerifyOldEmail : handleConfirmNewEmail}
                    disabled={isEmailLoading}
                    className="py-2.5 bg-blue-500 hover:bg-blue-600 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2"
                  >
                    {isEmailLoading && <RefreshCw className="animate-spin" size={14} />}
                    Verifikasi Kode
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          {/* Section: Discord Integration */}
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5865F2]/10 flex items-center justify-center text-[#5865F2]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.03.06.04.09.02c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z" /></svg>
                </div>
                <h2 className="text-lg font-bold text-white">Integrasi Discord</h2>
              </div>
              {user.discord_id && (
                <span className="px-2.5 py-1 bg-green-500/10 text-green-500 text-[10px] font-black rounded-lg border border-green-500/20 uppercase tracking-widest">Connected</span>
              )}
            </div>

            {!user.discord_id ? (
              <div className="space-y-4">
                <div className="p-4 bg-[#5865F2]/5 border border-[#5865F2]/10 rounded-2xl">
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Hubungkan akun Discord untuk mendapatkan role <span className="text-orange-400 font-bold">Premium Student</span> dan akses ke channel eksklusif.
                  </p>
                </div>
                <button 
                  onClick={handleDiscordLink}
                  disabled={!user.is_active}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                    user.is_active 
                      ? 'bg-[#5865F2] hover:bg-[#4752C4] text-white' 
                      : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                  }`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.03.06.04.09.02c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z" /></svg>
                  Hubungkan Discord
                </button>
                {!user.is_active && (
                  <p className="text-[10px] text-red-400 text-center font-medium">Hanya tersedia untuk Member Premium</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="w-10 h-10 bg-[#5865F2] rounded-lg flex items-center justify-center text-white shrink-0">
                    <User size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 uppercase font-black tracking-tighter">Discord Username</p>
                    <p className="text-sm font-bold text-white truncate">@{user.discord_username}</p>
                  </div>
                </div>
                <button 
                  onClick={handleDiscordUnlink}
                  disabled={isUnlinking}
                  className="w-full py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {isUnlinking ? <RefreshCw className="animate-spin" size={14} /> : <LogOut size={14} />}
                  Putuskan Koneksi Discord
                </button>
              </div>
            )}
          </div>

          {/* Section: Keamanan (Password) */}
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                <Lock size={20} />
              </div>
              <h2 className="text-lg font-bold text-white">Ubah Password</h2>
            </div>
            
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password Saat Ini</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    className="input pl-11"
                    placeholder="Masukkan password lama"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password Baru</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                    className="input pl-11"
                    placeholder="Minimal 8 karakter"
                    required
                    minLength={8}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Konfirmasi Password Baru</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                    className="input pl-11"
                    placeholder="Ulangi password baru"
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={updatingPassword} className="btn-secondary w-full justify-center mt-4">
                {updatingPassword ? <RefreshCw className="animate-spin" size={18} /> : 'Ubah Password'}
              </button>
            </form>
            
            <div className="mt-6 pt-6 border-t border-white/5 text-center">
              <button 
                onClick={() => router.push('/forgot-password')}
                className="text-xs text-gray-500 hover:text-orange-400 transition-colors"
              >
                Lupa password? Klik di sini untuk reset.
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
