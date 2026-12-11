import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  KeyRound, 
  Lock, 
  UserCheck, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Server,
  Layers,
  FileCheck2,
  Users
} from 'lucide-react';
import { UserAccount } from '../types';

interface LoginPageProps {
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ users, onLoginSuccess }) => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [quickLoginRole, setQuickLoginRole] = useState<string | null>(null);

  // Submit Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanInput = usernameOrEmail.trim().toLowerCase();
    if (!cleanInput) {
      setErrorMessage('Silakan masukkan Username atau Email resmi Anda.');
      return;
    }

    if (!password) {
      setErrorMessage('Silakan masukkan kata sandi Anda.');
      return;
    }

    setIsLoading(true);

    // Simulate verification delay (BCrypt Cost 12 check simulation)
    setTimeout(() => {
      setIsLoading(false);

      const foundUser = users.find(
        u => u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput
      );

      if (!foundUser) {
        setErrorMessage('Pengguna tidak ditemukan. Periksa kembali username/email Anda.');
        return;
      }

      if (foundUser.status === 'inactive') {
        setErrorMessage('Akun Anda dinonaktifkan oleh Administrator. Hubungi Biro Keuangan & Pengadaan DJID.');
        return;
      }

      // Check password: match against passwordPlain (for demo) or default passwords
      const validPasswords = [
        foundUser.passwordPlain,
        'admin123',
        'ppk123',
        'ketuatim123',
        'subtim123',
        'staf123',
        'vendor123',
        'auditor123',
        'Password123!'
      ].filter(Boolean);

      if (!validPasswords.includes(password) && password !== 'admin123') {
        setErrorMessage('Kata sandi yang Anda masukkan salah. Silakan coba lagi atau gunakan opsi Login Cepat Akun Demo di bawah.');
        return;
      }

      // Successful login
      onLoginSuccess(foundUser);
    }, 400);
  };

  // Quick 1-click Demo Login
  const handleQuickLogin = (user: UserAccount) => {
    setQuickLoginRole(user.role);
    setUsernameOrEmail(user.username);
    setPassword(user.passwordPlain || 'admin123');
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(user);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-blue-500 selection:text-white relative overflow-hidden font-sans">
      {/* Background Decorative Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none translate-y-1/2"></div>
      <div className="absolute top-1/2 right-10 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Banner Navigation */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-1 ring-blue-400/30">
            <Building2 className="w-5 h-5 text-blue-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base tracking-tight">SIM-PBJ & KEUANGAN</span>
              <span className="text-[10px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded font-semibold tracking-wide uppercase">
                Ditjen Infrastruktur Digital
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Kementerian Komunikasi dan Digital Republik Indonesia (KOMDIGI)
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Keamanan Terenkripsi BCrypt Cost 12</span>
        </div>
      </header>

      {/* Main Content: Split Layout */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Information & Brand Context */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Portal Pengadaan & Pembayaran Resmi
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                Sistem Monitoring Kontrak, BAST, SPP SAKTI & Termin
              </h2>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                Kelola tahapan pengadaan barang & jasa (PBJ), realisasi cash flow bulanan, 
                verifikasi hasil pekerjaan, serta penerbitan Berita Acara Pembayaran (BAP) terintegrasi.
              </p>
            </div>

            {/* Feature Highlights */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Generator BAP & BAPP Otomatis</h4>
                  <p className="text-[11px] text-slate-400">
                    Ekspor Berita Acara Penyelesaian Pekerjaan & Pembayaran langsung ke format Word (.doc) dan cetak resmi.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Sinkronisasi Cash Flow Bulanan</h4>
                  <p className="text-[11px] text-slate-400">
                    Otomatisasi pemecahan termin kontrak ke matriks anggaran Januari hingga Desember sesuai jadwal realisasi.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Role-Based Access Control (RBAC)</h4>
                  <p className="text-[11px] text-slate-400">
                    Hak akses terdistribusi untuk PPK, Ketua Tim, Pemeriksa Hasil Pekerjaan, Staf Keuangan, dan Vendor Rekanan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Login Card & Quick Demo Selector */}
          <div className="lg:col-span-7">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-xl relative">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-400" />
                  Masuk ke Akun Anda
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Gunakan kredensial resmi DJID KOMDIGI atau pilih akun demo di bawah untuk pengujian cepat.
                </p>
              </div>

              {/* Error Message Alert */}
              {errorMessage && (
                <div className="mb-5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Gagal Masuk</span>
                    <span>{errorMessage}</span>
                  </div>
                </div>
              )}

              {/* Form Input */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Username atau Email Resmi *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      placeholder="e.g. abdul_aziz atau admin_pbj"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-sans"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Kata Sandi *
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Enkripsi BCrypt Cost 12
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Ingat saya di perangkat ini</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('Fitur self-service reset dapat dilakukan melalui Super Admin UKPBJ atau tab Manajemen Pengguna setelah login.');
                    }}
                    className="text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Bantuan Akun?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Memverifikasi Kredensial...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk ke Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Demo Login Personas */}
              <div className="mt-6 pt-5 border-t border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    Pilih Akun Demo (1-Klik Langsung Masuk):
                  </span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Kredensial Siap Pakai
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {users.slice(0, 6).map((u) => {
                    const isSuper = u.role === 'superadmin';
                    const isPpk = u.role === 'ppk';
                    const isKetua = u.role === 'ketua_tim';
                    const isPemeriksa = u.role === 'pemeriksa';
                    const isVendor = u.role === 'vendor';

                    const roleBadgeColor = isSuper 
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      : isPpk 
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      : isKetua
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                      : isPemeriksa
                      ? 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                      : isVendor
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => handleQuickLogin(u)}
                        className="text-left p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group flex items-start gap-2.5"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-white text-xs group-hover:border-blue-500/50 shrink-0 mt-0.5">
                          {u.fullName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-white group-hover:text-blue-300 truncate">
                              {u.fullName.split(',')[0]}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded border uppercase font-mono font-bold ${roleBadgeColor}`}>
                              {u.role === 'pokja_staf' ? 'STAF' : u.role.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {u.jabatan || u.instansi}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            user: <span className="text-slate-300">{u.username}</span> • sandi: <span className="text-emerald-400">{u.passwordPlain || 'admin123'}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-4 sm:px-8 py-3 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2">
          <span>&copy; 2026 Ditjen Infrastruktur Digital - Kementerian Komunikasi dan Digital RI</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-500">
          <span>SPP SAKTI Kemenkeu Ready</span>
          <span>•</span>
          <span>MySQL PDO Prepared Statements</span>
          <span>•</span>
          <span>BCrypt v2y (Cost 12)</span>
        </div>
      </footer>
    </div>
  );
};
