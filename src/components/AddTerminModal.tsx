import React, { useState } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { JadwalTermin, PaketPekerjaan } from '../types';

interface AddTerminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (termin: JadwalTermin) => void;
  paketList: PaketPekerjaan[];
}

export const AddTerminModal: React.FC<AddTerminModalProps> = ({
  isOpen,
  onClose,
  onSave,
  paketList
}) => {
  const [selectedPaketId, setSelectedPaketId] = useState(paketList[0]?.id || '');
  const [terminName, setTerminName] = useState('Termin 1 (Progress 30%)');
  const [tanggalJadwal, setTanggalJadwal] = useState('2026-06-15');
  const [nilaiRp, setNilaiRp] = useState(300000000);
  const [persentase, setPersentase] = useState(30);
  const [statusPembayaran, setStatusPembayaran] = useState<JadwalTermin['statusPembayaran']>('Menunggu Jadwal');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = paketList.find(p => p.id === selectedPaketId);

    const newTermin: JadwalTermin = {
      id: `TRM-${Date.now().toString().slice(-4)}`,
      paketId: selectedPaketId,
      perusahaan: matched ? matched.vendor : 'Vendor',
      termin: terminName,
      tanggalJadwal,
      nilaiRp: Number(nilaiRp),
      pekerjaan: matched ? matched.namaPaket : 'Pekerjaan',
      statusPembayaran,
      persentase: Number(persentase)
    };

    onSave(newTermin);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 bg-gradient-to-r from-purple-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-400" />
            Tambah Jadwal Termin Pembayaran (Tabel 5)
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Pilih Paket Pekerjaan *</label>
            <select
              value={selectedPaketId}
              onChange={(e) => setSelectedPaketId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500"
            >
              {paketList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.namaPaket} — {p.vendor}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Nama Termin *</label>
            <input
              type="text"
              required
              value={terminName}
              onChange={(e) => setTerminName(e.target.value)}
              placeholder="e.g. Termin 2 (Progress Fisik 60%)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tanggal Jadwal Pembayaran *</label>
              <input
                type="date"
                required
                value={tanggalJadwal}
                onChange={(e) => setTanggalJadwal(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Status Pembayaran</label>
              <select
                value={statusPembayaran}
                onChange={(e) => setStatusPembayaran(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Menunggu Jadwal">Menunggu Jadwal</option>
                <option value="Proses BAST">Proses BAST</option>
                <option value="SPP SAKTI Terbit">SPP SAKTI Terbit</option>
                <option value="Lunas">Lunas (SP2D Cair)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Nilai Pembayaran (Rp) *</label>
              <input
                type="number"
                required
                value={nilaiRp}
                onChange={(e) => setNilaiRp(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Porsi / Persentase Kontrak (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={persentase}
                onChange={(e) => setPersentase(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/30 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Jadwal Termin</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
