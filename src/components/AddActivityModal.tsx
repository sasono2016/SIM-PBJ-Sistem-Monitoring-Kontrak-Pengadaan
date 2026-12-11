import React, { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { KegiatanLog, StatusKegiatan, PaketPekerjaan } from '../types';

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (kegiatan: KegiatanLog) => void;
  paketList: PaketPekerjaan[];
  editingKegiatan?: KegiatanLog | null;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  paketList,
  editingKegiatan
}) => {
  const [selectedPaketId, setSelectedPaketId] = useState(paketList[0]?.id || '');
  const [kegiatan, setKegiatan] = useState('');
  const [status, setStatus] = useState<StatusKegiatan>('Sedang Berjalan');
  const [keterangan, setKeterangan] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [pic, setPic] = useState('Tim Teknis / Pengawas');

  useEffect(() => {
    if (editingKegiatan) {
      setSelectedPaketId(editingKegiatan.paketId);
      setKegiatan(editingKegiatan.kegiatan);
      setStatus(editingKegiatan.status);
      setKeterangan(editingKegiatan.keterangan);
      setTanggal(editingKegiatan.tanggal);
      setPic(editingKegiatan.pic);
    } else {
      setSelectedPaketId(paketList[0]?.id || '');
      setKegiatan('');
      setStatus('Sedang Berjalan');
      setKeterangan('');
      setTanggal(new Date().toISOString().slice(0, 10));
      setPic('Tim Teknis / Pengawas');
    }
  }, [editingKegiatan, isOpen, paketList]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kegiatan) return;

    const matched = paketList.find(p => p.id === selectedPaketId);

    const log: KegiatanLog = {
      id: editingKegiatan ? editingKegiatan.id : `KEG-${Date.now().toString().slice(-4)}`,
      paketId: selectedPaketId,
      namaPaket: matched ? matched.namaPaket : 'Paket Pengadaan',
      vendor: matched ? matched.vendor : 'Vendor',
      kegiatan,
      status,
      keterangan,
      tanggal,
      pic
    };

    onSave(log);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 bg-gradient-to-r from-cyan-900 via-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            {editingKegiatan ? 'Edit Log Kegiatan Proyek' : 'Tambah Catatan Kegiatan Proyek (Tabel 3)'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Paket / Pekerjaan *</label>
            <select
              value={selectedPaketId}
              onChange={(e) => setSelectedPaketId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              {paketList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.namaPaket} ({p.vendor})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Kegiatan / Agenda Proyek *</label>
            <input
              type="text"
              required
              value={kegiatan}
              onChange={(e) => setKegiatan(e.target.value)}
              placeholder="e.g. Kick-off Meeting, Uji Beban Server, Penandatanganan BAST"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Status Kegiatan *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusKegiatan)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Selesai">Selesai</option>
                <option value="Sedang Berjalan">Sedang Berjalan</option>
                <option value="Terjadwal">Terjadwal</option>
                <option value="Terkendala">Terkendala</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tanggal Kegiatan *</label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Penanggung Jawab (PIC)</label>
            <input
              type="text"
              value={pic}
              onChange={(e) => setPic(e.target.value)}
              placeholder="e.g. Ir. Bambang (PPK) / Ahmad (Lead Engineer)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Keterangan / Tindak Lanjut *</label>
            <textarea
              rows={3}
              required
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Rincian hasil kegiatan, notulensi, tindak lanjut atau kendala teknis..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            />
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
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-600/30 flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Catatan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
