/**
 * Utility formatters for Rupiah currency, dates, and export helpers
 */

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatNumber(val: number): string {
  return new Intl.NumberFormat('id-ID').format(val);
}

export function formatDateIndo(dateStr?: string): string {
  if (!dateStr || dateStr === '-') return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function calculateTahapanProgress(tahapan: {
  kak: boolean;
  emailRfi: boolean;
  dokPersiapan: boolean;
  hps: boolean;
  klikNegosiasi: boolean;
  suratPesanan: boolean;
  pelaksanaan: boolean;
  bastPayment: boolean;
}): number {
  const steps = [
    tahapan.kak,
    tahapan.emailRfi,
    tahapan.dokPersiapan,
    tahapan.hps,
    tahapan.klikNegosiasi,
    tahapan.suratPesanan,
    tahapan.pelaksanaan,
    tahapan.bastPayment
  ];
  const completed = steps.filter(Boolean).length;
  return Math.round((completed / steps.length) * 100);
}

export function downloadFile(content: string, filename: string, type: string = 'text/plain') {
  const blob = new Blob([content], { type: `${type};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateCsvData(data: Record<string, unknown>[]): string {
  if (!data || data.length === 0) return '';
  const headers = Object.keys(data[0]);
  const rows = data.map(row =>
    headers
      .map(fieldName => {
        const value = row[fieldName];
        if (value === null || value === undefined) return '""';
        const str = String(value).replace(/"/g, '""');
        return `"${str}"`;
      })
      .join(',')
  );
  return [headers.join(','), ...rows].join('\r\n');
}

export function terbilang(n: number): string {
  const bilangan = [
    '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 
    'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
  ];
  n = Math.floor(Math.abs(n));
  if (n < 12) {
    return bilangan[n];
  } else if (n < 20) {
    return terbilang(n - 10) + ' Belas';
  } else if (n < 100) {
    return terbilang(Math.floor(n / 10)) + ' Puluh' + (n % 10 !== 0 ? ' ' + terbilang(n % 10) : '');
  } else if (n < 200) {
    return 'Seratus' + (n - 100 !== 0 ? ' ' + terbilang(n - 100) : '');
  } else if (n < 1000) {
    return terbilang(Math.floor(n / 100)) + ' Ratus' + (n % 100 !== 0 ? ' ' + terbilang(n % 100) : '');
  } else if (n < 2000) {
    return 'Seribu' + (n - 1000 !== 0 ? ' ' + terbilang(n - 1000) : '');
  } else if (n < 1000000) {
    return terbilang(Math.floor(n / 1000)) + ' Ribu' + (n % 1000 !== 0 ? ' ' + terbilang(n % 1000) : '');
  } else if (n < 1000000000) {
    return terbilang(Math.floor(n / 1000000)) + ' Juta' + (n % 1000000 !== 0 ? ' ' + terbilang(n % 1000000) : '');
  } else if (n < 1000000000000) {
    return terbilang(Math.floor(n / 1000000000)) + ' Miliar' + (n % 1000000000 !== 0 ? ' ' + terbilang(n % 1000000000) : '');
  } else {
    return terbilang(Math.floor(n / 1000000000000)) + ' Triliun' + (n % 1000000000000 !== 0 ? ' ' + terbilang(n % 1000000000000) : '');
  }
}

export function terbilangRupiah(amount: number): string {
  if (amount === 0) return 'Nol Rupiah';
  return `${terbilang(amount)} Rupiah`.trim();
}

export function formatDateLegalIndo(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const hariArr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum’at', 'Sabtu'];
  const bulanArr = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const hari = hariArr[date.getDay()];
  const tglAngka = date.getDate();
  const blnIndex = date.getMonth();
  const thnAngka = date.getFullYear();

  const tglTerbilang = terbilang(tglAngka).toLowerCase();
  const blnNama = bulanArr[blnIndex];
  const thnTerbilang = terbilang(thnAngka).toLowerCase();

  const dd = String(tglAngka).padStart(2, '0');
  const mm = String(blnIndex + 1).padStart(2, '0');
  const yyyy = String(thnAngka);

  return `${hari} tanggal ${tglTerbilang} bulan ${blnNama} tahun ${thnTerbilang} (${dd}-${mm}-${yyyy})`;
}
