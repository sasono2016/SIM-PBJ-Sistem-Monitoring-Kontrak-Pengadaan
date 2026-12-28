import React, { useState, useMemo } from 'react';
import { 
  Receipt, 
  Search, 
  Filter, 
  Plus, 
  ExternalLink, 
  Copy, 
  Check, 
  Edit3, 
  Trash2, 
  Download, 
  FileSpreadsheet, 
  Printer, 
  FolderGit2, 
  Link as LinkIcon, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  Building2, 
  Calendar, 
  Sparkles, 
  RotateCcw,
  Eye,
  FileText
} from 'lucide-react';
import { FakturPajakRecord } from '../types';
import { formatRupiah, formatDateIndo } from '../utils/formatters';

interface TableFakturPajakProps {
  fakturList: FakturPajakRecord[];
  onAddFaktur: (faktur: FakturPajakRecord) => void;
  onUpdateFaktur: (faktur: FakturPajakRecord) => void;
  onDeleteFaktur: (id: string) => void;
  onResetToDefault?: () => void;
}

export const TableFakturPajak: React.FC<TableFakturPajakProps> = ({
  fakturList,
  onAddFaktur,
  onUpdateFaktur,
  onDeleteFaktur,
  onResetToDefault
}) => {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'terbit' | 'pending'>('all');
  const [gdFilter, setGdFilter] = useState<'all' | 'with_gd' | 'no_gd'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaktur, setEditingFaktur] = useState<FakturPajakRecord | null>(null);

  // Form Fields
  const [formNoSp2d, setFormNoSp2d] = useState('');
  const [formUraian, setFormUraian] = useState('');
  const [formPenerima, setFormPenerima] = useState('');
  const [formJumlah, setFormJumlah] = useState<number>(0);
  const [formNilaiPpn, setFormNilaiPpn] = useState<number>(0);
  const [formNilaiPph, setFormNilaiPph] = useState<number>(0);
  const [formUsePpn11, setFormUsePpn11] = useState<boolean>(true);
  const [formUsePph2, setFormUsePph2] = useState<boolean>(false);
  const [formNoFaktur, setFormNoFaktur] = useState('');
  const [formTglFaktur, setFormTglFaktur] = useState('');
  const [formLinkGd, setFormLinkGd] = useState('');
  const [formKeterangan, setFormKeterangan] = useState('');

  // Quick GD Link Edit Modal
  const [quickGdTarget, setQuickGdTarget] = useState<FakturPajakRecord | null>(null);
  const [quickGdUrl, setQuickGdUrl] = useState('');

  // Handle open modal for add
  const handleOpenAddModal = () => {
    setEditingFaktur(null);
    setFormNoSp2d(`2601800000${Math.floor(10000 + Math.random() * 90000)}`);
    setFormUraian('Pengadaan Barang dan jasa - ');
    setFormPenerima('');
    setFormJumlah(0);
    setFormNilaiPpn(0);
    setFormNilaiPph(0);
    setFormUsePpn11(true);
    setFormUsePph2(false);
    setFormNoFaktur('');
    setFormTglFaktur(new Date().toISOString().slice(0, 10));
    setFormLinkGd('');
    setFormKeterangan('');
    setIsModalOpen(true);
  };

  // Handle open modal for edit
  const handleOpenEditModal = (item: FakturPajakRecord) => {
    setEditingFaktur(item);
    setFormNoSp2d(item.noSp2d);
    setFormUraian(item.uraian);
    setFormPenerima(item.penerima);
    setFormJumlah(item.jumlah);
    setFormNilaiPpn(item.nilaiPpn);
    setFormNilaiPph(item.nilaiPph || 0);
    setFormUsePpn11(item.usePpn11 ?? item.nilaiPpn > 0);
    setFormUsePph2(item.usePph2 ?? (item.nilaiPph || 0) > 0);
    setFormNoFaktur(item.noFaktur);
    setFormTglFaktur(item.tglFaktur);
    setFormLinkGd(item.linkGoogleDrive || '');
    setFormKeterangan(item.keterangan || '');
    setIsModalOpen(true);
  };

  // Derived tax breakdown from formJumlah (Nilai Bayar)
  const formNilaiDpp = formJumlah > 0 ? Math.round(formJumlah / 1.11) : 0;
  const formNilaiTanpaPpn11 = formJumlah > 0 ? Math.round(formJumlah / 1.11 / 1.02) : 0;

  const recalcModalTaxes = (jumlah: number, usePpn: boolean, usePph: boolean) => {
    if (jumlah <= 0) {
      setFormNilaiPpn(0);
      setFormNilaiPph(0);
      return;
    }
    const dpp = Math.round(jumlah / 1.11);
    const nonPpn11 = Math.round(jumlah / 1.11 / 1.02);
    setFormNilaiPpn(usePpn ? jumlah - dpp : 0);
    setFormNilaiPph(usePph ? (usePpn ? Math.round(dpp * 0.02) : Math.max(0, dpp - nonPpn11)) : 0);
  };

  // Auto calculate PPN (11% / 12%)
  const handleAutoCalcPpn = (rate: number = 0.11) => {
    if (formJumlah > 0) {
      // DPP = Jumlah / (1 + rate) -> PPN = Jumlah - DPP
      const dpp = Math.round(formJumlah / (1 + rate));
      const calculatedPpn = formJumlah - dpp;
      setFormNilaiPpn(calculatedPpn);
      if (rate === 0.11) {
        setFormUsePpn11(true);
        if (formUsePph2) {
          setFormNilaiPph(Math.round(dpp * 0.02));
        }
      }
    }
  };

  // Save Add/Edit
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();

    const isPending = !formNoFaktur || formNoFaktur.trim() === '-';
    const status: 'Terbit' | 'Pending' = isPending ? 'Pending' : 'Terbit';

    if (editingFaktur) {
      const updated: FakturPajakRecord = {
        ...editingFaktur,
        noSp2d: formNoSp2d.trim(),
        uraian: formUraian.trim(),
        penerima: formPenerima.trim(),
        jumlah: Number(formJumlah) || 0,
        nilaiPpn: Number(formNilaiPpn) || 0,
        nilaiPph: Number(formNilaiPph) || 0,
        usePpn11: formUsePpn11,
        usePph2: formUsePph2,
        nilaiDpp: formNilaiDpp,
        nilaiTanpaPpn11: formNilaiTanpaPpn11,
        noFaktur: formNoFaktur.trim() || '-',
        tglFaktur: formTglFaktur,
        linkGoogleDrive: formLinkGd.trim(),
        keterangan: formKeterangan.trim(),
        statusFaktur: status,
        updatedAt: new Date().toISOString()
      };
      onUpdateFaktur(updated);
    } else {
      const newRecord: FakturPajakRecord = {
        id: `FP-${Date.now().toString().slice(-4)}`,
        noSp2d: formNoSp2d.trim(),
        uraian: formUraian.trim(),
        penerima: formPenerima.trim(),
        jumlah: Number(formJumlah) || 0,
        nilaiPpn: Number(formNilaiPpn) || 0,
        nilaiPph: Number(formNilaiPph) || 0,
        usePpn11: formUsePpn11,
        usePph2: formUsePph2,
        nilaiDpp: formNilaiDpp,
        nilaiTanpaPpn11: formNilaiTanpaPpn11,
        noFaktur: formNoFaktur.trim() || '-',
        tglFaktur: formTglFaktur,
        linkGoogleDrive: formLinkGd.trim(),
        keterangan: formKeterangan.trim(),
        statusFaktur: status,
        sumberSistem: 'Sirea - SDPPI',
        createdAt: new Date().toISOString()
      };
      onAddFaktur(newRecord);
    }

    setIsModalOpen(false);
  };

  // Quick GD Link save
  const handleSaveQuickGd = () => {
    if (quickGdTarget) {
      const updated: FakturPajakRecord = {
        ...quickGdTarget,
        linkGoogleDrive: quickGdUrl.trim(),
        updatedAt: new Date().toISOString()
      };
      onUpdateFaktur(updated);
      setQuickGdTarget(null);
      setQuickGdUrl('');
    }
  };

  // Copy link or invoice number
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export to CSV
  const handleExportCsv = () => {
    const headers = ['No', 'No. SP2D', 'Uraian', 'Penerima', 'Jumlah (Rp)', 'Nilai PPN (Rp)', 'No. Faktur', 'Tgl. Faktur', 'Link Google Drive', 'Status Faktur'];
    const rows = filteredList.map((item, idx) => [
      idx + 1,
      `="${item.noSp2d}"`,
      `"${item.uraian.replace(/"/g, '""')}"`,
      `"${item.penerima.replace(/"/g, '""')}"`,
      item.jumlah,
      item.nilaiPpn,
      `="${item.noFaktur}"`,
      item.tglFaktur,
      `"${item.linkGoogleDrive || ''}"`,
      item.noFaktur === '-' ? 'Belum Terbit' : 'Terbit'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekapitulasi_Faktur_Pajak_Sirea_SDPPI_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered list
  const filteredList = useMemo(() => {
    return fakturList.filter(item => {
      // Search term
      const query = searchTerm.toLowerCase();
      const matchSearch = 
        item.noSp2d.toLowerCase().includes(query) ||
        item.uraian.toLowerCase().includes(query) ||
        item.penerima.toLowerCase().includes(query) ||
        item.noFaktur.toLowerCase().includes(query) ||
        item.tglFaktur.toLowerCase().includes(query) ||
        (item.linkGoogleDrive && item.linkGoogleDrive.toLowerCase().includes(query));

      if (!matchSearch) return false;

      // Status filter
      if (statusFilter === 'terbit' && (item.noFaktur === '-' || item.statusFaktur === 'Pending')) return false;
      if (statusFilter === 'pending' && !(item.noFaktur === '-' || item.statusFaktur === 'Pending')) return false;

      // GD filter
      if (gdFilter === 'with_gd' && (!item.linkGoogleDrive || !item.linkGoogleDrive.trim())) return false;
      if (gdFilter === 'no_gd' && item.linkGoogleDrive && item.linkGoogleDrive.trim() !== '') return false;

      return true;
    });
  }, [fakturList, searchTerm, statusFilter, gdFilter]);

  // Calculations & Totals
  const totalJumlah = useMemo(() => {
    return filteredList.reduce((acc, curr) => acc + (Number(curr.jumlah) || 0), 0);
  }, [filteredList]);

  const totalNilaiPpn = useMemo(() => {
    return filteredList.reduce((acc, curr) => acc + (Number(curr.nilaiPpn) || 0), 0);
  }, [filteredList]);

  const totalPendingFaktur = useMemo(() => {
    return filteredList.filter(item => item.noFaktur === '-' || item.statusFaktur === 'Pending').length;
  }, [filteredList]);

  const totalWithGd = useMemo(() => {
    return filteredList.filter(item => item.linkGoogleDrive && item.linkGoogleDrive.trim() !== '').length;
  }, [filteredList]);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Sirea SDPPI Information */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/80 border border-emerald-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0 shadow-inner">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Modul 8: Data Faktur Pajak & SP2D (Sirea - SDPPI)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Sirea - SDPPI
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1">
                <FolderGit2 className="w-3 h-3" />
                <span>Google Drive Ready</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Pencatatan realisasi SP2D, Nomor Faktur Pajak, Nilai PPN, dan repositori link berkas Google Drive untuk kemudahan pencarian arsip tagihan.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {onResetToDefault && (
            <button
              onClick={onResetToDefault}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700"
              title="Reset ke contoh data Excel Sirea - SDPPI awal"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Contoh Data</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-emerald-800/60"
            title="Download Rekapitulasi Data ke file CSV / Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Faktur Pajak</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Transaksi SP2D</span>
            <Receipt className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white">
            {filteredList.length} <span className="text-xs text-slate-400 font-sans font-normal">Data</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Sesuai filter pencarian</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Jumlah Belanja</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-lg font-bold font-mono text-cyan-300 truncate">
            {formatRupiah(totalJumlah)}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Akumulasi bruto pembayaran</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Nilai PPN</span>
            <Receipt className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-lg font-bold font-mono text-indigo-300 truncate">
            {formatRupiah(totalNilaiPpn)}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Total pungutan PPN terdaftar</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Status Faktur Pajak</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-emerald-400">
              {filteredList.length - totalPendingFaktur}
            </span>
            <span className="text-xs text-slate-400">Terbit</span>
            {totalPendingFaktur > 0 && (
              <span className="text-xs font-bold font-mono text-amber-400 bg-amber-500/20 px-1.5 py-0.2 rounded border border-amber-500/40">
                {totalPendingFaktur} Pending (-)
              </span>
            )}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Kuning = Belum terbit faktur</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Tersimpan di Google Drive</span>
            <FolderGit2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-mono text-blue-400">
              {totalWithGd}
            </span>
            <span className="text-xs text-slate-400">/ {filteredList.length}</span>
            <span className="text-xs font-semibold text-blue-300 bg-blue-500/20 px-1.5 py-0.2 rounded">
              {filteredList.length > 0 ? Math.round((totalWithGd / filteredList.length) * 100) : 0}%
            </span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Akses langsung arsip GD</div>
        </div>
      </div>

      {/* 3. Search Bar, Quick Filters, and Controls */}
      <div className="bg-slate-900/90 border border-slate-800 p-3 sm:p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari No. SP2D, Uraian, Penerima (PT), No. Faktur..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Filter Status Faktur */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-lg">
            <span className="text-[10px] text-slate-500 px-1.5 font-semibold uppercase">Faktur:</span>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                statusFilter === 'all' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('terbit')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                statusFilter === 'terbit' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Terbit
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                statusFilter === 'pending' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pending (-)
            </button>
          </div>

          {/* Filter Google Drive Link */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-lg">
            <span className="text-[10px] text-slate-500 px-1.5 font-semibold uppercase">Link GD:</span>
            <button
              onClick={() => setGdFilter('all')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                gdFilter === 'all' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setGdFilter('with_gd')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                gdFilter === 'with_gd' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Ada GD</span>
            </button>
            <button
              onClick={() => setGdFilter('no_gd')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                gdFilter === 'no_gd' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Belum Ada</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Table Representation Matching User Spreadsheet Exactly */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="p-3 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Tabel Rekapitulasi Sirea - SDPPI
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
              {filteredList.length} Baris
            </span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-2">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"></span>
              <span>Kuning = Faktur Belum Diterbitkan (-)</span>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/90 text-slate-300 border-b border-slate-800 font-semibold tracking-wider">
                <th className="py-3 px-3 w-10 text-center">No.</th>
                <th className="py-3 px-3.5 w-40">No. SP2D</th>
                <th className="py-3 px-3.5 min-w-[280px]">Uraian</th>
                <th className="py-3 px-3.5 w-60">Penerima</th>
                <th className="py-3 px-3.5 w-36 text-right">Jumlah</th>
                <th className="py-3 px-3.5 w-32 text-right">Nilai PPN</th>
                <th className="py-3 px-3.5 w-48">No. Faktur</th>
                <th className="py-3 px-3.5 w-28 text-center">Tgl. Faktur</th>
                <th className="py-3 px-3.5 w-48">Link GD (Google Drive)</th>
                <th className="py-3 px-3 w-20 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-sans">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <Receipt className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <p className="font-medium text-sm text-slate-400">Tidak ada data faktur pajak yang cocok</p>
                    <p className="text-xs text-slate-500 mt-1">Coba ubah kata kunci pencarian atau reset filter.</p>
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => {
                  const isFakturPending = item.noFaktur === '-' || item.statusFaktur === 'Pending';
                  const hasGdLink = item.linkGoogleDrive && item.linkGoogleDrive.trim() !== '';

                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isFakturPending ? 'bg-amber-950/10' : ''
                      }`}
                    >
                      {/* 1. Index */}
                      <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">
                        {idx + 1}
                      </td>

                      {/* 2. No. SP2D */}
                      <td className="py-3 px-3.5 font-mono text-slate-200 font-semibold tracking-wide select-all">
                        <div className="flex items-center gap-1.5">
                          <span>{item.noSp2d}</span>
                          <button
                            onClick={() => handleCopyText(item.noSp2d, `sp2d-${item.id}`)}
                            className="text-slate-500 hover:text-slate-300 cursor-pointer"
                            title="Copy No. SP2D"
                          >
                            {copiedId === `sp2d-${item.id}` ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* 3. Uraian */}
                      <td className="py-3 px-3.5 text-slate-300 leading-snug">
                        <div className="font-medium">{item.uraian}</div>
                        {item.keterangan && (
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {item.keterangan}
                          </div>
                        )}
                      </td>

                      {/* 4. Penerima */}
                      <td className="py-3 px-3.5 text-white font-medium">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span className="truncate">{item.penerima}</span>
                        </div>
                      </td>

                      {/* 5. Jumlah */}
                      <td className="py-3 px-3.5 font-mono font-semibold text-right text-emerald-400">
                        {formatRupiah(item.jumlah)}
                      </td>

                      {/* 6. Nilai PPN */}
                      <td className="py-3 px-3.5 font-mono text-right text-indigo-300">
                        {formatRupiah(item.nilaiPpn)}
                      </td>

                      {/* 7. No. Faktur (Highlighted yellow if '-' matching Excel attachment) */}
                      <td className="py-3 px-3.5 font-mono text-[11px]">
                        {isFakturPending ? (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-yellow-400 text-black font-extrabold shadow-sm border border-yellow-500">
                            <span>-</span>
                            <span className="text-[9px] uppercase tracking-wider font-sans font-bold">Belum Terbit</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-white font-medium select-all">{item.noFaktur}</span>
                            <button
                              onClick={() => handleCopyText(item.noFaktur, `faktur-${item.id}`)}
                              className="text-slate-500 hover:text-slate-300 cursor-pointer"
                              title="Copy No. Faktur Pajak"
                            >
                              {copiedId === `faktur-${item.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        )}
                      </td>

                      {/* 8. Tgl. Faktur */}
                      <td className="py-3 px-3.5 text-center font-mono text-[11px] text-slate-300">
                        {item.tglFaktur}
                      </td>

                      {/* 9. Link GD (Google Drive) */}
                      <td className="py-3 px-3.5">
                        {hasGdLink ? (
                          <div className="flex items-center gap-1.5">
                            <a
                              href={item.linkGoogleDrive}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 hover:text-blue-200 border border-blue-500/40 text-[11px] font-semibold transition-all shadow-sm group"
                              title={`Buka Link Google Drive: ${item.linkGoogleDrive}`}
                            >
                              <FolderGit2 className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
                              <span>Buka GD</span>
                              <ExternalLink className="w-2.5 h-2.5 ml-0.5 opacity-70" />
                            </a>

                            <button
                              onClick={() => {
                                setQuickGdTarget(item);
                                setQuickGdUrl(item.linkGoogleDrive || '');
                              }}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                              title="Edit Link Google Drive"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>

                            <button
                              onClick={() => handleCopyText(item.linkGoogleDrive || '', `gd-${item.id}`)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                              title="Copy URL Google Drive"
                            >
                              {copiedId === `gd-${item.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setQuickGdTarget(item);
                              setQuickGdUrl('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-dashed border-amber-600/50 hover:border-amber-500 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[10px] font-medium cursor-pointer transition-colors"
                            title="Tambahkan URL link berkas Google Drive untuk faktur ini"
                          >
                            <LinkIcon className="w-3 h-3 text-amber-400" />
                            <span>+ Link GD</span>
                          </button>
                        )}
                      </td>

                      {/* 10. Aksi */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 cursor-pointer transition-colors"
                            title="Edit Data Faktur Pajak"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Yakin ingin menghapus data faktur SP2D ${item.noSp2d}?`)) {
                                onDeleteFaktur(item.id);
                              }
                            }}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer transition-colors"
                            title="Hapus Data"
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
            {/* Table Summary Footer */}
            {filteredList.length > 0 && (
              <tfoot className="bg-slate-950 font-bold border-t-2 border-slate-700 text-slate-200">
                <tr>
                  <td colSpan={4} className="py-3 px-3.5 text-right uppercase tracking-wider text-xs">
                    Total Keseluruhan ({filteredList.length} Item SP2D):
                  </td>
                  <td className="py-3 px-3.5 text-right font-mono text-emerald-400 text-sm">
                    {formatRupiah(totalJumlah)}
                  </td>
                  <td className="py-3 px-3.5 text-right font-mono text-indigo-300 text-sm">
                    {formatRupiah(totalNilaiPpn)}
                  </td>
                  <td colSpan={4} className="py-3 px-3.5 text-slate-400 text-[11px] font-normal">
                    {totalWithGd} berkas tersimpan di Google Drive • {totalPendingFaktur} faktur belum terbit
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* 5. MODAL FORM: Tambah / Edit Data Faktur Pajak */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingFaktur ? 'Edit Data Faktur Pajak' : 'Tambah Data Faktur Pajak Baru'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Format resmi penatausahaan Sirea - Ditjen SDPPI / Infrastruktur Digital
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-base font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveForm} className="p-4 sm:p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* No. SP2D */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    No. SP2D *
                  </label>
                  <input
                    type="text"
                    required
                    value={formNoSp2d}
                    onChange={(e) => setFormNoSp2d(e.target.value)}
                    placeholder="Contoh: 260180000089854"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Tgl. Faktur */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Tanggal Faktur *
                  </label>
                  <input
                    type="date"
                    required
                    value={formTglFaktur}
                    onChange={(e) => setFormTglFaktur(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Penerima / Nama Perusahaan */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Penerima (PT / Rekanan / Pihak Ketiga) *
                </label>
                <input
                  type="text"
                  required
                  value={formPenerima}
                  onChange={(e) => setFormPenerima(e.target.value)}
                  placeholder="Contoh: PT CYBER NETWORK INDONESIA"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Uraian Pekerjaan / Pengadaan */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Uraian Belanja / Pengadaan *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formUraian}
                  onChange={(e) => setFormUraian(e.target.value)}
                  placeholder="Contoh: Pengadaan Barang dan jasa - Pembayaran PENYEDIAAN AKSES INTERNET..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Jumlah (Rp) & Nilai PPN (Rp) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-semibold">
                      Jumlah Belanja (Rp Bruto) *
                    </label>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {formatRupiah(formJumlah)}
                    </span>
                  </div>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formJumlah}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormJumlah(val);
                      recalcModalTaxes(val, formUsePpn11, formUsePph2);
                    }}
                    placeholder="39895000"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-semibold">
                      Nilai PPN (Rp) *
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleAutoCalcPpn(0.11)}
                        className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-700/60 text-[9px] font-bold cursor-pointer"
                        title="Hitung PPN 11% otomatis dari Jumlah"
                      >
                        Auto 11%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAutoCalcPpn(0.12)}
                        className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-700/60 text-[9px] font-bold cursor-pointer"
                        title="Hitung PPN 12% otomatis dari Jumlah"
                      >
                        Auto 12%
                      </button>
                    </div>
                  </div>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formNilaiPpn}
                    onChange={(e) => setFormNilaiPpn(Number(e.target.value))}
                    placeholder="3953559"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Opsi Pajak 11% & 2% */}
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-semibold text-slate-300 text-[11px]">
                    Opsi Perhitungan Pajak (PPN 11% &amp; PPh 2%)
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formUsePpn11}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setFormUsePpn11(next);
                          recalcModalTaxes(formJumlah, next, formUsePph2);
                        }}
                        className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span>PPN 11%</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formUsePph2}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setFormUsePph2(next);
                          recalcModalTaxes(formJumlah, formUsePpn11, next);
                        }}
                        className="rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                      />
                      <span>PPh 2%</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-slate-400 font-sans block">Nilai Kena Pajak (÷ 1,11)</span>
                    <span className="text-cyan-300 font-semibold">{formatRupiah(formNilaiDpp)}</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-slate-400 font-sans block">Tanpa Pajak 11% (÷ 1,11 ÷ 1,02)</span>
                    <span className="text-emerald-300 font-semibold">{formatRupiah(formNilaiTanpaPpn11)}</span>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-sans block mb-0.5">Nilai PPh 2% (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      value={formNilaiPph}
                      onChange={(e) => setFormNilaiPph(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* No. Faktur Pajak */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-semibold">
                    No. Faktur Pajak *
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormNoFaktur('-')}
                    className="text-[10px] text-amber-400 hover:underline cursor-pointer font-bold"
                  >
                    Set Belum Terbit (-)
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={formNoFaktur}
                  onChange={(e) => setFormNoFaktur(e.target.value)}
                  placeholder="02002600348883799 atau isi '-' jika belum terbit"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Isi dengan tanda <b className="text-amber-400">-</b> jika faktur pajak sedang dalam proses atau belum diterbitkan oleh rekanan.
                </span>
              </div>

              {/* KOLOM LINK DARI GD (GOOGLE DRIVE) */}
              <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-blue-300 font-bold flex items-center gap-1.5">
                    <FolderGit2 className="w-4 h-4 text-blue-400" />
                    <span>Link Google Drive (GD)</span>
                  </label>
                  {formLinkGd && (
                    <a
                      href={formLinkGd}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Uji Buka Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-blue-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={formLinkGd}
                    onChange={(e) => setFormLinkGd(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/... atau https://drive.google.com/file/d/..."
                    className="w-full bg-slate-950 border border-blue-500/50 rounded-lg pl-9 pr-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-blue-400 placeholder-slate-600"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  Kolom ini menampung tautan folder atau file scan faktur pajak di Google Drive satker untuk mempercepat verifikasi & pencarian dokumen audit.
                </p>
              </div>

              {/* Keterangan Tambahan */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Keterangan / Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  placeholder="Contoh: Sudah diperiksa penguji perbendaharaan, e-Faktur sah"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Form Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer shadow-lg shadow-emerald-600/30"
                >
                  {editingFaktur ? 'Simpan Perubahan' : 'Tambahkan Faktur Pajak'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. QUICK MODAL: Edit Link Google Drive */}
      {quickGdTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-blue-500/40 rounded-2xl w-full max-w-lg p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <FolderGit2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Tautkan Link Google Drive</h4>
                  <p className="text-[11px] text-slate-400">
                    SP2D: {quickGdTarget.noSp2d} • {quickGdTarget.penerima}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickGdTarget(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-slate-300 font-semibold block">
                URL Google Drive File / Folder:
              </label>
              <input
                type="url"
                autoFocus
                value={quickGdUrl}
                onChange={(e) => setQuickGdUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full bg-slate-950 border border-blue-500/60 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-blue-400"
              />
              <p className="text-[10px] text-slate-500">
                Tempelkan tautan file scan faktur atau folder Google Drive untuk mempermudah pencarian berkas.
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              {quickGdUrl && (
                <a
                  href={quickGdUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline text-xs flex items-center gap-1 font-semibold"
                >
                  <span>Cek Tautan</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setQuickGdTarget(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveQuickGd}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer shadow-md shadow-blue-600/30"
                >
                  Simpan Link GD
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
