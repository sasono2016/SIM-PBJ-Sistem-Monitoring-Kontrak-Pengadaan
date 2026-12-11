import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Download, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  Trash2, 
  Edit2 
} from 'lucide-react';
import { KegiatanLog } from '../types';
import { formatDateIndo, downloadFile, generateCsvData } from '../utils/formatters';

interface TableActivityLogProps {
  kegiatanList: KegiatanLog[];
  onOpenAddModal: () => void;
  onDeleteKegiatan: (id: string) => void;
  onEditKegiatan: (kegiatan: KegiatanLog) => void;
}

export const TableActivityLog: React.FC<TableActivityLogProps> = ({
  kegiatanList,
  onOpenAddModal,
  onDeleteKegiatan,
  onEditKegiatan
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = kegiatanList.filter((k) => {
    const matchesSearch =
      k.namaPaket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.kegiatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.keterangan.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && k.status === statusFilter;
  });

  const handleExportCsv = () => {
    const exportData = filtered.map(k => ({
      'Paket / Pekerjaan': k.namaPaket,
      'Vendor': k.vendor,
      'Kegiatan': k.kegiatan,
      'Status': k.status,
      'Keterangan': k.keterangan,
      'Tanggal': k.tanggal,
      'PIC': k.pic
    }));
    const csv = generateCsvData(exportData);
    downloadFile(csv, `Monitoring_Kegiatan_Proyek_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-8">
      {/* Title & Toolbar */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
            <h2 className="text-base font-bold text-white tracking-wide">
              Tabel 3: Monitoring Kegiatan Proyek & Catatan Lapangan
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Log agenda harian/mingguan: KoM, aktivasi, pelatihan, UAT, rapat koordinasi dan tindak lanjut kendala
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari kegiatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/90 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-44 sm:w-52"
            />
          </div>

          {/* Filter Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">Semua Status</option>
            <option value="Selesai">Selesai</option>
            <option value="Sedang Berjalan">Sedang Berjalan</option>
            <option value="Terjadwal">Terjadwal</option>
            <option value="Terkendala">Terkendala</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>CSV</span>
          </button>

          {/* Add Activity */}
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer shadow-md shadow-cyan-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Catat Kegiatan</span>
          </button>
        </div>
      </div>

      {/* The Exact Table with Screenshot Headers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Table 3 Header from screenshot */}
            <tr className="border-b border-slate-700">
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-1/5 min-w-[200px]">
                Paket / Pekerjaan
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-1/6 min-w-[150px]">
                Vendor
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold border-r border-[#265d9e] text-center w-2/5 min-w-[280px]">
                Kegiatan
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center w-1/8 min-w-[120px]">
                Status
              </th>
              <th className="bg-[#1b4478] text-white px-4 py-3 font-bold text-center min-w-[220px]">
                Keterangan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-sans">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500">
                  Belum ada log kegiatan proyek yang tercatat
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                return (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-800/60 transition-colors ${idx % 2 === 1 ? 'bg-slate-900/40' : 'bg-slate-950/20'}`}
                  >
                    {/* Paket / Pekerjaan */}
                    <td className="px-4 py-3 border-r border-slate-800/80 align-top">
                      <div className="font-semibold text-blue-300">
                        {item.namaPaket}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-1">
                        ID: {item.paketId}
                      </div>
                    </td>

                    {/* Vendor */}
                    <td className="px-4 py-3 text-slate-200 border-r border-slate-800/80 font-medium align-top">
                      {item.vendor}
                    </td>

                    {/* Kegiatan */}
                    <td className="px-4 py-3 border-r border-slate-800/80 align-top">
                      <div className="text-slate-100 font-medium">
                        {item.kegiatan}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formatDateIndo(item.tanggal)}
                        </span>
                        {item.pic && (
                          <span className="text-cyan-400">
                            PIC: {item.pic}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3 text-center border-r border-slate-800/80 align-top">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        item.status === 'Selesai'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : item.status === 'Sedang Berjalan'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : item.status === 'Terkendala'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {item.status === 'Selesai' && <CheckCircle2 className="w-3 h-3" />}
                        {item.status === 'Sedang Berjalan' && <Clock className="w-3 h-3" />}
                        {item.status === 'Terkendala' && <AlertTriangle className="w-3 h-3" />}
                        <span>{item.status}</span>
                      </span>
                    </td>

                    {/* Keterangan */}
                    <td className="px-4 py-3 text-slate-300 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs leading-relaxed text-slate-300">
                          {item.keterangan || '-'}
                        </p>
                        <div className="flex items-center gap-1 shrink-0 opacity-70 hover:opacity-100">
                          <button
                            onClick={() => onEditKegiatan(item)}
                            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                            title="Edit Catatan"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteKegiatan(item.id)}
                            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400"
                            title="Hapus Catatan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
        <span>Menampilkan log kegiatan terkini dan isu operasional paket.</span>
        <span>Total Log Kegiatan: <b className="text-cyan-400">{kegiatanList.length}</b></span>
      </div>
    </div>
  );
};
