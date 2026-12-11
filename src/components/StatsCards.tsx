import React from 'react';
import { 
  CircleDollarSign, 
  TrendingUp, 
  FileCheck2, 
  Layers, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { PaketPekerjaan, JadwalTermin } from '../types';
import { formatRupiah } from '../utils/formatters';

interface StatsCardsProps {
  paketList: PaketPekerjaan[];
  terminList: JadwalTermin[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ paketList, terminList }) => {
  const totalPagu = paketList.reduce((acc, p) => acc + p.nilaiRp, 0);
  const totalRealisasi = paketList.reduce((acc, p) => acc + p.realisasiRp, 0);
  const persentaseRealisasi = totalPagu > 0 ? Math.round((totalRealisasi / totalPagu) * 100) : 0;
  
  const totalPaket = paketList.length;
  const selesaiCount = paketList.filter(p => p.status === 'Selesai').length;
  const pelaksanaanCount = paketList.filter(p => p.status === 'Pelaksanaan').length;
  const persiapanCount = paketList.filter(p => p.status === 'Persiapan' || p.status === 'Pemilihan / Negosiasi').length;
  
  const sppSaktiCount = paketList.filter(p => p.delivery.sppSakti).length;
  const terminLunas = terminList.filter(t => t.statusPembayaran === 'Lunas').length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. Total Nilai Kontrak */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-4 shadow-sm hover:border-blue-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Pagu Kontrak</span>
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <CircleDollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl font-bold text-white tracking-tight">
          {formatRupiah(totalPagu)}
        </div>
        <p className="mt-1 text-xs text-slate-400 flex items-center gap-1">
          <span className="font-semibold text-blue-400">{totalPaket} Paket</span> Pengadaan Berjalan
        </p>
      </div>

      {/* 2. Realisasi Pembayaran */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-4 shadow-sm hover:border-emerald-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Realisasi Anggaran</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl font-bold text-emerald-400 tracking-tight">
          {formatRupiah(totalRealisasi)}
        </div>
        <div className="mt-2 w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${persentaseRealisasi}%` }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
          <span>Progres Keuangan</span>
          <span className="font-bold text-emerald-400">{persentaseRealisasi}%</span>
        </div>
      </div>

      {/* 3. Status SPP SAKTI & BAST */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-4 shadow-sm hover:border-purple-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status SPP SAKTI & BAST</span>
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <FileCheck2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl font-bold text-white tracking-tight">
          {sppSaktiCount} / {totalPaket} <span className="text-xs font-normal text-slate-400">Terbit</span>
        </div>
        <p className="mt-1 text-xs text-slate-400 flex items-center justify-between">
          <span>Termin Lunas: <b className="text-purple-300">{terminLunas}</b> / {terminList.length}</span>
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">Modul Pembayaran</span>
        </p>
      </div>

      {/* 4. Siklus Pengadaan Aktif */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-4 shadow-sm hover:border-amber-500/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status Siklus Proyek</span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs">
          <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 font-medium">
            {pelaksanaanCount} Berjalan
          </span>
          <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-medium">
            {selesaiCount} Selesai
          </span>
          <span className="px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-medium">
            {persiapanCount} Persiapan
          </span>
        </div>
        <p className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-400" />
          Sinkronisasi realtime dengan database MySQL
        </p>
      </div>
    </div>
  );
};
