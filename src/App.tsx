/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Database, 
  FileCheck2, 
  ShieldCheck, 
  Code2, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  HelpCircle,
  Layers,
  FileSpreadsheet,
  Receipt
} from 'lucide-react';

import { 
  PaketPekerjaan, 
  KegiatanLog, 
  RealisasiBulanan, 
  JadwalTermin, 
  UserAccount, 
  TahapanDelivery, 
  TahapanPBJ,
  TagihanBAP,
  UserActivityLog,
  FakturPajakRecord
} from './types';

import { 
  INITIAL_PAKET, 
  INITIAL_KEGIATAN, 
  INITIAL_REALISASI_BULANAN, 
  INITIAL_TERMIN, 
  INITIAL_USERS,
  INITIAL_TAGIHAN_BAP,
  INITIAL_USER_ACTIVITY_LOGS,
  INITIAL_FAKTUR_PAJAK
} from './data/initialData';

import { Navbar } from './components/Navbar';
import { StatsCards } from './components/StatsCards';
import { TableContractDelivery } from './components/TableContractDelivery';
import { TableProcurementStages } from './components/TableProcurementStages';
import { TableActivityLog } from './components/TableActivityLog';
import { TableMonthlyCashflow } from './components/TableMonthlyCashflow';
import { TablePaymentMilestones } from './components/TablePaymentMilestones';
import { InvoiceGeneratorTab } from './components/InvoiceGeneratorTab';
import { TableFakturPajak } from './components/TableFakturPajak';
import { UserManagementModal } from './components/UserManagementModal';
import { UserManagementTab } from './components/UserManagementTab';
import { LoginPage } from './components/LoginPage';
import { PhpSourceHubModal } from './components/PhpSourceHubModal';
import { AddPackageModal } from './components/AddPackageModal';
import { AddActivityModal } from './components/AddActivityModal';
import { AddTerminModal } from './components/AddTerminModal';
import { TerminItemDraft } from './components/TerminSchedulePopup';
import { BottomScrollMenu } from './components/BottomScrollMenu';
import { downloadFile, formatRupiah } from './utils/formatters';

export default function App() {
  // Authentication & Session State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('sim_pbj_is_logged_in');
    return saved !== null ? saved === 'true' : true;
  });

  // 1. Data States initialized from localStorage or initial seed data
  const [paketList, setPaketList] = useState<PaketPekerjaan[]>(() => {
    const saved = localStorage.getItem('sim_pbj_paket');
    return saved ? JSON.parse(saved) : INITIAL_PAKET;
  });

  const [kegiatanList, setKegiatanList] = useState<KegiatanLog[]>(() => {
    const saved = localStorage.getItem('sim_pbj_kegiatan');
    return saved ? JSON.parse(saved) : INITIAL_KEGIATAN;
  });

  const [realisasiList, setRealisasiList] = useState<RealisasiBulanan[]>(() => {
    const saved = localStorage.getItem('sim_pbj_realisasi');
    return saved ? JSON.parse(saved) : INITIAL_REALISASI_BULANAN;
  });

  const [terminList, setTerminList] = useState<JadwalTermin[]>(() => {
    const saved = localStorage.getItem('sim_pbj_termin');
    return saved ? JSON.parse(saved) : INITIAL_TERMIN;
  });

  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('sim_pbj_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [tagihanList, setTagihanList] = useState<TagihanBAP[]>(() => {
    const saved = localStorage.getItem('sim_pbj_tagihan');
    return saved ? JSON.parse(saved) : INITIAL_TAGIHAN_BAP;
  });

  const [fakturList, setFakturList] = useState<FakturPajakRecord[]>(() => {
    const saved = localStorage.getItem('sim_pbj_faktur_pajak');
    return saved ? JSON.parse(saved) : INITIAL_FAKTUR_PAJAK;
  });

  const [activityLogs, setActivityLogs] = useState<UserActivityLog[]>(() => {
    const saved = localStorage.getItem('sim_pbj_activity_logs');
    return saved ? JSON.parse(saved) : INITIAL_USER_ACTIVITY_LOGS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    const savedId = localStorage.getItem('sim_pbj_current_user_id');
    if (savedId) {
      const found = users.find(u => u.id === Number(savedId));
      if (found) return found;
    }
    return users[0] || INITIAL_USERS[0];
  });

  // 2. Navigation & UI Modals
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isPhpCodeModalOpen, setIsPhpCodeModalOpen] = useState(false);
  const [isAddPackageModalOpen, setIsAddPackageModalOpen] = useState(false);
  const [editingPaket, setEditingPaket] = useState<PaketPekerjaan | null>(null);

  const [isAddActivityModalOpen, setIsAddActivityModalOpen] = useState(false);
  const [editingKegiatan, setEditingKegiatan] = useState<KegiatanLog | null>(null);

  const [isAddTerminModalOpen, setIsAddTerminModalOpen] = useState(false);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('sim_pbj_is_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_current_user_id', String(currentUser.id));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_paket', JSON.stringify(paketList));
  }, [paketList]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_kegiatan', JSON.stringify(kegiatanList));
  }, [kegiatanList]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_realisasi', JSON.stringify(realisasiList));
  }, [realisasiList]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_termin', JSON.stringify(terminList));
  }, [terminList]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_tagihan', JSON.stringify(tagihanList));
  }, [tagihanList]);

  useEffect(() => {
    localStorage.setItem('sim_pbj_faktur_pajak', JSON.stringify(fakturList));
  }, [fakturList]);

  // Handler: Add Activity Log
  const handleAddActivityLog = (action: UserActivityLog['action'], details: string) => {
    const newLog: UserActivityLog = {
      id: `ACT-${Date.now().toString().slice(-4)}`,
      userId: currentUser.id,
      userName: currentUser.fullName.split(',')[0],
      action,
      details,
      ipAddress: '10.20.14.88 (Intranet DJID)',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 49)]);
  };

  // Handler: Login Success
  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    const newLog: UserActivityLog = {
      id: `ACT-${Date.now().toString().slice(-4)}`,
      userId: user.id,
      userName: user.fullName.split(',')[0],
      action: 'LOGIN',
      details: `Pengguna ${user.fullName} (@${user.username}) berhasil masuk ke sistem via BCrypt cost 12`,
      ipAddress: '10.20.14.88 (Intranet DJID)',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 49)]);
  };

  // Handler: Logout
  const handleLogout = () => {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem SIM-PBJ?')) {
      const newLog: UserActivityLog = {
        id: `ACT-${Date.now().toString().slice(-4)}`,
        userId: currentUser.id,
        userName: currentUser.fullName.split(',')[0],
        action: 'LOGOUT',
        details: `Pengguna ${currentUser.fullName} (@${currentUser.username}) keluar dari sesi.`,
        ipAddress: '10.20.14.88 (Intranet DJID)',
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19)
      };
      setActivityLogs(prev => [newLog, ...prev.slice(0, 49)]);
      setIsLoggedIn(false);
    }
  };

  // Handler: Add New User to MySQL Users Table
  const handleAddUser = (newUser: Omit<UserAccount, 'id' | 'createdAt' | 'lastLogin'>) => {
    const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const created: UserAccount = {
      ...newUser,
      id: nextId,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      lastLogin: '-'
    };
    setUsers(prev => [...prev, created]);
  };

  // Handler: Update Existing User
  const handleUpdateUser = (id: number, updatedFields: Partial<UserAccount>) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated = { ...u, ...updatedFields };
        if (currentUser.id === id) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // Handler: Delete User
  const handleDeleteUser = (id: number) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // Handler: Toggle User Status
  const handleToggleUserStatus = (id: number) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'active' ? 'inactive' : 'active';
        handleAddActivityLog('TOGGLE_STATUS', `Status akun @${u.username} diubah menjadi ${nextStatus}`);
        const updated = { ...u, status: nextStatus as 'active' | 'inactive' };
        if (currentUser.id === id) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // Handler: Reset User Password
  const handleResetUserPassword = (id: number, newPasswordPlain: string, newHash: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        return {
          ...u,
          passwordHash: newHash,
          passwordPlain: newPasswordPlain
        };
      }
      return u;
    }));
  };

  // Handler: Update Delivery milestones (Table 1)
  const handleUpdateDelivery = (paketId: string, updatedDelivery: TahapanDelivery) => {
    setPaketList(prev => prev.map(p => {
      if (p.id === paketId) {
        return { ...p, delivery: updatedDelivery, updatedAt: new Date().toISOString().slice(0, 10) };
      }
      return p;
    }));
  };


  // Handler: Update Tahapan PBJ 1-8 (Table 2)
  const handleUpdateTahapan = (paketId: string, updatedTahapan: TahapanPBJ) => {
    setPaketList(prev => prev.map(p => {
      if (p.id === paketId) {
        return { ...p, tahapanPbj: updatedTahapan, updatedAt: new Date().toISOString().slice(0, 10) };
      }
      return p;
    }));
  };

  // Handler: Save or Edit Paket and automatically synchronize Table 4 (Cash Flow Bulanan) and Table 5 (Termin)
  const handleSavePaket = (paket: PaketPekerjaan, terminSchedule?: TerminItemDraft[]) => {
    // 1. Update Paket List
    setPaketList(prev => {
      const exists = prev.some(p => p.id === paket.id);
      if (exists) {
        return prev.map(p => p.id === paket.id ? paket : p);
      }
      return [paket, ...prev];
    });

    // 2. If terminSchedule is provided, calculate monthly allocation and update Tabel 4
    if (terminSchedule && terminSchedule.length > 0) {
      const monthlyAmounts: Record<keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>, number> = {
        jan: 0, feb: 0, mar: 0, apr: 0, mei: 0, jun: 0,
        jul: 0, agu: 0, sep: 0, okt: 0, nov: 0, des: 0
      };

      const monthKeys: Array<keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>> = [
        'jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'
      ];

      terminSchedule.forEach(item => {
        if (!item.tanggalJadwal) return;
        const d = new Date(item.tanggalJadwal);
        if (!isNaN(d.getTime())) {
          const mIdx = d.getMonth();
          const mKey = monthKeys[mIdx];
          if (mKey) {
            monthlyAmounts[mKey] += Number(item.nilaiRp) || 0;
          }
        }
      });

      // Update Tabel 4: Matriks Realisasi Anggaran / Cash Flow Bulanan
      setRealisasiList(prev => {
        const existingIdx = prev.findIndex(r => r.paketId === paket.id);
        if (existingIdx !== -1) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            pekerjaan: paket.namaPaket,
            perusahaan: paket.vendor,
            ...monthlyAmounts
          };
          return updated;
        } else {
          const newRecord: RealisasiBulanan = {
            id: `REAL-${Date.now().toString().slice(-4)}`,
            paketId: paket.id,
            pekerjaan: paket.namaPaket,
            perusahaan: paket.vendor,
            ...monthlyAmounts
          };
          return [...prev, newRecord];
        }
      });

      // Update Tabel 5: Jadwal Termin Pembayaran Vendor
      const newJadwalTerminList: JadwalTermin[] = terminSchedule.map((t, i) => ({
        id: `TRM-${Date.now().toString().slice(-4)}-${i + 1}`,
        paketId: paket.id,
        perusahaan: paket.vendor,
        termin: t.terminName,
        tanggalJadwal: t.tanggalJadwal,
        nilaiRp: t.nilaiRp,
        pekerjaan: paket.namaPaket,
        statusPembayaran: t.statusPembayaran,
        persentase: t.persentase
      }));

      setTerminList(prev => {
        const filtered = prev.filter(item => item.paketId !== paket.id);
        return [...newJadwalTerminList, ...filtered];
      });
    } else {
      // If no terminSchedule specified, ensure at least a placeholder exists in realisasiList
      setRealisasiList(rPrev => {
        const exists = rPrev.some(r => r.paketId === paket.id);
        if (exists) {
          return rPrev.map(r => r.paketId === paket.id ? { ...r, pekerjaan: paket.namaPaket, perusahaan: paket.vendor } : r);
        }
        const newReal: RealisasiBulanan = {
          id: `REAL-${Date.now().toString().slice(-4)}`,
          paketId: paket.id,
          pekerjaan: paket.namaPaket,
          perusahaan: paket.vendor,
          jan: 0, feb: 0, mar: 0, apr: 0, mei: 0, jun: 0,
          jul: 0, agu: 0, sep: 0, okt: 0, nov: 0, des: 0
        };
        return [...rPrev, newReal];
      });
    }

    setEditingPaket(null);
  };

  // Handler: Update Monthly Cash Flow
  const handleUpdateMonth = (
    id: string, 
    monthKey: keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>, 
    value: number
  ) => {
    setRealisasiList(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [monthKey]: value };
      }
      return item;
    }));
  };

  // Handler: Save Activity Log
  const handleSaveKegiatan = (log: KegiatanLog) => {
    setKegiatanList(prev => {
      const exists = prev.some(k => k.id === log.id);
      if (exists) {
        return prev.map(k => k.id === log.id ? log : k);
      }
      return [log, ...prev];
    });
    setEditingKegiatan(null);
  };

  const handleDeleteKegiatan = (id: string) => {
    if (confirm('Hapus catatan kegiatan ini?')) {
      setKegiatanList(prev => prev.filter(k => k.id !== id));
    }
  };

  // Handler: Save Termin
  const handleSaveTermin = (termin: JadwalTermin) => {
    setTerminList(prev => [termin, ...prev]);
  };

  const handleUpdateTerminStatus = (id: string, newStatus: JadwalTermin['statusPembayaran']) => {
    setTerminList(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, statusPembayaran: newStatus };
      }
      return t;
    }));
  };

  const handleDeleteTermin = (id: string) => {
    if (confirm('Hapus jadwal termin ini?')) {
      setTerminList(prev => prev.filter(t => t.id !== id));
    }
  };



  // Handler: Save Tagihan & BAP
  const handleSaveTagihan = (newTagihan: TagihanBAP) => {
    setTagihanList(prev => [newTagihan, ...prev]);
    if (newTagihan.paketId) {
      setPaketList(prev => prev.map(p => {
        if (p.id === newTagihan.paketId) {
          return {
            ...p,
            delivery: {
              ...p.delivery,
              bastPembayaran: true
            }
          };
        }
        return p;
      }));
    }
  };

  // Handlers for Modul 8: Faktur Pajak & Link GD
  const handleAddFaktur = (newFaktur: FakturPajakRecord) => {
    setFakturList(prev => [newFaktur, ...prev]);
  };

  const handleUpdateFaktur = (updated: FakturPajakRecord) => {
    setFakturList(prev => prev.map(f => f.id === updated.id ? updated : f));
  };

  const handleDeleteFaktur = (id: string) => {
    setFakturList(prev => prev.filter(f => f.id !== id));
  };

  const handleResetFakturData = () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan data Faktur Pajak ke rekapan awal Sirea - SDPPI?')) {
      setFakturList(INITIAL_FAKTUR_PAJAK);
      localStorage.removeItem('sim_pbj_faktur_pajak');
    }
  };

  // Reset to initial mock
  const handleResetData = () => {
    if (confirm('Apakah Anda yakin ingin mengatur ulang data kembali ke contoh awal?')) {
      setPaketList(INITIAL_PAKET);
      setKegiatanList(INITIAL_KEGIATAN);
      setRealisasiList(INITIAL_REALISASI_BULANAN);
      setTerminList(INITIAL_TERMIN);
      setUsers(INITIAL_USERS);
      setTagihanList(INITIAL_TAGIHAN_BAP);
      setFakturList(INITIAL_FAKTUR_PAJAK);
      setCurrentUser(INITIAL_USERS[0]);
      localStorage.clear();
    }
  };

  // Kosongkan seluruh isi database kecuali data pengguna (hanya Administrator / superadmin)
  const handleClearDatabaseExceptUsers = () => {
    if (currentUser.role !== 'superadmin') return;

    setPaketList([]);
    setKegiatanList([]);
    setRealisasiList([]);
    setTerminList([]);
    setTagihanList([]);
    setFakturList([]);

    localStorage.setItem('sim_pbj_paket', JSON.stringify([]));
    localStorage.setItem('sim_pbj_kegiatan', JSON.stringify([]));
    localStorage.setItem('sim_pbj_realisasi', JSON.stringify([]));
    localStorage.setItem('sim_pbj_termin', JSON.stringify([]));
    localStorage.setItem('sim_pbj_tagihan', JSON.stringify([]));
    localStorage.setItem('sim_pbj_faktur_pajak', JSON.stringify([]));

    handleAddActivityLog(
      'CLEAR_DATABASE',
      `Mengosongkan seluruh isi database (paket, kegiatan, cash flow, termin, tagihan BAP, faktur pajak) dengan mempertahankan ${users.length} data pengguna.`
    );
  };

  // Export full SQL
  const handleExportSql = () => {
    setIsPhpCodeModalOpen(true);
  };

  // If user is not logged in, render the official Login Page
  if (!isLoggedIn) {
    return (
      <LoginPage
        users={users}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-24 selection:bg-blue-600 selection:text-white">
      {/* 1. Navbar with Role Persona & Fast Actions */}
      <Navbar
        currentUser={currentUser}
        allUsers={users}
        onSelectUser={setCurrentUser}
        onOpenUserModal={() => setIsUserModalOpen(true)}
        onOpenPhpCodeModal={() => setIsPhpCodeModalOpen(true)}
        onOpenAddPackageModal={() => {
          setEditingPaket(null);
          setIsAddPackageModalOpen(true);
        }}
        onExportSql={handleExportSql}
        onResetData={handleResetData}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* 2. Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* CONTENT RENDERER BASED ON ACTIVE TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Banner Informational Header (Hanya di Dashboard) */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/80 via-slate-900 to-indigo-950/80 border border-blue-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                      Sistem Informasi Monitoring Pengadaan Barang/Jasa & Pelaksanaan Kontrak
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Online Database MySQL
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Meliputi 5 Tabel Modul Sesuai Bagan: Pelaksanaan & Delivery, Detail Tahapan 1-8 PBJ, Issue Log, Matriks Realisasi Bulanan, dan Jadwal Termin.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setActiveTab('users')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm ring-1 ring-emerald-500/30"
                  title="Buka Menu 7: Manajemen Pengguna & Log Aktivitas"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Menu 7: Manajemen Pengguna</span>
                  <span className="bg-emerald-500/30 text-emerald-200 text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold">
                    {users.length}
                  </span>
                </button>
                {currentUser.role === 'superadmin' && (
                  <button
                    onClick={() => setIsPhpCodeModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Source PHP & MySQL</span>
                  </button>
                )}
              </div>
            </div>

            {/* Financial & Status KPI Cards (Hanya di Dashboard) */}
            <StatsCards paketList={paketList} terminList={terminList} />

            {/* Quick module navigator cards - Responsive with horizontal scroll option & clear Menu 7 & Menu 8 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3 mb-2">
              <button
                onClick={() => setActiveTab('tabel1')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Modul 1</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-blue-300">Pelaksanaan & Delivery</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">KoM, Aktivasi, Maint, BAST, SPP</div>
              </button>
              <button
                onClick={() => setActiveTab('tabel2')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Modul 2</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-indigo-300">Tahapan PBJ (1 - 8)</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">KAK, RFI, HPS, Negosiasi, SPK</div>
              </button>
              <button
                onClick={() => setActiveTab('tabel3')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Modul 3</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-cyan-300">Monitoring Kegiatan</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">Log Proyek, Kendala & PIC</div>
              </button>
              <button
                onClick={() => setActiveTab('tabel4')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">Modul 4</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-teal-300">Cash Flow Bulanan</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">Jan - Des Matriks Realisasi</div>
              </button>
              <button
                onClick={() => setActiveTab('tabel5')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Modul 5</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-purple-300">Jadwal Termin</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">Tahapan Pembayaran Rekanan</div>
              </button>
              <button
                onClick={() => setActiveTab('tagihan')}
                className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/60 text-left transition-all hover:bg-slate-800/60 cursor-pointer group"
              >
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Modul 6</div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-amber-300">Tagihan & BAP</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">BAP, BAPHP, BAPP Komdigi</div>
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 hover:border-emerald-400 text-left transition-all hover:bg-emerald-900/40 cursor-pointer group ring-1 ring-emerald-500/30 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Modul 7</div>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-full font-mono font-bold">
                    {users.length} Akun
                  </span>
                </div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-emerald-300 flex items-center gap-1">
                  <span>Manajemen User</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">MySQL, BCrypt & Log</div>
              </button>
              <button
                onClick={() => setActiveTab('faktur')}
                className="p-3 rounded-xl bg-teal-950/40 border border-teal-500/50 hover:border-teal-400 text-left transition-all hover:bg-teal-900/40 cursor-pointer group ring-1 ring-teal-500/30 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">Modul 8</div>
                  <span className="text-[9px] bg-teal-500/20 text-teal-300 px-1.5 py-0.2 rounded-full font-mono font-bold">
                    {fakturList.length} SP2D
                  </span>
                </div>
                <div className="text-xs font-bold text-white mt-1 group-hover:text-teal-300 flex items-center gap-1">
                  <span>Faktur Pajak & GD</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">Sirea - SDPPI & Google Drive</div>
              </button>
            </div>

            {/* TABEL 1 */}
            <TableContractDelivery
              paketList={paketList}
              onUpdateDelivery={handleUpdateDelivery}
              onEditPaket={(p) => {
                setEditingPaket(p);
                setIsAddPackageModalOpen(true);
              }}
            />

            {/* TABEL 2 */}
            <TableProcurementStages
              paketList={paketList}
              onUpdateTahapan={handleUpdateTahapan}
              onEditPaket={(p) => {
                setEditingPaket(p);
                setIsAddPackageModalOpen(true);
              }}
            />

            {/* TABEL 3 */}
            <TableActivityLog
              kegiatanList={kegiatanList}
              onOpenAddModal={() => {
                setEditingKegiatan(null);
                setIsAddActivityModalOpen(true);
              }}
              onDeleteKegiatan={handleDeleteKegiatan}
              onEditKegiatan={(k) => {
                setEditingKegiatan(k);
                setIsAddActivityModalOpen(true);
              }}
            />

            {/* TABEL 4 */}
            <TableMonthlyCashflow
              realisasiList={realisasiList}
              onUpdateMonth={handleUpdateMonth}
            />

            {/* TABEL 5 */}
            <TablePaymentMilestones
              terminList={terminList}
              onOpenAddModal={() => setIsAddTerminModalOpen(true)}
              onUpdateStatus={handleUpdateTerminStatus}
              onDeleteTermin={handleDeleteTermin}
            />
          </div>
        )}

        {activeTab === 'tabel1' && (
          <div className="animate-in fade-in duration-200">
            <TableContractDelivery
              paketList={paketList}
              onUpdateDelivery={handleUpdateDelivery}
              onEditPaket={(p) => {
                setEditingPaket(p);
                setIsAddPackageModalOpen(true);
              }}
            />
          </div>
        )}

        {activeTab === 'tabel2' && (
          <div className="animate-in fade-in duration-200">
            <TableProcurementStages
              paketList={paketList}
              onUpdateTahapan={handleUpdateTahapan}
              onEditPaket={(p) => {
                setEditingPaket(p);
                setIsAddPackageModalOpen(true);
              }}
            />
          </div>
        )}

        {activeTab === 'tabel3' && (
          <div className="animate-in fade-in duration-200">
            <TableActivityLog
              kegiatanList={kegiatanList}
              onOpenAddModal={() => {
                setEditingKegiatan(null);
                setIsAddActivityModalOpen(true);
              }}
              onDeleteKegiatan={handleDeleteKegiatan}
              onEditKegiatan={(k) => {
                setEditingKegiatan(k);
                setIsAddActivityModalOpen(true);
              }}
            />
          </div>
        )}

        {activeTab === 'tabel4' && (
          <div className="animate-in fade-in duration-200">
            <TableMonthlyCashflow
              realisasiList={realisasiList}
              onUpdateMonth={handleUpdateMonth}
            />
          </div>
        )}

        {activeTab === 'tabel5' && (
          <div className="animate-in fade-in duration-200">
            <TablePaymentMilestones
              terminList={terminList}
              onOpenAddModal={() => setIsAddTerminModalOpen(true)}
              onUpdateStatus={handleUpdateTerminStatus}
              onDeleteTermin={handleDeleteTermin}
            />
          </div>
        )}

        {activeTab === 'tagihan' && (
          <div className="animate-in fade-in duration-200">
            <InvoiceGeneratorTab
              paketList={paketList}
              realisasiList={realisasiList}
              terminList={terminList}
              tagihanList={tagihanList}
              onSaveTagihan={handleSaveTagihan}
              onUpdatePaketDelivery={(paketId, key, val) => {
                setPaketList(prev => prev.map(p => p.id === paketId ? { ...p, delivery: { ...p.delivery, [key]: val } } : p));
              }}
            />
          </div>
        )}

        {activeTab === 'users' && (
          <div className="animate-in fade-in duration-200">
            <UserManagementTab
              users={users}
              currentUser={currentUser}
              activityLogs={activityLogs}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onToggleStatus={handleToggleUserStatus}
              onResetPassword={handleResetUserPassword}
              onAddActivityLog={handleAddActivityLog}
              onClearDatabase={handleClearDatabaseExceptUsers}
              databaseSummary={{
                paket: paketList.length,
                kegiatan: kegiatanList.length,
                realisasi: realisasiList.length,
                termin: terminList.length,
                tagihan: tagihanList.length,
                faktur: fakturList.length
              }}
            />
          </div>
        )}

        {activeTab === 'faktur' && (
          <div className="animate-in fade-in duration-200">
            <TableFakturPajak
              fakturList={fakturList}
              onAddFaktur={handleAddFaktur}
              onUpdateFaktur={handleUpdateFaktur}
              onDeleteFaktur={handleDeleteFaktur}
              onResetToDefault={handleResetFakturData}
            />
          </div>
        )}
      </main>

      {/* 3. Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-xs text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">SIM-PBJ</span>
            <span>•</span>
            <span>Sistem Informasi Monitoring Pengadaan Barang/Jasa & Kontrak Pemerintah</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              MySQL BCrypt Secure Hashing
            </span>
            {currentUser.role === 'superadmin' && (
              <>
                <span className="text-slate-400">|</span>
                <button
                  onClick={() => setIsPhpCodeModalOpen(true)}
                  className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                >
                  Unduh Kode PHP & MySQL (.sql)
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* 4. Sticky Bottom Scroll Navigation Menu for all 7 Modules */}
      <BottomScrollMenu
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userCount={users.length}
        paketCount={paketList.length}
        terminCount={terminList.length}
        tagihanCount={tagihanList.length}
      />

      {/* 5. Modals */}
      <UserManagementModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        users={users}
        onAddUser={handleAddUser}
        currentUser={currentUser}
      />

      <PhpSourceHubModal
        isOpen={isPhpCodeModalOpen && currentUser.role === 'superadmin'}
        onClose={() => setIsPhpCodeModalOpen(false)}
        paketList={paketList}
        kegiatanList={kegiatanList}
        terminList={terminList}
        realisasiList={realisasiList}
        userList={users}
      />

      <AddPackageModal
        isOpen={isAddPackageModalOpen}
        onClose={() => {
          setIsAddPackageModalOpen(false);
          setEditingPaket(null);
        }}
        onSave={handleSavePaket}
        editingPaket={editingPaket}
      />

      <AddActivityModal
        isOpen={isAddActivityModalOpen}
        onClose={() => {
          setIsAddActivityModalOpen(false);
          setEditingKegiatan(null);
        }}
        onSave={handleSaveKegiatan}
        paketList={paketList}
        editingKegiatan={editingKegiatan}
      />

      <AddTerminModal
        isOpen={isAddTerminModalOpen}
        onClose={() => setIsAddTerminModalOpen(false)}
        onSave={handleSaveTermin}
        paketList={paketList}
      />
    </div>
  );
}
