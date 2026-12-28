import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Save, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  Building2, 
  Calendar, 
  DollarSign, 
  FileCheck, 
  UserCheck, 
  Copy, 
  Check, 
  RotateCcw,
  Search,
  ExternalLink,
  Layers,
  FileSpreadsheet,
  FileDown,
  Trash2,
  Plus,
  RefreshCw,
  ChevronDown
} from 'lucide-react';

import { PaketPekerjaan, RealisasiBulanan, JadwalTermin, TagihanBAP, ItemPekerjaan } from '../types';
import { formatRupiah, terbilangRupiah, formatDateLegalIndo, formatDateIndo } from '../utils/formatters';
import { KOP_SURAT_IMAGE_BASE64 } from '../data/kopSuratBase64';
// @ts-ignore
import html2pdf from 'html2pdf.js';


interface InvoiceGeneratorTabProps {
  paketList: PaketPekerjaan[];
  realisasiList: RealisasiBulanan[];
  terminList: JadwalTermin[];
  tagihanList: TagihanBAP[];
  onSaveTagihan: (tagihan: TagihanBAP) => void;
  onUpdatePaketDelivery?: (paketId: string, deliveryKey: string, val: boolean) => void;
}

export const InvoiceGeneratorTab: React.FC<InvoiceGeneratorTabProps> = ({
  paketList,
  realisasiList,
  terminList,
  tagihanList,
  onSaveTagihan,
  onUpdatePaketDelivery
}) => {
  // Selected package from database
  const [selectedPaketId, setSelectedPaketId] = useState<string>(() => {
    return paketList.find(p => p.id === 'PKT-000')?.id || paketList[0]?.id || '';
  });

  // Selected cash flow month
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('mei');
  const [activeDocTab, setActiveDocTab] = useState<'resume' | 'spp' | 'bap' | 'baphp' | 'bapp' | 'lampiran' | 'kwitansi'>('resume');
  const [resumeSubTab] = useState<'all' | 'resume' | 'termin' | 'lampiran'>('all');
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isDocDropdownOpen, setIsDocDropdownOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Form Fields
  const [nomorBap, setNomorBap] = useState('3759/BAP/PPK/DJID.1/UP.01.04/10/2026');
  const [nomorBaphp, setNomorBaphp] = useState('3729/BAPHP/PPK/DJID.1/UP.01.04/10/2026');
  const [nomorBapp, setNomorBapp] = useState('3730/BAPP/PPK/DJID.1/UP.01.04/10/2026');
  const [tanggalBap, setTanggalBap] = useState('2026-10-02');
  const [tanggalPemeriksaan, setTanggalPemeriksaan] = useState('2026-10-01');

  // Pihak Pertama (PPK)
  const [instansiHeader, setInstansiHeader] = useState('KEMENTERIAN KOMUNIKASI DAN DIGITAL RI');
  const [ditjenHeader, setDitjenHeader] = useState('DIREKTORAT JENDERAL INFRASTRUKTUR DIGITAL');
  const [sekretariatHeader, setSekretariatHeader] = useState('SEKRETARIAT DIREKTORAT JENDERAL INFRASTRUKTUR DIGITAL');
  const [alamatKantor, setAlamatKantor] = useState('Menara Danareksa Lt. 22, Jl. Medan Merdeka Selatan No. 14, Kec. Gambir, Jakarta Pusat 10110');
  const [namaPpk, setNamaPpk] = useState('ABDUL AZIZ NUR AKBAR');
  const [nipPpk, setNipPpk] = useState('198711212011011011');
  const [jabatanPpk, setJabatanPpk] = useState('Pejabat Pembuat Komitmen');

  // Pihak Kedua (Vendor)
  const [namaPerusahaan, setNamaPerusahaan] = useState('PT. CYBER NETWORK INDONESIA');
  const [direkturPerusahaan, setDirekturPerusahaan] = useState('YENDRA EMIRSYAH KIVATRA');
  const [alamatPerusahaan, setAlamatPerusahaan] = useState('Gedung Cyber Lt. 9, Jl. Kuningan Barat No. 8, Mampang Perapatan, Jakarta Selatan 12710');

  // Kontrak & Nilai
  const [namaPekerjaan, setNamaPekerjaan] = useState('PENYEDIAAN AKSES INTERNET DITJEN INFRASTRUKTUR DIGITAL TAHUN ANGGARAN 2026');
  const [nomorSuratPesanan, setNomorSuratPesanan] = useState('EP-01KDQ2K7ENAX2C3H8Y4AFC0QPB');
  const [tanggalSuratPesanan, setTanggalSuratPesanan] = useState('2026-01-02');
  const [terminKe, setTerminKe] = useState(9);
  const [terminLabel, setTerminLabel] = useState('Termin 9 (sembilan)');
  const [nilaiRp, setNilaiRp] = useState(39895000);
  const [namaProduk, setNamaProduk] = useState('CNI Fiber Optik 200 Mbps Dedicated Mix - Elite Silver');
  const [volume, setVolume] = useState(1);
  const [satuan, setSatuan] = useState('Termin');
  const [keterangan, setKeterangan] = useState('Sesuai');

  // Multi-item pekerjaan yang dibayarkan pada termin ini
  const [currentItems, setCurrentItems] = useState<ItemPekerjaan[]>(() => {
    const initialPkt = paketList.find(p => p.id === 'PKT-000') || paketList[0];
    if (initialPkt?.itemsPekerjaan && initialPkt.itemsPekerjaan.length > 0) {
      return initialPkt.itemsPekerjaan;
    }
    return [
      {
        id: 'ITM-01',
        namaItem: 'CNI Fiber Optik 200 Mbps Dedicated Mix - Elite Silver',
        spesifikasi: 'Kapasitas Bandwidth Dedicated 1:1, CIR 100%, IP Public /29, Latency < 20ms',
        volume: 1,
        satuan: 'Bulan Layanan',
        hargaSatuan: 28500000,
        totalHarga: 28500000,
        terminTarget: 'Semua',
        keterangan: 'Sesuai'
      },
      {
        id: 'ITM-02',
        namaItem: 'Perangkat Router Gateway Enterprise & Redundant Fiber CPE',
        spesifikasi: 'Dual Power Supply, Throughput Wire-Speed 1 Gbps, Rackmount 1U',
        volume: 1,
        satuan: 'Unit / Bulan',
        hargaSatuan: 6500000,
        totalHarga: 6500000,
        terminTarget: 'Semua',
        keterangan: 'Sesuai Spesifikasi Teknis'
      },
      {
        id: 'ITM-03',
        namaItem: 'Jasa Pemeliharaan, SLA Guarantee 99.5% & Dukungan Teknis 24/7',
        spesifikasi: 'MTTR < 4 Jam, On-site Engineer Standby, Monthly SLA Performance Report',
        volume: 1,
        satuan: 'Paket / Bulan',
        hargaSatuan: 4895000,
        totalHarga: 4895000,
        terminTarget: 'Semua',
        keterangan: 'Sesuai SLA'
      }
    ];
  });

  // Tim Pemeriksa
  const [pemeriksaNama, setPemeriksaNama] = useState('DODY SATRIA PRABUDI');
  const [pemeriksaNip, setPemeriksaNip] = useState('197904052003121006');
  const [pemeriksaJabatan, setPemeriksaJabatan] = useState('Ketua Subtim Kerja Infrastruktur dan Keamanan Teknologi Informasi');
  const [mengetahuiNama, setMengetahuiNama] = useState('HENDRA SANTOSO');
  const [mengetahuiNip, setMengetahuiNip] = useState('197609022003121003');
  const [mengetahuiJabatan, setMengetahuiJabatan] = useState('Ketua Tim Data dan Infrastruktur Teknologi Informasi');

  // Resume Kontrak State (Sesuai PDF RESUME KONTRAK PT CNI - Ditjen Infrastruktur Digital)
  const [nomorDipa, setNomorDipa] = useState('SP DIPA- S-862/AG/AG.5/2025');
  const [tanggalDipa, setTanggalDipa] = useState('2025-12-27');
  const [kodeMak, setKodeMak] = useState('059.09.WA.7427.CCL.101.101.A.522141');
  const [nilaiSpkTotal, setNilaiSpkTotal] = useState(478740007);
  const [kppn, setKppn] = useState('Kantor Pelayanan dan Perbendaharaan Negara (KPPN) Jakarta I (LS)');
  const [namaBank, setNamaBank] = useState('Bank BRI Cabang Jakarta Sudirman I');
  const [noRekening, setNoRekening] = useState('037601000284308');
  const [atasNamaRekening, setAtasNamaRekening] = useState('PT. CYBER NETWORK INDONESIA');
  const [jangkaWaktuTeks, setJangkaWaktuTeks] = useState('364 (Tiga Ratus Enam Puluh Empat) hari kalender, terhitung mulai tanggal 2 – 31 Desember 2026');
  const [tglPenyelesaianPekerjaan, setTglPenyelesaianPekerjaan] = useState('31 Desember 2026');
  const [ketentuanSanksi, setKetentuanSanksi] = useState('Jika pekerjaan tidak dapat diselesaikan dalam jangka waktu pelaksanaan pekerjaan karena kesalahan atau kelalaian Penyedia maka Penyedia berkewajiban untuk membayar denda kepada PPK sebesar 1/1000 (satu per seribu) dari bagian tertentu nilai SPK sebelum PPN setiap hari kalender keterlambatan.');

  // Riwayat Termin Pembayaran (Halaman 2 PDF Resume Kontrak)
  const [riwayatTermin, setRiwayatTermin] = useState<Array<{ nomor: number; termin: string; jumlah: number; tglBap: string; status?: string }>>([
    { nomor: 1, termin: 'Termin 1', jumlah: 39895001, tglBap: '04 Februari 2026', status: 'Lunas' },
    { nomor: 1, termin: 'Termin 2', jumlah: 39895001, tglBap: '03 Maret 2026', status: 'Lunas' },
    { nomor: 1, termin: 'Termin 3', jumlah: 39895001, tglBap: '02 April 2026', status: 'Lunas' },
    { nomor: 1, termin: 'Termin 4', jumlah: 39895001, tglBap: '05 Mei 2026', status: 'Sedang Proses' }
  ]);

  // Lampiran Kelengkapan Berkas (Halaman 3 PDF Resume Kontrak)
  const [lampiranKelengkapan, setLampiranKelengkapan] = useState({
    npwp: true,
    rekeningKoran: true,
    spp: true,
    fakturPajak: true
  });

  // Formulir Pengajuan SPP/SPM T.A. 2026 (Satker 694727 - LS Pihak Ketiga)
  const [satkerSpp, setSatkerSpp] = useState('694727');
  const [unitKerjaSpp, setUnitKerjaSpp] = useState('Tim Kerja Perencanaan Program dan Pelaporan');
  const [tglDiterimaPenguji, setTglDiterimaPenguji] = useState('');
  const [nomorSpp, setNomorSpp] = useState('14/SPP/1/TIMPPP/X/2026');
  const [tglSpp, setTglSpp] = useState('2026-10-02');
  const [uraianSpp, setUraianSpp] = useState('Pengadaan Barang dan jasa - Pembayaran PENYEDIAAN AKSES INTERNET DITJEN INFRASTRUKTUR DIGITAL TAHUN ANGGARAN 2026 (Termin IX), atas nama PT CYBER NETWORK INDONESIA');
  const [kesesuaianAkun, setKesesuaianAkun] = useState('059.09.WA.7427.CCL.101.101.A.522141');
  const [ppnPajak, setPpnPajak] = useState(3953559);
  const [pphPajak, setPphPajak] = useState(718829);
  const [usePpn11, setUsePpn11] = useState(true);
  const [usePph2, setUsePph2] = useState(true);
  const [autoCalcTax, setAutoCalcTax] = useState(true);
  const [ketersediaanPagu, setKetersediaanPagu] = useState(1920332973);
  const [catatanPenguji, setCatatanPenguji] = useState('');
  const [namaPpspm, setNamaPpspm] = useState('PPSPM');

  // 16 Kelengkapan Dokumen SPP - LS Pihak Ketiga (Sesuai PDF)
  const [kelengkapanDokumenSpp, setKelengkapanDokumenSpp] = useState<Array<{ no: number; dokumen: string; ada: boolean }>>([
    { no: 1, dokumen: 'Surat Permintaan Penawaran', ada: true },
    { no: 2, dokumen: 'Surat Penawaran Harga', ada: true },
    { no: 3, dokumen: 'Berita Acara hasil negosiasi pengadaan barang/jasa', ada: true },
    { no: 4, dokumen: 'Penetapan Penyedia Barang/Jasa', ada: true },
    { no: 5, dokumen: 'Surat Perintah Kerja/Kontrak yang mencantumkan Nomor Rekening dan NPWP Rekanan/ Pihak Ketiga Bermeterai (Jika SPK Hotel, cek kesesuaian nilai satuan dengan SBM T.A. 2025)', ada: true },
    { no: 6, dokumen: 'Berita Acara Penyelesaian Pekerjaan (BAPP)', ada: true },
    { no: 7, dokumen: 'Berita Acara Pembayaran (BAP)', ada: true },
    { no: 8, dokumen: 'Surat Pemberitahuan Tagihan kepada Penyedia Barang/Jasa apabila 5 (lima) hari kerja setelah timbul hak tagih belum menyampaikan surat tagihan', ada: true },
    { no: 9, dokumen: 'Surat Penjelasan Penyedia Barang/Jasa Kepada PPK atas keterlambatan pengajuan tagihan (Jika terlambat)', ada: false },
    { no: 10, dokumen: 'Resume Kontrak', ada: true },
    { no: 11, dokumen: 'Kwitansi', ada: true },
    { no: 12, dokumen: 'Berita Acara Pembayaran', ada: true },
    { no: 13, dokumen: 'Faktur Pajak beserta SSP yang ditandatangani wajib pajak, dan melampirkan Surat Keterangan Bebas Pajak (jika ada)', ada: true },
    { no: 14, dokumen: 'Kartu Pengawasan Kontrak yang Telah di tanda tangani PPK dan Cap serta telah di setujui KPPN', ada: true },
    { no: 15, dokumen: 'Laporan Monitoring Kontrak', ada: true },
    { no: 16, dokumen: 'Jaminan Uang Muka jika Pihak ketiga diberikan Uang Muka', ada: false }
  ]);

  // Alur Status Verifikasi Penguji SPP
  const [statusWorkflowSpp, setStatusWorkflowSpp] = useState<Array<{ status: string; checked: boolean; tanggal: string; paraf: string }>>([
    { status: 'SPP SIREA', checked: true, tanggal: '2 Oktober 2026', paraf: '' },
    { status: 'SPP SAKTI', checked: false, tanggal: '', paraf: '' },
    { status: 'Verifikasi', checked: false, tanggal: '', paraf: '' },
    { status: 'SPM SAKTI', checked: false, tanggal: '', paraf: '' },
    { status: 'SP2D', checked: false, tanggal: '', paraf: '' },
    { status: 'Scan Berkas', checked: false, tanggal: '', paraf: '' }
  ]);

  const handleToggleKelengkapanDokumen = (index: number) => {
    setKelengkapanDokumenSpp(prev => prev.map((item, idx) => {
      if (idx === index) return { ...item, ada: !item.ada };
      return item;
    }));
  };

  const handleSetAllKelengkapanDokumen = (ada: boolean) => {
    setKelengkapanDokumenSpp(prev => prev.map(item => ({ ...item, ada })));
  };

  const handleToggleWorkflowSpp = (index: number) => {
    setStatusWorkflowSpp(prev => prev.map((item, idx) => {
      if (idx === index) return { ...item, checked: !item.checked };
      return item;
    }));
  };

  const handleUpdateWorkflowSpp = (index: number, field: string, value: string) => {
    setStatusWorkflowSpp(prev => prev.map((item, idx) => {
      if (idx === index) return { ...item, [field]: value };
      return item;
    }));
  };

  const handleAddTerminRow = () => {
    const nextIdx = riwayatTermin.length + 1;
    setRiwayatTermin(prev => [
      ...prev,
      {
        nomor: 1,
        termin: `Termin ${nextIdx}`,
        jumlah: 39895001,
        tglBap: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
        status: 'Proses'
      }
    ]);
  };

  const handleRemoveTerminRow = (index: number) => {
    setRiwayatTermin(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateTerminRow = (index: number, field: string, val: any) => {
    setRiwayatTermin(prev => prev.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: val };
      }
      return item;
    }));
  };

  const selectedPaket = paketList.find(p => p.id === selectedPaketId);
  const selectedCashFlow = realisasiList.find(r => r.paketId === selectedPaketId);

  const monthNamesMap: Record<string, string> = {
    jan: 'Januari', feb: 'Februari', mar: 'Maret', apr: 'April',
    mei: 'Mei', jun: 'Juni', jul: 'Juli', agu: 'Agustus',
    sep: 'September', okt: 'Oktober', nov: 'November', des: 'Desember'
  };

  const monthNumberMap: Record<string, number> = {
    jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, jun: 6,
    jul: 7, agu: 8, sep: 9, okt: 10, nov: 11, des: 12
  };

  // Sync when user selects a package
  useEffect(() => {
    if (!selectedPaket) return;

    setNamaPekerjaan(selectedPaket.namaPaket.toUpperCase());
    setNamaPerusahaan(selectedPaket.vendor.toUpperCase());
    setNomorSuratPesanan(selectedPaket.nomorKontrak || 'EP-01KDQ2K7ENAX2C3H8Y4AFC0QPB');
    if (selectedPaket.delivery?.tglKontrak) {
      setTanggalSuratPesanan(selectedPaket.delivery.tglKontrak);
    }

    // Specific vendor pre-fills
    if (selectedPaket.vendor.includes('Cyber Network')) {
      setDirekturPerusahaan('YENDRA EMIRSYAH KIVATRA');
      setAlamatPerusahaan('Gedung Cyber Lt. 9, Jl. Kuningan Barat No. 8, Mampang Perapatan, Jakarta Selatan 12710');
      setNamaProduk('CNI Fiber Optik 200 Mbps Dedicated Mix - Elite Silver');
    } else if (selectedPaket.vendor.includes('Telekomunikasi Mandiri')) {
      setDirekturPerusahaan('Ir. Hendra Pratama');
      setAlamatPerusahaan('Gedung Cyber 2 Lt. 15, Jl. HR Rasuna Said, Jakarta Selatan');
      setNamaProduk('Layanan Pemeliharaan Server Cloud DC SAKTI & Security Patch');
    } else if (selectedPaket.vendor.includes('Inovasi Digital')) {
      setDirekturPerusahaan('Rizky Ramadhani, S.Kom.');
      setAlamatPerusahaan('Wisma Barito Pacific Lt. 8, Jakarta Barat');
      setNamaProduk('Pengembangan Modul Integrasi API Gateway & Single Sign-On');
    } else if (selectedPaket.vendor.includes('Graha Informatika')) {
      setDirekturPerusahaan('Budi Wicaksono, M.T.');
      setAlamatPerusahaan('Menara Prima Lt. 12, Mega Kuningan, Jakarta Selatan');
      setNamaProduk('Penyediaan Perangkat SD-WAN Branch & Router Enterprise');
    }

    // Pull value from the current month's cash flow
    if (selectedCashFlow) {
      const monthVal = Number(selectedCashFlow[selectedMonthKey as keyof RealisasiBulanan]) || 0;
      if (monthVal > 0) {
        setNilaiRp(monthVal);
      } else {
        const nonZeroKey = (['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'] as const)
          .find(k => Number(selectedCashFlow[k]) > 0);
        if (nonZeroKey) {
          setSelectedMonthKey(nonZeroKey);
          setNilaiRp(Number(selectedCashFlow[nonZeroKey]));
        }
      }
    }

    // Sync multi-items from selected package
    if (selectedPaket.itemsPekerjaan && selectedPaket.itemsPekerjaan.length > 0) {
      const matching = selectedPaket.itemsPekerjaan.filter(item => {
        if (!item.terminTarget || item.terminTarget === 'Semua') return true;
        const str = String(item.terminTarget).toLowerCase();
        return str === String(terminKe) || str === `termin ${terminKe}`;
      });
      setCurrentItems(matching.length > 0 ? matching : selectedPaket.itemsPekerjaan);
    }
  }, [selectedPaketId]);

  // Sync when user changes the month
  const handleMonthChange = (mKey: string) => {
    setSelectedMonthKey(mKey);
    const mNum = monthNumberMap[mKey] || 1;
    setTerminKe(mNum);
    
    // Angka terbilang termin
    const terbilangBln = ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
    setTerminLabel(`Termin ${mNum} (${terbilangBln[mNum - 1] || mNum})`);

    // Match against realisasiList
    if (selectedCashFlow) {
      const val = Number(selectedCashFlow[mKey as keyof RealisasiBulanan]) || 0;
      setNilaiRp(val);
    }

    // Set date into that month
    const year = 2026;
    const monthFormatted = String(mNum).padStart(2, '0');
    setTanggalBap(`${year}-${monthFormatted}-02`);
    setTanggalPemeriksaan(`${year}-${monthFormatted}-01`);

    // Update auto numbering
    setNomorBap(`3759/BAP/PPK/DJID.1/UP.01.04/${monthFormatted}/2026`);
    setNomorBaphp(`3729/BAPHP/PPK/DJID.1/UP.01.04/${monthFormatted}/2026`);
    setNomorBapp(`3730/BAPP/PPK/DJID.1/UP.01.04/${monthFormatted}/2026`);

    // Sync SPP numbering & date
    const romanMonths = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const romanTermin = romanMonths[mNum - 1] || 'IX';
    setNomorSpp(`14/SPP/1/TIMPPP/${romanTermin}/2026`);
    setTglSpp(`${year}-${monthFormatted}-02`);
    setUraianSpp(`Pengadaan Barang dan jasa - Pembayaran ${namaPekerjaan} (Termin ${romanTermin}), atas nama ${namaPerusahaan}`);

    // Sync multi-items for this specific termin
    if (selectedPaket?.itemsPekerjaan && selectedPaket.itemsPekerjaan.length > 0) {
      const matching = selectedPaket.itemsPekerjaan.filter(item => {
        if (!item.terminTarget || item.terminTarget === 'Semua') return true;
        const str = String(item.terminTarget).toLowerCase();
        return str === String(mNum) || str === `termin ${mNum}`;
      });
      setCurrentItems(matching.length > 0 ? matching : selectedPaket.itemsPekerjaan);
    }
  };

  // Quick preset: Load exact sample from user's PDF FORMULIR PENGAJUAN SPP/SPM PT CNI (Termin IX / 2 Oktober 2026)
  const handleLoadSampleSppPdf = () => {
    const pktCni = paketList.find(p => p.vendor.includes('Cyber Network') || p.id === 'PKT-000');
    if (pktCni) {
      setSelectedPaketId(pktCni.id);
    }
    setSelectedMonthKey('okt');
    setTerminKe(9);
    setTerminLabel('Termin IX');
    setNilaiRp(39895000);

    // Identitas Dokumen Sesuai PDF Formulir Pengajuan SPP PT CNI T.A. 2026
    setSatkerSpp('694727');
    setUnitKerjaSpp('Tim Kerja Perencanaan Program dan Pelaporan');
    setTglDiterimaPenguji('2026-10-02');
    setNomorSpp('14/SPP/1/TIMPPP/X/2026');
    setTglSpp('2026-10-02');
    setUraianSpp('Pengadaan Barang dan jasa - Pembayaran PENYEDIAAN AKSES INTERNET DITJEN INFRASTRUKTUR DIGITAL TAHUN ANGGARAN 2026 (Termin IX), atas nama PT CYBER NETWORK INDONESIA');
    setNamaPerusahaan('PT CYBER NETWORK INDONESIA');
    setNamaBank('BCA');
    setNoRekening('1683773887');
    setKesesuaianAkun('059.09.WA.7427.CCL.101.101.A.522141');
    setUsePpn11(true);
    setUsePph2(true);
    setAutoCalcTax(true);
    setPpnPajak(3953559);
    setPphPajak(718829);
    setKetersediaanPagu(1920332973);
    setCatatanPenguji('');
    setNamaPpspm('PPSPM');

    setKelengkapanDokumenSpp([
      { no: 1, dokumen: 'Surat Permintaan Penawaran', ada: true },
      { no: 2, dokumen: 'Surat Penawaran Harga', ada: true },
      { no: 3, dokumen: 'Berita Acara hasil negosiasi pengadaan barang/jasa', ada: true },
      { no: 4, dokumen: 'Penetapan Penyedia Barang/Jasa', ada: true },
      { no: 5, dokumen: 'Surat Perintah Kerja/Kontrak yang mencantumkan Nomor Rekening dan NPWP Rekanan/ Pihak Ketiga Bermeterai (Jika SPK Hotel, cek kesesuaian nilai satuan dengan SBM T.A. 2025)', ada: true },
      { no: 6, dokumen: 'Berita Acara Penyelesaian Pekerjaan (BAPP)', ada: true },
      { no: 7, dokumen: 'Berita Acara Pembayaran (BAP)', ada: true },
      { no: 8, dokumen: 'Surat Pemberitahuan Tagihan kepada Penyedia Barang/Jasa apabila 5 (lima) hari kerja setelah timbul hak tagih belum menyampaikan surat tagihan', ada: true },
      { no: 9, dokumen: 'Surat Penjelasan Penyedia Barang/Jasa Kepada PPK atas keterlambatan pengajuan tagihan (Jika terlambat)', ada: false },
      { no: 10, dokumen: 'Resume Kontrak', ada: true },
      { no: 11, dokumen: 'Kwitansi', ada: true },
      { no: 12, dokumen: 'Berita Acara Pembayaran', ada: true },
      { no: 13, dokumen: 'Faktur Pajak beserta SSP yang ditandatangani wajib pajak, dan melampirkan Surat Keterangan Bebas Pajak (jika ada)', ada: true },
      { no: 14, dokumen: 'Kartu Pengawasan Kontrak yang Telah di tanda tangani PPK dan Cap serta telah di setujui KPPN', ada: true },
      { no: 15, dokumen: 'Laporan Monitoring Kontrak', ada: true },
      { no: 16, dokumen: 'Jaminan Uang Muka jika Pihak ketiga diberikan Uang Muka', ada: false }
    ]);

    setStatusWorkflowSpp([
      { status: 'SPP SIREA', checked: true, tanggal: '2 Oktober 2026', paraf: '' },
      { status: 'SPP SAKTI', checked: false, tanggal: '', paraf: '' },
      { status: 'Verifikasi', checked: false, tanggal: '', paraf: '' },
      { status: 'SPM SAKTI', checked: false, tanggal: '', paraf: '' },
      { status: 'SP2D', checked: false, tanggal: '', paraf: '' },
      { status: 'Scan Berkas', checked: false, tanggal: '', paraf: '' }
    ]);

    setActiveDocTab('spp');
  };

  // Quick preset: Load exact sample from user's PDF RESUME KONTRAK PT CNI (Mei 2026)
  const handleLoadSamplePdf = () => {
    const pktCni = paketList.find(p => p.vendor.includes('Cyber Network') || p.id === 'PKT-000');
    if (pktCni) {
      setSelectedPaketId(pktCni.id);
    }
    // Bulan Mei 2026 (Termin 4 sesuai PDF Resume Kontrak)
    setSelectedMonthKey('mei');
    setTerminKe(4);
    setTerminLabel('Termin 4 (empat)');
    setNilaiRp(39895001);
    
    // Nomor Surat & Tanggal Sesuai PDF Resume Kontrak PT CNI Hal 1
    setNomorBap('1450/BAP/PPK/DJID.1/UP.01.04/05/2026');
    setNomorBapp('1441/BAPP/PPK/DJID.1/UP.01.04/05/2026');
    setNomorBaphp('1440/BAPHP/PPK/DJID.1/UP.01.04/05/2026');
    setTanggalBap('2026-05-05');
    setTanggalPemeriksaan('2026-05-04');
    
    // PPK & Instansi sesuai PDF
    setNamaPpk('ABDUL AZIZ NUR AKBAR');
    setNipPpk('198711212011011011');
    setJabatanPpk('Pejabat Pembuat Komitmen');
    
    // Vendor
    setNamaPerusahaan('PT. CYBER NETWORK INDONESIA');
    setDirekturPerusahaan('YENDRA EMIRSYAH KIVATRA');
    setAlamatPerusahaan('Gedung Cyber Lt. 9, Jl. Kuningan Barat No. 8, Mampang Perapatan, Jakarta Selatan 12710');
    setNamaPekerjaan('PENYEDIAAN AKSES INTERNET DITJEN INFRASTRUKTUR DIGITAL TAHUN ANGGARAN 2026');
    setNomorSuratPesanan('EP-01KDQ2K7ENAX2C3H8Y4AFC0QPB');
    setTanggalSuratPesanan('2026-01-02');
    
    // Resume Kontrak Spesifik dari PDF
    setNomorDipa('SP DIPA- S-862/AG/AG.5/2025');
    setTanggalDipa('2025-12-27');
    setKodeMak('059.09.WA.7427.CCL.101.101.A.522141');
    setNilaiSpkTotal(478740007);
    setKppn('Kantor Pelayanan dan Perbendaharaan Negara (KPPN) Jakarta I (LS)');
    setNamaBank('Bank BRI Cabang Jakarta Sudirman I');
    setNoRekening('037601000284308');
    setAtasNamaRekening('PT. CYBER NETWORK INDONESIA');
    setJangkaWaktuTeks('364 (Tiga Ratus Enam Puluh Empat) hari kalender, terhitung mulai tanggal 2 – 31 Desember 2026');
    setTglPenyelesaianPekerjaan('31 Desember 2026');
    setKetentuanSanksi('Jika pekerjaan tidak dapat diselesaikan dalam jangka waktu pelaksanaan pekerjaan karena kesalahan atau kelalaian Penyedia maka Penyedia berkewajiban untuk membayar denda kepada PPK sebesar 1/1000 (satu per seribu) dari bagian tertentu nilai SPK sebelum PPN setiap hari kalender keterlambatan.');

    // Riwayat Termin 1 - 4 sesuai Halaman 2 PDF
    setRiwayatTermin([
      { nomor: 1, termin: 'Termin 1', jumlah: 39895001, tglBap: '04 Februari 2026', status: 'Lunas' },
      { nomor: 1, termin: 'Termin 2', jumlah: 39895001, tglBap: '03 Maret 2026', status: 'Lunas' },
      { nomor: 1, termin: 'Termin 3', jumlah: 39895001, tglBap: '02 April 2026', status: 'Lunas' },
      { nomor: 1, termin: 'Termin 4', jumlah: 39895001, tglBap: '05 Mei 2026', status: 'Sedang Proses Tagihan' }
    ]);

    setLampiranKelengkapan({
      npwp: true,
      rekeningKoran: true,
      spp: true,
      fakturPajak: true
    });

    setCurrentItems([
      {
        id: 'ITM-01',
        namaItem: 'CNI Fiber Optik 200 Mbps Dedicated Mix - Elite Silver',
        spesifikasi: 'Kapasitas Bandwidth Dedicated 1:1, CIR 100%, IP Public /29, Latency < 20ms',
        volume: 1,
        satuan: 'Bulan Layanan',
        hargaSatuan: 28500000,
        totalHarga: 28500000,
        terminTarget: 'Semua',
        keterangan: 'Sesuai'
      },
      {
        id: 'ITM-02',
        namaItem: 'Perangkat Router Gateway Enterprise & Redundant Fiber CPE',
        spesifikasi: 'Dual Power Supply, Throughput Wire-Speed 1 Gbps, Rackmount 1U',
        volume: 1,
        satuan: 'Unit / Bulan',
        hargaSatuan: 6500000,
        totalHarga: 6500000,
        terminTarget: 'Semua',
        keterangan: 'Sesuai Spesifikasi Teknis'
      },
      {
        id: 'ITM-03',
        namaItem: 'Jasa Pemeliharaan, SLA Guarantee 99.5% & Dukungan Teknis 24/7',
        spesifikasi: 'MTTR < 4 Jam, On-site Engineer Standby, Monthly SLA Performance Report',
        volume: 1,
        satuan: 'Paket / Bulan',
        hargaSatuan: 4895001,
        totalHarga: 4895001,
        terminTarget: 'Semua',
        keterangan: 'Sesuai SLA'
      }
    ]);

    setActiveDocTab('resume');
  };

  // Helper functions for item management in invoice
  const handleUpdateInvoiceItem = (index: number, field: keyof ItemPekerjaan, val: any) => {
    setCurrentItems(prev => {
      const updated = [...prev];
      const itm = { ...updated[index], [field]: val };
      if (field === 'volume' || field === 'hargaSatuan') {
        const vol = field === 'volume' ? Number(val) : Number(itm.volume);
        const prc = field === 'hargaSatuan' ? Number(val) : Number(itm.hargaSatuan);
        itm.totalHarga = (vol || 0) * (prc || 0);
      }
      updated[index] = itm;
      return updated;
    });
  };

  const handleAddInvoiceItem = () => {
    setCurrentItems(prev => [
      ...prev,
      {
        id: `ITM-${Date.now().toString().slice(-4)}-${prev.length + 1}`,
        namaItem: '',
        spesifikasi: '',
        volume: 1,
        satuan: 'Bulan Layanan',
        hargaSatuan: 0,
        totalHarga: 0,
        terminTarget: 'Semua',
        keterangan: 'Sesuai'
      }
    ]);
  };

  const handleRemoveInvoiceItem = (index: number) => {
    setCurrentItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleResetItems = () => {
    if (selectedPaket?.itemsPekerjaan && selectedPaket.itemsPekerjaan.length > 0) {
      setCurrentItems(selectedPaket.itemsPekerjaan);
    }
  };

  // Calculate total from items, fallback to nilaiRp from Cashflow
  const totalItemsCalculated = currentItems.reduce((acc, itm) => acc + (Number(itm.totalHarga) || 0), 0);
  const effectiveNilaiRp = totalItemsCalculated > 0 ? totalItemsCalculated : nilaiRp;

  // Perhitungan Pajak Opsional PPN 11% dan PPh 2% dari Nilai yang Dibayarkan
  // - Nilai Kena Pajak (DPP) = Nilai Bayar / 1,11
  // - Nilai jika tidak kena pajak 11% = Nilai Bayar / 1,11 / 1,02
  const nilaiDpp = effectiveNilaiRp > 0 ? Math.round(effectiveNilaiRp / 1.11) : 0;
  const nilaiTanpaPpn11 = effectiveNilaiRp > 0 ? Math.round(effectiveNilaiRp / 1.11 / 1.02) : 0;
  const calculatedPpn11 = usePpn11 && effectiveNilaiRp > 0 ? effectiveNilaiRp - nilaiDpp : 0;
  const calculatedPph2 = usePph2 && effectiveNilaiRp > 0
    ? (usePpn11 ? Math.round(nilaiDpp * 0.02) : Math.max(0, nilaiDpp - nilaiTanpaPpn11))
    : 0;
  const totalPotonganPajak = (Number(ppnPajak) || 0) + (Number(pphPajak) || 0);
  const nilaiBersihDiterima = Math.max(0, effectiveNilaiRp - totalPotonganPajak);

  useEffect(() => {
    if (!autoCalcTax) return;
    setPpnPajak(calculatedPpn11);
    setPphPajak(calculatedPph2);
  }, [autoCalcTax, calculatedPpn11, calculatedPph2]);

  // Dynamic Autofit Table Font Sizing (disesuaikan lebar area isi kertas A4 = 15.5 cm)
  const longestItemText = currentItems.reduce((max, itm) => {
    const len = Math.max((itm.namaItem || '').length, (itm.spesifikasi || '').length);
    return len > max ? len : max;
  }, 0);
  const longestResumeText = Math.max(
    (namaPekerjaan || '').length,
    (ketentuanSanksi || '').length,
    (alamatPerusahaan || '').length
  );
  const autofitResumeFontPt = longestResumeText > 160 ? 10.5 : 11;
  const autofitKwitansiFontPt = 11;
  const autofitTerminFontPt = riwayatTermin.length > 8 ? 9.5 : 10;
  const autofitBaphpFontPt = longestItemText > 85 ? 9.5 : 10;
  const autofitLampiranFontPt = longestItemText > 95 || currentItems.length > 8 ? 9 : 9.5;
  const autofitSppMainFontPt = 10.5;
  const autofitSppChecklistFontPt = 9.5;
  const autofitSppWorkflowFontPt = 9;

  const handleSaveToDatabase = () => {
    const newTagihan: TagihanBAP = {
      id: `TAG-${Date.now().toString().slice(-4)}`,
      nomorBap,
      nomorBaphp,
      nomorBapp,
      tanggalBap,
      tanggalPemeriksaan,
      paketId: selectedPaketId,
      namaPekerjaan,
      nomorSuratPesanan,
      tanggalSuratPesanan,
      namaPerusahaan,
      direkturPerusahaan,
      alamatPerusahaan,
      namaPpk,
      nipPpk,
      jabatanPpk,
      alamatPpk: alamatKantor,
      instansi: instansiHeader,
      terminKe,
      terminLabel,
      bulanCashFlow: monthNamesMap[selectedMonthKey] || 'Mei',
      nilaiRp: effectiveNilaiRp,
      terbilang: terbilangRupiah(effectiveNilaiRp),
      namaProduk,
      volume,
      satuan,
      keterangan,
      itemsRincian: currentItems,
      pemeriksaNama,
      pemeriksaNip,
      pemeriksaJabatan,
      mengetahuiNama,
      mengetahuiNip,
      mengetahuiJabatan,
      statusTagihan: 'Ditandatangani',
      createdAt: new Date().toISOString().slice(0, 10),
      // Atribut Resume Kontrak
      nomorDipa,
      tanggalDipa,
      kodeMak,
      nilaiSpkTotal,
      kppn,
      namaBank,
      noRekening,
      atasNamaRekening,
      jangkaWaktuTeks,
      tglPenyelesaianPekerjaan,
      ketentuanSanksi,
      riwayatTermin,
      lampiranKelengkapan,
      // Formulir SPP/SPM (Satker 694727 - LS Pihak Ketiga)
      satkerSpp,
      unitKerjaSpp,
      tglDiterimaPenguji,
      nomorSpp,
      tglSpp,
      uraianSpp,
      kesesuaianAkunPembebanan: kesesuaianAkun,
      ppnPajak,
      pphPajak,
      usePpn11,
      usePph2,
      nilaiDpp,
      nilaiTanpaPpn11,
      ketersediaanPagu,
      catatanPenguji,
      namaPpspm,
      kelengkapanDokumenSpp,
      statusWorkflowSpp
    };

    onSaveTagihan(newTagihan);

    if (onUpdatePaketDelivery && selectedPaketId) {
      onUpdatePaketDelivery(selectedPaketId, 'bastPembayaran', true);
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // Robust A4 Document Printing via Dedicated Isolated Iframe (No UI clutter)
  const handlePrint = () => {
    const printArea = document.getElementById('print-document-area');
    if (!printArea) {
      window.print();
      return;
    }

    try {
      // Remove any existing print iframes
      const existingIframe = document.getElementById('document-print-iframe');
      if (existingIframe) {
        existingIframe.remove();
      }

      // Create an isolated hidden iframe specifically for printing
      const iframe = document.createElement('iframe');
      iframe.id = 'document-print-iframe';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const frameDoc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!frameDoc) {
        window.print();
        return;
      }

      const docTitle = `${activeDocTab.toUpperCase()} - ${namaPerusahaan}`;

      // Copy existing stylesheet links & style tags so Tailwind layout utilities (grid, flex, border) work inside iframe
      const headStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map((node) => node.outerHTML)
        .join('\n');

      frameDoc.open();
      frameDoc.write(`
        <!DOCTYPE html>
        <html lang="id">
          <head>
            <meta charset="utf-8">
            <title>${docTitle}</title>
            ${headStyles}
            <style>
              @page {
                size: A4 portrait;
                margin: 0.25cm 0cm 0.75cm 0cm;
              }
              * {
                box-sizing: border-box;
                font-family: Arial, Helvetica, sans-serif !important;
              }
              html, body {
                margin: 0 !important;
                padding: 0 !important;
                background: #ffffff !important;
                color: #000000 !important;
              }
              body {
                padding: 0 2.5cm 0 3cm !important;
                font-family: Arial, Helvetica, sans-serif !important;
                font-size: 12pt !important;
                line-height: 1.45 !important;
              }
              .kop-surat-header {
                margin-left: -3cm !important;
                margin-right: -2.5cm !important;
                width: calc(100% + 5.5cm) !important;
                max-width: none !important;
                margin-bottom: 14pt !important;
              }
              .kop-surat-header img {
                width: 100% !important;
                max-width: none !important;
                height: auto !important;
                display: block !important;
              }
              table {
                border-collapse: collapse;
                width: 100% !important;
                max-width: 100% !important;
                table-layout: auto;
                word-wrap: break-word;
                overflow-wrap: break-word;
              }
              td, th {
                font-family: Arial, Helvetica, sans-serif !important;
                word-wrap: break-word;
                overflow-wrap: break-word;
              }
              .page-break {
                page-break-before: always;
                break-before: page;
              }
              .no-print {
                display: none !important;
              }
              img {
                max-width: 100%;
                height: auto;
                display: block;
              }
            </style>
          </head>
          <body>
            ${printArea.innerHTML}
          </body>
        </html>
      `);
      frameDoc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (err) {
          console.warn('Iframe print blocked, falling back to window.print()', err);
          window.print();
        } finally {
          setTimeout(() => {
            try {
              iframe.remove();
            } catch (_) {}
          }, 3000);
        }
      }, 500);
    } catch (err) {
      console.error('Error during printing:', err);
      window.print();
    }
  };

  // Direct PDF Download Generator using html2pdf.js
  const handleDownloadPdf = async (mode: 'current' | 'all' = 'current') => {
    const targetElement = document.getElementById('print-document-area');
    if (!targetElement) {
      handlePrint();
      return;
    }

    setIsGeneratingPdf(true);
    const sanitizedVendor = namaPerusahaan.replace(/[^a-zA-Z0-9]/g, '_');
    const docName = activeDocTab.toUpperCase();
    const fileName = mode === 'all'
      ? `Berkas_Lengkap_BAP_SPP_Termin_${terminKe}_${sanitizedVendor}.pdf`
      : `${docName}_Termin_${terminKe}_${sanitizedVendor}.pdf`;

    try {
      // Clone element with exact A4 margin geometry: Top 0.25cm, Bottom 0.75cm (via html2pdf), Left 3cm, Right 2.5cm (via padding)
      // while letting Kop Surat span full 210mm from left to right paper edge.
      const clonedElement = targetElement.cloneNode(true) as HTMLElement;
      clonedElement.style.padding = '0 25mm 0 30mm';
      clonedElement.style.margin = '0';
      clonedElement.style.border = 'none';
      clonedElement.style.boxShadow = 'none';
      clonedElement.style.borderRadius = '0';
      clonedElement.style.minHeight = 'auto';
      clonedElement.style.width = '210mm';
      clonedElement.style.boxSizing = 'border-box';
      clonedElement.querySelectorAll('.no-print').forEach((el) => el.remove());

      clonedElement.querySelectorAll('.kop-surat-header').forEach((el) => {
        const headerEl = el as HTMLElement;
        headerEl.style.marginLeft = '-30mm';
        headerEl.style.marginRight = '-25mm';
        headerEl.style.width = '210mm';
        headerEl.style.maxWidth = 'none';
        const img = headerEl.querySelector('img') as HTMLElement | null;
        if (img) {
          img.style.width = '100%';
          img.style.maxWidth = 'none';
          img.style.height = 'auto';
          img.style.display = 'block';
        }
      });

      clonedElement.querySelectorAll('.overflow-x-auto').forEach((el) => {
        const wrap = el as HTMLElement;
        wrap.style.overflow = 'visible';
        wrap.style.width = '100%';
      });

      clonedElement.querySelectorAll('table').forEach((el) => {
        const tbl = el as HTMLElement;
        tbl.style.width = '100%';
        tbl.style.maxWidth = '100%';
        tbl.style.tableLayout = 'auto';
      });

      const opt = {
        margin: [2.5, 0, 7.5, 0], // Top: 0.25cm, Bottom: 0.75cm (Left 3cm & Right 2.5cm handled inside 210mm canvas so Kop Surat spans 100%)
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          scrollY: 0,
          logging: false
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait'
        },
        pagebreak: { mode: ['css', 'legacy'] }
      };

      // @ts-ignore
      await html2pdf().set(opt).from(clonedElement).save();
    } catch (err) {
      console.error('Gagal generate PDF via html2pdf, membuka dialog cetak:', err);
      // Fallback directly to clean print
      handlePrint();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // MS Word (.doc) Document Generator
  const handleDownloadDoc = (mode: 'current' | 'all' | 'resume' | 'spp' = 'all') => {
    const sanitizedVendor = namaPerusahaan.replace(/[^a-zA-Z0-9]/g, '_');
    let title = '';
    if (mode === 'all') {
      title = `Berkas_Lengkap_BAP_SPP_Termin_${terminKe}_${sanitizedVendor}`;
    } else if (mode === 'resume') {
      title = `Resume_Kontrak_Termin_${terminKe}_${sanitizedVendor}`;
    } else if (mode === 'spp') {
      title = `Formulir_Pengajuan_SPP_SPM_Termin_${terminKe}_${sanitizedVendor}`;
    } else {
      title = `${activeDocTab.toUpperCase()}_Termin_${terminKe}_${sanitizedVendor}`;
    }
    
    const tglBapLegal = formatDateLegalIndo(tanggalBap);
    const tglPemeriksaanLegal = formatDateLegalIndo(tanggalPemeriksaan);
    const tglBapFmt = formatDateIndo(tanggalBap);
    const tglPeriksaFmt = formatDateIndo(tanggalPemeriksaan);
    const tglSpFmt = formatDateIndo(tanggalSuratPesanan);
    const terbilangStr = terbilangRupiah(effectiveNilaiRp);
    const rpStr = formatRupiah(effectiveNilaiRp);

    // Multi-Item Rows for Word HTML (Autofit Font Size menyesuaikan 8 kolom agar pas di A4)
    const itemsRowsHtml = currentItems.map((item, idx) => `
      <tr>
        <td style="border: 1pt solid #000; text-align: center; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">${idx + 1}</td>
        <td style="border: 1pt solid #000; text-align: left; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; font-weight: bold;">${item.namaItem}</td>
        <td style="border: 1pt solid #000; text-align: left; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">${item.spesifikasi || '-'}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; font-weight: bold;">${item.volume}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">${item.satuan}</td>
        <td style="border: 1pt solid #000; text-align: right; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; white-space: nowrap;">${formatRupiah(item.hargaSatuan)}</td>
        <td style="border: 1pt solid #000; text-align: right; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; font-weight: bold; white-space: nowrap;">${formatRupiah(item.totalHarga)}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; color: #006600; font-weight: bold;">${item.keterangan || 'Sesuai'}</td>
      </tr>
    `).join('');

    const riwayatTerminRowsHtml = riwayatTermin.map((r, i) => `
      <tr>
        <td style="border: 1pt solid #000; text-align: center; padding: 4pt 5pt; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">${i + 1}</td>
        <td style="border: 1pt solid #000; text-align: left; padding: 4pt 5pt; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt; font-weight: bold;">${r.termin}</td>
        <td style="border: 1pt solid #000; text-align: right; padding: 4pt 5pt; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt; white-space: nowrap;">${formatRupiah(r.jumlah)}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 4pt 5pt; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">${r.tglBap}</td>
      </tr>
    `).join('');

    // Kop Surat maksimal dari kiri ke kanan kertas A4 (21cm penuh, melewati margin kiri 3cm & kanan 2.5cm)
    const kopHtml = `
      <div style="margin: 0cm -2.5cm 10pt -3cm; width: 21cm; text-align: center;">
        <img src="${KOP_SURAT_IMAGE_BASE64}" width="794" alt="KOP SURAT KEMENTERIAN KOMUNIKASI DAN DIGITAL RI" style="width: 21cm; max-width: none; height: auto; display: block; border: 0;" />
      </div>
    `;

    // DOCUMENT 0: RESUME KONTRAK (PDF RESUME KONTRAK PBJ)
    const resumeDocHtml = `
      ${kopHtml}
      <div style="text-align: center; margin-bottom: 14pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-decoration: underline; text-transform: uppercase;">RESUME KONTRAK</div>
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 16pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
        <thead>
          <tr style="background-color: #f2f2f2; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 4.5pt; width: 7%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">NO.</th>
            <th style="border: 1pt solid #000; padding: 4.5pt; width: 93%; text-align: left; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">URAIAN ISIAN</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">1.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Nomor dan Tanggal DIPA :</b><br>
              ${nomorDipa} tanggal ${formatDateIndo(tanggalDipa)}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">2.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Kode Kegiatan/Sub Kegiatan/Mak :</b><br>
              ${kodeMak}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">3.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Nomor dan Tanggal SPK/Kontrak :</b><br>
              ${nomorSuratPesanan} Tanggal : ${formatDateIndo(tanggalSuratPesanan)}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">4.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Nama Kontraktor/Perusahaan :</b><br>
              ${namaPerusahaan}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">5.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Alamat Kontraktor/Perusahaan :</b><br>
              ${alamatPerusahaan}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">6.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Nilai SPK/Kontrak :</b><br>
              ${formatRupiah(nilaiSpkTotal)},- (<i>${terbilangRupiah(nilaiSpkTotal)}</i>)
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">7.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Uraian dan Volume Pekerjaan :</b><br>
              ${namaPekerjaan}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">8.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt; line-height: 1.4;">
              <b>Cara Pembayaran :</b><br>
              Melalui ${kppn} Yaitu Pada ${namaBank} No Rekening : ${noRekening} a.n ${atasNamaRekening}<br>
              <b>${terminLabel} Sebesar ${rpStr},- (<i>${terbilangStr}</i>)</b>
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">9.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Jangka Waktu Pelaksanaan :</b><br>
              ${jangkaWaktuTeks}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">10.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">
              <b>Tanggal Penyelesaian Pekerjaan :</b> ${tglPenyelesaianPekerjaan}.<br>
              BAP &nbsp;: ${nomorBap} tanggal ${tglBapFmt}<br>
              BAPP : ${nomorBapp} tanggal ${tglBapFmt}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; padding: 4.5pt; text-align: center; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt;">11.</td>
            <td style="border: 1pt solid #000; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitResumeFontPt}pt; text-align: justify;">
              <b>Ketentuan Sanksi :</b> ${ketentuanSanksi}
            </td>
          </tr>
        </tbody>
      </table>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 16pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 45%; border: none;"></td>
          <td style="width: 55%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            Jakarta, &nbsp;&nbsp;&nbsp;&nbsp;${monthNamesMap[selectedMonthKey] || 'Mei'} 2026<br><br>
            <b>PEJABAT PEMBUAT KOMITMEN<br>${sekretariatHeader}</b><br><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP : ${nipPpk}</span>
          </td>
        </tr>
      </table>

      <br clear="all" style="page-break-before:always; mso-break-type:section-break" />

      <!-- HALAMAN 2: LAMPIRAN RIWAYAT TERMIN -->
      ${kopHtml}
      <div style="text-align: left; margin-bottom: 14pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <b>LAMPIRAN :</b>
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 16pt; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">
        <thead>
          <tr style="background-color: #f2f2f2; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 5pt; width: 10%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">Nomor</th>
            <th style="border: 1pt solid #000; padding: 5pt; width: 34%; text-align: left; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">Termin</th>
            <th style="border: 1pt solid #000; padding: 5pt; width: 30%; text-align: right; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">Jumlah</th>
            <th style="border: 1pt solid #000; padding: 5pt; width: 26%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitTerminFontPt}pt;">Tgl BAP</th>
          </tr>
        </thead>
        <tbody>
          ${riwayatTerminRowsHtml}
        </tbody>
      </table>

      <br clear="all" style="page-break-before:always; mso-break-type:section-break" />

      <!-- HALAMAN 3: LAMPIRAN KELENGKAPAN BERKAS -->
      ${kopHtml}
      <div style="text-align: left; margin-bottom: 14pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <b>Lampiran :</b>
      </div>

      <div style="font-family: Arial, sans-serif; font-size: 12pt; line-height: 2; margin-left: 15pt;">
        <p style="margin-bottom: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">- NPWP</p>
        <p style="margin-bottom: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">- Rek koran</p>
        <p style="margin-bottom: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">- Surat Permohonan Pembayaran (SPP)</p>
        <p style="margin-bottom: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">- Bukti Lapor & Faktur Pajak</p>
      </div>
    `;

    // DOCUMENT 1.5: FORMULIR PENGAJUAN SPP/SPM T.A. 2026 (SATKER 694727 - LS PIHAK KETIGA)
    const sppKelengkapanRowsHtml = kelengkapanDokumenSpp.map((doc) => `
      <tr>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppChecklistFontPt}pt;">${doc.no}</td>
        <td style="border: 1pt solid #000; text-align: left; padding: 3pt 6pt; font-family: Arial, sans-serif; font-size: ${autofitSppChecklistFontPt}pt;">${doc.dokumen}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppChecklistFontPt}pt; font-weight: bold;">${doc.ada ? '✔' : ''}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppChecklistFontPt}pt; font-weight: bold;">${!doc.ada ? '✔' : ''}</td>
      </tr>
    `).join('');

    const sppWorkflowRowsHtml = statusWorkflowSpp.map((item) => `
      <tr>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppWorkflowFontPt}pt; font-weight: bold;">${item.checked ? '✔' : ''}</td>
        <td style="border: 1pt solid #000; text-align: left; padding: 3pt 6pt; font-family: Arial, sans-serif; font-size: ${autofitSppWorkflowFontPt}pt; font-weight: bold;">${item.status}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppWorkflowFontPt}pt;">${item.tanggal || ''}</td>
        <td style="border: 1pt solid #000; text-align: center; padding: 3pt; font-family: Arial, sans-serif; font-size: ${autofitSppWorkflowFontPt}pt;">${item.paraf || ''}</td>
      </tr>
    `).join('');

    const sppDocHtml = `
      <div style="text-align: center; margin-bottom: 2pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold;">Formulir Pengajuan SPP/SPM T.A. 2026</div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold;">Satuan Kerja ${satkerSpp}</div>
      </div>
      <div style="text-align: right; font-size: 11pt; font-family: Arial, sans-serif; font-weight: bold; margin-bottom: 6pt;">
        LS PIHAK KETIGA
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-bottom: 8pt; font-family: Arial, sans-serif; font-size: ${autofitSppMainFontPt}pt;">
        <tr>
          <td style="width: 32%; border: none;">Unit Kerja</td>
          <td style="width: 3%; border: none;">:</td>
          <td style="width: 65%; border: none; font-weight: bold;">${unitKerjaSpp}</td>
        </tr>
        <tr>
          <td style="border: none;">SPP Diterima Penguji Tanggal</td>
          <td style="border: none;">:</td>
          <td style="border: none;">${tglDiterimaPenguji ? formatDateIndo(tglDiterimaPenguji) : ''}</td>
        </tr>
      </table>

      <!-- TABEL URAIAN 9 BARIS -->
      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 12pt; font-family: Arial, sans-serif; font-size: ${autofitSppMainFontPt}pt;">
        <thead>
          <tr style="background-color: #dbeafe; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 4pt; width: 6%; text-align: center;">No.</th>
            <th style="border: 1pt solid #000; padding: 4pt 8pt; width: 34%; text-align: center;">Uraian</th>
            <th style="border: 1pt solid #000; padding: 4pt 8pt; width: 60%; text-align: center;">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt;">1</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">Tanggal SPP/SPM</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">${formatDateIndo(tglSpp)}</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt;">2</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">Nomor SPP/SPM</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">${nomorSpp}</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt; vertical-align: top;">3</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: top;">Uraian SPP/SPM</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; text-align: justify;">${uraianSpp}</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt;">4</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">Nilai Tagihan</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; font-weight: bold;">${formatRupiah(effectiveNilaiRp)},-</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt; vertical-align: top;">5</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: top;">Nama<br>Nomor Rekening</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: top;">
              <b>${namaPerusahaan}</b><br>
              ${namaBank ? namaBank.split(' ')[0] + ' / ' : ''}${noRekening}
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt;">6</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">Kesesuaian Akun Pembebanan</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">${kesesuaianAkun}</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt; vertical-align: top;">7</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: top;">Akun Potongan (Akun Potongan/Pajak/Pendapatan)</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: top;">
              PPN${usePpn11 ? ' (11%)' : ''} : ${formatRupiah(ppnPajak)},-${!usePpn11 ? ' <i>(Tidak Kena)</i>' : ''}<br>
              PPH${usePph2 ? ' (2%)' : ''} : ${formatRupiah(pphPajak)},-${!usePph2 ? ' <i>(Tidak Kena)</i>' : ''}<br>
              <span style="font-size: 9pt; color: #333;">
                Nilai Kena Pajak (÷1,11): ${formatRupiah(nilaiDpp)},-${!usePpn11 ? ` | Tanpa PPN 11% (÷1,11÷1,02): ${formatRupiah(nilaiTanpaPpn11)},-` : ''}
              </span>
            </td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt;">8</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">Ketersediaan Pagu</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt;">${formatRupiah(ketersediaanPagu)}</td>
          </tr>
          <tr>
            <td style="border: 1pt solid #000; text-align: center; padding: 4pt; vertical-align: middle;">9</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; vertical-align: middle;">Tandatangan PPK</td>
            <td style="border: 1pt solid #000; padding: 4pt 8pt; height: 35pt; vertical-align: bottom;">
              <span style="font-size: 10pt; color: #666;">(Tandatangan & Cap PPK)</span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- TABEL KELENGKAPAN DOKUMEN SPP - LS PIHAK KETIGA -->
      <div style="font-weight: bold; font-family: Arial, sans-serif; font-size: 11pt; text-transform: uppercase; margin-bottom: 4pt;">
        KELENGKAPAN DOKUMEN SPP – LS PIHAK KETIGA
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 6pt; font-family: Arial, sans-serif; font-size: ${autofitSppChecklistFontPt}pt;">
        <thead>
          <tr style="background-color: #dbeafe; font-weight: bold;">
            <th rowspan="2" style="border: 1pt solid #000; padding: 3pt; width: 6%; text-align: center;">No.</th>
            <th rowspan="2" style="border: 1pt solid #000; padding: 3pt 6pt; width: 74%; text-align: center;">Dokumen</th>
            <th colspan="2" style="border: 1pt solid #000; padding: 2pt; width: 20%; text-align: center;">Kelengkapan</th>
          </tr>
          <tr style="background-color: #dbeafe; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 2pt; width: 10%; text-align: center;">Ada</th>
            <th style="border: 1pt solid #000; padding: 2pt; width: 10%; text-align: center;">Tidak</th>
          </tr>
        </thead>
        <tbody>
          ${sppKelengkapanRowsHtml}
        </tbody>
      </table>

      <!-- CATATAN BOX -->
      <div style="border: 1pt solid #000; padding: 4pt 6pt; font-family: Arial, sans-serif; font-size: 9.5pt; margin-bottom: 4pt; line-height: 1.3;">
        <b>Perhatikan dan Periksa urutan tanggal serta kesesuaian penandatangan setiap dokumen!</b><br>
        Untuk pengadaan sampai dengan <b>Rp50.000.000,00 (lima puluh juta rupiah)</b> cukup dilengkapi <b>kwitansi, Faktur Pajak dan SSP</b>
      </div>

      <!-- CATATAN PENGUJI -->
      <div style="border: 1pt solid #000; min-height: 30pt; padding: 4pt 6pt; font-family: Arial, sans-serif; font-size: 9.5pt; margin-bottom: 8pt;">
        <b>Catatan Penguji:</b><br>
        <span>${catatanPenguji || '&nbsp;'}</span>
      </div>

      <!-- BOTTOM WORKFLOW & PPSPM TABLE -->
      <table class="autofit-table" width="100%" style="width: 100%; border: none; font-family: Arial, sans-serif; font-size: 10pt;">
        <tr>
          <td style="width: 55%; border: none; vertical-align: top; padding-right: 10pt;">
            <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; font-family: Arial, sans-serif; font-size: ${autofitSppWorkflowFontPt}pt;">
              <thead>
                <tr style="background-color: #f2f2f2; font-weight: bold;">
                  <th style="border: 1pt solid #000; padding: 3pt; width: 12%; text-align: center;">✔</th>
                  <th style="border: 1pt solid #000; padding: 3pt; width: 40%; text-align: center;">Status</th>
                  <th style="border: 1pt solid #000; padding: 3pt; width: 33%; text-align: center;">Tanggal</th>
                  <th style="border: 1pt solid #000; padding: 3pt; width: 15%; text-align: center;">Paraf</th>
                </tr>
              </thead>
              <tbody>
                ${sppWorkflowRowsHtml}
              </tbody>
            </table>
          </td>
          <td style="width: 45%; border: none; vertical-align: top; text-align: center; padding-top: 10pt;">
            <div style="font-weight: bold; font-family: Arial, sans-serif; font-size: 11pt; margin-bottom: 45pt;">
              PPSPM
            </div>
            <div style="font-family: Arial, sans-serif; font-size: 11pt;">
              ....................................................
            </div>
          </td>
        </tr>
      </table>
    `;

    const bapDocHtml = `
      ${kopHtml}
      <div style="text-align: center; margin-bottom: 14pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-decoration: underline; text-transform: uppercase;">BERITA ACARA PEMBAYARAN</div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; margin-top: 2pt;">Nomor : ${nomorBap}</div>
      </div>

      <p style="text-align: justify; margin-bottom: 10pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Pada hari ini, <b>${tglBapLegal}</b>, kami yang bertanda tangan di bawah ini:
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-bottom: 12pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 4%; border: none; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">1.</td>
          <td style="width: 25%; border: none; vertical-align: top; font-weight: bold; text-transform: uppercase; font-family: Arial, sans-serif; font-size: 12pt;">${namaPpk}</td>
          <td style="width: 3%; border: none; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">:</td>
          <td style="width: 68%; border: none; vertical-align: top; text-align: justify; font-family: Arial, sans-serif; font-size: 12pt;">
            ${jabatanPpk}, yang beralamat di ${alamatKantor}, dalam hal ini bertindak atas nama ${sekretariatHeader} yang selanjutnya disebut <b>PIHAK PERTAMA</b>
          </td>
        </tr>
        <tr>
          <td style="border: none; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">2.</td>
          <td style="border: none; vertical-align: top; font-weight: bold; text-transform: uppercase; font-family: Arial, sans-serif; font-size: 12pt;">${direkturPerusahaan}</td>
          <td style="border: none; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">:</td>
          <td style="border: none; vertical-align: top; text-align: justify; font-family: Arial, sans-serif; font-size: 12pt;">
            Direktur, yang beralamat di ${alamatPerusahaan}, dalam hal ini bertindak atas nama <b>${namaPerusahaan}</b>, selanjutnya dalam Berita Acara ini disebut <b>PIHAK KEDUA</b>
          </td>
        </tr>
      </table>

      <p style="font-weight: bold; margin-bottom: 4pt; font-family: Arial, sans-serif; font-size: 12pt;">Berdasarkan:</p>
      <ol style="margin-top: 0; margin-bottom: 12pt; padding-left: 18pt; text-align: justify; font-family: Arial, sans-serif; font-size: 12pt;">
        <li style="margin-bottom: 3pt; font-family: Arial, sans-serif; font-size: 12pt;">Surat Perjanjian Nomor: <span style="font-family: Arial, sans-serif; font-size: 12pt;">${nomorSuratPesanan}</span> Tanggal ${tglSpFmt};</li>
        <li style="margin-bottom: 3pt; font-family: Arial, sans-serif; font-size: 12pt;">Berita Acara Pemeriksaan Hasil Pekerjaan, Nomor: <span style="font-family: Arial, sans-serif; font-size: 12pt;">${nomorBaphp}</span> tanggal ${tglPeriksaFmt};</li>
        <li style="margin-bottom: 3pt; font-family: Arial, sans-serif; font-size: 12pt;">Berita Acara Penyelesaian Pekerjaan, Nomor: <span style="font-family: Arial, sans-serif; font-size: 12pt;">${nomorBapp}</span> tanggal ${tglPeriksaFmt}.</li>
      </ol>

      <p style="text-align: justify; margin-bottom: 12pt; line-height: 1.4; font-family: Arial, sans-serif; font-size: 12pt;">
        Kedua belah pihak telah selesai melaksanakan serah terima pekerjaan <b>“${namaPekerjaan}”</b> untuk keperluan ${sekretariatHeader}, maka <b>PIHAK KEDUA</b> berhak menerima pembayaran <b>${terminLabel}</b> dari <b>PIHAK PERTAMA</b> sebesar <b>${rpStr},- (${terbilangStr})</b>, sesuai dengan kwitansi terlampir.
      </p>

      <p style="text-align: justify; margin-bottom: 22pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Demikian Berita Acara Pembayaran ini dibuat dengan sebenarnya untuk dapat dipergunakan seperlunya.
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 15pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK KEDUA,</b><br>
            <span style="font-weight: bold; text-transform: uppercase;">${namaPerusahaan}</span><br><br><br><br><br>
            <b><u>${direkturPerusahaan}</u></b><br>
            <span>Direktur</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK PERTAMA,</b><br>
            <b>PEJABAT PEMBUAT KOMITMEN<br>${sekretariatHeader}</b><br><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${nipPpk}</span>
          </td>
        </tr>
      </table>
    `;

    const baphpDocHtml = `
      ${kopHtml}
      <div style="text-align: center; margin-bottom: 14pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-decoration: underline; text-transform: uppercase;">BERITA ACARA PEMERIKSAAN HASIL PEKERJAAN</div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; margin-top: 2pt;">Nomor : ${nomorBaphp}</div>
      </div>

      <p style="text-align: justify; margin-bottom: 10pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Pada hari ini, <b>${tglPemeriksaanLegal}</b>, bertempat di Jakarta, telah diadakan pemeriksaan hasil pekerjaan barang/jasa sebagai berikut:
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-bottom: 12pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 28%; border: none; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">1. Nama Pekerjaan</td>
          <td style="width: 3%; border: none; font-family: Arial, sans-serif; font-size: 12pt;">:</td>
          <td style="width: 69%; border: none; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">“${namaPekerjaan}”</td>
        </tr>
        <tr>
          <td style="border: none; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">2. Nomor Surat Pesanan</td>
          <td style="border: none; font-family: Arial, sans-serif; font-size: 12pt;">:</td>
          <td style="border: none; font-family: Arial, sans-serif; font-size: 12pt;">${nomorSuratPesanan}</td>
        </tr>
        <tr>
          <td style="border: none; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">3. Tanggal Surat Pesanan</td>
          <td style="border: none; font-family: Arial, sans-serif; font-size: 12pt;">:</td>
          <td style="border: none; font-family: Arial, sans-serif; font-size: 12pt;">${tglSpFmt}</td>
        </tr>
      </table>

      <p style="margin-bottom: 6pt; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">Rincian hasil pekerjaan yang diperiksa:</p>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 14pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">
        <thead>
          <tr style="background-color: #f2f2f2; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 4.5pt 4pt; width: 6%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">No</th>
            <th style="border: 1pt solid #000; padding: 4.5pt 5pt; width: 46%; text-align: left; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">Nama Produk / Rincian Pekerjaan</th>
            <th style="border: 1pt solid #000; padding: 4.5pt 4pt; width: 11%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">Volume</th>
            <th style="border: 1pt solid #000; padding: 4.5pt 4pt; width: 17%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">Satuan</th>
            <th style="border: 1pt solid #000; padding: 4.5pt 4pt; width: 20%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${currentItems.map((itm, idx) => `
            <tr>
              <td style="border: 1pt solid #000; text-align: center; padding: 4.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">${idx + 1}</td>
              <td style="border: 1pt solid #000; text-align: left; padding: 4.5pt 5pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt; font-weight: bold;">${itm.namaItem}</td>
              <td style="border: 1pt solid #000; text-align: center; padding: 4.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt; font-weight: bold;">${itm.volume}</td>
              <td style="border: 1pt solid #000; text-align: center; padding: 4.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt;">${itm.satuan}</td>
              <td style="border: 1pt solid #000; text-align: center; padding: 4.5pt 4pt; font-family: Arial, sans-serif; font-size: ${autofitBaphpFontPt}pt; color: #006600; font-weight: bold;">${itm.keterangan || 'Sesuai'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <p style="text-align: justify; margin-bottom: 18pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Demikian Berita Acara Pemeriksaan Hasil Pekerjaan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagaimana mestinya.
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 10pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PELAKSANA PEKERJAAN,</b><br>
            <span style="font-weight: bold; text-transform: uppercase;">${namaPerusahaan}</span><br><br><br><br>
            <b><u>${direkturPerusahaan}</u></b><br>
            <span>Direktur</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PEMERIKSA PEKERJAAN,</b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt; text-transform: uppercase;">${pemeriksaJabatan}</span><br><br><br><br>
            <b><u>${pemeriksaNama}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${pemeriksaNip}</span>
          </td>
        </tr>
        <tr>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; padding-top: 18pt; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>MENGETAHUI,</b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt; text-transform: uppercase;">${mengetahuiJabatan}</span><br><br><br><br>
            <b><u>${mengetahuiNama}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${mengetahuiNip}</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; padding-top: 18pt; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PEJABAT PEMBUAT KOMITMEN,</b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt; text-transform: uppercase;">${sekretariatHeader}</span><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${nipPpk}</span>
          </td>
        </tr>
      </table>
    `;

    const bappDocHtml = `
      ${kopHtml}
      <div style="text-align: center; margin-bottom: 14pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-decoration: underline; text-transform: uppercase;">BERITA ACARA PENYELESAIAN PEKERJAAN</div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; margin-top: 2pt;">Nomor : ${nomorBapp}</div>
      </div>

      <p style="text-align: justify; margin-bottom: 10pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Pada hari ini, <b>${tglPemeriksaanLegal}</b>, bertempat di Jakarta, telah diadakan penyelesaian pekerjaan barang/jasa sebagai berikut:
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-bottom: 12pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 5%; border: none; vertical-align: top; font-weight: bold; font-family: Arial, sans-serif; font-size: 12pt;">I.</td>
          <td style="width: 95%; border: none; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>Dari Pihak Pemilik Pekerjaan - PIHAK PERTAMA</b><br>
            Nama: <b>${namaPpk}</b><br>
            Jabatan: ${jabatanPpk} ${sekretariatHeader}<br>
            Alamat: ${alamatKantor}
          </td>
        </tr>
        <tr>
          <td style="border: none; vertical-align: top; font-weight: bold; padding-top: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">II.</td>
          <td style="border: none; vertical-align: top; padding-top: 8pt; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>Dari Pihak Pelaksana/Penugasan - PIHAK KEDUA</b><br>
            Nama: <b>${direkturPerusahaan}</b><br>
            Jabatan: Direktur<br>
            Alamat: ${alamatPerusahaan}, bertindak atas nama <b>${namaPerusahaan}</b>
          </td>
        </tr>
      </table>

      <p style="text-align: justify; margin-bottom: 10pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Dengan ini <b>PIHAK KEDUA</b> telah menyerahkan hasil pekerjaan sesuai Surat Pesanan/SP Nomor : <span style="font-family: Arial, sans-serif; font-size: 12pt; font-weight: bold;">${nomorSuratPesanan}</span> Tanggal ${tglSpFmt} kepada <b>PIHAK KESATU</b>.
      </p>

      <p style="text-align: justify; margin-bottom: 10pt; line-height: 1.4; font-family: Arial, sans-serif; font-size: 12pt;">
        Kedua belah pihak telah selesai melaksanakan serah terima pekerjaan <b>“${namaPekerjaan}”</b> untuk keperluan ${sekretariatHeader}, maka <b>PIHAK KEDUA</b> berhak menerima pembayaran <b>${terminLabel}</b> dari <b>PIHAK PERTAMA</b> sebesar <b>${rpStr},- (${terbilangStr})</b>, sesuai dengan kwitansi terlampir.
      </p>

      <p style="text-align: justify; margin-bottom: 22pt; font-family: Arial, sans-serif; font-size: 12pt;">
        Demikian Berita Acara Penyelesaian Pekerjaan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagaimana mestinya.
      </p>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 15pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK KEDUA,</b><br>
            <span style="font-weight: bold; text-transform: uppercase;">${namaPerusahaan}</span><br><br><br><br><br>
            <b><u>${direkturPerusahaan}</u></b><br>
            <span>Direktur</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK PERTAMA,</b><br>
            <b>PEJABAT PEMBUAT KOMITMEN<br>${sekretariatHeader}</b><br><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${nipPpk}</span>
          </td>
        </tr>
      </table>
    `;

    // Multi-Item Lampiran BAPP Word HTML
    const lampiranDocHtml = `
      ${kopHtml}
      <div style="text-align: right; font-size: 12pt; font-family: Arial, sans-serif; margin-bottom: 12pt;">
        <b>Lampiran Berita Acara Penyelesaian Pekerjaan</b><br>
        Nomor : ${nomorBapp}<br>
        Tanggal : ${tglPeriksaFmt}
      </div>

      <div style="text-align: center; margin-bottom: 12pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-transform: uppercase;">
          DAFTAR RINCIAN PEKERJAAN YANG DIBAYARKAN PADA ${terminLabel.toUpperCase()}
        </div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-style: italic; color: #333; margin-top: 2pt;">
          Pekerjaan: “${namaPekerjaan}” • Nomor SP: ${nomorSuratPesanan}
        </div>
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border-collapse: collapse; border: 1pt solid #000; margin-bottom: 14pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">
        <thead>
          <tr style="background-color: #f2f2f2; font-weight: bold;">
            <th style="border: 1pt solid #000; padding: 4pt 3pt; width: 4%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">No</th>
            <th style="border: 1pt solid #000; padding: 4pt 4pt; text-align: left; width: 26%; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Nama Produk / Rincian Pekerjaan</th>
            <th style="border: 1pt solid #000; padding: 4pt 4pt; text-align: left; width: 21%; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Spesifikasi Teknis</th>
            <th style="border: 1pt solid #000; padding: 4pt 3pt; width: 6%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Vol</th>
            <th style="border: 1pt solid #000; padding: 4pt 3pt; width: 9%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Satuan</th>
            <th style="border: 1pt solid #000; padding: 4pt 4pt; text-align: right; width: 13%; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Harga Satuan</th>
            <th style="border: 1pt solid #000; padding: 4pt 4pt; text-align: right; width: 13%; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Total Harga</th>
            <th style="border: 1pt solid #000; padding: 4pt 3pt; width: 8%; text-align: center; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRowsHtml}
        </tbody>
        <tfoot>
          <tr style="background-color: #f9f9f9; font-weight: bold;">
            <td colspan="6" style="border: 1pt solid #000; text-align: right; padding: 4.5pt; text-transform: uppercase; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">
              TOTAL PEMBAYARAN ${terminLabel.toUpperCase()} :
            </td>
            <td style="border: 1pt solid #000; text-align: right; padding: 4.5pt; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt; white-space: nowrap;">
              ${rpStr}
            </td>
            <td style="border: 1pt solid #000; text-align: center; padding: 4.5pt; color: #006600; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">
              LENGKAP
            </td>
          </tr>
          <tr style="background-color: #ffffff;">
            <td colspan="8" style="border: 1pt solid #000; text-align: left; padding: 4.5pt; font-style: italic; font-family: Arial, sans-serif; font-size: ${autofitLampiranFontPt}pt;">
              <b>Terbilang:</b> “${terbilangStr}”
            </td>
          </tr>
        </tfoot>
      </table>

      <div style="text-align: right; font-size: 12pt; font-family: Arial, sans-serif; margin-bottom: 20pt;">
        Jakarta, ${tglPeriksaFmt}
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 14pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK KEDUA,</b><br>
            <span style="font-weight: bold; text-transform: uppercase;">${namaPerusahaan}</span><br><br><br><br><br>
            <b><u>${direkturPerusahaan}</u></b><br>
            <span>Direktur</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <b>PIHAK PERTAMA,</b><br>
            <b>PEJABAT PEMBUAT KOMITMEN<br>${sekretariatHeader}</b><br><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${nipPpk}</span>
          </td>
        </tr>
      </table>
    `;

    const kwitansiDocHtml = `
      ${kopHtml}
      <div style="text-align: center; margin-bottom: 16pt;">
        <div style="font-size: 12pt; font-family: Arial, sans-serif; font-weight: bold; text-decoration: underline; text-transform: uppercase;">KWITANSI PEMBAYARAN TAGIHAN</div>
        <div style="font-size: 12pt; font-family: Arial, sans-serif; margin-top: 2pt;">Nomor Bukti : KW/${terminKe}/${new Date().getFullYear()}</div>
      </div>

      <table class="autofit-table" width="100%" style="width: 100%; max-width: 100%; table-layout: auto; word-wrap: break-word; border: 1pt solid #000; border-collapse: collapse; margin-bottom: 22pt; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">
        <tr>
          <td style="width: 26%; padding: 7pt; border: 1pt solid #000; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">Sudah Terima Dari</td>
          <td style="width: 74%; padding: 7pt; border: 1pt solid #000; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">
            Kuasa Pengguna Anggaran / PPK ${sekretariatHeader}
          </td>
        </tr>
        <tr>
          <td style="padding: 7pt; border: 1pt solid #000; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">Jumlah Uang</td>
          <td style="padding: 7pt; border: 1pt solid #000; font-size: ${autofitKwitansiFontPt}pt; font-weight: bold; font-family: Arial, sans-serif; background-color: #f2f2f2;">
            ${rpStr}
          </td>
        </tr>
        <tr>
          <td style="padding: 7pt; border: 1pt solid #000; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">Terbilang</td>
          <td style="padding: 7pt; border: 1pt solid #000; font-style: italic; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt; background-color: #fafafa;">
            “${terbilangStr}”
          </td>
        </tr>
        <tr>
          <td style="padding: 7pt; border: 1pt solid #000; font-weight: bold; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">Untuk Pembayaran</td>
          <td style="padding: 7pt; border: 1pt solid #000; text-align: justify; line-height: 1.4; font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">
            Pembayaran <b>${terminLabel}</b> Pekerjaan <b>“${namaPekerjaan}”</b> sesuai Surat Perjanjian Nomor: <span style="font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">${nomorSuratPesanan}</span> tanggal ${tglSpFmt} dan Berita Acara Pembayaran Nomor: <span style="font-family: Arial, sans-serif; font-size: ${autofitKwitansiFontPt}pt;">${nomorBap}</span> tanggal ${tglBapFmt}.
          </td>
        </tr>
      </table>

      <table class="autofit-table" width="100%" style="width: 100%; border: none; margin-top: 20pt; font-family: Arial, sans-serif; font-size: 12pt;">
        <tr>
          <td style="width: 50%; border: none; text-align: left; vertical-align: top; padding-left: 15pt; font-family: Arial, sans-serif; font-size: 12pt;">
            <span>Mengetahui / Menyetujui:</span><br>
            <b>Pejabat Pembuat Komitmen</b><br><br><br><br><br>
            <b><u>${namaPpk}</u></b><br>
            <span style="font-family: Arial, sans-serif; font-size: 12pt;">NIP. ${nipPpk}</span>
          </td>
          <td style="width: 50%; border: none; text-align: center; vertical-align: top; font-family: Arial, sans-serif; font-size: 12pt;">
            <span>Jakarta, ${tglBapFmt}</span><br>
            <b>Yang Menerima Pembayaran,</b><br>
            <span style="font-size: 12pt; color: #666; font-style: italic;">[Meterai Rp 10.000 & Stempel PT]</span><br><br><br><br>
            <b><u>${direkturPerusahaan}</u></b><br>
            <span style="font-weight: bold; text-transform: uppercase; font-family: Arial, sans-serif; font-size: 12pt;">${namaPerusahaan}</span>
          </td>
        </tr>
      </table>
    `;

    const pageBreak = `<br clear="all" style="page-break-before:always; mso-break-type:section-break" />`;

    let bodyContent = '';
    if (mode === 'all') {
      bodyContent = `
        ${resumeDocHtml}
        ${pageBreak}
        ${sppDocHtml}
        ${pageBreak}
        ${bapDocHtml}
        ${pageBreak}
        ${baphpDocHtml}
        ${pageBreak}
        ${bappDocHtml}
        ${pageBreak}
        ${lampiranDocHtml}
        ${pageBreak}
        ${kwitansiDocHtml}
      `;
    } else if (mode === 'resume') {
      bodyContent = resumeDocHtml;
    } else if (mode === 'spp') {
      bodyContent = sppDocHtml;
    } else {
      switch (activeDocTab) {
        case 'resume': bodyContent = resumeDocHtml; break;
        case 'spp': bodyContent = sppDocHtml; break;
        case 'bap': bodyContent = bapDocHtml; break;
        case 'baphp': bodyContent = baphpDocHtml; break;
        case 'bapp': bodyContent = bappDocHtml; break;
        case 'lampiran': bodyContent = lampiranDocHtml; break;
        case 'kwitansi': bodyContent = kwitansiDocHtml; break;
      }
    }

    const wordHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<title>${title}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
  <w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml>
<![endif]-->
<style>
  @page Section1 {
    size: 210mm 297mm; /* A4 Portrait */
    mso-page-orientation: portrait;
    margin: 0.25cm 2.5cm 0.75cm 3cm; /* Top: 0.25cm, Right: 2.5cm, Bottom: 0.75cm, Left: 3cm */
    mso-header-margin: 0cm;
    mso-footer-margin: 0cm;
    mso-gutter-margin: 0cm;
    mso-paper-source: 0;
  }
  div.Section1 { page: Section1; }
  body, p, li, ol, ul {
    font-family: Arial, Helvetica, sans-serif !important;
    font-size: 12pt;
    line-height: 1.4;
    color: #000000;
  }
  td, th, span, div, a, b, u, i {
    font-family: Arial, Helvetica, sans-serif !important;
    line-height: 1.38;
    color: #000000;
  }
  table { 
    border-collapse: collapse; 
    width: 100%;
  }
  table.autofit-table {
    width: 100% !important;
    max-width: 100% !important;
    table-layout: auto !important;
    border-collapse: collapse;
    word-wrap: break-word;
    overflow-wrap: break-word;
    mso-table-lspace: 0pt;
    mso-table-rspace: 0pt;
  }
  table.autofit-table th, table.autofit-table td {
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
</style>
</head>
<body>
<div class="Section1">
  ${bodyContent}
</div>
</body>
</html>`;


    const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const legalDateBap = formatDateLegalIndo(tanggalBap);
  const legalDatePemeriksaan = formatDateLegalIndo(tanggalPemeriksaan);
  const terbilangNilai = terbilangRupiah(effectiveNilaiRp);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/70 via-slate-900 to-indigo-950/70 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-white tracking-wide">
                Modul 6: Pembuatan Tagihan & Berita Acara Pembayaran (BAP)
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Sesuai Format Resmi KOMDIGI
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Data PT dan nilai termin tersinkronisasi otomatis dengan database paket dan matriks cash flow bulanan.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleLoadSamplePdf}
            className="px-3 py-1.5 rounded-lg bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 border border-cyan-500/40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Muat Data Lengkap dari Dokumen PDF RESUME KONTRAK PT. CNI (Termin 4 Mei 2026)"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Contoh PDF Resume CNI (Mei 2026)</span>
          </button>

          <button
            onClick={handleLoadSampleSppPdf}
            className="px-3 py-1.5 rounded-lg bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-500/40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Muat Data Lengkap dari Dokumen PDF FORMULIR PENGAJUAN SPP/SPM PT CNI (Termin IX Okt 2026)"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Contoh PDF Form SPP CNI (Okt 2026)</span>
          </button>

          <button
            onClick={handleSaveToDatabase}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-600/30"
          >
            {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedSuccess ? 'Tersimpan!' : 'Simpan Tagihan'}</span>
          </button>

          {/* Opsi Download File .doc (Microsoft Word) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsDocDropdownOpen(prev => !prev)}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-600/30"
              title="Download Dokumen Resmi Format Microsoft Word (.doc)"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download File .doc</span>
              <ChevronDown className="w-3 h-3 ml-0.5" />
            </button>

            {isDocDropdownOpen && (
              <div className="absolute right-0 mt-1 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 text-xs animate-in fade-in zoom-in-95">
                <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">
                  Pilihan Ekspor Microsoft Word (.doc)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadDoc('current');
                    setIsDocDropdownOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-white font-medium flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="font-semibold">Dokumen Aktif Saja (.doc)</div>
                    <div className="text-[10px] text-slate-400">
                      Hanya tab {activeDocTab.toUpperCase()} yang sedang dibuka
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleDownloadDoc('spp');
                    setIsDocDropdownOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-white font-medium flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-800/80 mt-1"
                >
                  <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <div className="font-semibold text-indigo-300">Form Pengajuan SPP/SPM (.doc)</div>
                    <div className="text-[10px] text-slate-400">
                      Satker 694727 LS Pihak Ketiga & Checklist 16 Dokumen
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleDownloadDoc('resume');
                    setIsDocDropdownOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-white font-medium flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-800/80 mt-1"
                >
                  <FileCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-semibold text-cyan-300">Resume Kontrak Lengkap (.doc)</div>
                    <div className="text-[10px] text-slate-400">
                      Halaman 1 Resume + Hal 2 Termin + Hal 3 Bukti Dukung
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleDownloadDoc('all');
                    setIsDocDropdownOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-white font-medium flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-800/80 mt-1"
                >
                  <Layers className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-semibold text-emerald-300">Paket Berkas Lengkap 7 Dokumen (.doc)</div>
                    <div className="text-[10px] text-slate-400">
                      Resume Kontrak + Form SPP/SPM + BAP + BAPHP + BAPP + Lampiran + Kwitansi
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => handleDownloadPdf('current')}
            disabled={isGeneratingPdf}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-600/30 transition-all"
            title="Download dokumen resmi yang sedang dibuka sebagai file PDF (.pdf)"
          >
            {isGeneratingPdf ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5 text-rose-200" />
            )}
            <span>{isGeneratingPdf ? 'Membuat PDF...' : 'Download PDF'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-600/30 transition-all"
            title="Cetak langsung dokumen ke kertas A4 atau Simpan sebagai PDF via dialog cetak browser"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak A4</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Form Data on Left, Live Document on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Data Selection & Parameter Form */}
        <div className="lg:col-span-5 space-y-4 no-print">
          {/* Card: Source Database Selection */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2 text-blue-400">
              <Building2 className="w-4 h-4" />
              1. Pilih Data Paket & PT Rekanan
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Paket Pekerjaan / Perusahaan (PT) *
                </label>
                <select
                  value={selectedPaketId}
                  onChange={(e) => setSelectedPaketId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {paketList.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.id}] {p.vendor} — {p.namaPaket.slice(0, 38)}...
                    </option>
                  ))}
                </select>
              </div>

              {/* Bulan Cash Flow Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-semibold">
                    Pilih Termin Sesuai Cash Flow Bulanan *
                  </label>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    Tersinkron Tabel 4
                  </span>
                </div>
                <select
                  value={selectedMonthKey}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {Object.entries(monthNamesMap).map(([mKey, mLabel]) => {
                    const monthVal = selectedCashFlow ? Number(selectedCashFlow[mKey as keyof RealisasiBulanan]) || 0 : 0;
                    const mNum = monthNumberMap[mKey];
                    return (
                      <option key={mKey} value={mKey}>
                        Bulan {mLabel} 2026 (Termin {mNum}) — {monthVal > 0 ? formatRupiah(monthVal) : 'Rp 0'}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Automatic Amount Banner */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Nilai Termin Terpilih (Nilai Bayar):</span>
                    <span className="text-base font-bold font-mono text-amber-300">
                      {formatRupiah(effectiveNilaiRp)}
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold border border-blue-500/30 block">
                      {terminLabel}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Bulan: {monthNamesMap[selectedMonthKey]}
                    </span>
                  </div>
                </div>

                {/* Opsi Pajak 11% & 2% */}
                <div className="pt-2.5 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                      Opsi Pajak (PPN 11% &amp; PPh 2%)
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={usePpn11}
                          onChange={(e) => {
                            setUsePpn11(e.target.checked);
                            setAutoCalcTax(true);
                          }}
                          className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span>PPN 11%</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={usePph2}
                          onChange={(e) => {
                            setUsePph2(e.target.checked);
                            setAutoCalcTax(true);
                          }}
                          className="rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                        />
                        <span>PPh 2%</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                    <div className="bg-slate-900/90 border border-slate-800 rounded px-2 py-1.5">
                      <span className="text-slate-400 font-sans block">Nilai Kena Pajak (÷ 1,11)</span>
                      <span className="text-cyan-300 font-semibold">{formatRupiah(nilaiDpp)}</span>
                    </div>
                    <div className="bg-slate-900/90 border border-slate-800 rounded px-2 py-1.5">
                      <span className="text-slate-400 font-sans block">Tanpa Pajak 11% (÷ 1,11 ÷ 1,02)</span>
                      <span className="text-emerald-300 font-semibold">{formatRupiah(nilaiTanpaPpn11)}</span>
                    </div>
                    <div className="bg-slate-900/90 border border-slate-800 rounded px-2 py-1.5">
                      <span className="text-slate-400 font-sans block">Potongan PPN 11%</span>
                      <span className={usePpn11 ? 'text-indigo-300 font-semibold' : 'text-slate-500'}>
                        {formatRupiah(ppnPajak)}
                      </span>
                    </div>
                    <div className="bg-slate-900/90 border border-slate-800 rounded px-2 py-1.5">
                      <span className="text-slate-400 font-sans block">Potongan PPh 2%</span>
                      <span className={usePph2 ? 'text-amber-300 font-semibold' : 'text-slate-500'}>
                        {formatRupiah(pphPajak)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-slate-400">
                      Nilai Bersih Diterima ({usePpn11 || usePph2 ? 'setelah pajak' : 'tanpa potongan'}):
                    </span>
                    <span className="font-mono font-bold text-emerald-400">
                      {formatRupiah(nilaiBersihDiterima)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Document Metadata & Numbers */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-xs space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2 text-amber-400">
              <FileCheck className="w-4 h-4" />
              2. Nomor & Tanggal Berita Acara
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Nomor BAP (Berita Acara Pembayaran)</label>
                <input
                  type="text"
                  value={nomorBap}
                  onChange={(e) => setNomorBap(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Nomor BAPHP (Pemeriksaan)</label>
                  <input
                    type="text"
                    value={nomorBaphp}
                    onChange={(e) => setNomorBaphp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Nomor BAPP (Penyelesaian)</label>
                  <input
                    type="text"
                    value={nomorBapp}
                    onChange={(e) => setNomorBapp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Tanggal BAP Pembayaran</label>
                  <input
                    type="date"
                    value={tanggalBap}
                    onChange={(e) => setTanggalBap(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Tanggal Pemeriksaan Hasil</label>
                  <input
                    type="date"
                    value={tanggalPemeriksaan}
                    onChange={(e) => setTanggalPemeriksaan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card: 3. Form Data Resume Kontrak & Rekening Pembayaran (Sesuai PDF Resume Kontrak PBJ) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                <FileText className="w-4 h-4" />
                3. Data Resume Kontrak & Rekening Pembayaran
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Format PDF Resmi
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              Parameter berikut sinkron dengan format resmi 11 poin Resume Kontrak, Lampiran Riwayat Termin, dan Lampiran Kelengkapan Berkas.
            </p>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">1. Nomor DIPA</label>
                  <input
                    type="text"
                    value={nomorDipa}
                    onChange={(e) => setNomorDipa(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Tanggal DIPA</label>
                  <input
                    type="date"
                    value={tanggalDipa}
                    onChange={(e) => setTanggalDipa(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">2. Kode Kegiatan / Sub Kegiatan / MAK</label>
                <input
                  type="text"
                  value={kodeMak}
                  onChange={(e) => setKodeMak(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">3. Tanggal SPK / Kontrak</label>
                  <input
                    type="date"
                    value={tanggalSuratPesanan}
                    onChange={(e) => setTanggalSuratPesanan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">6. Nilai Kontrak / SPK (Rp)</label>
                  <input
                    type="number"
                    value={nilaiSpkTotal}
                    onChange={(e) => setNilaiSpkTotal(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">8. Cara Bayar / KPPN Pembayar</label>
                <input
                  type="text"
                  value={kppn}
                  onChange={(e) => setKppn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Nama Bank Rekening Rekanan</label>
                  <input
                    type="text"
                    value={namaBank}
                    onChange={(e) => setNamaBank(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Nomor Rekening Bank</label>
                  <input
                    type="text"
                    value={noRekening}
                    onChange={(e) => setNoRekening(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Atas Nama Rekening</label>
                <input
                  type="text"
                  value={atasNamaRekening}
                  onChange={(e) => setAtasNamaRekening(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs font-semibold focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">9. Jangka Waktu Pelaksanaan</label>
                <input
                  type="text"
                  value={jangkaWaktuTeks}
                  onChange={(e) => setJangkaWaktuTeks(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">10. Tanggal Selesai</label>
                  <input
                    type="text"
                    value={tglPenyelesaianPekerjaan}
                    onChange={(e) => setTglPenyelesaianPekerjaan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">BAP/BAPP Rujukan</label>
                  <input
                    type="text"
                    readOnly
                    value={`${nomorBap.slice(0, 16)}...`}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">11. Ketentuan Sanksi Keterlambatan</label>
                <textarea
                  rows={2}
                  value={ketentuanSanksi}
                  onChange={(e) => setKetentuanSanksi(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Tabel Riwayat Termin Pembayaran (Hal 2) */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-slate-300 text-[11px] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    Lampiran Riwayat Pembayaran Termin (Hal 2)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddTerminRow}
                    className="px-2 py-0.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>+ Termin</span>
                  </button>
                </div>

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {riwayatTermin.map((term, tIdx) => (
                    <div key={tIdx} className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={term.termin}
                        onChange={(e) => handleUpdateTerminRow(tIdx, 'termin', e.target.value)}
                        placeholder="Termin"
                        className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white text-[11px] font-medium"
                      />
                      <input
                        type="number"
                        value={term.jumlah}
                        onChange={(e) => handleUpdateTerminRow(tIdx, 'jumlah', Number(e.target.value))}
                        placeholder="Jumlah"
                        className="w-24 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-amber-300 font-mono text-[11px]"
                      />
                      <input
                        type="text"
                        value={term.tglBap}
                        onChange={(e) => handleUpdateTerminRow(tIdx, 'tglBap', e.target.value)}
                        placeholder="Tgl BAP"
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-slate-200 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveTerminRow(tIdx)}
                        className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                        title="Hapus baris termin"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Checklist Lampiran Pendukung (Hal 3) */}
              <div className="pt-2 border-t border-slate-800">
                <span className="font-semibold text-slate-300 text-[11px] block mb-1.5">
                  Lampiran Kelengkapan Dokumen (Hal 3):
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lampiranKelengkapan.npwp}
                      onChange={(e) => setLampiranKelengkapan(prev => ({ ...prev, npwp: e.target.checked }))}
                      className="rounded text-cyan-600 focus:ring-0 cursor-pointer"
                    />
                    <span>NPWP Penyedia</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lampiranKelengkapan.rekeningKoran}
                      onChange={(e) => setLampiranKelengkapan(prev => ({ ...prev, rekeningKoran: e.target.checked }))}
                      className="rounded text-cyan-600 focus:ring-0 cursor-pointer"
                    />
                    <span>Rekening Koran</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lampiranKelengkapan.spp}
                      onChange={(e) => setLampiranKelengkapan(prev => ({ ...prev, spp: e.target.checked }))}
                      className="rounded text-cyan-600 focus:ring-0 cursor-pointer"
                    />
                    <span>Permohonan (SPP)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lampiranKelengkapan.fakturPajak}
                      onChange={(e) => setLampiranKelengkapan(prev => ({ ...prev, fakturPajak: e.target.checked }))}
                      className="rounded text-cyan-600 focus:ring-0 cursor-pointer"
                    />
                    <span>Faktur Pajak</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Card: 4. Data Formulir Pengajuan SPP/SPM (Satker 694727 - LS Pihak Ketiga) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-indigo-400">
                <FileText className="w-4 h-4" />
                4. Formulir Pengajuan SPP/SPM (Satker 694727)
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                LS Pihak Ketiga
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              Parameter 9 butir uraian SPP, checklist 16 kelengkapan dokumen berkas, dan alur verifikasi penguji (SPP SIREA/SAKTI, SPM, SP2D).
            </p>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Satuan Kerja</label>
                  <input
                    type="text"
                    value={satkerSpp}
                    onChange={(e) => setSatkerSpp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Tanggal Diterima Penguji</label>
                  <input
                    type="date"
                    value={tglDiterimaPenguji}
                    onChange={(e) => setTglDiterimaPenguji(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Unit Kerja Pengaju</label>
                <input
                  type="text"
                  value={unitKerjaSpp}
                  onChange={(e) => setUnitKerjaSpp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">1. Tanggal SPP/SPM</label>
                  <input
                    type="date"
                    value={tglSpp}
                    onChange={(e) => setTglSpp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">2. Nomor SPP/SPM</label>
                  <input
                    type="text"
                    value={nomorSpp}
                    onChange={(e) => setNomorSpp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">3. Uraian SPP/SPM</label>
                <textarea
                  rows={2}
                  value={uraianSpp}
                  onChange={(e) => setUraianSpp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">6. Kesesuaian Akun Pembebanan</label>
                <input
                  type="text"
                  value={kesesuaianAkun}
                  onChange={(e) => setKesesuaianAkun(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={usePpn11}
                        onChange={(e) => {
                          setUsePpn11(e.target.checked);
                          setAutoCalcTax(true);
                        }}
                        className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span>PPN 11%</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={usePph2}
                        onChange={(e) => {
                          setUsePph2(e.target.checked);
                          setAutoCalcTax(true);
                        }}
                        className="rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-amber-500 cursor-pointer"
                      />
                      <span>PPh 2%</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoCalcTax(true);
                      setPpnPajak(calculatedPpn11);
                      setPphPajak(calculatedPph2);
                    }}
                    className="px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 text-[10px] font-semibold cursor-pointer"
                  >
                    {autoCalcTax ? 'Otomatis Aktif' : 'Hitung Otomatis'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-400 text-[11px] block mb-0.5">
                      7. Potongan PPN {usePpn11 ? '(11%)' : '(Non-aktif)'} (Rp)
                    </label>
                    <input
                      type="number"
                      value={ppnPajak}
                      onChange={(e) => {
                        setAutoCalcTax(false);
                        setPpnPajak(Number(e.target.value));
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-[11px] block mb-0.5">
                      Potongan PPH {usePph2 ? '(2%)' : '(Non-aktif)'} (Rp)
                    </label>
                    <input
                      type="number"
                      value={pphPajak}
                      onChange={(e) => {
                        setAutoCalcTax(false);
                        setPphPajak(Number(e.target.value));
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 flex flex-wrap items-center justify-between gap-1 font-mono pt-1 border-t border-slate-800/80">
                  <span>DPP (÷1,11): <b className="text-cyan-300">{formatRupiah(nilaiDpp)}</b></span>
                  <span>Tanpa PPN 11% (÷1,11÷1,02): <b className="text-emerald-300">{formatRupiah(nilaiTanpaPpn11)}</b></span>
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">8. Ketersediaan Pagu (Rp)</label>
                <input
                  type="number"
                  value={ketersediaanPagu}
                  onChange={(e) => setKetersediaanPagu(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Checklist 16 Kelengkapan Dokumen SPP */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-300 text-[11px] flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
                    Kelengkapan Dokumen SPP ({kelengkapanDokumenSpp.filter(d => d.ada).length}/16 Ada)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSetAllKelengkapanDokumen(true)}
                      className="px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/50 text-[10px] cursor-pointer"
                    >
                      Semua Ada
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAllKelengkapanDokumen(false)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {kelengkapanDokumenSpp.map((doc, idx) => (
                    <div
                      key={doc.no}
                      onClick={() => handleToggleKelengkapanDokumen(idx)}
                      className={`p-2 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        doc.ada
                          ? 'bg-indigo-950/40 border-indigo-700/60 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-1">
                        <span className={`w-4 h-4 rounded text-[10px] font-mono flex items-center justify-center shrink-0 ${
                          doc.ada ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {doc.no}
                        </span>
                        <span className="text-[11px] leading-tight">{doc.dokumen}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold shrink-0 ${
                        doc.ada ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {doc.ada ? 'Ada' : 'Tidak'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Alur Verifikasi SPP */}
              <div className="pt-2 border-t border-slate-800">
                <span className="font-semibold text-slate-300 text-[11px] block mb-1.5">
                  Alur Status Verifikasi SPP (SIREA, SAKTI, SPM, SP2D)
                </span>
                <div className="space-y-1.5">
                  {statusWorkflowSpp.map((st, sIdx) => (
                    <div key={st.status} className="p-1.5 rounded bg-slate-950 border border-slate-800 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={st.checked}
                        onChange={() => handleToggleWorkflowSpp(sIdx)}
                        className="rounded text-indigo-600 focus:ring-0 cursor-pointer"
                      />
                      <span className="w-24 text-[11px] font-medium text-slate-300">{st.status}</span>
                      <input
                        type="text"
                        value={st.tanggal}
                        onChange={(e) => handleUpdateWorkflowSpp(sIdx, 'tanggal', e.target.value)}
                        placeholder="Tanggal"
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white text-[10px] font-mono"
                      />
                      <input
                        type="text"
                        value={st.paraf}
                        onChange={(e) => handleUpdateWorkflowSpp(sIdx, 'paraf', e.target.value)}
                        placeholder="Paraf"
                        className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white text-[10px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Catatan Penguji</label>
                <input
                  type="text"
                  value={catatanPenguji}
                  onChange={(e) => setCatatanPenguji(e.target.value)}
                  placeholder="Catatan penguji (jika ada)..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Card: 5. Pihak Pertama (PPK) & Pihak Kedua (Vendor) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-xs space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2 text-indigo-400">
              <UserCheck className="w-4 h-4" />
              5. Data Penandatangan Berita Acara & Tim Pemeriksa
            </h3>

            <div className="space-y-2.5">
              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Nama PPK (Pihak Pertama)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={namaPpk}
                    onChange={(e) => setNamaPpk(e.target.value)}
                    placeholder="Nama PPK"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-semibold text-xs focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    value={nipPpk}
                    onChange={(e) => setNipPpk(e.target.value)}
                    placeholder="NIP PPK"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Direktur / Penanggung Jawab PT (Pihak Kedua)</label>
                <input
                  type="text"
                  value={direkturPerusahaan}
                  onChange={(e) => setDirekturPerusahaan(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-semibold text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Alamat Kantor Penyedia (PT)</label>
                <textarea
                  rows={2}
                  value={alamatPerusahaan}
                  onChange={(e) => setAlamatPerusahaan(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[11px] block mb-0.5">Nama Produk / Rincian Pekerjaan</label>
                <input
                  type="text"
                  value={namaProduk}
                  onChange={(e) => setNamaProduk(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Pemeriksa Pekerjaan (Subtim)</label>
                  <input
                    type="text"
                    value={pemeriksaNama}
                    onChange={(e) => setPemeriksaNama(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white text-[11px] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pemeriksaNip}
                    onChange={(e) => setPemeriksaNip(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-slate-400 font-mono text-[10px] mt-1"
                  />
                </div>
                <div>
                  <label className="text-slate-400 text-[11px] block mb-0.5">Mengetahui (Ketua Tim)</label>
                  <input
                    type="text"
                    value={mengetahuiNama}
                    onChange={(e) => setMengetahuiNama(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white text-[11px] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={mengetahuiNip}
                    onChange={(e) => setMengetahuiNip(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-slate-400 font-mono text-[10px] mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card: 6. Rincian Item Pekerjaan yang Dibayar pada Termin Ini */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm text-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-emerald-400">
                <Layers className="w-4 h-4" />
                6. Rincian Item yang Dibayar ({currentItems.length} Item)
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetItems}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  title="Muat ulang rincian item sesuai konfigurasi paket pengadaan"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddInvoiceItem}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer shadow-sm shadow-emerald-600/30 transition-colors"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>+ Item</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Seluruh item di bawah ini akan otomatis dimunculkan pada Lampiran Berita Acara Penyelesaian Pekerjaan (BAPP) dan BAPHP untuk {terminLabel}.
            </p>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {currentItems.map((item, idx) => (
                <div key={item.id || idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item.namaItem}
                      onChange={(e) => handleUpdateInvoiceItem(idx, 'namaItem', e.target.value)}
                      placeholder="Nama Item / Produk"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white text-xs font-medium focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveInvoiceItem(idx)}
                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                      title="Hapus item ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    <div>
                      <span className="text-slate-400 block">Vol & Satuan</span>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          value={item.volume}
                          onChange={(e) => handleUpdateInvoiceItem(idx, 'volume', Number(e.target.value))}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white font-mono text-center"
                        />
                        <input
                          type="text"
                          value={item.satuan}
                          onChange={(e) => handleUpdateInvoiceItem(idx, 'satuan', e.target.value)}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-white"
                        />
                      </div>
                    </div>

                    <div className="col-span-2">
                      <span className="text-slate-400 block">Harga Satuan (Rp)</span>
                      <input
                        type="number"
                        value={item.hargaSatuan}
                        onChange={(e) => handleUpdateInvoiceItem(idx, 'hargaSatuan', Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400">Total:</span>
                    <span className="font-mono font-bold text-amber-300">
                      {formatRupiah(item.totalHarga)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">Total Nilai Termin Ini:</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {formatRupiah(effectiveNilaiRp)}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Official Document Preview matching KOMDIGI PDF */}
        <div className="lg:col-span-7 space-y-3">
          {/* Document Type Switcher Tabs */}
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl flex items-center justify-between gap-1 overflow-x-auto scrollbar-none text-xs">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveDocTab('resume')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeDocTab === 'resume' ? 'bg-cyan-700 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>1. Resume Kontrak</span>
                <span className="px-1.5 py-0.2 text-[9px] bg-cyan-400/30 text-cyan-200 rounded-full font-mono font-bold">PDF</span>
              </button>
              <button
                onClick={() => setActiveDocTab('spp')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeDocTab === 'spp' ? 'bg-indigo-700 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>2. Form SPP/SPM</span>
                <span className="px-1.5 py-0.2 text-[9px] bg-indigo-400/30 text-indigo-200 rounded-full font-mono font-bold">PDF</span>
              </button>
              <button
                onClick={() => setActiveDocTab('bap')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  activeDocTab === 'bap' ? 'bg-amber-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                3. BAP
              </button>
              <button
                onClick={() => setActiveDocTab('baphp')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  activeDocTab === 'baphp' ? 'bg-amber-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                4. BAPHP
              </button>
              <button
                onClick={() => setActiveDocTab('bapp')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  activeDocTab === 'bapp' ? 'bg-amber-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                5. BAPP
              </button>
              <button
                onClick={() => setActiveDocTab('lampiran')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  activeDocTab === 'lampiran' ? 'bg-amber-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                6. Lampiran Rincian
              </button>
              <button
                onClick={() => setActiveDocTab('kwitansi')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  activeDocTab === 'kwitansi' ? 'bg-amber-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                7. Kwitansi
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadPdf('current')}
                disabled={isGeneratingPdf}
                className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-sm shadow-rose-600/30 transition-all"
                title="Download dokumen resmi yang tampil ini sebagai file PDF"
              >
                {isGeneratingPdf ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <FileDown className="w-3 h-3 text-rose-200" />
                )}
                <span>{isGeneratingPdf ? 'Membuat...' : 'Download PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                title="Cetak langsung ke kertas A4"
              >
                <Printer className="w-3 h-3 text-amber-400" />
                <span>Cetak A4</span>
              </button>
            </div>
          </div>

          {/* SIMULATED A4 WHITE PAPER (Strictly Arial 12pt with Official KOMDIGI Letterhead) */}
          <div 
            id="print-document-area"
            className="bg-white text-black p-6 sm:pt-[0.25cm] sm:pr-[2.5cm] sm:pb-[0.75cm] sm:pl-[3cm] rounded-xl shadow-2xl border border-slate-300 min-h-[900px] select-text font-['Arial',sans-serif] overflow-x-hidden"
            style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '12pt', lineHeight: 1.45 }}
          >
            {/* OFFICIAL KOP SURAT (LETTERHEAD) DARI GAMBAR RESMI KOMDIGI (kecuali Form SPP yang menggunakan format dinas perbendaharaan) */}
            {activeDocTab !== 'spp' && (
              <div className="mb-5 select-none kop-surat-header sm:-ml-[3cm] sm:-mr-[2.5cm] sm:w-[calc(100%+5.5cm)]">
                <img 
                  src="/assets/aistudio/image_7d49fe37.png" 
                  alt="KEMENTERIAN KOMUNIKASI DAN DIGITAL RI - DIREKTORAT JENDERAL INFRASTRUKTUR DIGITAL" 
                  className="w-full h-auto block" 
                />
              </div>
            )}

            {/* DOCUMENT 0: RESUME KONTRAK (PDF RESUME KONTRAK PBJ) */}
            {activeDocTab === 'resume' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                {/* HALAMAN 1: TABEL RESUME KONTRAK (11 POIN) */}
                {(resumeSubTab === 'all' || resumeSubTab === 'resume') && (
                  <div className="mb-10">
                    <div className="text-center mb-6">
                      <h4 className="font-bold text-[12pt] tracking-wider uppercase underline font-['Arial',sans-serif]">
                        RESUME KONTRAK
                      </h4>
                    </div>

                    <div className="mb-6 w-full">
                      <table
                        className="doc-table-autofit w-full table-auto border-collapse border border-black font-['Arial',sans-serif]"
                        style={{ fontSize: `${autofitResumeFontPt}pt` }}
                      >
                        <thead>
                          <tr className="bg-slate-100 font-bold">
                            <th className="border border-black p-2 w-[7%] text-center">NO.</th>
                            <th className="border border-black p-2 w-[93%] text-left">URAIAN ISIAN</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">1.</td>
                            <td className="border border-black p-2">
                              <b>Nomor dan Tanggal DIPA :</b><br />
                              {nomorDipa} tanggal {formatDateIndo(tanggalDipa)}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">2.</td>
                            <td className="border border-black p-2">
                              <b>Kode Kegiatan/Sub Kegiatan/Mak :</b><br />
                              <span className="font-mono">{kodeMak}</span>
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">3.</td>
                            <td className="border border-black p-2">
                              <b>Nomor dan Tanggal SPK/Kontrak :</b><br />
                              {nomorSuratPesanan} Tanggal : {formatDateIndo(tanggalSuratPesanan)}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">4.</td>
                            <td className="border border-black p-2">
                              <b>Nama Kontraktor/Perusahaan :</b><br />
                              <span className="font-bold">{namaPerusahaan}</span>
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">5.</td>
                            <td className="border border-black p-2">
                              <b>Alamat Kontraktor/Perusahaan :</b><br />
                              {alamatPerusahaan}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">6.</td>
                            <td className="border border-black p-2">
                              <b>Nilai SPK/Kontrak :</b><br />
                              <span className="font-bold">{formatRupiah(nilaiSpkTotal)},-</span> ({terbilangRupiah(nilaiSpkTotal)})
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">7.</td>
                            <td className="border border-black p-2">
                              <b>Uraian dan Volume Pekerjaan :</b><br />
                              {namaPekerjaan}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">8.</td>
                            <td className="border border-black p-2 leading-relaxed">
                              <b>Cara Pembayaran :</b><br />
                              Melalui {kppn} Yaitu Pada {namaBank} No Rekening : <span className="font-mono font-bold">{noRekening}</span> a.n {atasNamaRekening}<br />
                              <b className="text-black">{terminLabel} Sebesar {formatRupiah(effectiveNilaiRp)},- ({terbilangRupiah(effectiveNilaiRp)})</b>
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">9.</td>
                            <td className="border border-black p-2">
                              <b>Jangka Waktu Pelaksanaan :</b><br />
                              {jangkaWaktuTeks}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">10.</td>
                            <td className="border border-black p-2">
                              <b>Tanggal Penyelesaian Pekerjaan :</b> {tglPenyelesaianPekerjaan}.<br />
                              BAP &nbsp;: {nomorBap} tanggal {formatDateIndo(tanggalBap)}<br />
                              BAPP : {nomorBapp} tanggal {formatDateIndo(tanggalBap)}
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-black p-2 text-center align-top font-bold">11.</td>
                            <td className="border border-black p-2 text-justify leading-relaxed">
                              <b>Ketentuan Sanksi :</b> {ketentuanSanksi}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Tanda Tangan PPK */}
                    <div className="grid grid-cols-2 gap-8 text-center pt-4 font-['Arial',sans-serif] text-[12pt]">
                      <div></div>
                      <div>
                        <p className="text-black mb-1">Jakarta, &nbsp;&nbsp;&nbsp;&nbsp;{monthNamesMap[selectedMonthKey] || 'Mei'} 2026</p>
                        <p className="font-bold uppercase mb-16 leading-tight">
                          PEJABAT PEMBUAT KOMITMEN<br />
                          {sekretariatHeader}
                        </p>
                        <p className="font-bold underline uppercase">{namaPpk}</p>
                        <p className="text-black">NIP : {nipPpk}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* HALAMAN 2: LAMPIRAN RIWAYAT TERMIN PEMBAYARAN */}
                {(resumeSubTab === 'all' || resumeSubTab === 'termin') && (
                  <div className={`mt-8 pt-6 ${resumeSubTab === 'all' ? 'page-break border-t-2 border-dashed border-slate-300' : ''}`}>
                    {resumeSubTab === 'all' && (
                      <div className="mb-5 select-none kop-surat-header sm:-ml-[3cm] sm:-mr-[2.5cm] sm:w-[calc(100%+5.5cm)]">
                        <img 
                          src="/assets/aistudio/image_7d49fe37.png" 
                          alt="KEMENTERIAN KOMUNIKASI DAN DIGITAL RI" 
                          className="w-full h-auto block" 
                        />
                      </div>
                    )}
                    <div className="mb-4 text-[12pt] font-['Arial',sans-serif] font-bold">
                      LAMPIRAN :
                    </div>

                    <div className="mb-6 w-full">
                      <table
                        className="doc-table-autofit w-full table-auto border-collapse border border-black font-['Arial',sans-serif]"
                        style={{ fontSize: `${autofitTerminFontPt}pt` }}
                      >
                        <thead>
                          <tr className="bg-slate-100 font-bold">
                            <th className="border border-black p-2 w-[10%] text-center">Nomor</th>
                            <th className="border border-black p-2 w-[34%] text-left">Termin</th>
                            <th className="border border-black p-2 w-[30%] text-right">Jumlah</th>
                            <th className="border border-black p-2 w-[26%] text-center">Tgl BAP</th>
                          </tr>
                        </thead>
                        <tbody>
                          {riwayatTermin.map((t, idx) => (
                            <tr key={idx} className={t.termin === terminLabel ? 'bg-amber-50/60 font-semibold' : ''}>
                              <td className="border border-black p-2 text-center">{idx + 1}</td>
                              <td className="border border-black p-2 text-left font-bold">{t.termin}</td>
                              <td className="border border-black p-2 text-right font-mono whitespace-nowrap">{formatRupiah(t.jumlah)}</td>
                              <td className="border border-black p-2 text-center">{t.tglBap}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* HALAMAN 3: LAMPIRAN KELENGKAPAN BERKAS */}
                {(resumeSubTab === 'all' || resumeSubTab === 'lampiran') && (
                  <div className={`mt-8 pt-6 ${resumeSubTab === 'all' ? 'page-break border-t-2 border-dashed border-slate-300' : ''}`}>
                    {resumeSubTab === 'all' && (
                      <div className="mb-5 select-none kop-surat-header sm:-ml-[3cm] sm:-mr-[2.5cm] sm:w-[calc(100%+5.5cm)]">
                        <img 
                          src="/assets/aistudio/image_7d49fe37.png" 
                          alt="KEMENTERIAN KOMUNIKASI DAN DIGITAL RI" 
                          className="w-full h-auto block" 
                        />
                      </div>
                    )}
                    <div className="mb-6 text-[12pt] font-['Arial',sans-serif] font-bold">
                      Lampiran
                    </div>

                    <div className="space-y-4 text-[12pt] font-['Arial',sans-serif] pl-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                        <span>NPWP</span>
                        <span className="text-slate-500 font-mono text-xs">(PT. Cyber Network Indonesia - NPWP 01.234.567.8-012.000 Terverifikasi)</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                        <span>Rek koran</span>
                        <span className="text-slate-500 font-mono text-xs">(Bank BRI Cabang Jakarta Sudirman I No Rek 037601000284308 Sesuai)</span>
                      </div>
                      {lampiranKelengkapan.spp && (
                        <div className="flex items-center gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                          <span>Surat Permohonan Pembayaran (SPP)</span>
                          <span className="text-slate-500 font-mono text-xs">(Surat Pengajuan Tagihan Resmi Penyedia)</span>
                        </div>
                      )}
                      {lampiranKelengkapan.fakturPajak && (
                        <div className="flex items-center gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                          <span>Faktur Pajak & Bukti Pembayaran Perpajakan</span>
                          <span className="text-slate-500 font-mono text-xs">(e-Faktur PPN Sesuai Ketentuan Pajak)</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* DOCUMENT: FORMULIR PENGAJUAN SPP/SPM (Satker 694727 - LS Pihak Ketiga) */}
            {activeDocTab === 'spp' && (
              <div className="font-['Arial',sans-serif] text-[12pt] text-black">
                {/* Header Title Sesuai PDF Formulir Pengajuan SPP PT CNI */}
                <div className="text-center font-bold mb-1 leading-snug">
                  <div className="text-[12pt]">Formulir Pengajuan SPP/SPM T.A. 2026</div>
                  <div className="text-[12pt]">Satuan Kerja {satkerSpp}</div>
                </div>
                <div className="text-right font-bold italic text-[11pt] mb-3">
                  LS PIHAK KETIGA
                </div>

                {/* Meta Unit Kerja */}
                <div className="mb-3 text-[11pt] space-y-0.5">
                  <div className="flex">
                    <span className="w-56 font-normal">Unit Kerja</span>
                    <span className="w-3">:</span>
                    <span className="font-semibold">{unitKerjaSpp}</span>
                  </div>
                  <div className="flex">
                    <span className="w-56 font-normal">SPP Diterima Penguji Tanggal</span>
                    <span className="w-3">:</span>
                    <span className="font-normal">{tglDiterimaPenguji ? formatDateIndo(tglDiterimaPenguji) : ''}</span>
                  </div>
                </div>

                {/* TABEL 1: 9 BUTIR URAIAN & KETERANGAN */}
                <table
                  className="doc-table-autofit w-full table-auto border-collapse border border-black mb-3"
                  style={{ fontSize: `${autofitSppMainFontPt}pt` }}
                >
                  <thead>
                    <tr className="bg-blue-100/80 font-bold">
                      <th className="border border-black p-1.5 w-[6%] text-center">No.</th>
                      <th className="border border-black p-1.5 w-[34%] text-center">Uraian</th>
                      <th className="border border-black p-1.5 w-[60%] text-center">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-black p-1.5 text-center font-bold">1</td>
                      <td className="border border-black p-1.5">Tanggal SPP/SPM</td>
                      <td className="border border-black p-1.5">{formatDateIndo(tglSpp)}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center font-bold">2</td>
                      <td className="border border-black p-1.5">Nomor SPP/SPM</td>
                      <td className="border border-black p-1.5 font-mono">{nomorSpp}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center align-top font-bold">3</td>
                      <td className="border border-black p-1.5 align-top">Uraian SPP/SPM</td>
                      <td className="border border-black p-1.5 text-justify leading-snug">{uraianSpp}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center font-bold">4</td>
                      <td className="border border-black p-1.5">Nilai Tagihan</td>
                      <td className="border border-black p-1.5 font-bold font-mono">{formatRupiah(effectiveNilaiRp)},-</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center align-top font-bold">5</td>
                      <td className="border border-black p-1.5 align-top">
                        Nama<br />Nomor Rekening
                      </td>
                      <td className="border border-black p-1.5 align-top">
                        <span className="font-bold">{namaPerusahaan}</span><br />
                        {namaBank ? namaBank.split(' ')[0] + ' / ' : ''}{noRekening}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center font-bold">6</td>
                      <td className="border border-black p-1.5">Kesesuaian Akun Pembebanan</td>
                      <td className="border border-black p-1.5 font-mono">{kesesuaianAkun}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center align-top font-bold">7</td>
                      <td className="border border-black p-1.5 align-top">
                        Akun Potongan (Akun Potongan/Pajak/Pendapatan)
                      </td>
                      <td className="border border-black p-1.5 align-top font-mono">
                        PPN{usePpn11 ? ' (11%)' : ''} : {formatRupiah(ppnPajak)},-
                        {!usePpn11 && <span className="font-sans italic text-slate-600"> (Tidak Kena)</span>}
                        <br />
                        PPH{usePph2 ? ' (2%)' : ''} : {formatRupiah(pphPajak)},-
                        {!usePph2 && <span className="font-sans italic text-slate-600"> (Tidak Kena)</span>}
                        <div className="text-[8.5pt] text-slate-700 font-sans mt-0.5">
                          Nilai Kena Pajak (÷1,11): <span className="font-mono">{formatRupiah(nilaiDpp)},-</span>
                          {!usePpn11 && (
                            <>
                              {' '}| Tanpa PPN 11% (÷1,11÷1,02): <span className="font-mono">{formatRupiah(nilaiTanpaPpn11)},-</span>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center font-bold">8</td>
                      <td className="border border-black p-1.5">Ketersediaan Pagu</td>
                      <td className="border border-black p-1.5 font-mono">{formatRupiah(ketersediaanPagu)}</td>
                    </tr>
                    <tr>
                      <td className="border border-black p-1.5 text-center align-middle font-bold">9</td>
                      <td className="border border-black p-1.5 align-middle">Tandatangan PPK</td>
                      <td className="border border-black p-1.5 h-12 align-bottom text-slate-400 italic text-[10pt]">
                        (Tandatangan & Cap PPK)
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* TABEL 2: KELENGKAPAN DOKUMEN SPP - LS PIHAK KETIGA */}
                <div className="font-bold text-[11pt] uppercase mb-1">
                  KELENGKAPAN DOKUMEN SPP – LS PIHAK KETIGA
                </div>

                <table
                  className="doc-table-autofit w-full table-auto border-collapse border border-black mb-2"
                  style={{ fontSize: `${autofitSppChecklistFontPt}pt` }}
                >
                  <thead>
                    <tr className="bg-blue-100/80 font-bold">
                      <th rowSpan={2} className="border border-black p-1 w-[6%] text-center">No.</th>
                      <th rowSpan={2} className="border border-black p-1 w-[74%] text-center">Dokumen</th>
                      <th colSpan={2} className="border border-black p-1 w-[20%] text-center">Kelengkapan</th>
                    </tr>
                    <tr className="bg-blue-100/80 font-bold">
                      <th className="border border-black p-1 w-[10%] text-center">Ada</th>
                      <th className="border border-black p-1 w-[10%] text-center">Tidak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kelengkapanDokumenSpp.map((doc, idx) => (
                      <tr key={doc.no} className="hover:bg-slate-50">
                        <td className="border border-black p-1 text-center font-mono">{doc.no}</td>
                        <td className="border border-black p-1 px-2">{doc.dokumen}</td>
                        <td className="border border-black p-1 text-center font-bold">
                          {doc.ada ? '✔' : ''}
                        </td>
                        <td className="border border-black p-1 text-center font-bold">
                          {!doc.ada ? '✔' : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* PERHATIAN BOX */}
                <div className="border border-black p-2 text-[9.5pt] mb-2 leading-snug">
                  <b>Perhatikan dan Periksa urutan tanggal serta kesesuaian penandatangan setiap dokumen!</b><br />
                  Untuk pengadaan sampai dengan <b>Rp50.000.000,00 (lima puluh juta rupiah)</b> cukup dilengkapi <b>kwitansi, Faktur Pajak dan SSP</b>
                </div>

                {/* CATATAN PENGUJI */}
                <div className="border border-black p-2 min-h-[35px] text-[9.5pt] mb-3">
                  <b>Catatan Penguji:</b>
                  <div className="text-slate-800 mt-0.5">{catatanPenguji || '-'}</div>
                </div>

                {/* STATUS WORKFLOW & PPSPM */}
                <div className="grid grid-cols-2 gap-4 items-start text-[10pt]">
                  <div>
                    <table
                      className="doc-table-autofit w-full table-auto border-collapse border border-black"
                      style={{ fontSize: `${autofitSppWorkflowFontPt}pt` }}
                    >
                      <thead>
                        <tr className="bg-slate-100 font-bold">
                          <th className="border border-black p-1 w-[12%] text-center">✔</th>
                          <th className="border border-black p-1 w-[40%] text-center">Status</th>
                          <th className="border border-black p-1 w-[33%] text-center">Tanggal</th>
                          <th className="border border-black p-1 w-[15%] text-center">Paraf</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statusWorkflowSpp.map((st, i) => (
                          <tr key={st.status}>
                            <td className="border border-black p-1 text-center font-bold">
                              {st.checked ? '✔' : ''}
                            </td>
                            <td className="border border-black p-1 px-2 font-medium">{st.status}</td>
                            <td className="border border-black p-1 text-center">{st.tanggal}</td>
                            <td className="border border-black p-1 text-center">{st.paraf}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="text-center pt-2">
                    <p className="font-bold text-[11pt] mb-16">PPSPM</p>
                    <p className="text-[11pt]">....................................................</p>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENT 1: BERITA ACARA PEMBAYARAN (BAP) */}
            {activeDocTab === 'bap' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                <div className="text-center mb-6">
                  <h4 className="font-bold text-[12pt] tracking-wider uppercase underline">
                    BERITA ACARA PEMBAYARAN
                  </h4>
                  <div className="text-[12pt] mt-1 font-['Arial',sans-serif]">
                    Nomor : {nomorBap}
                  </div>
                </div>

                <p className="mb-4 text-justify text-[12pt]">
                  Pada hari ini, <b>{legalDateBap}</b>, kami yang bertanda tangan di bawah ini:
                </p>

                {/* Pihak 1 & 2 */}
                <div className="space-y-3 mb-5 pl-2 text-justify text-[12pt]">
                  <div className="flex items-start">
                    <span className="font-bold w-6 shrink-0">1.</span>
                    <span className="font-bold w-40 shrink-0 uppercase">{namaPpk}</span>
                    <span className="w-3 shrink-0">:</span>
                    <div className="flex-1 text-[12pt]">
                      {jabatanPpk}, yang beralamat di {alamatKantor}, dalam hal ini bertindak atas nama {sekretariatHeader} yang selanjutnya disebut <b>PIHAK PERTAMA</b>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <span className="font-bold w-6 shrink-0">2.</span>
                    <span className="font-bold w-40 shrink-0 uppercase">{direkturPerusahaan}</span>
                    <span className="w-3 shrink-0">:</span>
                    <div className="flex-1 text-[12pt]">
                      Direktur, yang beralamat di {alamatPerusahaan}, dalam hal ini bertindak atas nama <b>{namaPerusahaan}</b>, selanjutnya dalam Berita Acara ini disebut <b>PIHAK KEDUA</b>
                    </div>
                  </div>
                </div>

                <p className="mb-2 font-bold text-[12pt]">Berdasarkan:</p>
                <ol className="list-decimal pl-6 space-y-1 mb-5 text-justify text-[12pt]">
                  <li className="text-[12pt]">
                    Surat Perjanjian Nomor: <span className="font-['Arial',sans-serif]">{nomorSuratPesanan}</span> Tanggal {formatDateIndo(tanggalSuratPesanan)};
                  </li>
                  <li className="text-[12pt]">
                    Berita Acara Pemeriksaan Hasil Pekerjaan, Nomor: <span className="font-['Arial',sans-serif]">{nomorBaphp}</span> tanggal {formatDateIndo(tanggalPemeriksaan)};
                  </li>
                  <li className="text-[12pt]">
                    Berita Acara Penyelesaian Pekerjaan, Nomor: <span className="font-['Arial',sans-serif]">{nomorBapp}</span> tanggal {formatDateIndo(tanggalPemeriksaan)}.
                  </li>
                </ol>

                <p className="mb-6 text-justify leading-relaxed text-[12pt]">
                  Kedua belah pihak telah selesai melaksanakan serah terima pekerjaan <b>“{namaPekerjaan}”</b> untuk keperluan {sekretariatHeader}, maka <b>PIHAK KEDUA</b> berhak menerima pembayaran <b>{terminLabel}</b> dari <b>PIHAK PERTAMA</b> sebesar <b>{formatRupiah(effectiveNilaiRp)},- ({terbilangNilai})</b>, sesuai dengan kwitansi terlampir.
                </p>

                <p className="mb-10 text-justify text-[12pt]">
                  Demikian Berita Acara Pembayaran ini dibuat dengan sebenarnya untuk dapat dipergunakan seperlunya.
                </p>

                {/* SIGNATURE BLOCK */}
                <div className="grid grid-cols-2 gap-8 text-center pt-4 font-['Arial',sans-serif] text-[12pt]">
                  <div>
                    <p className="font-bold mb-1">PIHAK KEDUA,</p>
                    <p className="font-bold uppercase mb-16">{namaPerusahaan}</p>
                    <p className="font-bold underline uppercase">{direkturPerusahaan}</p>
                    <p className="text-black">Direktur</p>
                  </div>

                  <div>
                    <p className="font-bold mb-1">PIHAK PERTAMA,</p>
                    <p className="font-bold uppercase mb-16 leading-tight">
                      PEJABAT PEMBUAT KOMITMEN<br />
                      SEKRETARIAT DITJEN INFRASTRUKTUR DIGITAL
                    </p>
                    <p className="font-bold underline uppercase">{namaPpk}</p>
                    <p className="text-black">NIP. {nipPpk}</p>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENT 2: BERITA ACARA PEMERIKSAAN HASIL PEKERJAAN (BAPHP) */}
            {activeDocTab === 'baphp' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                <div className="text-center mb-6">
                  <h4 className="font-bold text-[12pt] tracking-wider uppercase underline">
                    BERITA ACARA PEMERIKSAAN HASIL PEKERJAAN
                  </h4>
                  <div className="text-[12pt] mt-1 font-['Arial',sans-serif]">
                    Nomor : {nomorBaphp}
                  </div>
                </div>

                <p className="mb-4 text-justify text-[12pt]">
                  Pada hari ini, <b>{legalDatePemeriksaan}</b>, bertempat di Jakarta, telah diadakan pemeriksaan hasil pekerjaan barang/jasa sebagai berikut:
                </p>

                <div className="space-y-2 mb-5 pl-2 text-justify text-[12pt]">
                  <div className="flex items-start">
                    <span className="w-56 font-bold">1. Nama Pekerjaan</span>
                    <span className="w-3">:</span>
                    <span className="flex-1 font-bold">“{namaPekerjaan}”</span>
                  </div>
                  <div className="flex items-start">
                    <span className="w-56 font-bold">2. Nomor Surat Pesanan</span>
                    <span className="w-3">:</span>
                    <span className="flex-1">{nomorSuratPesanan}</span>
                  </div>
                  <div className="flex items-start">
                    <span className="w-56 font-bold">3. Tanggal Surat Pesanan</span>
                    <span className="w-3">:</span>
                    <span className="flex-1">{formatDateIndo(tanggalSuratPesanan)}</span>
                  </div>
                </div>

                <p className="mb-3 font-bold text-[12pt]">
                  Dengan rincian pekerjaan yang telah diselesaikan dan diperiksa adalah sebagai berikut:
                </p>

                <div className="mb-6 w-full">
                  <table
                    className="doc-table-autofit w-full table-auto border-collapse border border-black text-center font-['Arial',sans-serif]"
                    style={{ fontSize: `${autofitBaphpFontPt}pt` }}
                  >
                    <thead>
                      <tr className="bg-slate-100 font-bold">
                        <th className="border border-black p-2 w-[6%] text-center">No</th>
                        <th className="border border-black p-2 w-[46%] text-left">Nama Produk / Rincian Pekerjaan</th>
                        <th className="border border-black p-2 w-[11%] text-center">Volume</th>
                        <th className="border border-black p-2 w-[17%] text-center">Satuan</th>
                        <th className="border border-black p-2 w-[20%] text-center">Keterangan</th>
                      </tr>
                      <tr className="bg-slate-50 italic">
                        <th colSpan={5} className="border border-black p-1.5 text-left px-3 font-normal">
                          Nomor SP: {nomorSuratPesanan} • Pembayaran: {terminLabel}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((itm, idx) => (
                        <tr key={itm.id || idx}>
                          <td className="border border-black p-2 text-center">{idx + 1}</td>
                          <td className="border border-black p-2 text-left font-bold">{itm.namaItem}</td>
                          <td className="border border-black p-2 text-center font-bold">{itm.volume}</td>
                          <td className="border border-black p-2 text-center">{itm.satuan}</td>
                          <td className="border border-black p-2 font-bold text-emerald-800">{itm.keterangan || 'Sesuai'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mb-8 text-justify text-[12pt]">
                  Demikian Berita Acara Pemeriksaan Hasil Pekerjaan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagaimana mestinya.
                </p>

                {/* SIGNATURE BLOCK 4 POSISI */}
                <div className="grid grid-cols-2 gap-8 text-center pt-2 font-['Arial',sans-serif] text-[12pt]">
                  <div>
                    <p className="font-bold mb-1">PELAKSANA PEKERJAAN,</p>
                    <p className="font-bold uppercase mb-16">{namaPerusahaan}</p>
                    <p className="font-bold underline uppercase">{direkturPerusahaan}</p>
                    <p className="text-black">Direktur</p>
                  </div>

                  <div>
                    <p className="font-bold mb-1">PEMERIKSA PEKERJAAN,</p>
                    <p className="font-bold uppercase mb-16 text-[12pt]">
                      {pemeriksaJabatan.toUpperCase()}
                    </p>
                    <p className="font-bold underline uppercase">{pemeriksaNama}</p>
                    <p className="text-black">NIP. {pemeriksaNip}</p>
                  </div>

                  <div className="pt-8">
                    <p className="font-bold mb-1">MENGETAHUI,</p>
                    <p className="font-bold uppercase mb-16 text-[12pt]">
                      {mengetahuiJabatan.toUpperCase()}
                    </p>
                    <p className="font-bold underline uppercase">{mengetahuiNama}</p>
                    <p className="text-black">NIP. {mengetahuiNip}</p>
                  </div>

                  <div className="pt-8">
                    <p className="font-bold mb-1">PEJABAT PEMBUAT KOMITMEN,</p>
                    <p className="font-bold uppercase mb-16 text-[12pt]">
                      SEKRETARIAT DITJEN INFRASTRUKTUR DIGITAL
                    </p>
                    <p className="font-bold underline uppercase">{namaPpk}</p>
                    <p className="text-black">NIP. {nipPpk}</p>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENT 3: BERITA ACARA PENYELESAIAN PEKERJAAN (BAPP) */}
            {activeDocTab === 'bapp' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                <div className="text-center mb-6">
                  <h4 className="font-bold text-[12pt] tracking-wider uppercase underline">
                    BERITA ACARA PENYELESAIAN PEKERJAAN
                  </h4>
                  <div className="text-[12pt] mt-1 font-['Arial',sans-serif]">
                    Nomor : {nomorBapp}
                  </div>
                </div>

                <p className="mb-4 text-justify text-[12pt]">
                  Pada hari ini, <b>{legalDatePemeriksaan}</b>, bertempat di Jakarta, telah diadakan penyelesaian pekerjaan barang/jasa sebagai berikut:
                </p>

                <div className="space-y-3 mb-5 pl-2 text-justify text-[12pt]">
                  <div className="flex items-start">
                    <span className="font-bold w-6 shrink-0">I.</span>
                    <div className="flex-1">
                      <span className="font-bold">Dari Pihak Pemilik Pekerjaan - PIHAK PERTAMA</span>
                      <div className="grid grid-cols-1 gap-1 mt-1 pl-4 text-[12pt]">
                        <div className="flex">
                          <span className="w-28 font-bold">Nama</span>
                          <span className="w-3">:</span>
                          <span className="font-bold uppercase">{namaPpk}</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold">Jabatan</span>
                          <span className="w-3">:</span>
                          <span>{jabatanPpk} {sekretariatHeader}</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold">Alamat</span>
                          <span className="w-3">:</span>
                          <span>{alamatKantor}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <span className="font-bold w-6 shrink-0">II.</span>
                    <div className="flex-1">
                      <span className="font-bold">Dari Pihak Pelaksana/Penugasan - PIHAK KEDUA</span>
                      <div className="grid grid-cols-1 gap-1 mt-1 pl-4 text-[12pt]">
                        <div className="flex">
                          <span className="w-28 font-bold">Nama</span>
                          <span className="w-3">:</span>
                          <span className="font-bold uppercase">{direkturPerusahaan}</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold">Jabatan</span>
                          <span className="w-3">:</span>
                          <span>Direktur</span>
                        </div>
                        <div className="flex">
                          <span className="w-28 font-bold">Alamat</span>
                          <span className="w-3">:</span>
                          <span>{alamatPerusahaan}, bertindak atas nama <b>{namaPerusahaan}</b></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mb-4 text-justify text-[12pt]">
                  Dengan ini <b>PIHAK KEDUA</b> telah menyerahkan hasil pekerjaan sesuai Surat Pesanan/SP Nomor : <span className="font-['Arial',sans-serif] font-bold">{nomorSuratPesanan}</span> Tanggal {formatDateIndo(tanggalSuratPesanan)} kepada <b>PIHAK KESATU</b>.
                </p>

                <p className="mb-6 text-justify leading-relaxed text-[12pt]">
                  Kedua belah pihak telah selesai melaksanakan serah terima pekerjaan <b>“{namaPekerjaan}”</b> untuk keperluan {sekretariatHeader}, maka <b>PIHAK KEDUA</b> berhak menerima pembayaran <b>{terminLabel}</b> dari <b>PIHAK PERTAMA</b> sebesar <b>{formatRupiah(effectiveNilaiRp)},- ({terbilangNilai})</b>, sesuai dengan kwitansi terlampir.
                </p>

                <p className="mb-10 text-justify text-[12pt]">
                  Demikian Berita Acara Penyelesaian Pekerjaan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) untuk dipergunakan sebagaimana mestinya.
                </p>

                {/* SIGNATURE BLOCK */}
                <div className="grid grid-cols-2 gap-8 text-center pt-4 font-['Arial',sans-serif] text-[12pt]">
                  <div>
                    <p className="font-bold mb-1">PIHAK KEDUA,</p>
                    <p className="font-bold uppercase mb-16">{namaPerusahaan}</p>
                    <p className="font-bold underline uppercase">{direkturPerusahaan}</p>
                    <p className="text-black">Direktur</p>
                  </div>

                  <div>
                    <p className="font-bold mb-1">PIHAK PERTAMA,</p>
                    <p className="font-bold uppercase mb-16 leading-tight">
                      PEJABAT PEMBUAT KOMITMEN<br />
                      SEKRETARIAT DITJEN INFRASTRUKTUR DIGITAL
                    </p>
                    <p className="font-bold underline uppercase">{namaPpk}</p>
                    <p className="text-black">NIP. {nipPpk}</p>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENT 4: LAMPIRAN RINCIAN */}
            {activeDocTab === 'lampiran' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                <div className="text-right text-[12pt] mb-6 font-['Arial',sans-serif] leading-tight">
                  <p><b>Lampiran Berita Acara Penyelesaian Pekerjaan</b></p>
                  <p>Nomor : {nomorBapp}</p>
                  <p>Tanggal : {formatDateIndo(tanggalPemeriksaan)}</p>
                </div>

                <div className="text-center mb-5">
                  <h4 className="font-bold text-[12pt] tracking-wide uppercase">
                    DAFTAR RINCIAN PEKERJAAN YANG DIBAYARKAN PADA {terminLabel.toUpperCase()}
                  </h4>
                  <p className="text-[12pt] text-slate-800 italic mt-1">
                    Pekerjaan: “{namaPekerjaan}” • Surat Pesanan: {nomorSuratPesanan}
                  </p>
                </div>

                <div className="mb-6 w-full">
                  <table
                    className="doc-table-autofit w-full table-auto border-collapse border border-black text-center font-['Arial',sans-serif]"
                    style={{ fontSize: `${autofitLampiranFontPt}pt` }}
                  >
                    <thead>
                      <tr className="bg-slate-100 font-bold">
                        <th className="border border-black p-1.5 w-[4%] text-center">No</th>
                        <th className="border border-black p-1.5 w-[26%] text-left">Nama Produk / Rincian Pekerjaan</th>
                        <th className="border border-black p-1.5 w-[21%] text-left">Spesifikasi Teknis</th>
                        <th className="border border-black p-1.5 w-[6%] text-center">Vol</th>
                        <th className="border border-black p-1.5 w-[9%] text-center">Satuan</th>
                        <th className="border border-black p-1.5 w-[13%] text-right">Harga Satuan</th>
                        <th className="border border-black p-1.5 w-[13%] text-right">Total Harga</th>
                        <th className="border border-black p-1.5 w-[8%] text-center">Status</th>
                      </tr>
                      <tr className="bg-slate-50 italic">
                        <th colSpan={8} className="border border-black p-1.5 text-left px-2 font-normal">
                          Nomor SP: {nomorSuratPesanan} • Pembayaran: {terminLabel}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((item, idx) => (
                        <tr key={item.id || idx}>
                          <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                          <td className="border border-black p-1.5 text-left font-bold">{item.namaItem}</td>
                          <td className="border border-black p-1.5 text-left text-slate-800">{item.spesifikasi || '-'}</td>
                          <td className="border border-black p-1.5 text-center font-bold">{item.volume}</td>
                          <td className="border border-black p-1.5 text-center">{item.satuan}</td>
                          <td className="border border-black p-1.5 text-right whitespace-nowrap">{formatRupiah(item.hargaSatuan)}</td>
                          <td className="border border-black p-1.5 text-right font-bold whitespace-nowrap">{formatRupiah(item.totalHarga)}</td>
                          <td className="border border-black p-1.5 text-center font-bold text-emerald-800">{item.keterangan || 'Sesuai'}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-100 font-bold">
                        <td colSpan={6} className="border border-black p-2 text-right uppercase">
                          TOTAL PEMBAYARAN {terminLabel.toUpperCase()} :
                        </td>
                        <td className="border border-black p-2 text-right font-bold whitespace-nowrap">
                          {formatRupiah(effectiveNilaiRp)}
                        </td>
                        <td className="border border-black p-2 text-center text-emerald-800 font-bold">
                          LENGKAP
                        </td>
                      </tr>
                      <tr className="bg-slate-50">
                        <td colSpan={8} className="border border-black p-2 text-left italic leading-relaxed">
                          <b>Terbilang:</b> “{terbilangRupiah(effectiveNilaiRp)}”
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="text-right mb-12 text-[12pt] font-['Arial',sans-serif]">
                  <p>Jakarta, {formatDateIndo(tanggalPemeriksaan)}</p>
                </div>

                {/* SIGNATURE BLOCK */}
                <div className="grid grid-cols-2 gap-8 text-center font-['Arial',sans-serif] text-[12pt]">
                  <div>
                    <p className="font-bold mb-1">PIHAK KEDUA,</p>
                    <p className="font-bold uppercase mb-16">{namaPerusahaan}</p>
                    <p className="font-bold underline uppercase">{direkturPerusahaan}</p>
                    <p className="text-black">Direktur</p>
                  </div>

                  <div>
                    <p className="font-bold mb-1">PIHAK PERTAMA,</p>
                    <p className="font-bold uppercase mb-16 leading-tight">
                      PEJABAT PEMBUAT KOMITMEN<br />
                      SEKRETARIAT DITJEN INFRASTRUKTUR DIGITAL
                    </p>
                    <p className="font-bold underline uppercase">{namaPpk}</p>
                    <p className="text-black">NIP. {nipPpk}</p>
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENT 5: KWITANSI TAGIHAN */}
            {activeDocTab === 'kwitansi' && (
              <div className="font-['Arial',sans-serif] text-[12pt]">
                <div className="text-center mb-6">
                  <h4 className="font-bold text-[12pt] tracking-wider uppercase underline">
                    KWITANSI PEMBAYARAN TAGIHAN
                  </h4>
                  <div className="text-[12pt] mt-1 font-['Arial',sans-serif]">
                    Nomor Bukti : KW/{terminKe}/{new Date().getFullYear()}
                  </div>
                </div>

                <div className="border border-black p-6 rounded-lg space-y-4 text-[12pt] mb-8 font-['Arial',sans-serif]">
                  <div className="flex items-start">
                    <span className="w-48 font-bold text-black">Sudah Terima Dari</span>
                    <span className="w-3">:</span>
                    <span className="flex-1 font-bold">
                      Kuasa Pengguna Anggaran / PPK {sekretariatHeader}
                    </span>
                  </div>

                  <div className="flex items-start">
                    <span className="w-48 font-bold text-black">Jumlah Uang</span>
                    <span className="w-3">:</span>
                    <span className="flex-1 font-bold text-[12pt] bg-slate-100 p-2.5 rounded border border-slate-300">
                      {formatRupiah(effectiveNilaiRp)}
                    </span>
                  </div>

                  <div className="flex items-start">
                    <span className="w-48 font-bold text-black">Terbilang</span>
                    <span className="w-3">:</span>
                    <span className="flex-1 italic font-bold bg-amber-50 p-2.5 rounded border border-amber-200">
                      “{terbilangNilai}”
                    </span>
                  </div>

                  <div className="flex items-start">
                    <span className="w-48 font-bold text-black">Untuk Pembayaran</span>
                    <span className="w-3">:</span>
                    <div className="flex-1 leading-relaxed">
                      Pembayaran <b>{terminLabel}</b> Pekerjaan <b>“{namaPekerjaan}”</b> sesuai Surat Perjanjian Nomor: <span className="font-['Arial',sans-serif]">{nomorSuratPesanan}</span> tanggal {formatDateIndo(tanggalSuratPesanan)} dan Berita Acara Pembayaran Nomor: <span className="font-['Arial',sans-serif]">{nomorBap}</span> tanggal {formatDateIndo(tanggalBap)}.
                    </div>
                  </div>
                </div>

                {/* SIGNATURE KWITANSI */}
                <div className="grid grid-cols-2 gap-8 text-center pt-4 font-['Arial',sans-serif] text-[12pt]">
                  <div className="text-left pl-6">
                    <p className="font-bold text-black mb-1">Mengetahui / Menyetujui:</p>
                    <p className="font-bold uppercase mb-16">Pejabat Pembuat Komitmen</p>
                    <p className="font-bold underline uppercase">{namaPpk}</p>
                    <p className="text-black">NIP. {nipPpk}</p>
                  </div>

                  <div>
                    <p className="text-black mb-1">Jakarta, {formatDateIndo(tanggalBap)}</p>
                    <p className="font-bold uppercase mb-4">Yang Menerima Pembayaran,</p>
                    <div className="h-14 flex items-center justify-center text-slate-500 italic text-[12pt]">
                      [Meterai Rp 10.000 & Stempel PT]
                    </div>
                    <p className="font-bold underline uppercase">{direkturPerusahaan}</p>
                    <p className="font-bold uppercase">{namaPerusahaan}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM TABLE: DAFTAR RIWAYAT TAGIHAN TERSIMPAN */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg mt-8">
        <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Daftar Riwayat Tagihan & Berita Acara Pembayaran (BAP) Tersimpan
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Total Dokumen: <b className="text-amber-400 font-mono">{tagihanList.length}</b>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#1b4478] text-white border-b border-slate-700">
                <th className="p-3 text-center w-12">No</th>
                <th className="p-3">Nomor BAP & Tanggal</th>
                <th className="p-3">Perusahaan (PT) & Pekerjaan</th>
                <th className="p-3 text-center">Termin / Bulan</th>
                <th className="p-3 text-right">Nilai Tagihan (Rp)</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tagihanList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">
                    Belum ada riwayat tagihan tersimpan. Klik "Simpan Tagihan" untuk menyimpan dokumen.
                  </td>
                </tr>
              ) : (
                tagihanList.map((tag, idx) => (
                  <tr key={tag.id} className="hover:bg-slate-800/40">
                    <td className="p-3 text-center font-mono text-slate-400">{idx + 1}</td>
                    <td className="p-3">
                      <div className="font-mono font-semibold text-amber-300">{tag.nomorBap}</div>
                      <div className="text-[11px] text-slate-400">{formatDateIndo(tag.tanggalBap)}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-white">{tag.namaPerusahaan}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-sm">{tag.namaPekerjaan}</div>
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-medium">
                        {tag.terminLabel}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{tag.bulanCashFlow}</div>
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      {formatRupiah(tag.nilaiRp)}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {tag.statusTagihan}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setNomorBap(tag.nomorBap);
                          setNomorBaphp(tag.nomorBaphp);
                          setNomorBapp(tag.nomorBapp);
                          setTanggalBap(tag.tanggalBap);
                          setNamaPerusahaan(tag.namaPerusahaan);
                          setDirekturPerusahaan(tag.direkturPerusahaan);
                          setNamaPekerjaan(tag.namaPekerjaan);
                          setNomorSuratPesanan(tag.nomorSuratPesanan);
                          setNilaiRp(tag.nilaiRp);
                          setTerminLabel(tag.terminLabel);
                          if (tag.itemsRincian && tag.itemsRincian.length > 0) {
                            setCurrentItems(tag.itemsRincian);
                          }
                          if (tag.nomorDipa) setNomorDipa(tag.nomorDipa);
                          if (tag.tanggalDipa) setTanggalDipa(tag.tanggalDipa);
                          if (tag.kodeMak) setKodeMak(tag.kodeMak);
                          if (tag.nilaiSpkTotal) setNilaiSpkTotal(tag.nilaiSpkTotal);
                          if (tag.kppn) setKppn(tag.kppn);
                          if (tag.namaBank) setNamaBank(tag.namaBank);
                          if (tag.noRekening) setNoRekening(tag.noRekening);
                          if (tag.atasNamaRekening) setAtasNamaRekening(tag.atasNamaRekening);
                          if (tag.jangkaWaktuTeks) setJangkaWaktuTeks(tag.jangkaWaktuTeks);
                          if (tag.tglPenyelesaianPekerjaan) setTglPenyelesaianPekerjaan(tag.tglPenyelesaianPekerjaan);
                          if (tag.ketentuanSanksi) setKetentuanSanksi(tag.ketentuanSanksi);
                          if (tag.riwayatTermin) setRiwayatTermin(tag.riwayatTermin);
                          if (tag.lampiranKelengkapan) setLampiranKelengkapan(tag.lampiranKelengkapan);
                          if (typeof tag.usePpn11 === 'boolean') setUsePpn11(tag.usePpn11);
                          if (typeof tag.usePph2 === 'boolean') setUsePph2(tag.usePph2);
                          if (typeof tag.ppnPajak === 'number' || typeof tag.pphPajak === 'number') {
                            setAutoCalcTax(false);
                            if (typeof tag.ppnPajak === 'number') setPpnPajak(tag.ppnPajak);
                            if (typeof tag.pphPajak === 'number') setPphPajak(tag.pphPajak);
                          }
                          setActiveDocTab('resume');
                        }}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-medium text-[11px] cursor-pointer"
                      >
                        Buka & Cetak
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
