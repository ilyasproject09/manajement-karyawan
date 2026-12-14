import { useMemo, useState } from 'react';
import {
  LayoutDashboard, Users, Building2, Briefcase, CalendarCheck2, Palmtree, FolderOpen,
  BarChart3, Settings, Search, Bell, Plus, Pencil, Trash2, Eye, X, Download, Upload,
  Clock, CheckCircle2, LogIn, LogOut, ChevronDown, Menu, FileText, CalendarDays, Wallet, ShieldCheck, Save
} from 'lucide-react';
import { DEPARTEMEN_SEED, JABATAN_SEED, KARYAWAN_SEED, ABSENSI_SEED, CUTI_SEED, DOKUMEN_SEED, ORG_SEED, rp } from './data.js';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'karyawan', label: 'Data Karyawan', icon: Users },
  { id: 'departemen', label: 'Departemen', icon: Building2 },
  { id: 'jabatan', label: 'Jabatan', icon: Briefcase },
  { id: 'absensi', label: 'Absensi', icon: CalendarCheck2 },
  { id: 'cuti', label: 'Cuti & Izin', icon: Palmtree },
  { id: 'dokumen', label: 'Dokumen', icon: FolderOpen },
  { id: 'laporan', label: 'Laporan', icon: BarChart3 },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

const badge = (s) => ({
  Aktif: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', Cuti: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Kontrak: 'bg-sky-50 text-sky-700 ring-sky-500/20', Nonaktif: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Hadir: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', Izin: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Terlambat: 'bg-orange-50 text-orange-700 ring-orange-600/20', Menunggu: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Disetujui: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', Ditolak: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}[s] || 'bg-slate-100 text-slate-600 ring-slate-500/20');

const downloadCSV = (filename, rows) => {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = filename; a.click(); URL.revokeObjectURL(a.href);
};

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fade-up relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl">
        <div className="sticky top-0 bg-white/95 backdrop-blur px-6 py-4 border-b flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="px-6 pb-6 flex gap-3">{footer}</div>}
      </div>
    </div>
  );
}
const inp = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition';
const lbl = 'block text-xs font-semibold text-slate-600 mb-1.5';
function Field({ label, children }) { return <label className="block"><span className={lbl}>{label}</span>{children}</label>; }

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebar, setSidebar] = useState(false);
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');
  const [karyawan, setKaryawan] = useState(KARYAWAN_SEED);
  const [departemen, setDepartemen] = useState(DEPARTEMEN_SEED);
  const [jabatan, setJabatan] = useState(JABATAN_SEED);
  const [absensi, setAbsensi] = useState(ABSENSI_SEED);
  const [cuti, setCuti] = useState(CUTI_SEED);
  const [dokumen, setDokumen] = useState(DOKUMEN_SEED);
  const [org, setOrg] = useState(ORG_SEED);
  const [modal, setModal] = useState(null); // {type, data}
  const [detail, setDetail] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [filterDept, setFilterDept] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterCuti, setFilterCuti] = useState('Semua');
  const [reportType, setReportType] = useState('Karyawan');
  const [checkedIn, setCheckedIn] = useState(false);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 3200); };
  const stats = useMemo(() => ({
    total: karyawan.length,
    aktif: karyawan.filter(k => k.status === 'Aktif').length,
    dept: departemen.length,
    hadir: absensi.filter(a => a.status === 'Hadir' || a.status === 'Terlambat').length,
    cutiPending: cuti.filter(c => c.status === 'Menunggu').length,
    payroll: karyawan.filter(k => k.status !== 'Nonaktif').reduce((s, k) => s + Number(k.gaji || 0), 0),
  }), [karyawan, departemen, absensi, cuti]);

  const deptCount = (nama) => karyawan.filter(k => k.dept === nama).length;
  const filteredKaryawan = karyawan.filter(k =>
    (filterDept === 'Semua' || k.dept === filterDept) &&
    (filterStatus === 'Semua' || k.status === filterStatus) &&
    (`${k.nama} ${k.email} ${k.jabatan}`.toLowerCase().includes(query.toLowerCase()))
  );

  const saveEntity = (type, data) => {
    const setters = { karyawan: [karyawan, setKaryawan], departemen: [departemen, setDepartemen], jabatan: [jabatan, setJabatan], dokumen: [dokumen, setDokumen] };
    const [list, setList] = setters[type];
    if (data.id) setList(list.map(x => x.id === data.id ? { ...x, ...data } : x));
    else setList([{ ...data, id: Date.now() }, ...list]);
    setModal(null); showToast(type === 'karyawan' ? 'Data karyawan tersimpan.' : 'Data berhasil tersimpan.');
  };
  const doDelete = () => {
    const { type, id } = confirmDel;
    ({ karyawan: () => setKaryawan(karyawan.filter(x => x.id !== id)), departemen: () => setDepartemen(departemen.filter(x => x.id !== id)), jabatan: () => setJabatan(jabatan.filter(x => x.id !== id)), dokumen: () => setDokumen(dokumen.filter(x => x.id !== id)) }[type]());
    setConfirmDel(null); showToast('Data berhasil dihapus.');
  };

  const handleCheck = () => {
    const now = new Date(); const time = now.toTimeString().slice(0, 5);
    const me = karyawan[0];
    if (!checkedIn) {
      setAbsensi([{ id: Date.now(), karyawanId: me.id, nama: me.nama, dept: me.dept, tanggal: now.toISOString().slice(0, 10), masuk: time, pulang: '-', status: time > '08:00' ? 'Terlambat' : 'Hadir', keterangan: '-' }, ...absensi.filter(a => a.nama !== me.nama)]);
      setCheckedIn(true); showToast(`Check-in berhasil pukul ${time}.`);
    } else {
      setAbsensi(absensi.map(a => a.nama === me.nama ? { ...a, pulang: time } : a));
      setCheckedIn(false); showToast(`Check-out berhasil pukul ${time}. Selamat pulang!`);
    }
  };

  const exportReport = () => {
    const sets = {
      Karyawan: [['Nama','Email','Departemen','Jabatan','Status','Gaji'], ...karyawan.map(k => [k.nama,k.email,k.dept,k.jabatan,k.status,k.gaji])],
      Absensi: [['Nama','Departemen','Tanggal','Masuk','Pulang','Status'], ...absensi.map(a => [a.nama,a.dept,a.tanggal,a.masuk,a.pulang,a.status])],
      'Cuti & Izin': [['Nama','Jenis','Tanggal','Durasi','Status','Alasan'], ...cuti.map(c => [c.nama,c.jenis,c.tanggal,c.durasi,c.status,c.alasan])],
      Departemen: [['Kode','Departemen','Kepala','Lokasi','Jumlah Karyawan','Budget'], ...departemen.map(d => [d.kode,d.nama,d.kepala,d.lokasi,deptCount(d.nama),d.budget])],
      Penggajian: [['Nama','Jabatan','Departemen','Gaji (Rp)'], ...karyawan.map(k => [k.nama,k.jabatan,k.dept,k.gaji])],
    };
    downloadCSV(`laporan-${reportType.toLowerCase().replace(/[^a-z]+/g,'-')}.csv`, sets[reportType]);
    showToast(`Laporan ${reportType} berhasil diunduh (CSV).`);
  };

  const CrudForm = ({ type, data = {} }) => {
    const [f, setF] = useState(data);
    const set = (k, v) => setF({ ...f, [k]: v });
    const titles = { karyawan: 'Karyawan', departemen: 'Departemen', jabatan: 'Jabatan', dokumen: 'Dokumen' };
    return (
      <Modal title={`${f.id ? 'Edit' : 'Tambah'} ${titles[type]}`} onClose={() => setModal(null)}
        footer={<>
          <button onClick={() => setModal(null)} className="flex-1 py-2.5 rounded-xl border font-semibold text-sm hover:bg-slate-50">Batal</button>
          <button onClick={() => saveEntity(type, { ...f, gaji: Number(f.gaji || 0), budget: Number(f.budget || 0), gajiMin: Number(f.gajiMin || 0), gajiMax: Number(f.gajiMax || 0), avatar: f.avatar || `https://i.pravatar.cc/80?img=${(f.nama?.length || 5) + 10}` })} className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm shadow-lg shadow-sky-500/25">Simpan</button>
        </>}>
        <div className="grid sm:grid-cols-2 gap-4">
          {type === 'karyawan' && <>
            <Field label="Nama Lengkap"><input className={inp} value={f.nama || ''} onChange={e => set('nama', e.target.value)} placeholder="Nama karyawan" /></Field>
            <Field label="Email"><input className={inp} type="email" value={f.email || ''} onChange={e => set('email', e.target.value)} placeholder="nama@ilyas.id" /></Field>
            <Field label="Telepon"><input className={inp} value={f.telepon || ''} onChange={e => set('telepon', e.target.value)} /></Field>
            <Field label="Jenis Kelamin"><select className={inp} value={f.gender || 'Laki-laki'} onChange={e => set('gender', e.target.value)}><option>Laki-laki</option><option>Perempuan</option></select></Field>
            <Field label="Departemen"><select className={inp} value={f.dept || departemen[0]?.nama} onChange={e => set('dept', e.target.value)}>{departemen.map(d => <option key={d.id}>{d.nama}</option>)}</select></Field>
            <Field label="Jabatan"><input className={inp} value={f.jabatan || ''} onChange={e => set('jabatan', e.target.value)} placeholder="Software Engineer" /></Field>
            <Field label="Status"><select className={inp} value={f.status || 'Aktif'} onChange={e => set('status', e.target.value)}><option>Aktif</option><option>Kontrak</option><option>Cuti</option><option>Nonaktif</option></select></Field>
            <Field label="Gaji / Bulan (Rp)"><input className={inp} type="number" value={f.gaji || ''} onChange={e => set('gaji', e.target.value)} /></Field>
            <Field label="Tanggal Masuk"><input className={inp} type="date" value={f.tglMasuk || ''} onChange={e => set('tglMasuk', e.target.value)} /></Field>
            <Field label="Alamat"><input className={inp} value={f.alamat || ''} onChange={e => set('alamat', e.target.value)} /></Field>
          </>}
          {type === 'departemen' && <>
            <Field label="Nama Departemen"><input className={inp} value={f.nama || ''} onChange={e => set('nama', e.target.value)} /></Field>
            <Field label="Kode"><input className={inp} value={f.kode || ''} onChange={e => set('kode', e.target.value.toUpperCase())} placeholder="IT" /></Field>
            <Field label="Kepala Departemen"><input className={inp} value={f.kepala || ''} onChange={e => set('kepala', e.target.value)} /></Field>
            <Field label="Lokasi"><input className={inp} value={f.lokasi || ''} onChange={e => set('lokasi', e.target.value)} /></Field>
            <div className="sm:col-span-2"><Field label="Budget Tahunan (Rp)"><input className={inp} type="number" value={f.budget || ''} onChange={e => set('budget', e.target.value)} /></Field></div>
          </>}
          {type === 'jabatan' && <>
            <Field label="Nama Jabatan"><input className={inp} value={f.nama || ''} onChange={e => set('nama', e.target.value)} /></Field>
            <Field label="Level"><select className={inp} value={f.level || 'Staff'} onChange={e => set('level', e.target.value)}><option>Eksekutif</option><option>Manajer</option><option>Supervisor</option><option>Staff Senior</option><option>Staff</option></select></Field>
            <Field label="Departemen"><select className={inp} value={f.dept || departemen[0]?.nama} onChange={e => set('dept', e.target.value)}>{departemen.map(d => <option key={d.id}>{d.nama}</option>)}</select></Field>
            <Field label="Gaji Minimum (Rp)"><input className={inp} type="number" value={f.gajiMin || ''} onChange={e => set('gajiMin', e.target.value)} /></Field>
            <Field label="Gaji Maksimum (Rp)"><input className={inp} type="number" value={f.gajiMax || ''} onChange={e => set('gajiMax', e.target.value)} /></Field>
          </>}
          {type === 'dokumen' && <>
            <Field label="Nama Dokumen"><input className={inp} value={f.nama || ''} onChange={e => set('nama', e.target.value)} /></Field>
            <Field label="Jenis"><select className={inp} value={f.tipe || 'Kontrak'} onChange={e => set('tipe', e.target.value)}><option>Kontrak</option><option>Identitas</option><option>CV / Resume</option><option>Pendidikan</option><option>Penggajian</option><option>Lainnya</option></select></Field>
            <Field label="Pemilik"><select className={inp} value={f.pemilik || karyawan[0]?.nama} onChange={e => set('pemilik', e.target.value)}>{karyawan.map(k => <option key={k.id}>{k.nama}</option>)}</select></Field>
            <Field label="Ukuran"><input className={inp} value={f.ukuran || '1,0 MB'} onChange={e => set('ukuran', e.target.value)} /></Field>
          </>}
        </div>
      </Modal>
    );
  };

  const TableWrap = ({ children }) => <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card overflow-hidden"><div className="overflow-x-auto">{children}</div></div>;
  const th = 'text-left text-[11px] uppercase tracking-wide text-slate-400 font-bold px-5 py-3.5 bg-slate-50/70 whitespace-nowrap';
  const td = 'px-5 py-4 text-sm whitespace-nowrap';
  const PageHead = ({ title, desc, action }) => (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div><h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h1><p className="text-sm text-slate-500 mt-0.5">{desc}</p></div>
      {action}
    </div>
  );
  const AddBtn = ({ label, onClick }) => <button onClick={onClick} className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 active:scale-[.98] text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-sky-500/25 transition"><Plus size={17} />{label}</button>;
  const IconBtn = ({ onClick, title, children, danger }) => <button onClick={onClick} title={title} className={`p-2 rounded-lg hover:bg-slate-100 transition ${danger ? 'text-rose-500 hover:bg-rose-50' : 'text-slate-500'}`}>{children}</button>;

  const statCards = [
    { label: 'Total Karyawan', value: stats.total, sub: `${stats.aktif} aktif bekerja`, icon: Users, cls: 'bg-sky-500' },
    { label: 'Departemen', value: stats.dept, sub: 'divisi di organisasi', icon: Building2, cls: 'bg-violet-500' },
    { label: 'Hadir Hari Ini', value: `${stats.hadir}/${stats.total}`, sub: 'tingkat kehadiran', icon: CalendarCheck2, cls: 'bg-emerald-500' },
    { label: 'Cuti Menunggu', value: stats.cutiPending, sub: 'perlu persetujuan HRD', icon: Palmtree, cls: 'bg-amber-500' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* SIDEBAR */}
      <div className={`fixed inset-y-0 left-0 z-40 w-[268px] bg-slate-900 text-white flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebar ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-6 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 grid place-items-center font-extrabold text-lg shadow-lg shadow-sky-500/30">IP</div>
            <div><p className="font-extrabold leading-tight tracking-tight">Ilyas Project</p><p className="text-[11px] text-sky-300 font-semibold tracking-wide uppercase">Manajemen Karyawan</p></div>
          </div>
        </div>
        <nav className="flex-1 px-3.5 space-y-1 overflow-y-auto">
          <p className="px-3 pt-2 pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Menu Utama</p>
          {NAV.map(n => {
            const Icon = n.icon; const active = page === n.id;
            return (
              <button key={n.id} onClick={() => { setPage(n.id); setSidebar(false); }} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${active ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                <Icon size={19} />{n.label}
                {n.id === 'cuti' && stats.cutiPending > 0 && <span className="ml-auto bg-amber-400 text-slate-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full">{stats.cutiPending}</span>}
              </button>
            );
          })}
        </nav>
        <div className="m-4 p-4 rounded-2xl bg-gradient-to-br from-sky-500/25 to-sky-500/5 border border-sky-400/20">
          <p className="text-sm font-bold">Mode Demo</p><p className="text-xs text-slate-400 mt-1 leading-relaxed">Data dummy lokal. Belum terhubung ke database.</p>
        </div>
        <div className="px-5 py-4 border-t border-white/10 flex items-center gap-3">
          <img src="https://i.pravatar.cc/80?img=12" alt="Admin" className="w-9 h-9 rounded-full ring-2 ring-sky-400/60 object-cover" />
          <div className="min-w-0"><p className="text-sm font-bold truncate">Admin HRD</p><p className="text-[11px] text-slate-400 truncate">hrd@ilyas.id</p></div>
          <ChevronDown size={16} className="ml-auto text-slate-500" />
        </div>
      </div>
      {sidebar && <div className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden" onClick={() => setSidebar(false)} />}

      {/* MAIN */}
      <div className="flex-1 lg:ml-[268px] min-w-0">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
          <div className="flex items-center gap-3 px-4 sm:px-7 h-[68px]">
            <button className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-slate-100" onClick={() => setSidebar(true)}><Menu size={20} /></button>
            <div className="hidden sm:flex items-center gap-2.5 bg-slate-100 rounded-xl px-3.5 py-2.5 w-[340px] max-w-full focus-within:ring-4 focus-within:ring-sky-500/15 focus-within:bg-white focus-within:border focus-within:border-sky-300 transition">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input value={query} onChange={e => { setQuery(e.target.value); if (e.target.value) setPage('karyawan'); }} placeholder="Cari karyawan, jabatan, email…" className="bg-transparent outline-none text-sm w-full placeholder:text-slate-400" />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => { setPage('absensi'); showToast('Silakan check-in / check-out di halaman Absensi.'); }} className={`hidden md:inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl transition ${checkedIn ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200' : 'bg-sky-500 text-white shadow-lg shadow-sky-500/25 hover:bg-sky-600'}`}>
                {checkedIn ? <LogOut size={16} /> : <LogIn size={16} />}{checkedIn ? 'Check-out' : 'Check-in'}
              </button>
              <button onClick={() => showToast(`${stats.cutiPending} pengajuan cuti menunggu persetujuan.`)} className="relative p-2.5 rounded-xl hover:bg-slate-100"><Bell size={20} className="text-slate-600" /><span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" /></button>
              <img src="https://i.pravatar.cc/80?img=12" alt="Admin" className="w-9 h-9 rounded-xl object-cover cursor-pointer" onClick={() => setPage('pengaturan')} />
            </div>
          </div>
          <div className="sm:hidden px-4 pb-3"><div className="flex items-center gap-2.5 bg-slate-100 rounded-xl px-3.5 py-2.5"><Search size={16} className="text-slate-400" /><input value={query} onChange={e => { setQuery(e.target.value); if (e.target.value) setPage('karyawan'); }} placeholder="Cari karyawan…" className="bg-transparent outline-none text-sm w-full" /></div></div>
        </header>

        <main className="p-4 sm:p-7 max-w-[1400px] mx-auto fade-up" key={page}>
          {page === 'dashboard' && <>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-600 via-sky-500 to-sky-400 text-white p-6 sm:p-8 mb-6 shadow-soft">
              <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-white/10" /><div className="absolute right-32 -bottom-24 w-48 h-48 rounded-full bg-white/10" />
              <p className="relative text-sky-100 text-sm font-semibold">Selamat datang kembali 👋</p>
              <h1 className="relative text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">Ilyas Project — Manajemen Karyawan</h1>
              <p className="relative text-sky-100/90 text-sm mt-2 max-w-xl">Kelola karyawan, departemen, jabatan, absensi, cuti, dan dokumen dalam satu dashboard. Hari ini, Minggu 14 Desember 2026.</p>
              <div className="relative flex flex-wrap gap-3 mt-5">
                <button onClick={() => setModal({ type: 'karyawan' })} className="bg-white text-sky-600 text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-sky-50 transition inline-flex items-center gap-2"><Plus size={16} />Tambah Karyawan</button>
                <button onClick={() => setPage('laporan')} className="bg-sky-700/40 ring-1 ring-white/30 text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-sky-700/60 transition inline-flex items-center gap-2"><Download size={16} />Unduh Laporan</button>
              </div>
            </div>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              {statCards.map(s => { const Icon = s.icon; return (
                <div key={s.label} className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-5 hover:-translate-y-0.5 hover:shadow-soft transition">
                  <div className={`w-11 h-11 rounded-2xl ${s.cls} text-white grid place-items-center shadow-lg`}><Icon size={20} /></div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">{s.value}</p>
                  <p className="text-sm font-bold text-slate-700">{s.label}</p><p className="text-xs text-slate-400">{s.sub}</p>
                </div>); })}
            </div>

            <div className="grid xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                <div className="flex items-center justify-between mb-5"><div><h2 className="font-extrabold text-slate-900">Karyawan per Departemen</h2><p className="text-xs text-slate-400">Distribusi {stats.total} karyawan</p></div><button onClick={() => setPage('departemen')} className="text-sky-600 text-sm font-bold hover:underline">Lihat semua</button></div>
                <div className="space-y-4">
                  {departemen.map(d => { const c = deptCount(d.nama); const pct = stats.total ? Math.round(c / stats.total * 100) : 0; return (
                    <div key={d.id}>
                      <div className="flex justify-between text-sm mb-1.5"><span className="font-semibold text-slate-700">{d.nama}</span><span className="text-slate-400 font-semibold">{c} orang · {pct}%</span></div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-sky-600 transition-all" style={{ width: pct + '%' }} /></div>
                    </div>); })}
                </div>
                <div className="grid grid-cols-3 gap-3 mt-7 pt-5 border-t">
                  <div className="text-center"><p className="text-lg font-extrabold text-slate-900">{Math.round(stats.hadir / Math.max(stats.total,1) * 100)}%</p><p className="text-[11px] text-slate-400 font-semibold">KEHADIRAN</p></div>
                  <div className="text-center border-x"><p className="text-lg font-extrabold text-slate-900">{rp(stats.payroll)}</p><p className="text-[11px] text-slate-400 font-semibold">PAYROLL / BULAN</p></div>
                  <div className="text-center"><p className="text-lg font-extrabold text-slate-900">{karyawan.filter(k=>k.gender==='Perempuan').length}P · {karyawan.filter(k=>k.gender==='Laki-laki').length}L</p><p className="text-[11px] text-slate-400 font-semibold">PEREMPUAN · LAKI-LAKI</p></div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                  <h2 className="font-extrabold text-slate-900 mb-1">Absensi Hari Ini</h2><p className="text-xs text-slate-400 mb-4">14 Desember 2026</p>
                  <button onClick={handleCheck} className={`w-full py-3 rounded-2xl font-bold text-sm transition active:scale-[.98] ${checkedIn ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25' : 'bg-sky-500 hover:bg-sky-600 text-white shadow-lg shadow-sky-500/25'}`}>{checkedIn ? 'Check-out Sekarang' : 'Check-in Sekarang'} · {karyawan[0]?.nama.split(' ')[0]}</button>
                  <div className="mt-4 space-y-2.5 max-h-52 overflow-y-auto pr-1">
                    {absensi.slice(0, 6).map(a => <div key={a.id} className="flex items-center gap-3 text-sm"><span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" /><span className="font-semibold text-slate-700 truncate flex-1">{a.nama}</span><span className="text-slate-400 text-xs">{a.masuk} — {a.pulang}</span><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ring-1 ${badge(a.status)}`}>{a.status}</span></div>)}
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                  <div className="flex items-center justify-between mb-4"><h2 className="font-extrabold text-slate-900">Cuti Menunggu</h2><button onClick={() => setPage('cuti')} className="text-sky-600 text-sm font-bold hover:underline">Semua</button></div>
                  {cuti.filter(c => c.status === 'Menunggu').map(c => (
                    <div key={c.id} className="flex items-start gap-3 py-3 border-b last:border-0">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 grid place-items-center shrink-0"><Palmtree size={17} /></div>
                      <div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{c.nama}</p><p className="text-xs text-slate-400">{c.jenis} · {c.durasi}</p></div>
                    </div>))}
                  {stats.cutiPending === 0 && <p className="text-sm text-slate-400 py-3">Tidak ada pengajuan menunggu.</p>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card mt-5 overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between border-b"><h2 className="font-extrabold text-slate-900">Karyawan Terbaru</h2><button onClick={() => setPage('karyawan')} className="text-sky-600 text-sm font-bold hover:underline">Lihat semua karyawan</button></div>
              <div className="divide-y">
                {karyawan.slice(0, 5).map(k => (
                  <div key={k.id} className="px-6 py-3.5 flex items-center gap-4 hover:bg-slate-50/70 cursor-pointer" onClick={() => setDetail(k)}>
                    <img src={k.avatar} alt={k.nama} className="w-10 h-10 rounded-full object-cover" />
                    <div className="min-w-0 flex-1"><p className="font-bold text-sm truncate">{k.nama}</p><p className="text-xs text-slate-400 truncate">{k.jabatan} · {k.dept}</p></div>
                    <span className={`hidden sm:inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full ring-1 ${badge(k.status)}`}>{k.status}</span>
                  </div>))}
              </div>
            </div>
          </>}

          {page === 'karyawan' && <>
            <PageHead title="Data Karyawan" desc={`${filteredKaryawan.length} dari ${karyawan.length} karyawan ditampilkan.`} action={<AddBtn label="Tambah Karyawan" onClick={() => setModal({ type: 'karyawan' })} />} />
            <div className="flex flex-wrap gap-3 mb-4">
              <select className={`${inp} !w-auto`} value={filterDept} onChange={e => setFilterDept(e.target.value)}><option>Semua</option>{departemen.map(d => <option key={d.id}>{d.nama}</option>)}</select>
              <select className={`${inp} !w-auto`} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option>Semua</option><option>Aktif</option><option>Kontrak</option><option>Cuti</option><option>Nonaktif</option></select>
            </div>
            <TableWrap><table className="w-full min-w-[820px]">
              <thead><tr>{['Karyawan', 'Departemen', 'Jabatan', 'Telepon', 'Gaji', 'Status', 'Aksi'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y">
                {filteredKaryawan.map(k => (
                  <tr key={k.id} className="hover:bg-sky-50/40 transition">
                    <td className={td}><div className="flex items-center gap-3"><img src={k.avatar} alt="" className="w-10 h-10 rounded-full object-cover" /><div><p className="font-bold text-slate-900">{k.nama}</p><p className="text-xs text-slate-400">{k.email}</p></div></div></td>
                    <td className={td}><span className="text-sky-700 bg-sky-50 font-semibold text-xs px-2.5 py-1 rounded-full">{k.dept}</span></td>
                    <td className={`${td} text-slate-600`}>{k.jabatan}</td><td className={`${td} text-slate-500`}>{k.telepon}</td>
                    <td className={`${td} font-bold text-slate-800`}>{rp(k.gaji)}</td>
                    <td className={td}><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ring-1 ${badge(k.status)}`}>{k.status}</span></td>
                    <td className={td}><div className="flex gap-1">
                      <IconBtn title="Lihat detail" onClick={() => setDetail(k)}><Eye size={17} /></IconBtn>
                      <IconBtn title="Edit" onClick={() => setModal({ type: 'karyawan', data: k })}><Pencil size={17} /></IconBtn>
                      <IconBtn title="Hapus" danger onClick={() => setConfirmDel({ type: 'karyawan', id: k.id, nama: k.nama })}><Trash2 size={17} /></IconBtn>
                    </div></td>
                  </tr>))}
                {filteredKaryawan.length === 0 && <tr><td colSpan={7} className="px-5 py-14 text-center text-slate-400 text-sm">Tidak ada karyawan yang cocok. Coba ubah kata kunci atau filter.</td></tr>}
              </tbody></table></TableWrap>
          </>}

          {page === 'departemen' && <>
            <PageHead title="Departemen" desc="Kelola divisi atau departemen di organisasi Anda." action={<AddBtn label="Tambah Departemen" onClick={() => setModal({ type: 'departemen' })} />} />
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {departemen.map(d => (
                <div key={d.id} className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6 hover:-translate-y-0.5 hover:shadow-soft transition">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 grid place-items-center"><Building2 size={22} /></div>
                    <div className="flex gap-1">
                      <IconBtn title="Edit" onClick={() => setModal({ type: 'departemen', data: d })}><Pencil size={16} /></IconBtn>
                      <IconBtn title="Hapus" danger onClick={() => setConfirmDel({ type: 'departemen', id: d.id, nama: d.nama })}><Trash2 size={16} /></IconBtn>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4"><h3 className="font-extrabold text-slate-900">{d.nama}</h3><span className="text-[10px] font-extrabold bg-sky-500 text-white px-2 py-0.5 rounded-md">{d.kode}</span></div>
                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <p className="flex justify-between"><span>Kepala</span><b className="text-slate-700">{d.kepala}</b></p>
                    <p className="flex justify-between"><span>Lokasi</span><b className="text-slate-700">{d.lokasi}</b></p>
                    <p className="flex justify-between"><span>Karyawan</span><b className="text-slate-700">{deptCount(d.nama)} orang</b></p>
                    <p className="flex justify-between"><span>Budget / tahun</span><b className="text-sky-600">{rp(d.budget)}</b></p>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full mt-4 overflow-hidden"><div className="h-full bg-gradient-to-r from-sky-400 to-sky-600 rounded-full" style={{ width: Math.min(100, deptCount(d.nama) * 28) + '%' }} /></div>
                </div>))}
            </div>
          </>}

          {page === 'jabatan' && <>
            <PageHead title="Jabatan" desc="Kelola posisi pekerjaan beserta rentang gajinya." action={<AddBtn label="Tambah Jabatan" onClick={() => setModal({ type: 'jabatan' })} />} />
            <TableWrap><table className="w-full min-w-[760px]">
              <thead><tr>{['Jabatan', 'Level', 'Departemen', 'Jumlah Karyawan', 'Rentang Gaji', 'Aksi'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y">{jabatan.map(j => (
                <tr key={j.id} className="hover:bg-sky-50/40">
                  <td className={td}><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 grid place-items-center"><Briefcase size={18} /></span><b>{j.nama}</b></div></td>
                  <td className={td}><span className="text-xs font-bold bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full">{j.level}</span></td>
                  <td className={`${td} text-slate-600`}>{j.dept}</td>
                  <td className={`${td} font-semibold`}>{karyawan.filter(k => k.jabatan === j.nama).length} orang</td>
                  <td className={`${td} text-slate-600`}>{rp(j.gajiMin)} – {rp(j.gajiMax)}</td>
                  <td className={td}><div className="flex gap-1"><IconBtn title="Edit" onClick={() => setModal({ type: 'jabatan', data: j })}><Pencil size={17} /></IconBtn><IconBtn title="Hapus" danger onClick={() => setConfirmDel({ type: 'jabatan', id: j.id, nama: j.nama })}><Trash2 size={17} /></IconBtn></div></td>
                </tr>))}</tbody></table></TableWrap>
          </>}

          {page === 'absensi' && <>
            <PageHead title="Absensi" desc="Kelola kehadiran karyawan. Tanggal: 14 Desember 2026." action={<button onClick={handleCheck} className={`inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg transition active:scale-[.98] ${checkedIn ? 'bg-rose-500 text-white shadow-rose-500/25' : 'bg-sky-500 text-white shadow-sky-500/25 hover:bg-sky-600'}`}>{checkedIn ? <LogOut size={16} /> : <LogIn size={16} />}{checkedIn ? 'Check-out' : 'Check-in'} (Admin)</button>} />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              {[['Hadir', absensi.filter(a=>a.status==='Hadir').length, 'emerald'], ['Terlambat', absensi.filter(a=>a.status==='Terlambat').length, 'orange'], ['Izin', absensi.filter(a=>a.status==='Izin').length, 'amber'], ['Cuti', absensi.filter(a=>a.status==='Cuti').length, 'sky']].map(([l, v]) => (
                <div key={l} className="bg-white rounded-2xl border border-slate-200/70 shadow-card p-4 flex items-center gap-3"><span className={`w-10 h-10 rounded-xl grid place-items-center font-extrabold text-white bg-${l==='Hadir'?'emerald':l==='Terlambat'?'orange':l==='Izin'?'amber':'sky'}-500 ${l==='Hadir'?'!bg-emerald-500':l==='Terlambat'?'!bg-orange-500':l==='Izin'?'!bg-amber-500':'!bg-sky-500'}`}><Clock size={18} /></span><div><p className="text-xl font-extrabold leading-none">{v}</p><p className="text-xs text-slate-400 font-semibold mt-1">{l} hari ini</p></div></div>))}
            </div>
            <TableWrap><table className="w-full min-w-[760px]">
              <thead><tr>{['Karyawan', 'Departemen', 'Masuk', 'Pulang', 'Status', 'Keterangan'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y">{absensi.map(a => (
                <tr key={a.id} className="hover:bg-sky-50/40">
                  <td className={td}><div className="flex items-center gap-3"><img src={karyawan.find(k=>k.nama===a.nama)?.avatar || 'https://i.pravatar.cc/80?img=5'} alt="" className="w-9 h-9 rounded-full object-cover" /><b>{a.nama}</b></div></td>
                  <td className={`${td} text-slate-500`}>{a.dept}</td><td className={`${td} font-semibold`}>{a.masuk}</td><td className={`${td} font-semibold`}>{a.pulang}</td>
                  <td className={td}><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ring-1 ${badge(a.status)}`}>{a.status}</span></td>
                  <td className={`${td} text-slate-500`}>{a.keterangan}</td>
                </tr>))}</tbody></table></TableWrap>
          </>}

          {page === 'cuti' && <>
            <PageHead title="Cuti & Izin" desc="Setujui atau tolak pengajuan cuti dan izin karyawan." />
            <div className="flex gap-2 mb-5 flex-wrap">{['Semua', 'Menunggu', 'Disetujui', 'Ditolak'].map(s => <button key={s} onClick={() => setFilterCuti(s)} className={`px-4 py-2 rounded-full text-sm font-bold transition ${filterCuti === s ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25' : 'bg-white border border-slate-200 text-slate-600 hover:border-sky-300'}`}>{s}</button>)}</div>
            <div className="grid md:grid-cols-2 gap-4">
              {cuti.filter(c => filterCuti === 'Semua' || c.status === filterCuti).map(c => (
                <div key={c.id} className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-5">
                  <div className="flex items-start gap-3.5">
                    <img src={karyawan.find(k=>k.nama===c.nama)?.avatar || 'https://i.pravatar.cc/80?img=5'} alt="" className="w-11 h-11 rounded-full object-cover" />
                    <div className="flex-1 min-w-0"><p className="font-extrabold text-slate-900">{c.nama}</p><p className="text-xs text-slate-400">{c.jenis} · {c.tanggal} · {c.durasi}</p></div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ring-1 ${badge(c.status)}`}>{c.status}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-500 bg-slate-50 rounded-xl px-3.5 py-2.5">“{c.alasan}”</p>
                  {c.status === 'Menunggu' && (
                    <div className="flex gap-2.5 mt-4">
                      <button onClick={() => { setCuti(cuti.map(x => x.id === c.id ? { ...x, status: 'Disetujui' } : x)); showToast(`Cuti ${c.nama} disetujui.`); }} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5"><CheckCircle2 size={16} />Setujui</button>
                      <button onClick={() => { setCuti(cuti.map(x => x.id === c.id ? { ...x, status: 'Ditolak' } : x)); showToast(`Pengajuan ${c.nama} ditolak.`); }} className="flex-1 bg-white ring-1 ring-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-bold py-2.5 rounded-xl transition inline-flex items-center justify-center gap-1.5"><X size={16} />Tolak</button>
                    </div>)}
                </div>))}
              {cuti.filter(c => filterCuti === 'Semua' || c.status === filterCuti).length === 0 && <p className="text-slate-400 text-sm bg-white rounded-3xl border p-10 text-center">Tidak ada data untuk filter ini.</p>}
            </div>
          </>}

          {page === 'dokumen' && <>
            <PageHead title="Dokumen" desc="Kelola dokumen karyawan: kontrak, identitas, CV, dan lainnya." action={<AddBtn label="Tambah Dokumen" onClick={() => setModal({ type: 'dokumen' })} />} />
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {dokumen.map(d => (
                <div key={d.id} className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-5 hover:-translate-y-0.5 hover:shadow-soft transition">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 grid place-items-center"><FileText size={22} /></div>
                    <span className="text-[10px] font-extrabold bg-sky-50 text-sky-700 px-2.5 py-1 rounded-full uppercase tracking-wide">{d.tipe}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mt-3.5 leading-snug">{d.nama}</h3>
                  <p className="text-xs text-slate-400 mt-1">{d.pemilik} · {d.tanggal} · {d.ukuran}</p>
                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <button onClick={() => showToast(`Membuka pratinjau: ${d.nama} (demo).`)} className="flex-1 text-sm font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 py-2 rounded-xl transition inline-flex items-center justify-center gap-1.5"><Eye size={15} />Lihat</button>
                    <button onClick={() => showToast(`Mengunduh: ${d.nama} (demo).`)} className="flex-1 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 py-2 rounded-xl transition inline-flex items-center justify-center gap-1.5"><Download size={15} />Unduh</button>
                    <IconBtn title="Hapus" danger onClick={() => setConfirmDel({ type: 'dokumen', id: d.id, nama: d.nama })}><Trash2 size={17} /></IconBtn>
                  </div>
                </div>))}
            </div>
          </>}

          {page === 'laporan' && <>
            <PageHead title="Laporan" desc="Lihat ringkasan dan unduh laporan dalam format CSV (dapat dibuka di Excel)." />
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                <h2 className="font-extrabold text-slate-900 mb-4">Pilih Jenis Laporan</h2>
                <div className="space-y-2">
                  {Object.entries({ Karyawan: [karyawan.length, 'data karyawan'], Absensi: [absensi.length, 'data kehadiran'], 'Cuti & Izin': [cuti.length, 'pengajuan cuti'], Departemen: [departemen.length, 'divisi organisasi'], Penggajian: [karyawan.length, 'data gaji karyawan'] }).map(([k, [v, d]]) => (
                    <button key={k} onClick={() => setReportType(k)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition ring-1 ${reportType === k ? 'bg-sky-500 text-white ring-sky-500 shadow-lg shadow-sky-500/25' : 'bg-slate-50 ring-slate-200/60 hover:ring-sky-300'}`}>
                      <BarChart3 size={18} className={reportType === k ? 'text-white' : 'text-sky-600'} />
                      <span className="flex-1"><span className="block text-sm font-bold">Laporan {k}</span><span className={`block text-[11px] ${reportType === k ? 'text-sky-100' : 'text-slate-400'}`}>{v} {d}</span></span>
                    </button>))}
                </div>
                <button onClick={exportReport} className="w-full mt-5 bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm py-3 rounded-2xl shadow-lg shadow-sky-500/25 transition inline-flex items-center justify-center gap-2 active:scale-[.98]"><Download size={17} />Unduh Laporan {reportType} (.csv)</button>
              </div>
              <div className="lg:col-span-2 space-y-5">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white rounded-3xl border shadow-card p-5 text-center"><p className="text-2xl font-extrabold text-sky-600">{stats.total}</p><p className="text-xs font-bold text-slate-500 mt-1">TOTAL KARYAWAN</p></div>
                  <div className="bg-white rounded-3xl border shadow-card p-5 text-center"><p className="text-xl sm:text-2xl font-extrabold text-sky-600">{rp(stats.payroll)}</p><p className="text-xs font-bold text-slate-500 mt-1">PAYROLL / BULAN</p></div>
                  <div className="bg-white rounded-3xl border shadow-card p-5 text-center"><p className="text-2xl font-extrabold text-sky-600">{Math.round(stats.hadir/Math.max(stats.total,1)*100)}%</p><p className="text-xs font-bold text-slate-500 mt-1">KEHADIRAN</p></div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                  <h2 className="font-extrabold text-slate-900 mb-1">Pratinjau — {reportType}</h2><p className="text-xs text-slate-400 mb-4">10 baris pertama dari data yang akan diunduh.</p>
                  <div className="overflow-x-auto"><table className="w-full text-sm min-w-[520px]">
                    <thead><tr className="text-left text-[11px] uppercase tracking-wide text-slate-400 border-b">{reportType === 'Karyawan' && <><th className="py-2.5 pr-4">Nama</th><th className="py-2.5 pr-4">Departemen</th><th className="py-2.5 pr-4">Jabatan</th><th className="py-2.5">Status</th></>}
                      {reportType === 'Absensi' && <><th className="py-2.5 pr-4">Nama</th><th className="py-2.5 pr-4">Masuk</th><th className="py-2.5 pr-4">Pulang</th><th className="py-2.5">Status</th></>}
                      {reportType === 'Cuti & Izin' && <><th className="py-2.5 pr-4">Nama</th><th className="py-2.5 pr-4">Jenis</th><th className="py-2.5 pr-4">Durasi</th><th className="py-2.5">Status</th></>}
                      {reportType === 'Departemen' && <><th className="py-2.5 pr-4">Kode</th><th className="py-2.5 pr-4">Departemen</th><th className="py-2.5 pr-4">Kepala</th><th className="py-2.5">Karyawan</th></>}
                      {reportType === 'Penggajian' && <><th className="py-2.5 pr-4">Nama</th><th className="py-2.5 pr-4">Jabatan</th><th className="py-2.5">Gaji</th></>}</tr></thead>
                    <tbody className="divide-y">
                      {reportType === 'Karyawan' && karyawan.slice(0,10).map(k => <tr key={k.id}><td className="py-2.5 pr-4 font-semibold">{k.nama}</td><td className="py-2.5 pr-4 text-slate-500">{k.dept}</td><td className="py-2.5 pr-4 text-slate-500">{k.jabatan}</td><td className="py-2.5">{k.status}</td></tr>)}
                      {reportType === 'Absensi' && absensi.slice(0,10).map(a => <tr key={a.id}><td className="py-2.5 pr-4 font-semibold">{a.nama}</td><td className="py-2.5 pr-4 text-slate-500">{a.masuk}</td><td className="py-2.5 pr-4 text-slate-500">{a.pulang}</td><td className="py-2.5">{a.status}</td></tr>)}
                      {reportType === 'Cuti & Izin' && cuti.slice(0,10).map(c => <tr key={c.id}><td className="py-2.5 pr-4 font-semibold">{c.nama}</td><td className="py-2.5 pr-4 text-slate-500">{c.jenis}</td><td className="py-2.5 pr-4 text-slate-500">{c.durasi}</td><td className="py-2.5">{c.status}</td></tr>)}
                      {reportType === 'Departemen' && departemen.map(d => <tr key={d.id}><td className="py-2.5 pr-4 font-bold text-sky-600">{d.kode}</td><td className="py-2.5 pr-4 font-semibold">{d.nama}</td><td className="py-2.5 pr-4 text-slate-500">{d.kepala}</td><td className="py-2.5">{deptCount(d.nama)} orang</td></tr>)}
                      {reportType === 'Penggajian' && karyawan.slice(0,10).map(k => <tr key={k.id}><td className="py-2.5 pr-4 font-semibold">{k.nama}</td><td className="py-2.5 pr-4 text-slate-500">{k.jabatan}</td><td className="py-2.5 font-bold">{rp(k.gaji)}</td></tr>)}
                    </tbody></table></div>
                </div>
                <div className="bg-gradient-to-r from-sky-600 to-sky-500 rounded-3xl text-white p-6 flex flex-wrap items-center gap-4 shadow-soft">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 grid place-items-center shrink-0"><Wallet size={22} /></div>
                  <div className="flex-1 min-w-[200px]"><p className="font-extrabold">Total payroll bulan ini</p><p className="text-sky-100 text-sm">{rp(stats.payroll)} untuk {karyawan.filter(k=>k.status!=='Nonaktif').length} karyawan aktif & kontrak.</p></div>
                  <button onClick={() => { setReportType('Penggajian'); }} className="bg-white text-sky-600 text-sm font-bold px-4 py-2.5 rounded-xl">Lihat Penggajian</button>
                </div>
              </div>
            </div>
          </>}

          {page === 'pengaturan' && <>
            <PageHead title="Pengaturan" desc="Atur informasi organisasi dan preferensi aplikasi." />
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                <h2 className="font-extrabold text-slate-900 flex items-center gap-2.5 mb-5"><span className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 grid place-items-center"><Building2 size={17} /></span>Informasi Organisasi</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Nama Organisasi"><input className={inp} value={org.nama} onChange={e => setOrg({ ...org, nama: e.target.value })} /></Field>
                  <Field label="Subjudul Aplikasi"><input className={inp} value={org.sub} onChange={e => setOrg({ ...org, sub: e.target.value })} /></Field>
                  <Field label="Email HRD"><input className={inp} value={org.email} onChange={e => setOrg({ ...org, email: e.target.value })} /></Field>
                  <Field label="Telepon"><input className={inp} value={org.telepon} onChange={e => setOrg({ ...org, telepon: e.target.value })} /></Field>
                  <div className="sm:col-span-2"><Field label="Alamat"><input className={inp} value={org.alamat} onChange={e => setOrg({ ...org, alamat: e.target.value })} /></Field></div>
                  <Field label="Jam Masuk"><input className={inp} type="time" value={org.jamMasuk} onChange={e => setOrg({ ...org, jamMasuk: e.target.value })} /></Field>
                  <Field label="Jam Pulang"><input className={inp} type="time" value={org.jamPulang} onChange={e => setOrg({ ...org, jamPulang: e.target.value })} /></Field>
                  <Field label="Bahasa"><select className={inp} value={org.bahasa} onChange={e => setOrg({ ...org, bahasa: e.target.value })}><option>Bahasa Indonesia</option><option>English</option></select></Field>
                </div>
                <button onClick={() => showToast('Pengaturan berhasil disimpan (tersimpan lokal di sesi ini).')} className="mt-6 bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-lg shadow-sky-500/25 transition inline-flex items-center gap-2 active:scale-[.98]"><Save size={16} />Simpan Pengaturan</button>
              </div>
              <div className="space-y-5">
                <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                  <h2 className="font-extrabold text-slate-900 flex items-center gap-2.5 mb-4"><span className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 grid place-items-center"><Bell size={17} /></span>Notifikasi</h2>
                  {[['notifAbsensi', 'Notifikasi absensi', 'Ingatkan keterlambatan & check-in'], ['notifEmail', 'Laporan via email', 'Kirim ringkasan mingguan ke HRD']].map(([k, t, d]) => (
                    <div key={k} className="flex items-center gap-3 py-3 border-b last:border-0">
                      <div className="flex-1"><p className="text-sm font-bold">{t}</p><p className="text-xs text-slate-400">{d}</p></div>
                      <button onClick={() => setOrg({ ...org, [k]: !org[k] })} className={`w-11 h-6 rounded-full p-1 transition ${org[k] ? 'bg-sky-500' : 'bg-slate-200'}`}><span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${org[k] ? 'translate-x-5' : ''}`} /></button>
                    </div>))}
                </div>
                <div className="bg-slate-900 rounded-3xl text-white p-6">
                  <p className="font-extrabold flex items-center gap-2"><ShieldCheck className="text-sky-400" size={19} />Tentang Aplikasi</p>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{org.nama} — {org.sub}. Versi demo 1.0. Data saat ini dummy dan tersimpan di memori aplikasi; muat ulang halaman akan mengembalikan data awal.</p>
                  <div className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-500 flex justify-between"><span>React · Vite · Tailwind CSS</span><span>sky-500</span></div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/70 shadow-card p-6">
                  <h3 className="font-extrabold text-slate-900 mb-3">Pratinjau Organisasi</h3>
                  <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 text-white grid place-items-center font-extrabold">IP</div><div><p className="font-extrabold leading-tight">{org.nama || 'Ilyas Project'}</p><p className="text-[11px] text-sky-600 font-bold uppercase tracking-wide">{org.sub}</p><p className="text-xs text-slate-400">{org.email}</p></div></div>
                </div>
              </div>
            </div>
          </>}
        </main>
        <footer className="px-7 pb-7 pt-2 text-center text-xs text-slate-400">© 2026 {org.nama} — Manajemen Karyawan · Data demo, belum terhubung ke database.</footer>
      </div>

      {modal && <CrudForm type={modal.type} data={modal.data || {}} />}
      {detail && (
        <Modal title="Detail Karyawan" onClose={() => setDetail(null)} footer={<>
          <button onClick={() => { setModal({ type: 'karyawan', data: detail }); setDetail(null); }} className="flex-1 py-2.5 rounded-xl bg-sky-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2"><Pencil size={15} />Edit Karyawan</button>
          <button onClick={() => setDetail(null)} className="flex-1 py-2.5 rounded-xl border font-semibold text-sm hover:bg-slate-50">Tutup</button>
        </>}>
          <div className="flex items-center gap-4 pb-5 border-b">
            <img src={detail.avatar} alt="" className="w-16 h-16 rounded-2xl object-cover" />
            <div><p className="font-extrabold text-lg leading-tight">{detail.nama}</p><p className="text-sm text-slate-500">{detail.jabatan} · {detail.dept}</p><span className={`inline-block mt-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ring-1 ${badge(detail.status)}`}>{detail.status}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 mt-5 text-sm">
            {[['Email', detail.email], ['Telepon', detail.telepon], ['Jenis Kelamin', detail.gender], ['Tanggal Masuk', detail.tglMasuk], ['Alamat', detail.alamat], ['Gaji / Bulan', rp(detail.gaji)]].map(([k, v]) => (
              <div key={k}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{k}</p><p className="font-semibold mt-0.5 break-words">{v || '-'}</p></div>))}
          </div>
        </Modal>
      )}
      {confirmDel && (
        <Modal title="Hapus Data?" onClose={() => setConfirmDel(null)} footer={<>
          <button onClick={() => setConfirmDel(null)} className="flex-1 py-2.5 rounded-xl border font-semibold text-sm hover:bg-slate-50">Batal</button>
          <button onClick={doDelete} className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm">Ya, Hapus</button>
        </>}>
          <p className="text-sm text-slate-500 leading-relaxed">Data <b className="text-slate-800">{confirmDel.nama}</b> akan dihapus dari daftar demo ini. Tindakan ini tidak dapat dibatalkan.</p>
        </Modal>
      )}
      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white text-sm font-semibold pl-4 pr-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 fade-up max-w-[92vw]"><span className="w-6 h-6 rounded-full bg-sky-500 grid place-items-center shrink-0"><CheckCircle2 size={14} /></span>{toast}</div>}
    </div>
  );
}
