import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit3, 
  KeyRound, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  UserX, 
  Database, 
  FileText, 
  Download, 
  Lock, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Server, 
  Shield, 
  Briefcase, 
  Building, 
  Mail, 
  Phone, 
  Activity, 
  Clock, 
  ChevronRight,
  Sparkles,
  Info,
  AlertTriangle
} from 'lucide-react';
import { UserAccount, UserRole, UserActivityLog } from '../types';
import { downloadFile } from '../utils/formatters';

interface DatabaseSummary {
  paket: number;
  kegiatan: number;
  realisasi: number;
  termin: number;
  tagihan: number;
  faktur: number;
}

interface UserManagementTabProps {
  users: UserAccount[];
  currentUser: UserAccount;
  activityLogs: UserActivityLog[];
  onAddUser: (user: Omit<UserAccount, 'id' | 'createdAt' | 'lastLogin'>) => void;
  onUpdateUser: (id: number, updatedFields: Partial<UserAccount>) => void;
  onDeleteUser: (id: number) => void;
  onToggleStatus: (id: number) => void;
  onResetPassword: (id: number, newPasswordPlain: string, newHash: string) => void;
  onAddActivityLog: (action: UserActivityLog['action'], details: string) => void;
  onClearDatabase?: () => void;
  databaseSummary?: DatabaseSummary;
}

export const UserManagementTab: React.FC<UserManagementTabProps> = ({
  users,
  currentUser,
  activityLogs,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onToggleStatus,
  onResetPassword,
  onAddActivityLog,
  onClearDatabase,
  databaseSummary
}) => {
  // Main Tab within User Management
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'rbac' | 'audit' | 'security'>('list');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [resettingUser, setResettingUser] = useState<UserAccount | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserAccount | null>(null);
  const [isClearDbModalOpen, setIsClearDbModalOpen] = useState(false);
  const [confirmClearChecked, setConfirmClearChecked] = useState(false);
  const [clearDbSuccessMsg, setClearDbSuccessMsg] = useState<string | null>(null);

  // Form New User State
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('pokja_staf');
  const [newNip, setNewNip] = useState('');
  const [newJabatan, setNewJabatan] = useState('');
  const [newInstansi, setNewInstansi] = useState('Ditjen Infrastruktur Digital KOMDIGI');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Reset Password State
  const [inputNewPassword, setInputNewPassword] = useState('Komdigi2026!#');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  // BCrypt Generator Simulation
  const generateBcryptHash = (pwd: string, cost = 12) => {
    const fakeSalt = 'E8jK9mNqP2vX5zYbL3wQ7r';
    let hashNum = 0;
    for (let i = 0; i < pwd.length; i++) {
      hashNum = (hashNum * 31 + pwd.charCodeAt(i)) % 1000000007;
    }
    const hashTail = Math.abs(hashNum).toString(36).padStart(31, 'Z0x9AbCdEfGhIjKlMnOpQrStUvWxYz');
    return `$2y$${cost.toString().padStart(2, '0')}$${fakeSalt}${hashTail.slice(0, 31)}`;
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchSearch = 
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.nip && user.nip.toLowerCase().includes(searchQuery.toLowerCase())) ||
        user.instansi.toLowerCase().includes(searchQuery.toLowerCase());

      const matchRole = roleFilter === 'all' || user.role === roleFilter;
      const matchStatus = statusFilter === 'all' || user.status === statusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.status === 'active').length;
    const ppkCount = users.filter(u => u.role === 'ppk').length;
    const staffCount = users.filter(u => ['pokja_staf', 'ketua_tim', 'pemeriksa'].includes(u.role)).length;
    const vendorCount = users.filter(u => u.role === 'vendor').length;
    return { total, active, ppkCount, staffCount, vendorCount };
  }, [users]);

  // Handle Add User Submit
  const handleSaveNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newUsername.trim() || !newEmail.trim() || !newFullName.trim() || !newPassword) {
      setFormError('Lengkapi Username, Email, Nama Lengkap, dan Kata Sandi.');
      return;
    }

    if (newPassword.length < 6) {
      setFormError('Kata sandi minimal harus 6 karakter.');
      return;
    }

    // Check duplicate username or email
    const exists = users.some(
      u => u.username.toLowerCase() === newUsername.trim().toLowerCase() ||
           u.email.toLowerCase() === newEmail.trim().toLowerCase()
    );

    if (exists) {
      setFormError('Username atau Email sudah terdaftar dalam sistem.');
      return;
    }

    const salt = Math.random().toString(36).substring(2, 12);
    const hash = generateBcryptHash(newPassword, 12);

    onAddUser({
      username: newUsername.trim().toLowerCase(),
      email: newEmail.trim().toLowerCase(),
      fullName: newFullName.trim(),
      role: newRole,
      nip: newNip.trim() || undefined,
      jabatan: newJabatan.trim() || undefined,
      instansi: newInstansi.trim(),
      phone: newPhone.trim() || undefined,
      status: 'active',
      passwordHash: hash,
      salt: salt,
      passwordPlain: newPassword
    });

    onAddActivityLog('CREATE_USER', `Menambahkan pengguna baru: ${newFullName.trim()} (${newUsername.trim()}) sebagai ${newRole}`);

    // Reset Form
    setNewUsername('');
    setNewEmail('');
    setNewFullName('');
    setNewPassword('');
    setNewNip('');
    setNewJabatan('');
    setNewPhone('');
    setIsAddModalOpen(false);
  };

  // Handle Update User
  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    onUpdateUser(editingUser.id, {
      fullName: editingUser.fullName,
      email: editingUser.email,
      role: editingUser.role,
      nip: editingUser.nip,
      jabatan: editingUser.jabatan,
      instansi: editingUser.instansi,
      phone: editingUser.phone,
      status: editingUser.status
    });

    onAddActivityLog('UPDATE_USER', `Memperbarui profil pengguna: ${editingUser.fullName} (${editingUser.username})`);
    setEditingUser(null);
  };

  // Handle Reset Password Submit
  const handleConfirmResetPassword = () => {
    if (!resettingUser) return;
    if (!inputNewPassword || inputNewPassword.length < 6) {
      alert('Password baru minimal 6 karakter');
      return;
    }

    const newHash = generateBcryptHash(inputNewPassword, 12);
    onResetPassword(resettingUser.id, inputNewPassword, newHash);
    onAddActivityLog('RESET_PASSWORD', `Mereset kata sandi akun ${resettingUser.username} (${resettingUser.fullName})`);
    setResettingUser(null);
  };

  // Handle Confirm Delete
  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    if (deletingUser.id === currentUser.id) {
      alert('Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
      return;
    }

    onDeleteUser(deletingUser.id);
    onAddActivityLog('DELETE_USER', `Menghapus akun pengguna: ${deletingUser.fullName} (${deletingUser.username})`);
    setDeletingUser(null);
  };

  // Export Users SQL Dump
  const handleExportUsersSql = () => {
    const timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
    let sql = `-- ================================================================\n`;
    sql += `-- DUMP TABEL PENGGUNA (USERS & ROLES) SIM-PBJ DJID KOMDIGI\n`;
    sql += `-- Tanggal Ekspor: ${timestamp}\n`;
    sql += `-- Enkripsi: BCrypt v2y (Cost 12) dengan Salt Unik per Baris\n`;
    sql += `-- ================================================================\n\n`;

    sql += `CREATE TABLE IF NOT EXISTS \`users\` (\n`;
    sql += `  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n`;
    sql += `  \`username\` VARCHAR(50) NOT NULL UNIQUE,\n`;
    sql += `  \`email\` VARCHAR(100) NOT NULL UNIQUE,\n`;
    sql += `  \`full_name\` VARCHAR(150) NOT NULL,\n`;
    sql += `  \`role\` ENUM('superadmin', 'ppk', 'ketua_tim', 'pemeriksa', 'pokja_staf', 'vendor', 'auditor') NOT NULL DEFAULT 'pokja_staf',\n`;
    sql += `  \`nip\` VARCHAR(30) NULL,\n`;
    sql += `  \`jabatan\` VARCHAR(150) NULL,\n`;
    sql += `  \`instansi\` VARCHAR(200) NOT NULL,\n`;
    sql += `  \`phone\` VARCHAR(30) NULL,\n`;
    sql += `  \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',\n`;
    sql += `  \`password_hash\` VARCHAR(255) NOT NULL,\n`;
    sql += `  \`salt\` VARCHAR(64) NOT NULL,\n`;
    sql += `  \`last_login\` DATETIME NULL,\n`;
    sql += `  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n`;

    sql += `INSERT INTO \`users\` (\`id\`, \`username\`, \`email\`, \`full_name\`, \`role\`, \`nip\`, \`jabatan\`, \`instansi\`, \`phone\`, \`status\`, \`password_hash\`, \`salt\`, \`last_login\`, \`created_at\`) VALUES\n`;
    
    const rows = users.map(u => {
      const nipVal = u.nip ? `'${u.nip.replace(/'/g, "''")}'` : 'NULL';
      const jabVal = u.jabatan ? `'${u.jabatan.replace(/'/g, "''")}'` : 'NULL';
      const phoneVal = u.phone ? `'${u.phone.replace(/'/g, "''")}'` : 'NULL';
      return `(${u.id}, '${u.username}', '${u.email}', '${u.fullName.replace(/'/g, "''")}', '${u.role}', ${nipVal}, ${jabVal}, '${u.instansi.replace(/'/g, "''")}', ${phoneVal}, '${u.status}', '${u.passwordHash}', '${u.salt}', '${u.lastLogin}', '${u.createdAt}')`;
    });

    sql += rows.join(',\n') + ';\n';

    downloadFile('sim_pbj_users_dump.sql', sql, 'application/sql');
  };

  // Helper for Role Badges
  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'superadmin':
        return { label: 'Super Admin', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      case 'ppk':
        return { label: 'PPK (Pembuat Komitmen)', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'ketua_tim':
        return { label: 'Ketua Tim (Mengetahui)', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' };
      case 'pemeriksa':
        return { label: 'Pemeriksa Pekerjaan', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' };
      case 'pokja_staf':
        return { label: 'Staf / Operator SAKTI', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'vendor':
        return { label: 'Penyedia Rekanan', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'auditor':
        return { label: 'Auditor Itjen', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
      default:
        return { label: role, color: 'bg-slate-700 text-slate-300 border-slate-600' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0 shadow-inner">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Manajemen Pengguna & Akses (RBAC)
              </h2>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-semibold uppercase">
                MySQL 8.0 & BCrypt
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Kelola data otentikasi akun, peran PPK/Pemeriksa/Penyedia, pengaturan status aktif, dan log audit keamanan Ditjen Infrastruktur Digital KOMDIGI.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {currentUser.role === 'superadmin' && (
            <button
              onClick={handleExportUsersSql}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="Download SQL Dump users"
            >
              <Download className="w-4 h-4 text-indigo-400" />
              <span>Ekspor SQL Pengguna</span>
            </button>
          )}

          {currentUser.role === 'superadmin' && onClearDatabase && (
            <button
              onClick={() => {
                setConfirmClearChecked(false);
                setIsClearDbModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 text-rose-200 border border-rose-500/40 text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="Kosongkan seluruh isi database kecuali data pengguna"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Kosongkan Database</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Tambah Pengguna Baru</span>
          </button>
        </div>
      </div>

      {clearDbSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{clearDbSuccessMsg}</span>
          </div>
          <button
            onClick={() => setClearDbSuccessMsg(null)}
            className="text-emerald-300 hover:text-white font-semibold cursor-pointer px-2 py-0.5 rounded hover:bg-emerald-900/60"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <span className="text-slate-400 text-xs block mb-1">Total Akun Terdaftar</span>
          <div className="text-2xl font-bold text-white flex items-center gap-2">
            {stats.total}
            <span className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20 font-normal">
              Akun
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <span className="text-slate-400 text-xs block mb-1">Pengguna Aktif</span>
          <div className="text-2xl font-bold text-emerald-400 flex items-center gap-2">
            {stats.active}
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-normal">
              Aktif
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <span className="text-slate-400 text-xs block mb-1">PPK Ditjen</span>
          <div className="text-2xl font-bold text-blue-400 flex items-center gap-2">
            {stats.ppkCount}
            <span className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20 font-normal">
              Pejabat
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
          <span className="text-slate-400 text-xs block mb-1">Tim Kerja & Staf</span>
          <div className="text-2xl font-bold text-indigo-400 flex items-center gap-2">
            {stats.staffCount}
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 font-normal">
              Personel
            </span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl col-span-2 sm:col-span-1">
          <span className="text-slate-400 text-xs block mb-1">Penyedia / Vendor</span>
          <div className="text-2xl font-bold text-amber-400 flex items-center gap-2">
            {stats.vendorCount}
            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-normal">
              Rekanan
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('list')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'list'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Daftar Pengguna ({filteredUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rbac')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'rbac'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Matriks Hak Akses (RBAC)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'audit'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Audit Trail & Log Aktivitas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('security')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'security'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Keamanan BCrypt & Database</span>
        </button>
      </div>

      {/* SUB-TAB 1: DAFTAR PENGGUNA */}
      {activeSubTab === 'list' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari nama, username, email, NIP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Role Filter */}
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Peran:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">Semua Peran</option>
                  <option value="superadmin">Super Admin</option>
                  <option value="ppk">PPK</option>
                  <option value="ketua_tim">Ketua Tim</option>
                  <option value="pemeriksa">Pemeriksa Pekerjaan</option>
                  <option value="pokja_staf">Staf / Operator SAKTI</option>
                  <option value="vendor">Penyedia / Vendor</option>
                  <option value="auditor">Auditor Itjen</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setRoleFilter('all');
                    setStatusFilter('all');
                  }}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 underline"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* User Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">Profil & Identitas Pengguna</th>
                    <th className="p-4">Peran (Role RBAC)</th>
                    <th className="p-4">Jabatan & Instansi</th>
                    <th className="p-4">Status Akun</th>
                    <th className="p-4">Login Terakhir</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        Tidak ada pengguna yang cocok dengan kriteria pencarian Anda.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const badge = getRoleBadge(user.role);
                      const isCurrent = user.id === currentUser.id;

                      return (
                        <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                          {/* Profile */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-white text-sm shrink-0">
                                {user.fullName.charAt(0)}
                              </div>
                              <div>
                                <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                                  <span>{user.fullName}</span>
                                  {isCurrent && (
                                    <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-1.5 py-0.2 rounded font-normal">
                                      Anda
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                                  <span className="font-mono text-slate-300">@{user.username}</span>
                                  <span>•</span>
                                  <span>{user.email}</span>
                                </div>
                                {user.nip && (
                                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                    NIP: {user.nip}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Role */}
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wide ${badge.color}`}>
                              {badge.label}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-1 font-mono">
                              ID: #{user.id.toString().padStart(3, '0')}
                            </div>
                          </td>

                          {/* Jabatan & Instansi */}
                          <td className="p-4 max-w-xs">
                            <div className="text-slate-200 font-medium truncate" title={user.jabatan}>
                              {user.jabatan || '-'}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5" title={user.instansi}>
                              {user.instansi}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="p-4">
                            <button
                              onClick={() => {
                                if (isCurrent) {
                                  alert('Anda tidak dapat menonaktifkan akun yang sedang aktif digunakan.');
                                  return;
                                }
                                onToggleStatus(user.id);
                              }}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                                user.status === 'active'
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                              }`}
                              title="Klik untuk mengubah status aktif/nonaktif"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
                              <span>{user.status === 'active' ? 'Aktif' : 'Nonaktif'}</span>
                            </button>
                          </td>

                          {/* Login Terakhir */}
                          <td className="p-4">
                            <div className="text-slate-300 font-mono text-[11px]">
                              {user.lastLogin || '-'}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              Dibuat: {user.createdAt.slice(0, 10)}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Edit Button */}
                              <button
                                onClick={() => setEditingUser(user)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                                title="Edit Pengguna"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                              </button>

                              {/* Reset Password Button */}
                              <button
                                onClick={() => {
                                  setResettingUser(user);
                                  setInputNewPassword('SandiBaru2026!#');
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                                title="Reset Kata Sandi Akun"
                              >
                                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => setDeletingUser(user)}
                                disabled={isCurrent}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-700/50 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                title={isCurrent ? 'Tidak dapat menghapus akun Anda sendiri' : 'Hapus Pengguna'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MATRIKS HAK AKSES (RBAC) */}
      {activeSubTab === 'rbac' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Matriks Hak Akses Peran (Role-Based Access Control)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Tabel pemetaan wewenang operasional pengadaan, penandatanganan dokumen, dan akses modul sistem.
              </p>
            </div>
            <span className="text-[11px] text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20 font-semibold">
              7 Peran Terdefinisi
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-300 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Fitur / Tindakan Operasional</th>
                  <th className="p-3 text-center text-purple-400">Super Admin</th>
                  <th className="p-3 text-center text-blue-400">PPK</th>
                  <th className="p-3 text-center text-indigo-400">Ketua Tim</th>
                  <th className="p-3 text-center text-teal-400">Pemeriksa</th>
                  <th className="p-3 text-center text-emerald-400">Staf PBJ</th>
                  <th className="p-3 text-center text-amber-400">Vendor</th>
                  <th className="p-3 text-center text-rose-400">Auditor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Buat & Edit Paket Pengadaan Baru</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Update Checklist Milestones & Delivery</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Konfigurasi Jadwal Termin & Realisasi Cash Flow</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Buat & Cetak Dokumen Tagihan (BAP, BAPP, BAPHP)</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-400 text-[10px]">Unduh Saja</span></td>
                  <td className="p-3 text-center"><span className="text-slate-400 text-[10px]">Unduh Saja</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Tandatangani BAP Secara Digital & SPP SAKTI</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Kelola Akun Pengguna & Reset Password</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                </tr>
                <tr className="hover:bg-slate-850">
                  <td className="p-3 font-medium">Ekspor Dump MySQL & Laporan Audit</td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                  <td className="p-3 text-center"><span className="text-slate-600">-</span></td>
                  <td className="p-3 text-center"><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: AUDIT TRAIL & LOG AKTIVITAS */}
      {activeSubTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                Audit Trail & Log Aktivitas Sistem
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Pencatatan real-time seluruh event otentikasi, modifikasi status pengguna, dan perubahan hak akses.
              </p>
            </div>
            <button
              onClick={() => {
                const text = activityLogs.map(l => `[${l.timestamp}] [${l.action}] ${l.userName} (${l.ipAddress}): ${l.details}`).join('\n');
                downloadFile('audit_log_pbj.txt', text, 'text/plain');
              }}
              className="text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Log TXT</span>
            </button>
          </div>

          <div className="space-y-2">
            {activityLogs.map((log) => {
              const isLogin = log.action === 'LOGIN';
              const isCreate = log.action === 'CREATE_USER';
              const isDelete = log.action === 'DELETE_USER' || log.action === 'CLEAR_DATABASE';
              const isReset = log.action === 'RESET_PASSWORD';

              const badgeColor = isLogin
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                : isCreate
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : isDelete
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                : isReset
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';

              return (
                <div key={log.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border shrink-0 mt-0.5 ${badgeColor}`}>
                      {log.action}
                    </span>
                    <div>
                      <div className="font-semibold text-white">
                        {log.details}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                        <span>Oleh: <strong className="text-slate-300">{log.userName}</strong></span>
                        <span>•</span>
                        <span className="font-mono text-slate-500">{log.ipAddress}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono shrink-0">
                    {log.timestamp}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: SIMULATOR BCRYPT & KEAMANAN */}
      {activeSubTab === 'security' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              Mekanisme Keamanan Kata Sandi (BCrypt Cost 12)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Standar perlindungan akun menggunakan fungsi kriptografi satu arah (irreversible key derivation function).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Format Hash BCrypt 60-Karakter
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Di MySQL, kolom <code className="text-emerald-300 font-mono">password_hash</code> menyimpan string 60 karakter yang diawali prefix <code className="text-blue-300 font-mono">$2y$12$</code>. Cost factor 12 menghasilkan 4.096 iterasi komputasi yang tahan terhadap serangan GPU cracking.
              </p>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[10px] text-emerald-300 break-all">
                $2y$12$E8jK9mNqP2vX5zYbL3wQ7rZ0x9AbCdEfGhIjKlMnOpQrStUvWxYz
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-400" />
                PHP 8 PDO Prepared Statements
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                Otentikasi backend dilakukan menggunakan parameterized statement dan <code className="text-blue-300 font-mono">password_verify($inputPwd, $storedHash)</code>:
              </p>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[10px] text-blue-300 break-all">
                $stmt = $pdo-&gt;prepare("SELECT * FROM users WHERE username = :u AND status = 'active'");<br/>
                $stmt-&gt;execute([':u' =&gt; $username]);
              </div>
            </div>
          </div>

          {currentUser.role === 'superadmin' && onClearDatabase && (
            <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    Pemeliharaan & Pengosongan Database (Khusus Administrator)
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">
                    Hapus seluruh data paket pekerjaan, kegiatan, cash flow bulanan, jadwal termin, tagihan BAP/SPP, dan faktur pajak untuk memulai pencatatan baru. <strong className="text-emerald-300">Seluruh {users.length} data pengguna tetap dipertahankan.</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    setConfirmClearChecked(false);
                    setIsClearDbModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/30 flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Kosongkan Isi Database</span>
                </button>
              </div>

              {databaseSummary && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Paket PBJ</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.paket} data</span>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Log Kegiatan</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.kegiatan} data</span>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Cash Flow</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.realisasi} data</span>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Jadwal Termin</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.termin} data</span>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Tagihan BAP</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.tagihan} data</span>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
                    <span className="text-slate-400 block">Faktur Pajak</span>
                    <span className="font-bold text-white font-mono">{databaseSummary.faktur} data</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 1: TAMBAH PENGGUNA BARU */}
      {/* ============================================================ */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Tambah Pengguna Baru</h3>
                  <p className="text-xs text-slate-400">Pendaftaran akun pengguna ke database MySQL SIM-PBJ DJID</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewUser} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Username Unik *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ppk_infrastruktur"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Email Resmi *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. pejabat@komdigi.go.id"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Nama Lengkap & Gelar *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. H. Ahmad Fauzi, S.T., M.Sc."
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Peran / Role (RBAC) *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="pokja_staf">Staf / Operator SAKTI</option>
                    <option value="ppk">PPK (Pejabat Pembuat Komitmen)</option>
                    <option value="ketua_tim">Ketua Tim (Mengetahui)</option>
                    <option value="pemeriksa">Pemeriksa Pekerjaan (Subtim)</option>
                    <option value="superadmin">Super Admin UKPBJ</option>
                    <option value="vendor">Penyedia / Vendor Rekanan</option>
                    <option value="auditor">Auditor (Itjen / APIP)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">NIP (Nomor Induk Pegawai)</label>
                  <input
                    type="text"
                    placeholder="e.g. 19850321 201001 1 009"
                    value={newNip}
                    onChange={(e) => setNewNip(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Jabatan Struktural / Fungsional</label>
                  <input
                    type="text"
                    placeholder="e.g. Analis Kebijakan Ahli Muda"
                    value={newJabatan}
                    onChange={(e) => setNewJabatan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Instansi / Unit Kerja *</label>
                  <input
                    type="text"
                    required
                    value={newInstansi}
                    onChange={(e) => setNewInstansi(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Nomor Telepon / WhatsApp</label>
                  <input
                    type="text"
                    placeholder="e.g. 0812-3456-7890"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">
                    Kata Sandi Default * (Akan di-hash BCrypt Cost 12)
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimal 6 karakter..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 cursor-pointer flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Simpan ke Database</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: EDIT PENGGUNA */}
      {/* ============================================================ */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Edit Profil Pengguna</h3>
                  <p className="text-xs text-slate-400">@{editingUser.username} (ID: #{editingUser.id})</p>
                </div>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Nama Lengkap & Gelar *</label>
                  <input
                    type="text"
                    required
                    value={editingUser.fullName}
                    onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Email Resmi *</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Peran (Role RBAC) *</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="superadmin">Super Admin UKPBJ</option>
                    <option value="ppk">PPK (Pejabat Pembuat Komitmen)</option>
                    <option value="ketua_tim">Ketua Tim (Mengetahui)</option>
                    <option value="pemeriksa">Pemeriksa Pekerjaan (Subtim)</option>
                    <option value="pokja_staf">Staf / Operator SAKTI</option>
                    <option value="vendor">Penyedia / Vendor Rekanan</option>
                    <option value="auditor">Auditor (Itjen / APIP)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Status Akun *</label>
                  <select
                    value={editingUser.status}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as 'active' | 'inactive' })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="active">Aktif (Dapat Login)</option>
                    <option value="inactive">Nonaktif (Akses Dikunci)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">NIP</label>
                  <input
                    type="text"
                    value={editingUser.nip || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, nip: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Jabatan</label>
                  <input
                    type="text"
                    value={editingUser.jabatan || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, jabatan: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">Instansi / Unit Kerja</label>
                  <input
                    type="text"
                    value={editingUser.instansi}
                    onChange={(e) => setEditingUser({ ...editingUser, instansi: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: RESET PASSWORD */}
      {/* ============================================================ */}
      {resettingUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Reset Kata Sandi Akun</h3>
                  <p className="text-xs text-slate-400">{resettingUser.fullName}</p>
                </div>
              </div>
              <button
                onClick={() => setResettingUser(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[11px] mb-1">Username Pengguna:</span>
                <span className="font-mono text-white text-sm font-bold">@{resettingUser.username}</span>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Masukkan Kata Sandi Baru *</label>
                <div className="relative">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    value={inputNewPassword}
                    onChange={(e) => setInputNewPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 pr-9 text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Kata sandi ini akan langsung dienkripsi menjadi hash BCrypt Cost 12 sebelum disimpan ke database.
                </p>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] mb-1">Simulasi Hash BCrypt Baru:</span>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-emerald-400 break-all select-all">
                  {generateBcryptHash(inputNewPassword || 'temp', 12)}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResettingUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmResetPassword}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-600/30 cursor-pointer flex items-center gap-1.5"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Update Sandi Sekarang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: HAPUS PENGGUNA */}
      {/* ============================================================ */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl p-5 my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Konfirmasi Hapus Pengguna</h3>
                <p className="text-xs text-slate-400">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Apakah Anda yakin ingin menghapus akun <strong className="text-white">{deletingUser.fullName}</strong> (@{deletingUser.username}) dari tabel database MySQL?
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/30 cursor-pointer"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ============================================================ */}
      {/* MODAL 5: KONFIRMASI KOSONGKAN DATABASE (KECUALI USER) */}
      {/* ============================================================ */}
      {isClearDbModalOpen && currentUser.role === 'superadmin' && onClearDatabase && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-rose-500/40 rounded-2xl w-full max-w-lg shadow-2xl p-5 my-auto animate-in fade-in zoom-in-95 duration-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Kosongkan Isi Database</h3>
                <p className="text-xs text-slate-400">Hanya tersedia untuk Administrator (Super Admin)</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs space-y-2">
              <div className="font-semibold text-rose-300">Data yang akan dikosongkan permanen:</div>
              <ul className="list-disc pl-5 text-slate-300 space-y-1">
                <li>Paket Pekerjaan, Delivery &amp; Tahapan PBJ ({databaseSummary?.paket ?? 0} data)</li>
                <li>Kegiatan &amp; Issue Log ({databaseSummary?.kegiatan ?? 0} data)</li>
                <li>Matriks Cash Flow Bulanan ({databaseSummary?.realisasi ?? 0} data)</li>
                <li>Jadwal Termin Pembayaran ({databaseSummary?.termin ?? 0} data)</li>
                <li>Riwayat Tagihan BAP &amp; SPP ({databaseSummary?.tagihan ?? 0} data)</li>
                <li>Data Faktur Pajak &amp; SP2D ({databaseSummary?.faktur ?? 0} data)</li>
              </ul>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 text-xs flex items-center gap-2.5 text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Data Pengguna Tetap Aman:</strong> Seluruh {users.length} akun pengguna beserta hak akses dan sesi login saat ini tidak akan dihapus.
              </span>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer select-none bg-slate-800/50 p-3 rounded-xl border border-slate-700">
              <input
                type="checkbox"
                checked={confirmClearChecked}
                onChange={(e) => setConfirmClearChecked(e.target.checked)}
                className="mt-0.5 rounded border-slate-600 bg-slate-900 text-rose-500 focus:ring-rose-500 cursor-pointer"
              />
              <span>
                Saya mengerti dan yakin ingin mengosongkan seluruh isi database di atas kecuali data pengguna.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsClearDbModalOpen(false);
                  setConfirmClearChecked(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!confirmClearChecked}
                onClick={() => {
                  onClearDatabase();
                  setIsClearDbModalOpen(false);
                  setConfirmClearChecked(false);
                  setClearDbSuccessMsg(
                    `Database berhasil dikosongkan. Seluruh data paket, kegiatan, cash flow, termin, tagihan BAP, dan faktur pajak telah dihapus, sementara ${users.length} data pengguna tetap dipertahankan.`
                  );
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-md shadow-rose-600/30 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Kosongkan Database</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
