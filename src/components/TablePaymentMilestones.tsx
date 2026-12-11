import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Download, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileCheck,
  Calendar,
  Trash2
} from 'lucide-react';
import { JadwalTermin } from '../types';
import { formatRupiah, formatDateIndo, downloadFile, generateCsvData } from '../utils/formatters';

interface TablePaymentMilestonesProps {
  terminList: JadwalTermin[];
  onOpenAddModal: () => void;
  onUpdateStatus: (id: string, newStatus: JadwalTermin['statusPembayaran']) => void;
  onDeleteTermin: (id: string) => void;
}

export const TablePaymentMilestones: React.FC<TablePaymentMilestonesProps> = ({
  terminList,
  onOpenAddModal,
  onUpdateStatus,
  onDeleteTermin
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = terminList.filter((t) => {
    const matchesSearch =
      t.perusahaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.pekerjaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.termin.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && t.statusPembayaran === statusFilter;
  });

  const totalNilaiFiltered = filtered.reduce((acc, curr) => acc + curr.nilaiRp, 0);

  const handleExportCsv = () => {
    const exportData = filtered.map(t => ({
      'Perusahaan': t.perusahaan,
      'Termin': t.termin,
      'Tanggal Jadwal': t.tanggalJadwal,
      'Nilai (Rp)': t.nilaiRp,
      'Pekerjaan': t.pekerjaan,
      'Status Pembayaran': t.statusPembayaran,
      'Persentase': `${t.persentase}%`
    }));
    const csv = generateCsvData(exportData);
    downloadFile(csv, `Jadwal_Termin_Pembayaran_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-8">
      {/* Title & Toolbar */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
            <h2 className="text-base font-bold text-white tracking-wide">
              Tabel 5: Jadwal Termin Pembayaran Vendor
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Rincian tahapan termin pembayaran vendor: Uang Muka, Progress Fisik / UAT, dan Pelunasan BAST
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari perusahaan atau termin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/90 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 w-44 sm:w-52"
            />
          </div>

          {/* Filter Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">Semua Status Termin</option>
            <option value="Lunas">Lunas</option>
            <option value="SPP SAKTI Terbit">SPP SAKTI Terbit</option>
            <option value="Proses BAST">Proses BAST</option>
            <option value="Menunggu Jadwal">Menunggu Jadwal</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span>CSV</span>
          </button>

          {/* Tambah Termin */}
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold cursor-pointer shadow-md shadow-purple-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Jadwal Termin</span>
          </button>
        </div>
      </div>

      {/* The Exact Table with Screenshot Headers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Table 5 Header from screenshot: Perusahaan | Termin | Tanggal Jadwal | Nilai (Rp) | Pekerjaan */}
            <tr className="border-b border-slate-700">
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-1/5 min-w-[170px]">
                Perusahaan
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-1/6 min-w-[160px]">
                Termin
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center w-1/8 min-w-[120px]">
                Tanggal Jadwal
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-1/6 min-w-[150px]">
                Nilai (Rp)
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold text-center min-w-[240px]">
                Pekerjaan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-sans">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500">
                  Tidak ada data jadwal termin pembayaran yang sesuai
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                return (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-800/60 transition-colors ${idx % 2 === 1 ? 'bg-slate-900/40' : 'bg-slate-950/20'}`}
                  >
                    {/* Perusahaan */}
                    <td className="px-4 py-3 font-semibold text-slate-200 border-r border-slate-800/80">
                      <div>{item.perusahaan}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {item.id}</div>
                    </td>

                    {/* Termin */}
                    <td className="px-4 py-3 border-r border-slate-800/80">
                      <div className="font-medium text-purple-300">{item.termin}</div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <select
                          value={item.statusPembayaran}
                          onChange={(e) => onUpdateStatus(item.id, e.target.value as JadwalTermin['statusPembayaran'])}
                          className={`text-[10px] font-semibold rounded px-2 py-0.5 border cursor-pointer focus:outline-none ${
                            item.statusPembayaran === 'Lunas'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : item.statusPembayaran === 'SPP SAKTI Terbit'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : item.statusPembayaran === 'Proses BAST'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          <option value="Menunggu Jadwal">Menunggu Jadwal</option>
                          <option value="Proses BAST">Proses BAST</option>
                          <option value="SPP SAKTI Terbit">SPP SAKTI Terbit</option>
                          <option value="Lunas">Lunas (SP2D Cair)</option>
                        </select>
                      </div>
                    </td>

                    {/* Tanggal Jadwal */}
                    <td className="px-3 py-3 text-center text-slate-300 border-r border-slate-800/80 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 font-mono text-xs">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        <span>{formatDateIndo(item.tanggalJadwal)}</span>
                      </div>
                    </td>

                    {/* Nilai (Rp) */}
                    <td className="px-4 py-3 text-right font-mono font-bold text-amber-300 border-r border-slate-800/80 whitespace-nowrap">
                      <div>{formatRupiah(item.nilaiRp)}</div>
                      <div className="text-[10px] font-normal text-slate-400">Porsi: {item.persentase}% Pagu</div>
                    </td>

                    {/* Pekerjaan */}
                    <td className="px-4 py-3 text-slate-200">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs text-blue-300 font-medium">
                          {item.pekerjaan}
                        </div>
                        <button
                          onClick={() => onDeleteTermin(item.id)}
                          className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 opacity-60 hover:opacity-100 transition-opacity"
                          title="Hapus Jadwal Termin"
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

      <div className="p-3 bg-slate-950/40 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span>Setiap termin disinkronkan dengan penerbitan BAST dan SPM/SPP SAKTI.</span>
        <span>Total Nilai Termin: <b className="text-amber-400 font-mono">{formatRupiah(totalNilaiFiltered)}</b></span>
      </div>
    </div>
  );
};
