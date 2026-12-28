export type KategoriPBJ = 'Barang' | 'Jasa Lainnya' | 'Konsultansi' | 'Pekerjaan Konstruksi';

export type MetodePengadaan = 
  | 'E-Katalog / E-Purchasing' 
  | 'Pengadaan Langsung' 
  | 'Tender Pascakualifikasi' 
  | 'Tender Prakualifikasi' 
  | 'Seleksi' 
  | 'Penunjukan Langsung';

export type StatusPaket = 
  | 'Persiapan' 
  | 'Pemilihan / Negosiasi' 
  | 'Kontrak / SPK' 
  | 'Pelaksanaan' 
  | 'BAST / Serah Terima' 
  | 'Pembayaran / SPP SAKTI' 
  | 'Selesai';

export type StatusKegiatan = 'Selesai' | 'Sedang Berjalan' | 'Terjadwal' | 'Terkendala';

export type UserRole = 
  | 'superadmin' 
  | 'ppk' 
  | 'ketua_tim' 
  | 'pemeriksa' 
  | 'pokja_staf' 
  | 'vendor' 
  | 'auditor';

export interface UserAccount {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  nip?: string;
  jabatan?: string;
  instansi: string;
  phone?: string;
  status: 'active' | 'inactive';
  passwordHash: string; // bcrypt representation: $2y$12$...
  salt: string;
  lastLogin: string;
  createdAt: string;
  avatar?: string;
  passwordPlain?: string; // For demo convenience
}

export interface UserActivityLog {
  id: string;
  userId: number;
  userName: string;
  action: 'LOGIN' | 'LOGOUT' | 'CREATE_USER' | 'UPDATE_USER' | 'TOGGLE_STATUS' | 'RESET_PASSWORD' | 'DELETE_USER' | 'CLEAR_DATABASE';
  details: string;
  ipAddress: string;
  timestamp: string;
}


export interface TahapanDelivery {
  dokumenPersiapan: boolean;
  suratPesanan: boolean;
  tglKontrak: string;
  tglBerakhir: string;
  pelaksanaanStatus: 'Belum Mulai' | 'On Track' | 'Kritis' | 'Selesai';
  kom: boolean; // Kick-off Meeting
  aktivasi: boolean; // Aktivasi / Implementasi
  preventiveMaintenance: boolean;
  sharingSession: boolean;
  dokumenAkhir: boolean;
  bastPembayaran: boolean;
  sppSakti: boolean; // SPP SAKTI
  sppSaktiNo?: string;
}

export interface TahapanPBJ {
  kak: boolean; // 1. KAK
  emailRfi: boolean; // 2. Email RFI
  dokPersiapan: boolean; // 3. Dok Persiapan
  hps: boolean; // 4. HPS
  klikNegosiasi: boolean; // 5. Klik / Negosiasi
  suratPesanan: boolean; // 6. Surat Pesanan
  pelaksanaan: boolean; // 7. Pelaksanaan
  bastPayment: boolean; // 8. BAST / Payment
  realisasiTermin: string; // e.g., "Termin 2 (70%)"
  rencana: string;
  catatan: string;
}

export interface ItemPekerjaan {
  id: string;
  namaItem: string;
  spesifikasi?: string;
  volume: number;
  satuan: string; // e.g. "Bulan", "Unit", "Termin", "Paket", "Titik", "Lisensi", "Bulan Layanan"
  hargaSatuan: number;
  totalHarga: number;
  terminTarget?: number | 'Semua' | string; // e.g. 1..12 or 'Semua' (dibayar tiap termin)
  keterangan?: string; // e.g. "Sesuai Spesifikasi Teknis", "Baik & Berfungsi"
}

export interface PaketPekerjaan {
  id: string;
  kodeRup?: string;
  namaPaket: string;
  vendor: string;
  metode: MetodePengadaan;
  kategori: KategoriPBJ;
  nilaiRp: number;
  realisasiRp: number;
  status: StatusPaket;
  nomorKontrak?: string;
  delivery: TahapanDelivery;
  tahapanPbj: TahapanPBJ;
  catatan?: string;
  itemsPekerjaan?: ItemPekerjaan[]; // Multi-item rincian pekerjaan
  updatedAt: string;
}

export interface KegiatanLog {
  id: string;
  paketId: string;
  namaPaket: string;
  vendor: string;
  kegiatan: string;
  status: StatusKegiatan;
  keterangan: string;
  tanggal: string;
  pic: string;
}

export interface RealisasiBulanan {
  id: string;
  paketId: string;
  pekerjaan: string;
  perusahaan: string;
  jan: number;
  feb: number;
  mar: number;
  apr: number;
  mei: number;
  jun: number;
  jul: number;
  agu: number;
  sep: number;
  okt: number;
  nov: number;
  des: number;
}

export interface JadwalTermin {
  id: string;
  paketId: string;
  perusahaan: string;
  termin: string; // e.g. "Termin 1 (Uang Muka 20%)"
  tanggalJadwal: string;
  nilaiRp: number;
  pekerjaan: string;
  statusPembayaran: 'Menunggu Jadwal' | 'Proses BAST' | 'SPP SAKTI Terbit' | 'Lunas';
  persentase: number;
}

export interface TagihanBAP {
  id: string;
  nomorBap: string;
  nomorBaphp: string;
  nomorBapp: string;
  tanggalBap: string; // e.g. "2026-10-02"
  tanggalPemeriksaan: string; // e.g. "2026-10-01"
  paketId: string;
  namaPekerjaan: string;
  nomorSuratPesanan: string;
  tanggalSuratPesanan: string;
  namaPerusahaan: string;
  direkturPerusahaan: string;
  alamatPerusahaan: string;
  namaPpk: string;
  nipPpk: string;
  jabatanPpk: string;
  alamatPpk: string;
  instansi: string;
  terminKe: number;
  terminLabel: string;
  bulanCashFlow: string;
  nilaiRp: number;
  terbilang: string;
  namaProduk: string;
  volume: number;
  satuan: string;
  keterangan: string;
  itemsRincian?: ItemPekerjaan[]; // Multi-item rincian yang dibayarkan pada termin ini
  pemeriksaNama: string;
  pemeriksaNip: string;
  pemeriksaJabatan: string;
  mengetahuiNama: string;
  mengetahuiNip: string;
  mengetahuiJabatan: string;
  statusTagihan: 'Draft' | 'Diverifikasi' | 'Ditandatangani' | 'SPP SAKTI' | 'Lunas';
  createdAt: string;
  // Field Resume Kontrak (Sesuai PDF Resume Kontrak PBJ)
  nomorDipa?: string;
  tanggalDipa?: string;
  kodeMak?: string;
  nilaiSpkTotal?: number;
  kppn?: string;
  namaBank?: string;
  noRekening?: string;
  atasNamaRekening?: string;
  jangkaWaktuTeks?: string;
  tglPenyelesaianPekerjaan?: string;
  ketentuanSanksi?: string;
  riwayatTermin?: Array<{ nomor: number; termin: string; jumlah: number; tglBap: string; status?: string }>;
  lampiranKelengkapan?: { npwp: boolean; rekeningKoran: boolean; spp: boolean; fakturPajak: boolean };
  // Field Formulir Pengajuan SPP/SPM (Satker 694727 - LS Pihak Ketiga)
  satkerSpp?: string;
  unitKerjaSpp?: string;
  tglDiterimaPenguji?: string;
  nomorSpp?: string;
  tglSpp?: string;
  uraianSpp?: string;
  kesesuaianAkunPembebanan?: string;
  ppnPajak?: number;
  pphPajak?: number;
  usePpn11?: boolean;
  usePph2?: boolean;
  nilaiDpp?: number;
  nilaiTanpaPpn11?: number;
  ketersediaanPagu?: number;
  catatanPenguji?: string;
  namaPpspm?: string;
  kelengkapanDokumenSpp?: Array<{ no: number; dokumen: string; ada: boolean }>;
  statusWorkflowSpp?: Array<{ status: string; checked: boolean; tanggal: string; paraf: string }>;
}

export interface FakturPajakRecord {
  id: string;
  noSp2d: string;
  uraian: string;
  penerima: string;
  jumlah: number;
  nilaiPpn: number;
  nilaiPph?: number;
  usePpn11?: boolean;
  usePph2?: boolean;
  nilaiDpp?: number;
  nilaiTanpaPpn11?: number;
  noFaktur: string; // e.g. "02002600348883799", or "-"
  tglFaktur: string; // e.g. "2026-09-02"
  linkGoogleDrive?: string; // Link GD for Google Drive file / folder
  keterangan?: string;
  statusFaktur?: 'Terbit' | 'Pending' | 'Bebas Pajak';
  sumberSistem?: string; // e.g. "Sirea - SDPPI"
  createdAt?: string;
  updatedAt?: string;
}
