import React, { useState } from 'react';
import { 
  Download, 
  Search, 
  DollarSign, 
  TrendingUp,
  Sliders,
  FileSpreadsheet
} from 'lucide-react';
import { RealisasiBulanan } from '../types';
import { formatRupiah, formatNumber, downloadFile, generateCsvData } from '../utils/formatters';

interface TableMonthlyCashflowProps {
  realisasiList: RealisasiBulanan[];
  onUpdateMonth: (id: string, monthKey: keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>, value: number) => void;
}

const MONTHS: Array<{ key: keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>; label: string }> = [
  { key: 'jan', label: 'Jan' },
  { key: 'feb', label: 'Feb' },
  { key: 'mar', label: 'Mar' },
  { key: 'apr', label: 'Apr' },
  { key: 'mei', label: 'Mei' },
  { key: 'jun', label: 'Jun' },
  { key: 'jul', label: 'Jul' },
  { key: 'agu', label: 'Agu' },
  { key: 'sep', label: 'Sep' },
  { key: 'okt', label: 'Okt' },
  { key: 'nov', label: 'Nov' },
  { key: 'des', label: 'Des' },
];

export const TableMonthlyCashflow: React.FC<TableMonthlyCashflowProps> = ({
  realisasiList,
  onUpdateMonth
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [displayUnit, setDisplayUnit] = useState<'full' | 'juta'>('full');
  const [editingCell, setEditingCell] = useState<{ id: string; month: string } | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  const filtered = realisasiList.filter(r =>
    r.pekerjaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.perusahaan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateRowTotal = (item: RealisasiBulanan): number => {
    return (
      (item.jan || 0) +
      (item.feb || 0) +
      (item.mar || 0) +
      (item.apr || 0) +
      (item.mei || 0) +
      (item.jun || 0) +
      (item.jul || 0) +
      (item.agu || 0) +
      (item.sep || 0) +
      (item.okt || 0) +
      (item.nov || 0) +
      (item.des || 0)
    );
  };

  const calculateMonthlySum = (key: keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>): number => {
    return realisasiList.reduce((acc, curr) => acc + (Number(curr[key]) || 0), 0);
  };

  const grandTotal = realisasiList.reduce((acc, curr) => acc + calculateRowTotal(curr), 0);

  const formatCell = (val: number): string => {
    if (val === 0) return '-';
    if (displayUnit === 'juta') {
      const inJt = val / 1000000;
      return `${formatNumber(inJt)} Jt`;
    }
    return formatRupiah(val);
  };

  const handleStartEdit = (id: string, month: string, val: number) => {
    setEditingCell({ id, month });
    setTempValue(val === 0 ? '' : val.toString());
  };

  const handleSaveEdit = (id: string, monthKey: keyof Omit<RealisasiBulanan, 'id' | 'paketId' | 'pekerjaan' | 'perusahaan'>) => {
    const parsed = parseFloat(tempValue.replace(/[^0-9]/g, '')) || 0;
    onUpdateMonth(id, monthKey, parsed);
    setEditingCell(null);
  };

  const handleExportCsv = () => {
    const exportData = realisasiList.map(r => ({
      'Pekerjaan': r.pekerjaan,
      'Perusahaan': r.perusahaan,
      'Jan': r.jan,
      'Feb': r.feb,
      'Mar': r.mar,
      'Apr': r.apr,
      'Mei': r.mei,
      'Jun': r.jun,
      'Jul': r.jul,
      'Agu': r.agu,
      'Sep': r.sep,
      'Okt': r.okt,
      'Nov': r.nov,
      'Des': r.des,
      'Total': calculateRowTotal(r)
    }));
    const csv = generateCsvData(exportData);
    downloadFile(csv, `Realisasi_Bulanan_CashFlow_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mb-8">
      {/* Title & Toolbar */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <h2 className="text-base font-bold text-white tracking-wide">
              Tabel 4: Matriks Realisasi Anggaran / Cash Flow Bulanan
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Rencana penyerapan dan realisasi disbursement per bulan (Januari - Desember) sesuai BAST & SP2D
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Unit Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-700 p-1 rounded-lg text-xs">
            <button
              onClick={() => setDisplayUnit('full')}
              className={`px-2 py-1 rounded cursor-pointer ${
                displayUnit === 'full' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Rupiah Penuh
            </button>
            <button
              onClick={() => setDisplayUnit('juta')}
              className={`px-2 py-1 rounded cursor-pointer ${
                displayUnit === 'juta' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Format Juta (Jt)
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari pekerjaan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900/90 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 w-40 sm:w-48"
            />
          </div>

          {/* Export CSV */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* The Exact Table with Screenshot Headers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Table 4 Header matching screenshot */}
            <tr className="border-b border-slate-700">
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[200px]">
                Pekerjaan
              </th>
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold border-r border-[#265d9e] text-center min-w-[150px]">
                Perusahaan
              </th>
              {MONTHS.map(m => (
                <th key={m.key} className="bg-[#1b4478] text-white px-2 py-3 font-bold border-r border-[#265d9e] text-center min-w-[75px]">
                  {m.label}
                </th>
              ))}
              <th className="bg-[#1b4478] text-white px-3 py-3 font-bold text-center min-w-[130px]">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-sans">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={15} className="text-center py-8 text-slate-500">
                  Tidak ada data realisasi bulanan yang ditemukan
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const rowTotal = calculateRowTotal(item);
                return (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-800/60 transition-colors ${idx % 2 === 1 ? 'bg-slate-900/40' : 'bg-slate-950/20'}`}
                  >
                    {/* Pekerjaan */}
                    <td className="px-3 py-3 font-semibold text-blue-300 border-r border-slate-800/80">
                      {item.pekerjaan}
                    </td>

                    {/* Perusahaan */}
                    <td className="px-3 py-3 font-medium text-slate-200 border-r border-slate-800/80">
                      {item.perusahaan}
                    </td>

                    {/* Months Jan to Des with interactive inline edit */}
                    {MONTHS.map(m => {
                      const val = Number(item[m.key]) || 0;
                      const isEditing = editingCell?.id === item.id && editingCell?.month === m.key;

                      return (
                        <td 
                          key={m.key} 
                          className="px-2 py-3 text-right font-mono border-r border-slate-800/80 cursor-pointer hover:bg-blue-950/40 transition-colors"
                          onClick={() => !isEditing && handleStartEdit(item.id, m.key, val)}
                          title="Klik untuk mengubah nilai"
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              value={tempValue}
                              onChange={(e) => setTempValue(e.target.value)}
                              onBlur={() => handleSaveEdit(item.id, m.key)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit(item.id, m.key);
                                if (e.key === 'Escape') setEditingCell(null);
                              }}
                              autoFocus
                              className="w-full bg-slate-900 border border-blue-400 rounded px-1 text-right text-xs text-white focus:outline-none"
                            />
                          ) : (
                            <span className={val > 0 ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
                              {formatCell(val)}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    {/* Total Row */}
                    <td className="px-3 py-3 text-right font-mono font-bold text-amber-300 bg-slate-900/80 whitespace-nowrap">
                      {displayUnit === 'juta' ? `${formatNumber(rowTotal / 1000000)} Jt` : formatRupiah(rowTotal)}
                    </td>
                  </tr>
                );
              })
            )}

            {/* GRAND TOTAL SUMMARY ROW */}
            <tr className="bg-slate-950/90 font-bold border-t-2 border-slate-700 text-slate-200">
              <td className="px-3 py-3 border-r border-slate-800 text-center uppercase tracking-wider text-[11px] text-blue-400">
                TOTAL KESELURUHAN
              </td>
              <td className="px-3 py-3 border-r border-slate-800 text-slate-400 font-normal text-[11px]">
                {realisasiList.length} Kontrak Aktif
              </td>
              {MONTHS.map(m => {
                const mSum = calculateMonthlySum(m.key);
                return (
                  <td key={m.key} className="px-2 py-3 text-right font-mono border-r border-slate-800 text-emerald-300 text-[11px]">
                    {mSum > 0 ? (displayUnit === 'juta' ? `${formatNumber(mSum / 1000000)}M` : formatNumber(mSum)) : '-'}
                  </td>
                );
              })}
              <td className="px-3 py-3 text-right font-mono text-amber-300 text-xs font-extrabold bg-blue-950/50">
                {formatRupiah(grandTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="p-3 bg-slate-950/40 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span>Klik pada kolom bulan untuk mengedit nilai realisasi pencairan secara langsung.</span>
        <span>Akumulasi Realisasi Tahun 2026: <b className="text-amber-400 font-mono">{formatRupiah(grandTotal)}</b></span>
      </div>
    </div>
  );
};
