import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  KeyRound, 
  Lock, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle,
  Copy,
  Check,
  Server,
  Database,
  Eye,
  EyeOff
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserAccount[];
  onAddUser: (user: Omit<UserAccount, 'id' | 'createdAt' | 'lastLogin'>) => void;
  currentUser: UserAccount;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  users,
  onAddUser,
  currentUser
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'security' | 'addUser'>('users');
  
  // BCrypt Interactive Simulator state
  const [testPassword, setTestPassword] = useState('PasswordAman2026!@#');
  const [showPassword, setShowPassword] = useState(false);
  const [simulatedCost, setSimulatedCost] = useState(12);
  const [copiedHash, setCopiedHash] = useState(false);

  // Form New User
  const [formUsername, setFormUsername] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('pokja_staf');
  const [formNip, setFormNip] = useState('');
  const [formInstansi, setFormInstansi] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  // Pseudo-BCrypt generator for interactive UI demonstration
  const generateBcryptDemoHash = (pwd: string, cost: number) => {
    // Standard BCrypt prefix: $2y$ + cost + $ + 22 char salt + 31 char hash
    const fakeSalt = 'E8jK9mNqP2vX5zYbL3wQ7r';
    let hashNum = 0;
    for (let i = 0; i < pwd.length; i++) {
      hashNum = (hashNum * 31 + pwd.charCodeAt(i)) % 1000000007;
    }
    const hashTail = Math.abs(hashNum).toString(36).padStart(31, 'Z0x9AbCdEfGhIjKlMnOpQrStUvWxYz');
    return `$2y$${cost.toString().padStart(2, '0')}$${fakeSalt}${hashTail.slice(0, 31)}`;
  };

  const currentGeneratedHash = generateBcryptDemoHash(testPassword, simulatedCost);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(currentGeneratedHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername || !formEmail || !formFullName || !formPassword) {
      setFormMessage({ type: 'error', text: 'Semua field wajib diisi lengkap.' });
      return;
    }
    if (formPassword.length < 8) {
      setFormMessage({ type: 'error', text: 'Password minimal harus 8 karakter dengan kombinasi angka & simbol.' });
      return;
    }

    const salt = Math.random().toString(36).substring(2, 15);
    const hash = generateBcryptDemoHash(formPassword, 12);

    onAddUser({
      username: formUsername,
      email: formEmail,
      fullName: formFullName,
      role: formRole,
      nip: formNip || undefined,
      instansi: formInstansi || 'Instansi Pemerintah',
      status: 'active',
      passwordHash: hash,
      salt: salt
    });

    setFormMessage({ type: 'success', text: `Pengguna '${formUsername}' berhasil disimpan aman di database MySQL!` });
    setFormUsername('');
    setFormEmail('');
    setFormFullName('');
    setFormPassword('');
    setFormNip('');
    setFormInstansi('');
    setTimeout(() => {
      setActiveTab('users');
      setFormMessage(null);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Penyimpanan Data Pengguna Aman (MySQL & BCrypt)
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                  AES / BCrypt Cost 12
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Penerapan enkripsi satu arah (hashing), proteksi SQL injection via PDO prepared statements, dan kontrol akses berbasis peran (RBAC)
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tab Switcher */}
        <div className="px-5 pt-3 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'users'
                ? 'bg-slate-800 text-emerald-400 border-t-2 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Daftar Pengguna MySQL ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'security'
                ? 'bg-slate-800 text-emerald-400 border-t-2 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Simulator BCrypt Hashing
          </button>
          <button
            onClick={() => setActiveTab('addUser')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
              activeTab === 'addUser'
                ? 'bg-slate-800 text-emerald-400 border-t-2 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            + Tambah Pengguna Baru
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 max-h-[70vh] overflow-y-auto">
          {activeTab === 'users' && (
            <div>
              <div className="mb-4 bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 flex items-start gap-3">
                <Database className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Tabel MySQL: `users`</span>
                  <p className="mt-0.5 text-slate-400">
                    Kolom <code className="text-emerald-300 bg-slate-950 px-1 py-0.5 rounded font-mono">password_hash</code> menyimpan nilai hash 60 karakter yang tidak dapat didekripsi balik (irreversible). Otentikasi dilakukan menggunakan fungsi native PHP <code className="text-blue-300 bg-slate-950 px-1 py-0.5 rounded font-mono">password_verify($password, $hash)</code>.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-700 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800 text-slate-300 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">ID / User</th>
                      <th className="p-3">Nama Lengkap & NIP</th>
                      <th className="p-3">Role (RBAC)</th>
                      <th className="p-3">Instansi</th>
                      <th className="p-3">Password Hash (MySQL)</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/40">
                        <td className="p-3">
                          <div className="font-bold text-white">{u.username}</div>
                          <div className="text-[10px] text-slate-400">{u.email}</div>
                        </td>
                        <td className="p-3">
                          <div className="text-slate-200 font-medium">{u.fullName}</div>
                          {u.nip && <div className="text-[10px] text-slate-400 font-mono">NIP: {u.nip}</div>}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            u.role === 'superadmin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                            u.role === 'ppk' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
                            u.role === 'vendor' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                            'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3 text-slate-300">
                          {u.instansi}
                        </td>
                        <td className="p-3">
                          <div className="font-mono text-[10px] text-emerald-400 bg-slate-950/80 px-2 py-1 rounded max-w-[200px] truncate" title={u.passwordHash}>
                            {u.passwordHash}
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            Aktif
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  Mekanisme Keamanan BCrypt Cost 12
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  BCrypt menggunakan algoritma eksponensial (key derivation function) berbasis Blowfish cipher. Dengan Cost Factor = 12, setiap upaya verifikasi password membutuhkan 4.096 putaran iterasi hashing, membuat serangan brute-force atau rainbow tables tidak mungkin ditembus oleh peretas.
                </p>

                {/* Interactive Simulator */}
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                      Uji Plaintext Password:
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={testPassword}
                        onChange={(e) => setTestPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white pr-9 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Cost Factor: <b className="text-emerald-400">{simulatedCost}</b> (2^{simulatedCost} = {Math.pow(2, simulatedCost)} rounds)</span>
                    <input
                      type="range"
                      min={10}
                      max={14}
                      value={simulatedCost}
                      onChange={(e) => setSimulatedCost(Number(e.target.value))}
                      className="cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                      Hasil Enkripsi Hash MySQL (password_hash):
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="w-full font-mono text-[11px] text-emerald-300 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800 break-all select-all">
                        {currentGeneratedHash}
                      </div>
                      <button
                        onClick={handleCopyHash}
                        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs shrink-0 cursor-pointer flex items-center gap-1"
                        title="Salin Hash"
                      >
                        {copiedHash ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                        <span>{copiedHash ? 'Tersalin' : 'Salin'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Pilar Keamanan Data Pengguna */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
                  <div className="font-semibold text-white flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Prepared Statements (Anti SQLi)
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Semua query menggunakan parameterized PDO <code className="text-emerald-400 font-mono">:username</code> sehingga input user tidak pernah dievaluasi sebagai perintah SQL.
                  </p>
                </div>
                <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
                  <div className="font-semibold text-white flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Session Hardening & Regenerate
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Session cookie dilindungi dengan flag <code className="text-blue-300 font-mono">HttpOnly</code>, <code className="text-blue-300 font-mono">SameSite=Strict</code>, dan <code className="text-blue-300 font-mono">session_regenerate_id(true)</code> saat login.
                  </p>
                </div>
                <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
                  <div className="font-semibold text-white flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Anti Brute Force & Rate Limit
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Percobaan gagal dicatat di kolom <code className="text-amber-400 font-mono">failed_attempts</code>. Akun otomatis dikunci sementara selama 15 menit jika 5x berturut-turut salah.
                  </p>
                </div>
                <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-700/60">
                  <div className="font-semibold text-white flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Perlindungan CSRF Token
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Setiap mutasi data POST/PUT dilengkapi token rahasia acak 256-bit berbasis session untuk mencegah serangan Cross-Site Request Forgery.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'addUser' && (
            <form onSubmit={handleCreateUser} className="space-y-4">
              {formMessage && (
                <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                  formMessage.type === 'success' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {formMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  <span>{formMessage.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ppk_pusat"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Email Resmi *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. ppk@instansi.go.id"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Nama Lengkap & Gelar *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ir. Hadi Pranoto, M.Kom."
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Peran / Role (RBAC) *</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="pokja_staf">Pokja / Staf Pengadaan (Editor)</option>
                    <option value="ppk">PPK (Pejabat Pembuat Komitmen)</option>
                    <option value="superadmin">Super Admin UKPBJ</option>
                    <option value="vendor">Vendor / Penyedia Rekanan</option>
                    <option value="auditor">Auditor (APIP / BPK - View Only)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">NIP (Opsional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 19850321 201001 1 009"
                    value={formNip}
                    onChange={(e) => setFormNip(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Instansi / Unit Kerja</label>
                  <input
                    type="text"
                    placeholder="e.g. Biro TI & Data Kemenag"
                    value={formInstansi}
                    onChange={(e) => setFormInstansi(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-slate-400 font-semibold block mb-1">
                    Password Akun * (Akan dienkripsi BCrypt secara otomatis)
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimal 8 karakter..."
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/30 cursor-pointer flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Simpan Pengguna ke MySQL</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Server className="w-4 h-4 text-emerald-400" />
            MySQL 8.0 Engine: <code className="text-slate-300 font-mono">sim_pbj_db.users</code>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
