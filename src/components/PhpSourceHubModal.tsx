import React, { useState } from 'react';
import { 
  X, 
  Code2, 
  Copy, 
  Check, 
  Download, 
  Database, 
  FileCode, 
  Terminal, 
  FolderDown,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { PHP_MYSQL_FILES, CodeFile } from '../data/phpCodeTemplates';
import { PaketPekerjaan, KegiatanLog, JadwalTermin, RealisasiBulanan, UserAccount } from '../types';
import { downloadFile } from '../utils/formatters';

interface PhpSourceHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  paketList: PaketPekerjaan[];
  kegiatanList: KegiatanLog[];
  terminList: JadwalTermin[];
  realisasiList: RealisasiBulanan[];
  userList: UserAccount[];
}

export const PhpSourceHubModal: React.FC<PhpSourceHubModalProps> = ({
  isOpen,
  onClose,
  paketList,
  kegiatanList,
  terminList,
  realisasiList,
  userList
}) => {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentFile: CodeFile = PHP_MYSQL_FILES[selectedFileIndex] || PHP_MYSQL_FILES[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingleFile = (file: CodeFile) => {
    const filename = file.name.split('/').pop() || file.name;
    const mime = file.language === 'sql' ? 'application/sql' : 'text/plain';
    downloadFile(file.content, filename, mime);
  };

  // Generate dynamic live SQL dump with all currently modified packages
  const handleDownloadLiveSqlDump = () => {
    let sql = `-- ========================================================\n`;
    sql += `-- DUMP DATA AKTIF SIM-PBJ (MySQL 8.0+)\n`;
    sql += `-- Generated on: ${new Date().toISOString()}\n`;
    sql += `-- ========================================================\n\n`;
    sql += `USE \`sim_pbj_db\`;\n\n`;

    // Users
    sql += `-- 1. Data Pengguna (Users)\n`;
    sql += `TRUNCATE TABLE \`users\`;\n`;
    sql += `INSERT INTO \`users\` (\`id\`, \`username\`, \`email\`, \`password_hash\`, \`full_name\`, \`nip\`, \`instansi\`, \`role\`, \`phone\`, \`status\`) VALUES\n`;
    const userRows = userList.map(u => 
      `(${u.id}, '${u.username}', '${u.email}', '${u.passwordHash}', '${u.fullName}', ${u.nip ? `'${u.nip}'` : 'NULL'}, '${u.instansi}', '${u.role}', ${u.phone ? `'${u.phone}'` : 'NULL'}, '${u.status}')`
    ).join(',\n');
    sql += userRows + ';\n\n';

    // Paket
    sql += `-- 2. Data Paket Pengadaan\n`;
    sql += `TRUNCATE TABLE \`tahapan_pbj\`;\n`;
    sql += `TRUNCATE TABLE \`paket_pekerjaan\`;\n`;
    sql += `INSERT INTO \`paket_pekerjaan\` (\`id\`, \`kode_paket\`, \`kode_rup\`, \`nama_paket\`, \`vendor\`, \`metode\`, \`kategori\`, \`nilai_rp\`, \`realisasi_rp\`, \`status\`, \`nomor_kontrak\`, \`tgl_kontrak\`, \`tgl_berakhir\`, \`status_pelaksanaan\`, \`dokumen_persiapan\`, \`surat_pesanan\`, \`kom\`, \`aktivasi\`, \`preventive_maintenance\`, \`sharing_session\`, \`dokumen_akhir\`, \`bast_pembayaran\`, \`spp_sakti\`, \`spp_sakti_no\`) VALUES\n`;
    const paketRows = paketList.map((p, idx) => {
      const d = p.delivery;
      return `(${idx + 1}, '${p.id}', '${p.kodeRup || ''}', '${p.namaPaket.replace(/'/g, "''")}', '${p.vendor.replace(/'/g, "''")}', '${p.metode}', '${p.kategori}', ${p.nilaiRp}, ${p.realisasiRp}, '${p.status}', '${p.nomorKontrak || ''}', '${d.tglKontrak}', '${d.tglBerakhir}', '${d.pelaksanaanStatus}', ${d.dokumenPersiapan ? 1 : 0}, ${d.suratPesanan ? 1 : 0}, ${d.kom ? 1 : 0}, ${d.aktivasi ? 1 : 0}, ${d.preventiveMaintenance ? 1 : 0}, ${d.sharingSession ? 1 : 0}, ${d.dokumenAkhir ? 1 : 0}, ${d.bastPembayaran ? 1 : 0}, ${d.sppSakti ? 1 : 0}, '${d.sppSaktiNo || ''}')`;
    }).join(',\n');
    sql += paketRows + ';\n\n';

    downloadFile(sql, `sim_pbj_live_dump_${new Date().toISOString().slice(0, 10)}.sql`, 'application/sql');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/40 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Paket Source Code: HTML5, PHP 8 & MySQL Database
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30">
                  Production Ready
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Arsitektur kode native PHP dengan PDO Prepared Statements, Session Protection, dan Skema MySQL lengkap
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

        {/* Action Toolbar */}
        <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {PHP_MYSQL_FILES.map((file, idx) => (
              <button
                key={file.path}
                onClick={() => setSelectedFileIndex(idx)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  selectedFileIndex === idx
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/40'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {file.language === 'sql' ? (
                  <Database className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <FileCode className="w-3.5 h-3.5 text-blue-400" />
                )}
                <span>{file.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadLiveSqlDump}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shadow-sm shadow-emerald-600/30 transition-all"
              title="Download Data Saat Ini sebagai SQL Dump Siap Pakai di MySQL"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Ekspor Live SQL Dump</span>
            </button>
            <button
              onClick={() => handleDownloadSingleFile(currentFile)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Download File</span>
            </button>
            <button
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer shadow-sm shadow-blue-600/30 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Salin Kode'}</span>
            </button>
          </div>
        </div>

        {/* File Description */}
        <div className="px-5 py-2.5 bg-slate-800/40 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <span className="font-mono text-blue-300 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-slate-400" />
            {currentFile.path}
          </span>
          <span className="text-slate-400 text-[11px]">
            {currentFile.description}
          </span>
        </div>

        {/* Code Viewer */}
        <div className="p-4 bg-slate-950 font-mono text-xs overflow-x-auto max-h-[55vh] text-slate-200 leading-relaxed select-all">
          <pre className="whitespace-pre">
            <code>{currentFile.content}</code>
          </pre>
        </div>

        {/* Deployment Instructions Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Petunjuk Deploy: Import <code className="text-blue-300">database.sql</code> ke MySQL/phpMyAdmin, sesuaikan kredensial di <code className="text-blue-300">config/database.php</code>, dan jalankan di Apache/Nginx.
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer shrink-0 self-end sm:self-auto"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
