import React, { useState } from 'react';
import { 
  Check, 
  X, 
  Edit3, 
  Search, 
  Download, 
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { PaketPekerjaan, TahapanPBJ } from '../types';
import { formatRupiah, calculateTahapanProgress, downloadFile, generateCsvData } from '../utils/formatters';

interface TableProcurementStagesProps {
  paketList: PaketPekerjaan[];
  onUpdateTahapan: (paketId: string, updatedTahapan: TahapanPBJ) => void;
  onEditPaket: (paket: PaketPekerjaan) => void;
}

export const TableProcurementStages: React.FC<TableProcurementStagesProps> = ({
  paketList,
  onUpdateTahapan,
  onEditPaket
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [metodeFilter, setMetodeFilter] = useState('ALL');
  const [kategoriFilter, setKategoriFilter] = useState('ALL');

  const filtered = paketList.filter((p) => {
    const matchesSearch =
      p.namaPaket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.tahapanPbj.catatan && p.tahapanPbj.catatan.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesMetode = metodeFilter === 'ALL' || p.metode === metodeFilter;
    const matchesKategori = kategoriFilter === 'ALL' || p.kategori === kategoriFilter;

    return matchesSearch && matchesMetode && matchesKategori;
  });

  const handleToggle = (
    paketId: string, 
    key: keyof Omit<TahapanPBJ, 'realisasiTermin' | 'rencana' | 'catatan'>
  ) => {
    const paket = paketList.find(p => p.id === paketId);
    if (!paket) return;
    const current = paket.tahapanPbj[key] as boolean;
    const updated: TahapanPBJ = {
      ...paket.tahapanPbj,
      [key]: !current
    };
    onUpdateTahapan(paketId, updated);
  };

  const handleExportCsv = () => {
    const exportData = filtered.map(p => ({
      'Paket / Pekerjaan': p.namaPaket,
      'Vendor': p.vendor,
      'Metode': p.metode,
      'Kategori PBJ': p.kategori,
      'Nilai (Rp)': p.nilaiRp,
      'Status': p.status,
      '1. KAK': p.tahapanPbj.kak ? 'Ya' : 'Tidak',
      '2. Email RFI': p.tahapanPbj.emailRfi ? 'Ya' : 'Tidak',
      '3. Dok Persiapan': p.tahapanPbj.dokPersiapan ? 'Ya' : 'Tidak',
      '4. HPS': p.tahapanPbj.hps ? 'Ya' : 'Tidak',
      '5. Klik/Negosiasi': p.tahapanPbj.klikNegosiasi ? 'Ya' : 'Tidak',
      '6. Surat Pesanan': p.tahapanPbj.suratPesanan ? 'Ya' : 'Tidak',
      '7. Pelaksanaan': p.tahapanPbj.pelaksanaan ? 'Ya' : 'Tidak',
      '8. BAST/Payment': p.tahapanPbj.bastPayment ? 'Ya' : 'Tidak',
      'Realisasi / Termin': p.tahapanPbj.realisasiTermin,
      'Rencana': p.tahapanPbj.rencana,
      'Catatan': p.tahapanPbj.catatan
    }));
    const csv = generateCsvData(exportData);
    downloadFile(csv, `Tahapan_PBJ_Detail_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-8">
      {/* Header bar */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            <h2 className="text-base font-bold text-white tracking-wide">
              Tabel 2: Detail Tahapan Pengadaan PBJ (Tahap 1 s/d 8)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitoring berurutan: KAK, RFI, Dokumen Persiapan, HPS, Klik/Negosiasi, Surat Pesanan, Pelaksanaan, BAST & Realisasi Termin
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari paket / catatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/90 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 w-44 sm:w-52"
            />
          </div>

          {/* Filter Metode */}
          <select
            value={metodeFilter}
            onChange={(e) => setMetodeFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">Semua Metode</option>
            <option value="E-Katalog / E-Purchasing">E-Katalog</option>
            <option value="Pengadaan Langsung">Pengadaan Langsung</option>
            <option value="Tender Pascakualifikasi">Tender Pasca</option>
            <option value="Seleksi">Seleksi</option>
            <option value="Penunjukan Langsung">Penunjukan Langsung</option>
          </select>

          {/* Filter Kategori */}
          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">Semua Kategori</option>
            <option value="Barang">Barang</option>
            <option value="Jasa Lainnya">Jasa Lainnya</option>
            <option value="Konsultansi">Konsultansi</option>
            <option value="Pekerjaan Konstruksi">Konstruksi</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* The Exact Table with Screenshot Headers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Exactly matching Screenshot Table 2 Header */}
            <tr className="border-b border-slate-700">
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[190px]">
                Paket / Pekerjaan
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[140px]">
                Vendor
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[110px]">
                Metode
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[95px]">
                Kategori PBJ
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[125px]">
                Nilai (Rp)
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[110px]">
                Status
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[65px]">
                1. KAK
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[70px]">
                2. Email RFI
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[85px]">
                3. Dok Persiapan
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[65px]">
                4. HPS
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[90px]">
                5. Klik/Negosiasi
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[85px]">
                6. Surat Pesanan
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[85px]">
                7. Pelaksanaan
              </th>
              <th className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[90px]">
                8. BAST/Payment
              </th>
              <th className="bg-[#1b4478] text-white px-2.5 py-3 font-bold border-r border-[#265d9e] text-center min-w-[115px]">
                Realisasi / Termin
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[130px]">
                Rencana
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold text-center min-w-[150px]">
                Catatan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-sans">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={17} className="text-center py-8 text-slate-500">
                  Tidak ada data yang cocok dengan kriteria pencarian
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const t = item.tahapanPbj;
                const progressPct = calculateTahapanProgress(t);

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
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              progressPct === 100 ? 'bg-emerald-400' : progressPct > 50 ? 'bg-blue-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{progressPct}%</span>
                      </div>
                    </td>

                    {/* Vendor */}
                    <td className="px-3 py-3 font-medium text-slate-200 border-r border-slate-800/80">
                      {item.vendor}
                    </td>

                    {/* Metode */}
                    <td className="px-2.5 py-3 border-r border-slate-800/80">
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[10px] block text-center">
                        {item.metode.replace('E-Katalog / ', '')}
                      </span>
                    </td>

                    {/* Kategori PBJ */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <span className="text-[11px] text-slate-300">
                        {item.kategori}
                      </span>
                    </td>

                    {/* Nilai (Rp) */}
                    <td className="px-3 py-3 text-right font-mono font-semibold text-amber-300 border-r border-slate-800/80 whitespace-nowrap">
                      {formatRupiah(item.nilaiRp)}
                    </td>

                    {/* Status */}
                    <td className="px-2.5 py-3 text-center border-r border-slate-800/80">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                        item.status === 'Selesai' 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                          : item.status === 'Pelaksanaan'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {item.status}
                      </span>
                    </td>

                    {/* 1. KAK */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'kak')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.kak ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="1. Kerangka Acuan Kerja (KAK)"
                      >
                        {t.kak ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 2. Email RFI */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'emailRfi')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.emailRfi ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="2. Email Request for Information (RFI)"
                      >
                        {t.emailRfi ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 3. Dok Persiapan */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'dokPersiapan')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.dokPersiapan ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="3. Dokumen Persiapan Pengadaan"
                      >
                        {t.dokPersiapan ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 4. HPS */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'hps')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.hps ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="4. Harga Perkiraan Sendiri (HPS)"
                      >
                        {t.hps ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 5. Klik/Negosiasi */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'klikNegosiasi')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.klikNegosiasi ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="5. Klik Katalog / Negosiasi Teknis & Harga"
                      >
                        {t.klikNegosiasi ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 6. Surat Pesanan */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'suratPesanan')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.suratPesanan ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="6. Surat Pesanan / SPK Diterbitkan"
                      >
                        {t.suratPesanan ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 7. Pelaksanaan */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'pelaksanaan')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.pelaksanaan ? 'bg-blue-500/30 text-blue-300 font-bold' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="7. Masa Pelaksanaan Proyek"
                      >
                        {t.pelaksanaan ? '✓' : '-'}
                      </button>
                    </td>

                    {/* 8. BAST/Payment */}
                    <td className="px-2 py-3 text-center border-r border-slate-800/80">
                      <button
                        onClick={() => handleToggle(item.id, 'bastPayment')}
                        className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer transition-all ${
                          t.bastPayment ? 'bg-emerald-500/30 text-emerald-300 font-bold ring-1 ring-emerald-500/40' : 'bg-slate-800 text-slate-400'
                        }`}
                        title="8. Berita Acara Serah Terima (BAST) & Pembayaran"
                      >
                        {t.bastPayment ? '✓' : '-'}
                      </button>
                    </td>

                    {/* Realisasi / Termin */}
                    <td className="px-2.5 py-3 border-r border-slate-800/80">
                      <span className={`font-semibold text-[11px] px-2 py-0.5 rounded-full block text-center ${
                        t.realisasiTermin === 'Pembayaran Langsung'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : t.realisasiTermin
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : 'text-slate-400'
                      }`}>
                        {t.realisasiTermin || '-'}
                      </span>
                    </td>

                    {/* Rencana */}
                    <td className="px-3 py-3 text-[11px] text-slate-300 border-r border-slate-800/80">
                      {t.rencana || '-'}
                    </td>

                    {/* Catatan */}
                    <td className="px-3 py-3 text-[11px] text-slate-400 max-w-[220px]">
                      <div className="line-clamp-2" title={t.catatan}>
                        {t.catatan || '-'}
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
        <span>Tahapan 1 s/d 8 mengacu pada regulasi Pengadaan Barang & Jasa Pemerintah (Perpres PBJ / LKPP).</span>
        <span>Nilai Pagu Terfilter: <b className="text-amber-400 font-mono">{formatRupiah(filtered.reduce((a, b) => a + b.nilaiRp, 0))}</b></span>
      </div>
    </div>
  );
};
