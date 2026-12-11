import React from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Code2, 
  Database, 
  PlusCircle, 
  FileSpreadsheet, 
  RotateCcw,
  UserCheck,
  FileText,
  Users,
  LogOut,
  ChevronDown,
  Receipt
} from 'lucide-react';
import { UserAccount } from '../types';


interface NavbarProps {
  currentUser: UserAccount;
  allUsers: UserAccount[];
  onSelectUser: (user: UserAccount) => void;
  onOpenUserModal: () => void;
  onOpenPhpCodeModal: () => void;
  onOpenAddPackageModal: () => void;
  onExportSql: () => void;
  onResetData: () => void;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers,
  onSelectUser,
  onOpenUserModal,
  onOpenPhpCodeModal,
  onOpenAddPackageModal,
  onExportSql,
  onResetData,
  onLogout,
  activeTab,
  setActiveTab
}) => {
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'ppk':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'ketua_tim':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'pemeriksa':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
      case 'vendor':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
      {/* Top Bar: Brand, User Persona & System Badges */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-1 ring-blue-400/30">
              <Building2 className="w-5 h-5 text-blue-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  SIM-PBJ & KEUANGAN
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    DJID KOMDIGI
                  </span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400">
                Sistem Monitoring Kontrak, BAST, SPP SAKTI & Termin Pembayaran
              </p>
            </div>
          </div>

          {/* Quick Actions & Role Switcher */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Active User Persona Pill */}
            <div className="flex items-center gap-2 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700 text-xs shadow-sm">
              <div className="w-6 h-6 rounded-lg bg-blue-600/30 border border-blue-500/40 text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-white font-semibold text-xs leading-none">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded border font-mono uppercase font-bold ${getRoleBadge(currentUser.role)}`}>
                    {currentUser.role === 'pokja_staf' ? 'STAF' : currentUser.role.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[10px] text-slate-400">Ganti Persona:</span>
                  <select
                    value={currentUser.id}
                    onChange={(e) => {
                      const found = allUsers.find(u => u.id === Number(e.target.value));
                      if (found) onSelectUser(found);
                    }}
                    className="bg-transparent text-slate-300 hover:text-white font-medium focus:outline-none cursor-pointer text-[10px]"
                    title="Ganti akun pengguna aktif untuk demo"
                  >
                    {allUsers.map((u) => (
                      <option key={u.id} value={u.id} className="bg-slate-800 text-white">
                        {u.fullName.split(',')[0]} ({u.role.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-700/50 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="Keluar dari sesi saat ini"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Keluar</span>
            </button>

            {/* PHP & MySQL Source Code Modal & Dump SQL (Hanya Administrator) */}
            {currentUser.role === 'superadmin' && (
              <>
                <button
                  onClick={onOpenPhpCodeModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/80 text-blue-300 border border-blue-700/50 text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                  title="Lihat & Download Source Code PHP, HTML5, dan MySQL"
                >
                  <Code2 className="w-4 h-4 text-blue-400" />
                  <span className="hidden md:inline">Kode PHP & MySQL</span>
                </button>

                <button
                  onClick={onExportSql}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer"
                  title="Ekspor Data ke Dump SQL MySQL"
                >
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span className="hidden md:inline">Dump SQL</span>
                </button>
              </>
            )}

            {/* Tambah Paket */}
            <button
              onClick={onOpenAddPackageModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Paket Baru</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation matching the tables with smooth scroll */}
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2 overflow-x-auto scroll-smooth pb-1 text-xs">
          <nav className="flex items-center gap-1 min-w-max">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('tabel1')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'tabel1'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              1. Pelaksanaan & Delivery
            </button>
            <button
              onClick={() => setActiveTab('tabel2')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'tabel2'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              2. Tahapan PBJ (1-8)
            </button>
            <button
              onClick={() => setActiveTab('tabel3')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'tabel3'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              3. Kegiatan & Issue Log
            </button>
            <button
              onClick={() => setActiveTab('tabel4')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'tabel4'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              4. Cash Flow Bulanan
            </button>
            <button
              onClick={() => setActiveTab('tabel5')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeTab === 'tabel5'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              5. Jadwal Termin Pembayaran
            </button>
            <button
              onClick={() => setActiveTab('tagihan')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'tagihan'
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>6. Pembuatan Tagihan (BAP)</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 border ${
                activeTab === 'users'
                  ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500 font-bold shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/40'
                  : 'bg-emerald-950/40 text-emerald-300 hover:text-emerald-200 hover:bg-emerald-900/50 border-emerald-600/50'
              }`}
              title="Menu 7: Manajemen Pengguna & Log Aktivitas Sistem"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold">7. Manajemen Pengguna</span>
              <span className="text-[10px] bg-emerald-500/30 text-emerald-200 px-1.5 py-0.2 rounded-full font-mono font-bold border border-emerald-500/40">
                {allUsers.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('faktur')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 border cursor-pointer ${
                activeTab === 'faktur'
                  ? 'bg-teal-600/30 text-teal-300 border-teal-500 font-bold shadow-md shadow-teal-950/40 ring-1 ring-teal-500/40'
                  : 'bg-teal-950/40 text-teal-300 hover:text-teal-200 hover:bg-teal-900/50 border-teal-600/50'
              }`}
              title="Menu 8: Data Faktur Pajak & SP2D (Sirea - SDPPI) dengan Link Google Drive"
            >
              <Receipt className="w-3.5 h-3.5 text-teal-400" />
              <span className="font-semibold">8. Faktur Pajak (Sirea)</span>
              <span className="text-[10px] bg-teal-500/30 text-teal-200 px-1.5 py-0.2 rounded-full font-mono font-bold border border-teal-500/40">
                GD
              </span>
            </button>
          </nav>

          <button
            onClick={onResetData}
            className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1 shrink-0 px-2 py-1 rounded hover:bg-slate-800/60"
            title="Kembalikan data ke contoh awal"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Data</span>
          </button>
        </div>
      </div>
    </header>
  );
};

