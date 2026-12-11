import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  CreditCard, 
  Check, 
  RotateCcw, 
  DollarSign, 
  AlertCircle, 
  CheckCircle2,
  Layers,
  ArrowRight
} from 'lucide-react';
import { formatRupiah, formatDateIndo } from '../utils/formatters';

export interface TerminItemDraft {
  terminName: string;
  tanggalJadwal: string;
  nilaiRp: number;
  persentase: number;
  statusPembayaran: 'Menunggu Jadwal' | 'Proses BAST' | 'SPP SAKTI Terbit' | 'Lunas';
}

interface TerminSchedulePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (items: TerminItemDraft[]) => void;
  nilaiKontrak: number;
  namaPaket: string;
  vendor: string;
  selectedTerminOption: string; // e.g. "Pembayaran Langsung", "Termin 1", ..., "Termin 12"
  tglKontrak: string;
  tglBerakhir: string;
  initialItems?: TerminItemDraft[];
}

export function parseTerminCount(option: string): number {
  if (option === 'Pembayaran Langsung') return 1;
  const match = option.match(/\d+/);
  if (match) {
    const parsed = parseInt(match[0], 10);
    return isNaN(parsed) || parsed < 1 ? 1 : parsed;
  }
  return 1;
}

export function generateDefaultSchedule(
  count: number,
  totalNilai: number,
  tglKontrak: string,
  tglBerakhir: string
): TerminItemDraft[] {
  const result: TerminItemDraft[] = [];
  const baseAmount = Math.floor(totalNilai / count);
  const remainder = totalNilai - baseAmount * count;

  const start = new Date(tglKontrak || '2026-03-01').getTime();
  const end = new Date(tglBerakhir || '2026-11-30').getTime();
  const duration = Math.max(end - start, 86400000 * count);

  for (let i = 0; i < count; i++) {
    // Distribute dates evenly across the project duration
    const stepRatio = count === 1 ? 1 : (i + 1) / count;
    const targetTime = start + duration * stepRatio;
    const dateObj = new Date(targetTime);
    const dateStr = dateObj.toISOString().slice(0, 10);

    // Last termin absorbs rounding remainder
    const amount = i === count - 1 ? baseAmount + remainder : baseAmount;
    const pct = totalNilai > 0 ? Number(((amount / totalNilai) * 100).toFixed(2)) : 0;

    const label = count === 1 
      ? 'Pembayaran Penuh (100%)' 
      : i === 0 
      ? `Termin 1 (Uang Muka / Progress Awal)` 
      : i === count - 1 
      ? `Termin ${count} (Pelunasan & BAST)` 
      : `Termin ${i + 1} (Progress Fisik)`;

    result.push({
      terminName: label,
      tanggalJadwal: dateStr,
      nilaiRp: amount,
      persentase: pct,
      statusPembayaran: i === 0 ? 'Proses BAST' : 'Menunggu Jadwal'
    });
  }

  return result;
}

export const TerminSchedulePopup: React.FC<TerminSchedulePopupProps> = ({
  isOpen,
  onClose,
  onConfirm,
  nilaiKontrak,
  namaPaket,
  vendor,
  selectedTerminOption,
  tglKontrak,
  tglBerakhir,
  initialItems
}) => {
  const [items, setItems] = useState<TerminItemDraft[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const count = parseTerminCount(selectedTerminOption);

    // If initial items match the desired count, keep them; otherwise regenerate evenly
    if (initialItems && initialItems.length === count) {
      setItems(initialItems);
    } else {
      setItems(generateDefaultSchedule(count, nilaiKontrak, tglKontrak, tglBerakhir));
    }
  }, [isOpen, selectedTerminOption, nilaiKontrak, tglKontrak, tglBerakhir]);

  if (!isOpen) return null;

  const count = parseTerminCount(selectedTerminOption);
  const totalAllocated = items.reduce((acc, curr) => acc + curr.nilaiRp, 0);
  const diff = nilaiKontrak - totalAllocated;
  const isBalanced = Math.abs(diff) < 1;

  const handleUpdateItem = (index: number, field: keyof TerminItemDraft, value: any) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };

      // If user updated nilaiRp, recalculate percentage
      if (field === 'nilaiRp') {
        const valNum = Number(value) || 0;
        next[index].persentase = nilaiKontrak > 0 ? Number(((valNum / nilaiKontrak) * 100).toFixed(2)) : 0;
      }

      return next;
    });
  };

  const handleResetEvenly = () => {
    setItems(generateDefaultSchedule(count, nilaiKontrak, tglKontrak, tglBerakhir));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(items);
  };

  return (
    <div className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-blue-500/40 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border-b border-blue-700/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Form Pembayaran & Jadwal: {selectedTerminOption}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  {count} Pembayaran
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Nilai kontrak otomatis dibagi ke {count} termin. Tanggal pembayaran akan mengupdate <b>Tabel 4 (Cash Flow Bulanan)</b>.
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contract Info Banner */}
        <div className="px-5 py-3 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-slate-400">Paket: </span>
            <span className="font-semibold text-white">{namaPaket || 'Paket Pengadaan Baru'}</span>
            <span className="text-slate-400"> ({vendor || 'Penyedia/Vendor'})</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <span className="text-slate-400">Nilai Kontrak:</span>
            <span className="font-bold text-amber-300 text-sm">{formatRupiah(nilaiKontrak)}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[60vh] overflow-y-auto text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[11px]">
              Tentukan tanggal pembayaran untuk tiap termin. Tanggal ini akan otomatis dialokasikan ke bulan yang sesuai pada Matriks Realisasi Cash Flow.
            </span>
            <button
              type="button"
              onClick={handleResetEvenly}
              className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 shrink-0 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
              title="Bagi rata nilai kontrak secara otomatis"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Bagi Rata Otomatis</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => {
              const dateObj = new Date(item.tanggalJadwal);
              const bulanLabel = !isNaN(dateObj.getTime())
                ? new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(dateObj)
                : '-';

              return (
                <div 
                  key={idx}
                  className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 p-3.5 rounded-xl transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold font-mono text-xs">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.terminName}
                        onChange={(e) => handleUpdateItem(idx, 'terminName', e.target.value)}
                        placeholder="Nama Termin..."
                        className="bg-transparent text-white font-semibold text-xs focus:outline-none focus:border-b focus:border-blue-500 w-64"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="text-slate-400">Masuk ke Cash Flow:</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                        Bulan {bulanLabel}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Tanggal Pembayaran */}
                    <div>
                      <label className="text-slate-400 text-[11px] font-semibold block mb-1">
                        Tanggal Rencana Pembayaran *
                      </label>
                      <input
                        type="date"
                        required
                        value={item.tanggalJadwal}
                        onChange={(e) => handleUpdateItem(idx, 'tanggalJadwal', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono focus:outline-none focus:border-blue-500 text-xs"
                      />
                    </div>

                    {/* Nilai Pembayaran */}
                    <div>
                      <label className="text-slate-400 text-[11px] font-semibold block mb-1">
                        Nilai Pembayaran (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        value={item.nilaiRp}
                        onChange={(e) => handleUpdateItem(idx, 'nilaiRp', Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono font-semibold text-amber-300 focus:outline-none focus:border-blue-500 text-xs"
                      />
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {formatRupiah(item.nilaiRp)} ({item.persentase}%)
                      </div>
                    </div>

                    {/* Status Pembayaran */}
                    <div>
                      <label className="text-slate-400 text-[11px] font-semibold block mb-1">
                        Status Pencairan
                      </label>
                      <select
                        value={item.statusPembayaran}
                        onChange={(e) => handleUpdateItem(idx, 'statusPembayaran', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-blue-500 text-xs"
                      >
                        <option value="Menunggu Jadwal">Menunggu Jadwal</option>
                        <option value="Proses BAST">Proses BAST</option>
                        <option value="SPP SAKTI Terbit">SPP SAKTI Terbit</option>
                        <option value="Lunas">Lunas (SP2D Cair)</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Validation & Total Balance Bar */}
          <div className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            isBalanced 
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
              : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
          }`}>
            <div className="flex items-center gap-2">
              {isBalanced ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <div>
                <div className="font-semibold">
                  {isBalanced 
                    ? 'Total Termin Sesuai 100% Nilai Kontrak' 
                    : `Selisih Alokasi: ${formatRupiah(Math.abs(diff))} (${diff > 0 ? 'Kurang' : 'Lebih'})`}
                </div>
                <div className="text-[11px] opacity-80">
                  Total Nilai Termin: {formatRupiah(totalAllocated)} / {formatRupiah(nilaiKontrak)}
                </div>
              </div>
            </div>

            {!isBalanced && (
              <button
                type="button"
                onClick={handleResetEvenly}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs cursor-pointer shadow"
              >
                Sesuaikan Otomatis
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Konfirmasi Jadwal Pembayaran</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
