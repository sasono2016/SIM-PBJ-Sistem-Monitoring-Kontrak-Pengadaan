import React, { useState } from 'react';
import { 
  FileText, 
  Check, 
  X, 
  Edit3, 
  Calendar, 
  Search, 
  Download, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { PaketPekerjaan, TahapanDelivery } from '../types';
import { formatDateIndo, downloadFile, generateCsvData } from '../utils/formatters';

interface TableContractDeliveryProps {
  paketList: PaketPekerjaan[];
  onUpdateDelivery: (paketId: string, updatedDelivery: TahapanDelivery) => void;
  onEditPaket: (paket: PaketPekerjaan) => void;
}

export const TableContractDelivery: React.FC<TableContractDeliveryProps> = ({
  paketList,
  onUpdateDelivery,
  onEditPaket
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = paketList.filter((p) => {
    const matchesSearch = 
      p.namaPaket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.nomorKontrak && p.nomorKontrak.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && p.delivery.pelaksanaanStatus === statusFilter;
  });

  const handleToggle = (
    paketId: string, 
    key: keyof Omit<TahapanDelivery, 'tglKontrak' | 'tglBerakhir' | 'pelaksanaanStatus' | 'sppSaktiNo'>
  ) => {
    const paket = paketList.find(p => p.id === paketId);
    if (!paket) return;
    const current = paket.delivery[key] as boolean;
    const updated: TahapanDelivery = {
      ...paket.delivery,
      [key]: !current
    };
    onUpdateDelivery(paketId, updated);
  };

  const handleExportCsv = () => {
    const exportData = filtered.map(p => ({
      'Paket / Pekerjaan': p.namaPaket,
      'Vendor': p.vendor,
      'Dokumen Persiapan': p.delivery.dokumenPersiapan ? 'Ya' : 'Tidak',
      'Surat Pesanan': p.delivery.suratPesanan ? 'Ya' : 'Tidak',
      'Tgl Kontrak': p.delivery.tglKontrak,
      'Tgl Berakhir': p.delivery.tglBerakhir,
      'Pelaksanaan': p.delivery.pelaksanaanStatus,
      'KoM': p.delivery.kom ? 'Ya' : 'Tidak',
      'Aktivasi / Implementasi': p.delivery.aktivasi ? 'Ya' : 'Tidak',
      'Preventive Maintenance': p.delivery.preventiveMaintenance ? 'Ya' : 'Tidak',
      'Sharing Session': p.delivery.sharingSession ? 'Ya' : 'Tidak',
      'Dokumen Akhir': p.delivery.dokumenAkhir ? 'Ya' : 'Tidak',
      'BAST / Pembayaran': p.delivery.bastPembayaran ? 'Ya' : 'Tidak',
      'SPP SAKTI': p.delivery.sppSakti ? (p.delivery.sppSaktiNo || 'Ya') : 'Belum'
    }));
    const csv = generateCsvData(exportData);
    downloadFile(csv, `Monitoring_Delivery_Kontrak_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-8">
      {/* Table Title & Action Bar */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <h2 className="text-base font-bold text-white tracking-wide">
              Tabel 1: Monitoring Tahapan Pelaksanaan & Kontrak Delivery
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Pelacakan dokumen kontrak, milestone teknis (KoM, Aktivasi, Maint, Sharing Session), BAST, dan integrasi SPP SAKTI Kemenkeu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari paket atau vendor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/90 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 w-48 sm:w-56"
            />
          </div>

          {/* Filter Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">Semua Pelaksanaan</option>
            <option value="On Track">On Track</option>
            <option value="Selesai">Selesai</option>
            <option value="Belum Mulai">Belum Mulai</option>
            <option value="Kritis">Kritis</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* The Exact Table with Screenshot Headers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Headers reproducing the image: Navy section on left, Deep teal section on right */}
            <tr className="border-b border-slate-700">
              {/* Left group - Navy blue gradient */}
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[200px]">
                Paket / Pekerjaan
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[150px]">
                Vendor
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[110px]">
                Dokumen Persiapan
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[120px]">
                Surat Pesanan (Kontrak)
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[95px]">
                Tgl Kontrak
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[95px]">
                Tgl Berakhir
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[110px]">
                Pelaksanaan
              </th>

              {/* Right group - Teal/Dark green gradient matching screenshot */}
              <th className="bg-[#1a4a45] text-white px-2 py-3 font-bold border-r border-[#22635d] text-center min-w-[65px]">
                KoM
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold border-r border-[#22635d] text-center min-w-[120px]">
                Aktivasi / Implementasi
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold border-r border-[#22635d] text-center min-w-[125px]">
                Preventive Maintenance
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold border-r border-[#22635d] text-center min-w-[100px]">
                Sharing Session
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold border-r border-[#22635d] text-center min-w-[105px]">
                Dokumen Akhir
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold border-r border-[#22635d] text-center min-w-[115px]">
                BAST / Pembayaran
              </th>
              <th className="bg-[#1a4a45] text-white px-2.5 py-3 font-bold text-center min-w-[110px]">
                SPP SAKTI
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-sans">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={14} className="text-center py-8 text-slate-500">
                  Tidak ada data paket pengadaan yang sesuai filter
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const d = item.delivery;
                return (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-800/60 transition-colors ${idx % 2 === 1 ? 'bg-slate-900/40' : 'bg-slate-950/20'}`}
                  >
                    {/* Paket / Pekerjaan */}
                    <td className="px-3 py-3 border-r border-slate-800/80">
                      <div className="font-semibold text-blue-300 hover:text-blue-200 cursor-pointer flex items-center justify-between group" onClick={() => onEditPaket(item)}>
                        <span>{item.namaPaket}</span>
                        <Edit3 className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity ml-1 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono text-slate-400">{item.id}</span>
                        {item.nomorKontrak && (
                          <span className="text-[10px] text-slate-400 truncate max-w-[160px]" title={item.nomorKontrak}>
                            • {item.nomorKontrak}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Vendor */}
                    <td className="px-3 py-3 font-medium text-slate-200 border-r border-slate-800/80">
                      {item.vendor}
                    </td>

                    {/* Dokumen Persiapan */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'dokumenPersiapan')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.dokumenPersiapan 
                            ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 ring-1 ring-emerald-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Klik untuk ubah status Dokumen Persiapan"
                      >
                        {d.dokumenPersiapan ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Surat Pesanan (Kontrak) */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'suratPesanan')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.suratPesanan 
                            ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 ring-1 ring-emerald-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Klik untuk ubah status Surat Pesanan"
                      >
                        {d.suratPesanan ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Tgl Kontrak */}
                    <td className="px-2 py-3 text-center text-[11px] text-slate-300 border-r border-slate-800/80 whitespace-nowrap">
                      {formatDateIndo(d.tglKontrak)}
                    </td>

                    {/* Tgl Berakhir */}
                    <td className="px-2 py-3 text-center text-[11px] text-slate-300 border-r border-slate-800/80 whitespace-nowrap">
                      {formatDateIndo(d.tglBerakhir)}
                    </td>

                    {/* Pelaksanaan */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                        d.pelaksanaanStatus === 'Selesai' 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : d.pelaksanaanStatus === 'On Track'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : d.pelaksanaanStatus === 'Kritis'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {d.pelaksanaanStatus}
                      </span>
                    </td>

                    {/* KoM */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'kom')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.kom 
                            ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 ring-1 ring-teal-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Kick-off Meeting"
                      >
                        {d.kom ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Aktivasi / Implementasi */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'aktivasi')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.aktivasi 
                            ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 ring-1 ring-teal-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Aktivasi / Implementasi Sistem"
                      >
                        {d.aktivasi ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Preventive Maintenance */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'preventiveMaintenance')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.preventiveMaintenance 
                            ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 ring-1 ring-teal-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Preventive Maintenance Berkala"
                      >
                        {d.preventiveMaintenance ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Sharing Session */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'sharingSession')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.sharingSession 
                            ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 ring-1 ring-teal-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Transfer Knowledge / Sharing Session"
                      >
                        {d.sharingSession ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Dokumen Akhir */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'dokumenAkhir')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.dokumenAkhir 
                            ? 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 ring-1 ring-teal-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Laporan / Dokumen Akhir"
                      >
                        {d.dokumenAkhir ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* BAST / Pembayaran */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'bastPembayaran')}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all ${
                          d.bastPembayaran 
                            ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 ring-1 ring-emerald-500/40' 
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                        title="Berita Acara Serah Terima & Dokumen Pembayaran"
                      >
                        {d.bastPembayaran ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* SPP SAKTI */}
                    <td className="px-2.5 py-3 text-center">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <button
                          onClick={() => handleToggle(item.id, 'sppSakti')}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold cursor-pointer transition-all ${
                            d.sppSakti 
                              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/40' 
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          }`}
                          title="Status SPP SAKTI Kemenkeu"
                        >
                          {d.sppSakti ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                              <span>SPP Terbit</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              <span>Proses</span>
                            </>
                          )}
                        </button>
                        {d.sppSakti && d.sppSaktiNo && (
                          <span className="text-[9px] font-mono text-emerald-400 truncate max-w-[100px]" title={d.sppSaktiNo}>
                            {d.sppSaktiNo}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Legend & Guide footer */}
      <div className="p-3 bg-slate-950/40 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</span>
            Tahapan / Dokumen Selesai
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-slate-800 text-slate-400 flex items-center justify-center text-[10px] font-bold">-</span>
            Dalam Proses / Belum Terpenuhi
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            SPP SAKTI Terbit & Terintegrasi
          </span>
        </div>
        <div className="text-slate-400">
          Total Paket: <span className="font-bold text-white">{paketList.length}</span> | Terbit SPP SAKTI: <span className="font-bold text-emerald-400">{paketList.filter(p => p.delivery.sppSakti).length}</span>
        </div>
      </div>
    </div>
  );
};
