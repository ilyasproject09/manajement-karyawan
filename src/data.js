export const DEPARTEMEN_SEED = [
  { id: 1, nama: 'Teknologi Informasi', kode: 'IT', kepala: 'Rizky Pratama', lokasi: 'Jakarta', budget: 480000000 },
  { id: 2, nama: 'Sumber Daya Manusia', kode: 'HRD', kepala: 'Sari Dewi', lokasi: 'Jakarta', budget: 210000000 },
  { id: 3, nama: 'Keuangan', kode: 'FIN', kepala: 'Andi Wijaya', lokasi: 'Surabaya', budget: 260000000 },
  { id: 4, nama: 'Pemasaran', kode: 'MKT', kepala: 'Dina Lestari', lokasi: 'Jakarta', budget: 320000000 },
  { id: 5, nama: 'Operasional', kode: 'OPS', kepala: 'Budi Santoso', lokasi: 'Bandung', budget: 540000000 },
  { id: 6, nama: 'Penjualan', kode: 'SLS', kepala: 'Maya Putri', lokasi: 'Semarang', budget: 290000000 },
];

export const JABATAN_SEED = [
  { id: 1, nama: 'Chief Executive Officer', level: 'Eksekutif', dept: 'Teknologi Informasi', gajiMin: 60000000, gajiMax: 90000000 },
  { id: 2, nama: 'IT Manager', level: 'Manajer', dept: 'Teknologi Informasi', gajiMin: 28000000, gajiMax: 42000000 },
  { id: 3, nama: 'Software Engineer', level: 'Staff Senior', dept: 'Teknologi Informasi', gajiMin: 15000000, gajiMax: 30000000 },
  { id: 4, nama: 'HR Manager', level: 'Manajer', dept: 'Sumber Daya Manusia', gajiMin: 22000000, gajiMax: 35000000 },
  { id: 5, nama: 'Staff HRD', level: 'Staff', dept: 'Sumber Daya Manusia', gajiMin: 8000000, gajiMax: 15000000 },
  { id: 6, nama: 'Accountant', level: 'Staff Senior', dept: 'Keuangan', gajiMin: 11000000, gajiMax: 20000000 },
  { id: 7, nama: 'Marketing Specialist', level: 'Staff', dept: 'Pemasaran', gajiMin: 9000000, gajiMax: 18000000 },
  { id: 8, nama: 'Sales Executive', level: 'Staff', dept: 'Penjualan', gajiMin: 8500000, gajiMax: 22000000 },
  { id: 9, nama: 'Operations Supervisor', level: 'Supervisor', dept: 'Operasional', gajiMin: 12000000, gajiMax: 20000000 },
];

const A = (n) => `https://i.pravatar.cc/80?img=${n}`;
export const KARYAWAN_SEED = [
  { id: 1, nama: 'Rizky Pratama', email: 'rizky@ilyas.id', telepon: '0812-3456-8901', dept: 'Teknologi Informasi', jabatan: 'IT Manager', status: 'Aktif', gender: 'Laki-laki', alamat: 'Jakarta Selatan', tglMasuk: '2021-03-15', gaji: 36000000, avatar: A(12) },
  { id: 2, nama: 'Sari Dewi', email: 'sari@ilyas.id', telepon: '0813-9876-5432', dept: 'Sumber Daya Manusia', jabatan: 'HR Manager', status: 'Aktif', gender: 'Perempuan', alamat: 'Jakarta Timur', tglMasuk: '2020-07-01', gaji: 30000000, avatar: A(47) },
  { id: 3, nama: 'Andi Wijaya', email: 'andi@ilyas.id', telepon: '0821-1122-3344', dept: 'Keuangan', jabatan: 'Accountant', status: 'Aktif', gender: 'Laki-laki', alamat: 'Surabaya', tglMasuk: '2022-01-10', gaji: 16500000, avatar: A(32) },
  { id: 4, nama: 'Dina Lestari', email: 'dina@ilyas.id', telepon: '0857-2233-4455', dept: 'Pemasaran', jabatan: 'Marketing Specialist', status: 'Aktif', gender: 'Perempuan', alamat: 'Jakarta Barat', tglMasuk: '2023-05-22', gaji: 13500000, avatar: A(44) },
  { id: 5, nama: 'Budi Santoso', email: 'budi@ilyas.id', telepon: '0819-3344-5566', dept: 'Operasional', jabatan: 'Operations Supervisor', status: 'Cuti', gender: 'Laki-laki', alamat: 'Bandung', tglMasuk: '2019-11-04', gaji: 17000000, avatar: A(53) },
  { id: 6, nama: 'Maya Putri', email: 'maya@ilyas.id', telepon: '0878-4455-6677', dept: 'Penjualan', jabatan: 'Sales Executive', status: 'Aktif', gender: 'Perempuan', alamat: 'Semarang', tglMasuk: '2023-09-18', gaji: 14000000, avatar: A(68) },
  { id: 7, nama: 'Faisal Rahman', email: 'faisal@ilyas.id', telepon: '0815-5566-7788', dept: 'Teknologi Informasi', jabatan: 'Software Engineer', status: 'Aktif', gender: 'Laki-laki', alamat: 'Depok', tglMasuk: '2022-08-29', gaji: 21000000, avatar: A(15) },
  { id: 8, nama: 'Putri Ayu', email: 'putri@ilyas.id', telepon: '0822-6677-8899', dept: 'Sumber Daya Manusia', jabatan: 'Staff HRD', status: 'Aktif', gender: 'Perempuan', alamat: 'Bekasi', tglMasuk: '2024-02-05', gaji: 11000000, avatar: A(25) },
  { id: 9, nama: 'Hendra Gunawan', email: 'hendra@ilyas.id', telepon: '0838-7788-9900', dept: 'Keuangan', jabatan: 'Accountant', status: 'Kontrak', gender: 'Laki-laki', alamat: 'Jakarta Utara', tglMasuk: '2024-06-12', gaji: 12500000, avatar: A(22) },
  { id: 10, nama: 'Laras Sekar', email: 'laras@ilyas.id', telepon: '0812-8899-0011', dept: 'Pemasaran', jabatan: 'Marketing Specialist', status: 'Aktif', gender: 'Perempuan', alamat: 'Tangerang', tglMasuk: '2021-12-01', gaji: 15000000, avatar: A(31) },
  { id: 11, nama: 'Eko Prasetyo', email: 'eko@ilyas.id', telepon: '0856-9900-1122', dept: 'Operasional', jabatan: 'Operations Supervisor', status: 'Nonaktif', gender: 'Laki-laki', alamat: 'Bogor', tglMasuk: '2020-04-20', gaji: 15500000, avatar: A(59) },
  { id: 12, nama: 'Wulan Dari', email: 'wulan@ilyas.id', telepon: '0877-0011-2233', dept: 'Penjualan', jabatan: 'Sales Executive', status: 'Aktif', gender: 'Perempuan', alamat: 'Yogyakarta', tglMasuk: '2024-01-08', gaji: 10500000, avatar: A(41) },
];

export const ABSENSI_SEED = KARYAWAN_SEED.slice(0, 10).map((k, i) => ({
  id: i + 1, karyawanId: k.id, nama: k.nama, dept: k.dept,
  tanggal: '2026-12-14',
  masuk: ['08:02', '07:58', '08:10', '08:00', '-', '07:45', '08:05', '09:12', '08:00', '07:55'][i],
  pulang: ['17:05', '17:01', '17:12', '16:58', '-', '17:20', '17:03', '17:00', '17:00', '17:08'][i],
  status: i === 4 ? 'Cuti' : i === 5 ? 'Izin' : i === 7 ? 'Terlambat' : 'Hadir',
  keterangan: i === 4 ? 'Cuti tahunan' : i === 5 ? 'Keperluan keluarga' : i === 7 ? 'Macet di jalan' : '-',
}));

export const CUTI_SEED = [
  { id: 1, nama: 'Budi Santoso', jenis: 'Cuti Tahunan', tanggal: '12 Des 2026', durasi: '3 hari', status: 'Menunggu', alasan: 'Liburan keluarga' },
  { id: 2, nama: 'Maya Putri', jenis: 'Izin Sakit', tanggal: '14 Des 2026', durasi: '1 hari', status: 'Menunggu', alasan: 'Flu dan demam' },
  { id: 3, nama: 'Laras Sekar', jenis: 'Izin', tanggal: '10 Des 2026', durasi: '1 hari', status: 'Disetujui', alasan: 'Urusan pribadi' },
  { id: 4, nama: 'Faisal Rahman', jenis: 'Cuti Tahunan', tanggal: '08 Des 2026', durasi: '5 hari', status: 'Disetujui', alasan: 'Pulang kampung' },
  { id: 5, nama: 'Hendra Gunawan', jenis: 'Izin Sakit', tanggal: '05 Des 2026', durasi: '2 hari', status: 'Ditolak', alasan: 'Tidak ada surat dokter' },
];

export const DOKUMEN_SEED = [
  { id: 1, nama: 'Kontrak Kerja - Rizky Pratama', tipe: 'Kontrak', pemilik: 'Rizky Pratama', tanggal: '15 Mar 2021', ukuran: '1,2 MB' },
  { id: 2, nama: 'KTP - Sari Dewi', tipe: 'Identitas', pemilik: 'Sari Dewi', tanggal: '01 Jul 2020', ukuran: '420 KB' },
  { id: 3, nama: 'CV - Faisal Rahman', tipe: 'CV / Resume', pemilik: 'Faisal Rahman', tanggal: '02 Agu 2022', ukuran: '860 KB' },
  { id: 4, nama: 'Ijazah - Dina Lestari', tipe: 'Pendidikan', pemilik: 'Dina Lestari', tanggal: '22 Mei 2023', ukuran: '1,8 MB' },
  { id: 5, nama: 'Slip Gaji - Andi Wijaya (Nov)', tipe: 'Penggajian', pemilik: 'Andi Wijaya', tanggal: '01 Des 2026', ukuran: '210 KB' },
  { id: 6, nama: 'SK Pengangkatan - Maya Putri', tipe: 'Kontrak', pemilik: 'Maya Putri', tanggal: '18 Sep 2023', ukuran: '980 KB' },
];

export const ORG_SEED = {
  nama: 'Ilyas Project', sub: 'Manajemen Karyawan', email: 'hrd@ilyas.id', telepon: '(021) 555-0100',
  alamat: 'Jl. Merdeka Raya No. 88, Jakarta Selatan', jamMasuk: '08:00', jamPulang: '17:00',
  notifEmail: true, notifAbsensi: true, modeGelap: false, bahasa: 'Bahasa Indonesia',
};
export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
