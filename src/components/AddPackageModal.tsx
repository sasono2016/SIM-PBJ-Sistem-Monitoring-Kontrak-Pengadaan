import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Save, CheckCircle2, CreditCard, Calendar, Trash2, ListPlus, Sparkles, Layers, Layers2 } from 'lucide-react';
import { PaketPekerjaan, MetodePengadaan, KategoriPBJ, StatusPaket, ItemPekerjaan } from '../types';
import { TerminSchedulePopup, TerminItemDraft, parseTerminCount, generateDefaultSchedule } from './TerminSchedulePopup';
import { formatRupiah } from '../utils/formatters';

interface AddPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (paket: PaketPekerjaan, terminSchedule?: TerminItemDraft[]) => void;
  editingPaket?: PaketPekerjaan | null;
}

export const DAFTAR_OPSI_TERMIN = [
  'Pembayaran Langsung',
  'Termin 1',
  'Termin 2',
  'Termin 3',
  'Termin 4',
  'Termin 5',
  'Termin 6',
  'Termin 7',
  'Termin 8',
  'Termin 9',
  'Termin 10',
  'Termin 11',
  'Termin 12'
] as const;

export const AddPackageModal: React.FC<AddPackageModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingPaket
}) => {
  const [namaPaket, setNamaPaket] = useState('');
  const [vendor, setVendor] = useState('');
  const [metode, setMetode] = useState<MetodePengadaan>('E-Katalog / E-Purchasing');
  const [kategori, setKategori] = useState<KategoriPBJ>('Jasa Lainnya');
  const [nilaiRp, setNilaiRp] = useState<number>(500000000);
  const [status, setStatus] = useState<StatusPaket>('Pelaksanaan');
  const [nomorKontrak, setNomorKontrak] = useState('');
  const [tglKontrak, setTglKontrak] = useState('2026-03-01');
  const [tglBerakhir, setTglBerakhir] = useState('2026-11-30');
  const [pelaksanaanStatus, setPelaksanaanStatus] = useState<'Belum Mulai' | 'On Track' | 'Kritis' | 'Selesai'>('On Track');
  const [sppSaktiNo, setSppSaktiNo] = useState('');
  const [realisasiTermin, setRealisasiTermin] = useState<string>('Termin 1');
  const [rencana, setRencana] = useState('');
  const [catatan, setCatatan] = useState('');
  const [isTerminPopupOpen, setIsTerminPopupOpen] = useState(false);
  const [terminSchedule, setTerminSchedule] = useState<TerminItemDraft[]>([]);
  const [itemsPekerjaan, setItemsPekerjaan] = useState<ItemPekerjaan[]>([]);

  useEffect(() => {
    if (editingPaket) {
      setNamaPaket(editingPaket.namaPaket);
      setVendor(editingPaket.vendor);
      setMetode(editingPaket.metode);
      setKategori(editingPaket.kategori);
      setNilaiRp(editingPaket.nilaiRp);
      setStatus(editingPaket.status);
      setNomorKontrak(editingPaket.nomorKontrak || '');
      setTglKontrak(editingPaket.delivery.tglKontrak);
      setTglBerakhir(editingPaket.delivery.tglBerakhir);
      setPelaksanaanStatus(editingPaket.delivery.pelaksanaanStatus);
      setSppSaktiNo(editingPaket.delivery.sppSaktiNo || '');
      const currentTermin = editingPaket.tahapanPbj.realisasiTermin || 'Termin 1';
      setRealisasiTermin(currentTermin);
      setRencana(editingPaket.tahapanPbj.rencana || '');
      setCatatan(editingPaket.tahapanPbj.catatan || '');

      const count = parseTerminCount(currentTermin);
      setTerminSchedule(generateDefaultSchedule(count, editingPaket.nilaiRp, editingPaket.delivery.tglKontrak, editingPaket.delivery.tglBerakhir));

      if (editingPaket.itemsPekerjaan && editingPaket.itemsPekerjaan.length > 0) {
        setItemsPekerjaan(editingPaket.itemsPekerjaan);
      } else {
        setItemsPekerjaan([
          {
            id: `ITM-1`,
            namaItem: editingPaket.namaPaket,
            spesifikasi: 'Sesuai Kerangka Acuan Kerja (KAK) & Surat Pesanan',
            volume: 1,
            satuan: 'Bulan Layanan',
            hargaSatuan: editingPaket.nilaiRp,
            totalHarga: editingPaket.nilaiRp,
            terminTarget: 'Semua',
            keterangan: 'Sesuai'
          }
        ]);
      }
    } else {
      setNamaPaket('');
      setVendor('');
      setMetode('E-Katalog / E-Purchasing');
      setKategori('Jasa Lainnya');
      setNilaiRp(500000000);
      setStatus('Pelaksanaan');
      setNomorKontrak('');
      setTglKontrak('2026-03-01');
      setTglBerakhir('2026-11-30');
      setPelaksanaanStatus('On Track');
      setSppSaktiNo('');
      setRealisasiTermin('Termin 1');
      setRencana('');
      setCatatan('');
      setTerminSchedule(generateDefaultSchedule(1, 500000000, '2026-03-01', '2026-11-30'));
      setItemsPekerjaan([
        {
          id: `ITM-1`,
          namaItem: 'Penyediaan Layanan / Pekerjaan Utama Sesuai Spesifikasi Teknis',
          spesifikasi: 'Sesuai Kerangka Acuan Kerja (KAK) & Surat Pesanan',
          volume: 1,
          satuan: 'Bulan Layanan',
          hargaSatuan: 500000000,
          totalHarga: 500000000,
          terminTarget: 'Semua',
          keterangan: 'Sesuai'
        }
      ]);
    }
  }, [editingPaket, isOpen]);

  const handleTerminDropboxChange = (val: string) => {
    setRealisasiTermin(val);
    const count = parseTerminCount(val);
    const newItems = generateDefaultSchedule(count, Number(nilaiRp) || 0, tglKontrak, tglBerakhir);
    setTerminSchedule(newItems);
    setIsTerminPopupOpen(true);
  };

  const handleAddItem = () => {
    const nextIdx = itemsPekerjaan.length + 1;
    const newItem: ItemPekerjaan = {
      id: `ITM-${Date.now().toString().slice(-4)}-${nextIdx}`,
      namaItem: '',
      spesifikasi: '',
      volume: 1,
      satuan: 'Bulan Layanan',
      hargaSatuan: 0,
      totalHarga: 0,
      terminTarget: 'Semua',
      keterangan: 'Sesuai'
    };
    setItemsPekerjaan([...itemsPekerjaan, newItem]);
  };

  const handleUpdateItem = (index: number, field: keyof ItemPekerjaan, val: any) => {
    setItemsPekerjaan(prev => {
      const updated = [...prev];
      const item = { ...updated[index], [field]: val };
      if (field === 'volume' || field === 'hargaSatuan') {
        const vol = field === 'volume' ? Number(val) : Number(item.volume);
        const price = field === 'hargaSatuan' ? Number(val) : Number(item.hargaSatuan);
        item.totalHarga = (vol || 0) * (price || 0);
      }
      updated[index] = item;
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setItemsPekerjaan(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleApplyMultiItemPreset = () => {
    const total = Number(nilaiRp) || 500000000;
    const part1 = Math.round(total * 0.65);
    const part2 = Math.round(total * 0.20);
    const part3 = total - part1 - part2;

    setItemsPekerjaan([
      {
        id: `ITM-${Date.now()}-1`,
        namaItem: `${namaPaket || 'Penyediaan Bandwidth Dedicated & Konektivitas Utama'}`,
        spesifikasi: 'Kapasitas Dedicated 1:1, CIR 100%, IP Public /29, SLA 99.5%',
        volume: 1,
        satuan: 'Bulan Layanan',
        hargaSatuan: part1,
        totalHarga: part1,
        terminTarget: 'Semua',
        keterangan: 'Sesuai Spesifikasi Teknis'
      },
      {
        id: `ITM-${Date.now()}-2`,
        namaItem: 'Perangkat Hardware Router Gateway & Appliance Security',
        spesifikasi: 'Dual Power Supply Redundant, Throughput 1 Gbps, Rackmount 1U',
        volume: 1,
        satuan: 'Unit / Bulan',
        hargaSatuan: part2,
        totalHarga: part2,
        terminTarget: 'Semua',
        keterangan: 'Sesuai'
      },
      {
        id: `ITM-${Date.now()}-3`,
        namaItem: 'Jasa Pemeliharaan, Monitoring SLA & Technical Support 24/7',
        spesifikasi: 'MTTR < 4 Jam, Onsite Engineer Standby, Laporan Performa Bulanan',
        volume: 1,
        satuan: 'Paket / Bulan',
        hargaSatuan: part3,
        totalHarga: part3,
        terminTarget: 'Semua',
        keterangan: 'Sesuai SLA'
      }
    ]);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPaket || !vendor) return;

    const baseDelivery = editingPaket ? editingPaket.delivery : {
      dokumenPersiapan: true,
      suratPesanan: true,
      kom: true,
      aktivasi: false,
      preventiveMaintenance: false,
      sharingSession: false,
      dokumenAkhir: false,
      bastPembayaran: false,
      sppSakti: false
    };

    const baseTahapan = editingPaket ? editingPaket.tahapanPbj : {
      kak: true,
      emailRfi: true,
      dokPersiapan: true,
      hps: true,
      klikNegosiasi: true,
      suratPesanan: true,
      pelaksanaan: false,
      bastPayment: false
    };

    const newPaket: PaketPekerjaan = {
      id: editingPaket ? editingPaket.id : `PKT-${Date.now().toString().slice(-4)}`,
      kodeRup: editingPaket ? editingPaket.kodeRup : `RUP-${Math.floor(1000000 + Math.random() * 9000000)}`,
      namaPaket,
      vendor,
      metode,
      kategori,
      nilaiRp: Number(nilaiRp),
      realisasiRp: editingPaket ? editingPaket.realisasiRp : 0,
      status,
      nomorKontrak,
      delivery: {
        ...baseDelivery,
        tglKontrak,
        tglBerakhir,
        pelaksanaanStatus,
        sppSaktiNo: sppSaktiNo || undefined,
        sppSakti: !!sppSaktiNo
      },
      tahapanPbj: {
        ...baseTahapan,
        realisasiTermin,
        rencana,
        catatan
      },
      itemsPekerjaan: itemsPekerjaan.length > 0 ? itemsPekerjaan : undefined,
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    onSave(newPaket, terminSchedule);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">
              {editingPaket ? 'Edit Paket Pengadaan / Pekerjaan' : 'Tambah Paket Pengadaan Baru'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Nama Paket / Pekerjaan *</label>
              <input
                type="text"
                required
                value={namaPaket}
                onChange={(e) => setNamaPaket(e.target.value)}
                placeholder="e.g. Pemeliharaan Infrastruktur Jaringan & Server"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Nama Perusahaan / Vendor *</label>
              <input
                type="text"
                required
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="e.g. PT Telekomunikasi Solusindo"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Nilai Kontrak (Rp) *</label>
              <input
                type="number"
                required
                value={nilaiRp}
                onChange={(e) => setNilaiRp(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Metode Pengadaan *</label>
              <select
                value={metode}
                onChange={(e) => setMetode(e.target.value as MetodePengadaan)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="E-Katalog / E-Purchasing">E-Katalog / E-Purchasing</option>
                <option value="Pengadaan Langsung">Pengadaan Langsung</option>
                <option value="Tender Pascakualifikasi">Tender Pascakualifikasi</option>
                <option value="Tender Prakualifikasi">Tender Prakualifikasi</option>
                <option value="Seleksi">Seleksi</option>
                <option value="Penunjukan Langsung">Penunjukan Langsung</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Kategori PBJ *</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KategoriPBJ)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Barang">Barang</option>
                <option value="Jasa Lainnya">Jasa Lainnya</option>
                <option value="Konsultansi">Konsultansi</option>
                <option value="Pekerjaan Konstruksi">Pekerjaan Konstruksi</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Status Proyek *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusPaket)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Persiapan">Persiapan</option>
                <option value="Pemilihan / Negosiasi">Pemilihan / Negosiasi</option>
                <option value="Kontrak / SPK">Kontrak / SPK</option>
                <option value="Pelaksanaan">Pelaksanaan</option>
                <option value="BAST / Serah Terima">BAST / Serah Terima</option>
                <option value="Pembayaran / SPP SAKTI">Pembayaran / SPP SAKTI</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Status Pelaksanaan Delivery</label>
              <select
                value={pelaksanaanStatus}
                onChange={(e) => setPelaksanaanStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Belum Mulai">Belum Mulai</option>
                <option value="On Track">On Track</option>
                <option value="Kritis">Kritis</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Nomor Kontrak / Surat Pesanan</label>
              <input
                type="text"
                value={nomorKontrak}
                onChange={(e) => setNomorKontrak(e.target.value)}
                placeholder="e.g. 027/SP/PUSDATIN/2026"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Nomor SPP SAKTI (Jika Terbit)</label>
              <input
                type="text"
                value={sppSaktiNo}
                onChange={(e) => setSppSaktiNo(e.target.value)}
                placeholder="e.g. SPP-SAKTI/2026/0481"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tanggal Mulai Kontrak</label>
              <input
                type="date"
                value={tglKontrak}
                onChange={(e) => setTglKontrak(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tanggal Berakhir Kontrak</label>
              <input
                type="date"
                value={tglBerakhir}
                onChange={(e) => setTglBerakhir(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">
                Realisasi / Termin Saat Ini *
              </label>
              <select
                value={realisasiTermin}
                onChange={(e) => handleTerminDropboxChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {DAFTAR_OPSI_TERMIN.map((opsi) => (
                  <option key={opsi} value={opsi}>
                    {opsi}
                  </option>
                ))}
                {/* Opsi data lama jika nilainya belum masuk di 13 opsi standar */}
                {realisasiTermin && !DAFTAR_OPSI_TERMIN.includes(realisasiTermin as any) && (
                  <option value={realisasiTermin}>
                    {realisasiTermin} (Data Tersimpan)
                  </option>
                )}
              </select>

              {/* Box Info & Trigger Popup Form Pembayaran */}
              <div className="mt-2.5 p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 text-xs">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-200 font-medium">
                      Jadwal Pembayaran: <b className="text-white">{terminSchedule.length} Termin Terbentuk</b>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Total: <span className="font-mono text-amber-300 font-semibold">{formatRupiah(terminSchedule.reduce((a, b) => a + b.nilaiRp, 0))}</span> • Terbagi otomatis dari Nilai Kontrak
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTerminPopupOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs cursor-pointer flex items-center gap-1.5 shadow-sm shadow-blue-600/30 shrink-0 self-start sm:self-auto"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Atur Tanggal & Nominal Termin</span>
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 space-y-3 p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div>
                  <label className="text-slate-200 font-bold flex items-center gap-2">
                    <ListPlus className="w-4 h-4 text-amber-400" />
                    <span>Rencana Kegiatan & Item-Item Pekerjaan</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {itemsPekerjaan.length} Item
                    </span>
                  </label>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tambahkan rincian pekerjaan (bisa lebih dari satu). Seluruh item ini akan otomatis muncul pada lampiran Berita Acara Penyelesaian Pekerjaan (BAPP) saat pembuatan tagihan.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleApplyMultiItemPreset}
                    className="px-2.5 py-1 rounded bg-indigo-950/70 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                    title="Isi otomatis 3 item contoh: Bandwidth Dedicated + Router Hardware + Support SLA"
                  >
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Preset Multi-Item</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-sm shadow-blue-600/30"
                  >
                    <PlusCircle className="w-3 h-3" />
                    <span>+ Tambah Item</span>
                  </button>
                </div>
              </div>

              {/* Input Rencana Umum */}
              <div>
                <label className="text-slate-400 text-[11px] block mb-1">
                  Ringkasan / Agenda Rencana Kegiatan Berikutnya
                </label>
                <input
                  type="text"
                  value={rencana}
                  onChange={(e) => setRencana(e.target.value)}
                  placeholder="e.g. Uji Beban, Verifikasi Hasil Pemeriksaan & Penerbitan BAST/BAP Termin Berikutnya"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 text-xs"
                />
              </div>

              {/* Daftar Multi-Item Pekerjaan */}
              <div className="space-y-2.5 mt-2">
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Rincian Item Pekerjaan yang Akan Dibayarkan:</span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">
                    Total Item: {formatRupiah(itemsPekerjaan.reduce((acc, itm) => acc + (Number(itm.totalHarga) || 0), 0))}
                  </span>
                </div>

                {itemsPekerjaan.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-slate-800 text-center text-slate-500 text-xs">
                    Belum ada item pekerjaan. Klik "+ Tambah Item" atau "Preset Multi-Item" untuk menambahkan rincian pekerjaan.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {itemsPekerjaan.map((item, idx) => (
                      <div 
                        key={item.id || idx}
                        className="p-3 rounded-lg bg-slate-900/90 border border-slate-700/80 hover:border-slate-600 space-y-2 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[11px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="Nama Item Pekerjaan / Rincian Produk (e.g. CNI Fiber Optik 200 Mbps Dedicated)"
                            value={item.namaItem}
                            onChange={(e) => handleUpdateItem(idx, 'namaItem', e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white font-medium text-xs focus:outline-none focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            title="Hapus item pekerjaan ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Detail Spesifikasi & Angka */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-[11px]">
                          <div className="sm:col-span-12">
                            <input
                              type="text"
                              placeholder="Spesifikasi teknis (e.g. CIR 100%, IP Public /29, Latency < 20ms, SLA 99.5%)"
                              value={item.spesifikasi || ''}
                              onChange={(e) => handleUpdateItem(idx, 'spesifikasi', e.target.value)}
                              className="w-full bg-slate-950/70 border border-slate-800 rounded px-2 py-1 text-slate-300 placeholder:text-slate-600 text-[11px] focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-slate-400 text-[10px] block">Volume</label>
                            <input
                              type="number"
                              min={1}
                              value={item.volume}
                              onChange={(e) => handleUpdateItem(idx, 'volume', Number(e.target.value))}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-slate-400 text-[10px] block">Satuan</label>
                            <input
                              type="text"
                              value={item.satuan}
                              onChange={(e) => handleUpdateItem(idx, 'satuan', e.target.value)}
                              placeholder="Bulan / Unit / Paket"
                              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white text-xs focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="text-slate-400 text-[10px] block">Harga Satuan (Rp)</label>
                            <input
                              type="number"
                              min={0}
                              value={item.hargaSatuan}
                              onChange={(e) => handleUpdateItem(idx, 'hargaSatuan', Number(e.target.value))}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="text-slate-400 text-[10px] block">Total Harga (Rp)</label>
                            <div className="w-full bg-slate-950/50 border border-slate-800 rounded px-2 py-1 text-amber-300 font-mono font-bold text-xs truncate">
                              {formatRupiah(item.totalHarga)}
                            </div>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-slate-400 text-[10px] block">Alokasi Termin</label>
                            <select
                              value={item.terminTarget || 'Semua'}
                              onChange={(e) => handleUpdateItem(idx, 'terminTarget', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-1 text-slate-200 text-[11px] focus:outline-none cursor-pointer"
                            >
                              <option value="Semua">Semua (Tiap Bulan)</option>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                                <option key={num} value={num}>Termin {num}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Catatan & Keterangan</label>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan pelaksanaan, tindak lanjut, kendala teknis..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{editingPaket ? 'Simpan Perubahan' : 'Tambahkan Paket'}</span>
            </button>
          </div>
        </form>

        {/* Pop-up Form Pembayaran & Pembagian Termin */}
        <TerminSchedulePopup
          isOpen={isTerminPopupOpen}
          onClose={() => setIsTerminPopupOpen(false)}
          onConfirm={(items) => {
            setTerminSchedule(items);
            setIsTerminPopupOpen(false);
          }}
          nilaiKontrak={Number(nilaiRp) || 0}
          namaPaket={namaPaket}
          vendor={vendor}
          selectedTerminOption={realisasiTermin}
          tglKontrak={tglKontrak}
          tglBerakhir={tglBerakhir}
          initialItems={terminSchedule}
        />
      </div>
    </div>
  );
};
