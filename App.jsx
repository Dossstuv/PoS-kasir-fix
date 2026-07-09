import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate,
} from "react-router-dom";
import {
  Activity, AlertTriangle, Archive, ArrowDownToLine, ArrowRight, BarChart3, Bell,
  Boxes, Check, CheckCircle2, ChevronDown, CircleDollarSign, ClipboardCheck, Clock3,
  CreditCard, Download, Eye, FileClock, FileText, History, LayoutDashboard, LogOut,
  Menu, Minus, Package, Pencil, Plus, Printer, ReceiptText, RefreshCw, Search,
  ScanBarcode, ShieldCheck, ShoppingCart, SlidersHorizontal, Trash2, TrendingUp, Upload, UserCog,
  Users, Wallet, Wifi, WifiOff, X, XCircle,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AUDITS, PRODUCTS, SALES_TREND, TRANSACTIONS, USERS, formatIDR } from "./mockData";

const AuthContext = createContext(null);
const ToastContext = createContext(null);

const roleHome = (role) => role === "Admin" ? "/dashboard" : role === "Kasir" ? "/transaksi/kasir" : "/inventaris";
const permissions = {
  Admin: ["*"],
  Kasir: ["/transaksi", "/transaksi/kasir", "/shift"],
  "Operator Inventaris": ["/inventaris"],
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pos_user")); } catch { return null; }
  });
  const login = (email, password, remember) => {
    const found = USERS.find((item) => item.email === email && item.password === password && item.active);
    if (!found) return false;
    const safe = { id: found.id, name: found.name, email: found.email, role: found.role };
    localStorage.setItem("pos_user", JSON.stringify(safe));
    localStorage.setItem("pos_remember", remember ? "1" : "0");
    setUser(safe);
    return safe;
  };
  const logout = () => { localStorage.removeItem("pos_user"); setUser(null); };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = (message, tone = "success") => {
    setToast({ message, tone });
    window.setTimeout(() => setToast(null), 2600);
  };
  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-[100] flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-xl ${toast.tone === "danger" ? "bg-red-500" : "bg-slate-900"}`}>
          {toast.tone === "danger" ? <XCircle size={17} /> : <CheckCircle2 size={17} className="text-emerald-400" />}
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

const useAuth = () => useContext(AuthContext);
const useToast = () => useContext(ToastContext);

function ProtectedRoute({ children, allowed }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowed && !allowed.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
}

function Modal({ open, title, children, onClose, width = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]" onMouseDown={onClose}>
      <div className={`w-full ${width} max-h-[90vh] overflow-auto rounded-xl bg-white shadow-2xl`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Drawer({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35" onMouseDown={onClose}>
      <div className="absolute inset-y-0 right-0 w-full max-w-md overflow-auto bg-white shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <h3 className="font-bold">{title}</h3>
          <button className="rounded-lg p-1.5 hover:bg-slate-100" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Status({ value }) {
  const styles = {
    Berhasil: "bg-emerald-50 text-emerald-700", Aktif: "bg-emerald-50 text-emerald-700",
    Disetujui: "bg-emerald-50 text-emerald-700", Refund: "bg-red-50 text-red-700",
    Menunggu: "bg-amber-50 text-amber-700", "Menunggu Admin": "bg-amber-50 text-amber-700",
    "Menunggu Sinkronisasi": "bg-blue-50 text-blue-700", Nonaktif: "bg-slate-100 text-slate-600",
    Ditolak: "bg-red-50 text-red-700",
  };
  return <span className={`badge ${styles[value] || "bg-slate-100 text-slate-600"}`}>{value}</span>;
}

function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div><h1 className="page-title">{title}</h1><p className="page-subtitle">{subtitle}</p></div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  if (user) return <Navigate to={roleHome(user.role)} replace />;
  const submit = (e) => {
    e.preventDefault();
    const found = login(email.trim(), password, remember);
    if (!found) return setError("Email atau password salah.");
    navigate(roleHome(found.role), { replace: true });
  };
  return (
    <main className="flex min-h-screen bg-slate-100">
      <section className="hidden w-[46%] flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-lg bg-orange">▣</span> POS Kasir</div>
        <div className="max-w-md">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-orange-400">Operasional dalam satu tempat</p>
          <h1 className="text-4xl font-bold leading-tight">Kasir lebih cepat.<br />Stok lebih terkendali.</h1>
          <p className="mt-5 text-sm leading-6 text-slate-300">Kelola transaksi, shift, inventaris, dan approval dengan alur yang aman untuk setiap role.</p>
          <div className="mt-9 grid grid-cols-3 gap-3">
            {[["128", "Transaksi"], ["99,8%", "Akurat"], ["3", "Shift aktif"]].map(([a, b]) => (
              <div key={b} className="rounded-lg border border-white/10 bg-white/5 p-4"><div className="font-bold">{a}</div><div className="mt-1 text-[11px] text-slate-400">{b}</div></div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">© 2026 POS Kasir • Outlet Utama</p>
      </section>
      <section className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-7 lg:hidden"><span className="font-bold text-navy">▣ POS Kasir</span></div>
          <div className="card p-7">
            <h2 className="text-2xl font-bold">Masuk ke POS Kasir</h2>
            <p className="mt-2 text-sm text-slate-500">Gunakan akun sesuai role untuk mengakses sistem.</p>
            <form className="mt-6 space-y-4" onSubmit={submit}>
              <div><label className="label">Email</label><input className="input" type="email" placeholder="nama@poskasir.id" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} /></div>
              <div><label className="label">Password</label><input className="input" type="password" placeholder="Masukkan password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} /></div>
              {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</div>}
              <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-orange" /> Ingat saya</label>
              <button className="btn-primary w-full">Masuk <ArrowRight size={16} /></button>
            </form>
          </div>
          <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-600">
            <div className="mb-2 font-bold text-slate-800">Contoh akun</div>
            <div className="space-y-1.5">
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("admin@poskasir.id"); setPassword("admin123"); }}><b>Admin:</b> admin@poskasir.id / admin123</button>
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("kasir@poskasir.id"); setPassword("kasir123"); }}><b>Kasir:</b> kasir@poskasir.id / kasir123</button>
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("operator@poskasir.id"); setPassword("operator123"); }}><b>Operator:</b> operator@poskasir.id / operator123</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

const menuByRole = {
  Admin: [
    ["Dashboard", "/dashboard", LayoutDashboard], ["Pengguna & Role", "/pengguna-role", UserCog],
    ["Shift", "/shift", Clock3], ["Transaksi", "/transaksi", ReceiptText], ["Laporan", "/laporan", BarChart3],
    ["Inventaris", "/inventaris", Boxes], ["Audit Log", "/audit-log", ShieldCheck],
  ],
  Kasir: [["Transaksi", "/transaksi/kasir", ShoppingCart], ["Shift", "/shift", Clock3]],
  "Operator Inventaris": [["Inventaris", "/inventaris", Boxes]],
};

function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [online, setOnline] = useState(() => localStorage.getItem("pos_offline") !== "1");
  const toggleOnline = () => {
    const next = !online; setOnline(next);
    localStorage.setItem("pos_offline", next ? "0" : "1");
    window.dispatchEvent(new Event("pos-connectivity"));
  };
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`${collapsed ? "w-[72px]" : "w-[224px]"} flex shrink-0 flex-col bg-navy text-white transition-all`}>
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-orange text-sm">▣</span>
          {!collapsed && <span className="font-bold">POS Kasir</span>}
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {menuByRole[user.role].map(([label, path, Icon]) => (
            <NavLink key={path} to={path} className={({ isActive }) => `flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium ${isActive ? "bg-orange text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={18} className="shrink-0" /> {!collapsed && label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} rounded-lg bg-white/5 p-2`}>
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-500 text-xs font-bold">{user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}</div>
            {!collapsed && <div className="min-w-0"><div className="truncate text-xs font-semibold">{user.name}</div><div className="truncate text-[10px] text-slate-400">{user.role}</div></div>}
          </div>
        </div>
      </aside>
      <section className="min-w-0 flex-1">
        <header className="flex h-16 items-center gap-4 border-b bg-white px-5">
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setCollapsed(!collapsed)}><Menu size={20} /></button>
          <div className="relative max-w-xl flex-1"><Search size={16} className="absolute left-3 top-2.5 text-slate-400" /><input className="input pl-9" placeholder="Cari menu, transaksi, produk, atau laporan..." /></div>
          <button onClick={toggleOnline} className={`hidden items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold sm:flex ${online ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            {online ? <Wifi size={15} /> : <WifiOff size={15} />} {online ? "Mode Online" : "Mode Offline"}
          </button>
          <button className="hidden h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold text-slate-700 md:flex">Outlet Utama <ChevronDown size={14} /></button>
          <div className="relative">
            <button className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}><Bell size={19} /><span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-red-500 text-[9px] font-bold text-white">3</span></button>
            {notifOpen && <div className="absolute right-0 top-12 z-40 w-80 rounded-lg border bg-white p-2 shadow-xl">
              <div className="px-2 py-2 text-xs font-bold">Notifikasi terbaru</div>
              {["3 approval menunggu keputusan", "Stok Croissant Butter menipis", "1 transaksi menunggu sinkronisasi"].map((n, i) => <div key={n} className="flex gap-3 rounded-lg p-2 hover:bg-slate-50"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-orange" : "bg-blue-500"}`} /><span className="text-xs text-slate-600">{n}</span></div>)}
            </div>}
          </div>
          <div className="relative">
            <button className="flex items-center gap-2" onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}><span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-xs font-bold text-white">{user.name.slice(0, 1)}</span><ChevronDown size={14} className="text-slate-400" /></button>
            {profileOpen && <div className="absolute right-0 top-12 z-40 w-64 rounded-lg border bg-white p-3 shadow-xl">
              <div className="border-b pb-3"><div className="text-sm font-bold">{user.role}</div><div className="mt-1 text-xs text-slate-500">{user.email}</div></div>
              <button className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50" onClick={() => { logout(); navigate("/login"); }}><LogOut size={15} /> Logout</button>
            </div>}
          </div>
        </header>
        <main className="h-[calc(100vh-64px)] overflow-auto bg-canvas p-5"><Outlet context={{ online }} /></main>
      </section>
    </div>
  );
}

function Unauthorized() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="grid h-full min-h-[520px] place-items-center">
      <div className="max-w-lg text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-red-50 text-red-500"><ShieldCheck size={30} /></div>
        <p className="mt-5 text-sm font-bold uppercase tracking-widest text-red-500">Akses Ditolak</p>
        <h1 className="mt-2 text-3xl font-bold">Anda tidak bisa mengakses ini</h1>
        <p className="mt-3 text-sm text-slate-500">Halaman ini hanya dapat dibuka oleh role yang memiliki izin.</p>
        <button className="btn-primary mt-6" onClick={() => navigate(roleHome(user.role))}>Kembali ke Halaman Saya</button>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, note, tone }) {
  const tones = { orange: "bg-orange-50 text-orange", blue: "bg-blue-50 text-blue-600", emerald: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600" };
  return <div className="card p-4"><div className="flex items-start justify-between"><div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></div><span className={`grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}><Icon size={18} /></span></div><p className="mt-2 text-[11px] text-slate-500">{note}</p></div>;
}

function Dashboard() {
  const navigate = useNavigate();
  return <>
    <PageHeader title="Dashboard" subtitle="Ringkasan operasional hari ini" actions={<button className="btn-primary" onClick={() => navigate("/audit-log")}><ClipboardCheck size={16} /> Setujui Aksi Tertunda (7)</button>} />
    <div className="grid grid-cols-4 gap-3">
      <Kpi icon={CircleDollarSign} label="Penjualan Hari Ini" value="Rp 4.250.000" note="↑ 12,5% dari kemarin" tone="orange" />
      <Kpi icon={ReceiptText} label="Transaksi" value="128" note="Rata-rata Rp 33.203" tone="blue" />
      <Kpi icon={AlertTriangle} label="Stok Rendah" value="12" note="3 produk hampir habis" tone="amber" />
      <Kpi icon={Clock3} label="Shift Aktif" value="3" note="2 kasir • 1 operator" tone="emerald" />
    </div>
    <div className="mt-3 grid grid-cols-12 gap-3">
      <div className="card col-span-8 p-4">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold">Tren Penjualan 7 Hari</h3><p className="mt-1 text-xs text-slate-500">Total penjualan kotor per hari</p></div><span className="badge bg-emerald-50 text-emerald-700">+8,4%</span></div>
        <div className="mt-3 h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={SALES_TREND}><defs><linearGradient id="sales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#F97316" stopOpacity={0.25}/><stop offset="95%" stopColor="#F97316" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" /><XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis hide /><Tooltip formatter={(v) => formatIDR(v)} /><Area type="monotone" dataKey="sales" stroke="#F97316" strokeWidth={2} fill="url(#sales)" /></AreaChart></ResponsiveContainer></div>
      </div>
      <div className="card col-span-4 p-4"><h3 className="text-sm font-bold">Produk Terlaris</h3><p className="mt-1 text-xs text-slate-500">Berdasarkan jumlah terjual</p><div className="mt-4 space-y-4">{[["Kopi Susu Gula Aren", 76, 92], ["Nasi Ayam Sambal Matah", 54, 70], ["Americano", 48, 61], ["French Fries", 36, 48]].map(([name, sold, w]) => <div key={name}><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium">{name}</span><span className="text-slate-500">{sold}</span></div><div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-orange" style={{ width: `${w}%` }} /></div></div>)}</div></div>
      <div className="card col-span-7 p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Aktivitas Sensitif Terbaru</h3><button className="text-xs font-semibold text-orange" onClick={() => navigate("/audit-log")}>Lihat semua</button></div><div className="mt-2">{AUDITS.slice(0, 3).map((a) => <div key={a.id} className="flex items-center gap-3 border-b py-2.5 last:border-0"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-600"><History size={15}/></span><div className="min-w-0 flex-1"><div className="text-xs font-semibold">{a.action}</div><div className="truncate text-[11px] text-slate-500">{a.actor} • {a.detail}</div></div><Status value={a.status}/><span className="text-[11px] text-slate-400">{a.time}</span></div>)}</div></div>
      <div className="card col-span-5 p-4"><h3 className="text-sm font-bold">Peringatan Stok</h3><div className="mt-2">{PRODUCTS.filter(p => p.stock <= 12).map(p => <div key={p.id} className="flex items-center gap-3 border-b py-2.5 last:border-0"><span className={`grid h-8 w-8 place-items-center rounded-lg ${p.color}`}><Package size={15}/></span><div className="flex-1"><div className="text-xs font-semibold">{p.name}</div><div className="text-[11px] text-slate-500">{p.sku}</div></div><span className="text-xs font-bold text-amber-600">{p.stock} {p.unit}</span></div>)}</div></div>
    </div>
  </>;
}

function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState(USERS);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = { id: editing?.id || Date.now(), name: fd.get("name"), email: fd.get("email"), role: fd.get("role"), active: true };
    setUsers(editing ? users.map(u => u.id === editing.id ? { ...u, ...data } : u) : [...users, data]);
    setModal(false); setEditing(null); toast(editing ? "Data pengguna diperbarui" : "Pengguna baru ditambahkan");
  };
  return <>
    <PageHeader title="Pengguna & Role" subtitle="Kelola akun dan izin akses sistem" actions={<button className="btn-primary" onClick={() => setModal(true)}><Plus size={16}/> Tambah User</button>} />
    <div className="mb-3 grid grid-cols-3 gap-3">{[
      ["Admin", "Akses penuh, approval, konfigurasi", ShieldCheck, "bg-blue-50 text-blue-600"],
      ["Kasir", "Transaksi kasir dan shift sendiri", ShoppingCart, "bg-orange-50 text-orange"],
      ["Operator Inventaris", "Operasional stok dan pengajuan", Boxes, "bg-emerald-50 text-emerald-600"],
    ].map(([role, desc, Icon, color]) => <div className="card flex items-center gap-3 p-4" key={role}><span className={`grid h-10 w-10 place-items-center rounded-lg ${color}`}><Icon size={18}/></span><div><div className="text-sm font-bold">{role}</div><div className="mt-0.5 text-[11px] text-slate-500">{desc}</div></div></div>)}</div>
    <div className="card overflow-hidden"><div className="flex items-center justify-between p-4"><div><h3 className="text-sm font-bold">Daftar Pengguna</h3><p className="mt-1 text-xs text-slate-500">{users.length} akun terdaftar</p></div><div className="relative w-64"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input pl-8" placeholder="Cari pengguna..."/></div></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Pengguna</th><th>Role</th><th>Status</th><th>Terakhir aktif</th><th className="pr-4 text-right">Aksi</th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td className="table-cell"><div className="font-semibold">{u.name}</div><div className="text-[11px] text-slate-500">{u.email}</div></td><td className="table-cell">{u.role}</td><td className="table-cell"><Status value={u.active ? "Aktif" : "Nonaktif"}/></td><td className="table-cell">Hari ini, 13:42</td><td className="table-cell text-right"><button className="mr-2 rounded-md border p-2 hover:bg-slate-50" onClick={() => { setEditing(u); setModal(true); }}><Pencil size={14}/></button><button className={`rounded-md border p-2 ${u.active ? "text-red-500" : "text-emerald-600"}`} onClick={() => setUsers(users.map(x => x.id === u.id ? {...x, active: !x.active} : x))}>{u.active ? <Archive size={14}/> : <Check size={14}/>}</button></td></tr>)}</tbody></table></div>
    <Modal open={modal} title={editing ? "Edit Pengguna" : "Tambah Pengguna"} onClose={() => { setModal(false); setEditing(null); }}><form className="space-y-4" onSubmit={save}><div><label className="label">Nama lengkap</label><input name="name" required className="input" defaultValue={editing?.name}/></div><div><label className="label">Email</label><input name="email" required type="email" className="input" defaultValue={editing?.email}/></div><div><label className="label">Role</label><select name="role" className="input" defaultValue={editing?.role}><option>Admin</option><option>Kasir</option><option>Operator Inventaris</option></select></div><div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={() => setModal(false)}>Batal</button><button className="btn-primary">Simpan Pengguna</button></div></form></Modal>
  </>;
}

function ShiftPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(() => localStorage.getItem(`shift_${user.id}`) === "open");
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const handleOpen = (e) => { e.preventDefault(); localStorage.setItem(`shift_${user.id}`, "open"); setOpen(true); setModal(null); toast("Shift berhasil dibuka"); };
  const handleClose = (e) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget); const counted = fd.get("counted"); const note = fd.get("note");
    if (!counted) return setError("Kas dihitung wajib diisi.");
    if (Number(counted) !== 1850000 && !note) return setError("Catatan wajib diisi jika terdapat selisih.");
    localStorage.setItem(`shift_${user.id}`, "closed"); setOpen(false); setModal(null); toast("Shift ditutup dan dicatat di audit");
  };
  return <>
    <PageHeader title="Shift" subtitle={user.role === "Admin" ? "Pantau seluruh shift outlet" : "Kelola shift kasir Anda"} actions={<button className={open ? "btn-danger" : "btn-primary"} onClick={() => { setError(""); setModal(open ? "close" : "open"); }}>{open ? "Tutup Shift" : "Buka Shift"}</button>} />
    <div className="grid grid-cols-4 gap-3"><Kpi icon={Clock3} label="Status Shift Saya" value={open ? "Aktif" : "Belum Dibuka"} note={open ? "Dibuka hari ini, 08:02" : "Buka shift untuk mulai transaksi"} tone={open ? "emerald" : "amber"}/><Kpi icon={Wallet} label="Kas Awal" value={open ? "Rp 500.000" : "—"} note="Modal tunai awal" tone="blue"/><Kpi icon={TrendingUp} label="Kas Diharapkan" value={open ? "Rp 1.850.000" : "—"} note="Berdasarkan transaksi tunai" tone="orange"/><Kpi icon={ReceiptText} label="Transaksi Shift" value={open ? "46" : "0"} note="Total Rp 1.925.000" tone="blue"/></div>
    <div className="card mt-3 overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">{user.role === "Admin" ? "Shift Hari Ini" : "Riwayat Shift Saya"}</h3></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Kasir</th><th>Waktu</th><th>Kas Awal</th><th>Kas Diharapkan</th><th>Kas Dihitung</th><th>Selisih</th><th>Status</th></tr></thead><tbody>{[["Raka Saputra","08:02 – Sekarang",500000,1850000,"—","—","Aktif"],["Nisa Rahma","07:58 – 13:05",500000,2125000,2110000,"-Rp 15.000","Menunggu"],["Bayu Aji","08:10 – Sekarang",400000,1640000,"—","—","Aktif"]].filter(row => user.role === "Admin" || row[0] === user.name).map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j} className="table-cell">{j === 6 ? <Status value={c}/> : typeof c === "number" ? formatIDR(c) : c}</td>)}</tr>)}</tbody></table></div>
    <Modal open={modal === "open"} title="Buka Shift" onClose={() => setModal(null)}><form onSubmit={handleOpen}><div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">Pastikan kas awal sesuai dengan uang tunai di laci kasir.</div><div className="mt-4"><label className="label">Kas awal</label><input name="cash" type="number" required defaultValue="500000" className="input"/></div><div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Batal</button><button className="btn-primary">Buka Shift</button></div></form></Modal>
    <Modal open={modal === "close"} title="Tutup Shift" onClose={() => setModal(null)}><form onSubmit={handleClose}><div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs"><div><span className="text-slate-500">Kas diharapkan</span><div className="mt-1 font-bold">{formatIDR(1850000)}</div></div><div><span className="text-slate-500">Transaksi</span><div className="mt-1 font-bold">46 transaksi</div></div></div><div className="mt-4"><label className="label">Kas dihitung</label><input name="counted" type="number" className="input" onChange={()=>setError("")}/></div><div className="mt-4"><label className="label">Catatan selisih</label><textarea name="note" rows="3" className="input h-auto py-2" placeholder="Wajib jika terdapat selisih..."/></div>{error&&<p className="mt-3 text-xs font-semibold text-red-500">{error}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Batal</button><button className="btn-danger">Tutup Shift</button></div></form></Modal>
  </>;
}

function TransactionsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [selected, setSelected] = useState(null);
  const [refund, setRefund] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const data = user.role === "Kasir" ? TRANSACTIONS.filter(t => t.cashier === user.name) : TRANSACTIONS;
  const sync = () => { setSyncing(true); setTimeout(() => { setSyncing(false); toast("Sinkronisasi berhasil, tidak ada duplikasi"); }, 1100); };
  return <>
    <PageHeader title="Transaksi" subtitle={user.role === "Admin" ? "Riwayat seluruh transaksi outlet" : "Riwayat transaksi milik Anda"} actions={<><button className="btn-secondary" onClick={sync} disabled={syncing}><RefreshCw size={15} className={syncing?"animate-spin":""}/>{syncing?"Menyinkronkan...":"Sinkronisasi"}</button>{user.role === "Kasir"&&<NavLink to="/transaksi/kasir" className="btn-primary"><Plus size={15}/> Transaksi Baru</NavLink>}</>} />
    <div className="grid grid-cols-4 gap-3"><Kpi icon={ReceiptText} label="Total Transaksi" value="128" note="Hari ini" tone="blue"/><Kpi icon={CircleDollarSign} label="Nilai Transaksi" value="Rp 4.250.000" note="Sebelum refund" tone="orange"/><Kpi icon={RefreshCw} label="Tertunda Sinkronisasi" value="1" note="ID lokal tersimpan aman" tone="amber"/><Kpi icon={XCircle} label="Refund" value="2" note="Rp 123.000" tone="emerald"/></div>
    <div className="card mt-3 overflow-hidden"><div className="flex items-center gap-3 p-4"><div className="relative max-w-sm flex-1"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input pl-8" placeholder="Cari invoice atau kasir..."/></div><select className="input w-44"><option>Semua status</option><option>Berhasil</option><option>Refund</option></select><select className="input w-44"><option>Hari ini</option><option>7 hari terakhir</option></select></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Invoice</th><th>Waktu</th><th>Kasir</th><th>Metode</th><th>Total</th><th>Status</th><th className="pr-4 text-right">Aksi</th></tr></thead><tbody>{data.map(t=><tr key={t.invoice}><td className="table-cell font-semibold">{t.invoice}</td><td className="table-cell">{t.time}</td><td className="table-cell">{t.cashier}</td><td className="table-cell">{t.method}</td><td className="table-cell font-semibold">{formatIDR(t.total)}</td><td className="table-cell"><Status value={t.status}/></td><td className="table-cell text-right"><button className="btn-secondary h-8 px-2" onClick={()=>setSelected(t)}><Eye size={14}/> Detail</button></td></tr>)}</tbody></table></div>
    <Drawer open={!!selected} title="Detail Transaksi" onClose={()=>setSelected(null)}>{selected&&<><div className="rounded-lg bg-slate-50 p-4"><div className="flex justify-between"><div><div className="text-[11px] text-slate-500">Nomor invoice</div><div className="mt-1 text-sm font-bold">{selected.invoice}</div></div><Status value={selected.status}/></div><div className="mt-4 grid grid-cols-2 gap-3 text-xs"><div><span className="text-slate-500">Kasir</span><div className="mt-1 font-semibold">{selected.cashier}</div></div><div><span className="text-slate-500">Pembayaran</span><div className="mt-1 font-semibold">{selected.method}</div></div></div></div><div className="mt-5"><h4 className="text-xs font-bold">Item transaksi</h4>{[["Kopi Susu Gula Aren",2,22000],["Croissant Butter",1,20000]].map(x=><div className="flex justify-between border-b py-3 text-xs" key={x[0]}><div><div className="font-semibold">{x[0]}</div><div className="mt-1 text-slate-500">{x[1]} × {formatIDR(x[2])}</div></div><span className="font-semibold">{formatIDR(x[1]*x[2])}</span></div>)}</div><div className="mt-4 flex justify-between text-sm font-bold"><span>Total</span><span>{formatIDR(selected.total)}</span></div><div className="mt-6 grid grid-cols-2 gap-2"><button className="btn-secondary" onClick={()=>setReceipt(true)}><Printer size={15}/> Cetak Struk</button><button className="btn-danger" disabled={selected.status==="Refund"} onClick={()=>setRefund(true)}><RefreshCw size={15}/> Refund</button></div></>}</Drawer>
    <Modal open={refund} title="Ajukan Refund" onClose={()=>setRefund(false)}><div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">Refund merupakan aksi sensitif dan memerlukan approval Admin.</div><div className="mt-4"><label className="label">Alasan refund</label><textarea className="input h-auto py-2" rows="3" placeholder="Jelaskan alasan refund..."/></div><div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={()=>setRefund(false)}>Batal</button><button className="btn-danger" onClick={()=>{setRefund(false);toast("Refund diajukan untuk approval Admin");}}>Ajukan Refund</button></div></Modal>
    <ReceiptModal open={receipt} transaction={selected} onClose={()=>setReceipt(false)}/>
  </>;
}

function ReceiptModal({ open, transaction, onClose }) {
  const toast = useToast();
  return <Modal open={open} title="Struk Transaksi" onClose={onClose} width="max-w-sm"><div className="mx-auto max-w-xs text-center"><div className="text-lg font-bold">▣ POS Kasir</div><div className="mt-1 text-[11px] text-slate-500">Outlet Utama • Jakarta</div><div className="my-4 border-t border-dashed"/><div className="flex justify-between text-[11px]"><span>{transaction?.invoice}</span><span>{transaction?.time}</span></div><div className="my-3 border-t border-dashed"/>{[["Kopi Susu Gula Aren",2,44000],["Croissant Butter",1,20000]].map(x=><div key={x[0]} className="mb-2 flex justify-between text-xs"><span className="text-left">{x[0]}<small className="block text-slate-400">{x[1]} item</small></span><b>{formatIDR(x[2])}</b></div>)}<div className="my-3 border-t border-dashed"/><div className="flex justify-between text-sm font-bold"><span>TOTAL</span><span>{formatIDR(transaction?.total||64000)}</span></div><p className="mt-5 text-[11px] text-slate-500">Terima kasih telah berbelanja</p></div><button className="btn-primary mt-5 w-full" onClick={()=>toast("Struk siap dicetak")}><Printer size={15}/> Cetak Struk</button></Modal>;
}

function CashierPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState("");
  const [payment, setPayment] = useState("Tunai");
  const [cash, setCash] = useState("");
  const [manual, setManual] = useState(false);
  const [manualTotal, setManualTotal] = useState("");
  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hold, setHold] = useState(() => { try{return JSON.parse(localStorage.getItem("pos_hold"))||[];}catch{return [];} });
  const [cancel, setCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [online, setOnline] = useState(() => localStorage.getItem("pos_offline") !== "1");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("idle");
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  useEffect(()=>{const fn=()=>setOnline(localStorage.getItem("pos_offline")!=="1");window.addEventListener("pos-connectivity",fn);return()=>window.removeEventListener("pos-connectivity",fn)},[]);
  useEffect(()=>{
    if(cameraOpen&&cameraStatus==="active"&&videoRef.current&&streamRef.current){
      videoRef.current.srcObject=streamRef.current;
      videoRef.current.play().catch(()=>{});
    }
  },[cameraOpen,cameraStatus]);
  useEffect(()=>()=>streamRef.current?.getTracks().forEach(track=>track.stop()),[]);
  const shiftOpen = user.role === "Admin" || localStorage.getItem(`shift_${user.id}`) === "open";
  const add = (p) => setCart(c => c.some(x=>x.id===p.id) ? c.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x) : [...c,{...p,qty:1}]);
  const qty = (id, d) => setCart(c => c.map(x=>x.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0));
  const subtotal = cart.reduce((s,p)=>s+p.price*p.qty,0);
  const discount = subtotal >= 100000 ? Math.round(subtotal*.05) : 0;
  const tax = Math.round((subtotal-discount)*.11);
  const systemTotal = subtotal-discount+tax;
  const finalTotal = manual ? Number(manualTotal||0) : systemTotal;
  const validate = () => {
    if (!shiftOpen) return "Buka shift sebelum memulai transaksi.";
    if (!cart.length) return "Keranjang masih kosong.";
    if (manual && !reason.trim()) return "Alasan penyesuaian total wajib diisi.";
    if (payment === "Tunai" && Number(cash) < finalTotal) return "Pembayaran kurang";
    return "";
  };
  const pay = () => {
    const error = validate(); if(error) return toast(error,"danger");
    setProcessing(true);
    const key = crypto.randomUUID(); localStorage.setItem("pos_last_idempotency",key);
    setTimeout(()=>{setProcessing(false);setSuccess(true);if(!online)localStorage.setItem("pos_pending",JSON.stringify([{id:"LOCAL-2026-07-00002",key,total:finalTotal}]));},1200);
  };
  const holdCart = () => { if(!cart.length)return toast("Keranjang masih kosong","danger");localStorage.setItem("pos_hold",JSON.stringify(cart));setHold(cart);setCart([]);toast("Keranjang disimpan sementara"); };
  const resume = () => { setCart(hold);setHold([]);localStorage.removeItem("pos_hold");toast("Keranjang dilanjutkan"); };
  const confirmCancel = () => { if(!cancelReason.trim())return toast("Alasan pembatalan wajib diisi","danger");setCart([]);setCancel(false);setCancelReason("");toast("Keranjang dibatalkan dan dicatat di audit"); };
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track=>track.stop());
    streamRef.current=null;
    setCameraOpen(false);
    setCameraStatus("idle");
    setCameraError("");
  };
  const openCamera = async () => {
    setCameraOpen(true);
    setCameraStatus("requesting");
    setCameraError("");
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error("unsupported");
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
      streamRef.current=stream;
      setCameraStatus("active");
    }catch(error){
      setCameraStatus("error");
      setCameraError(error?.name==="NotAllowedError"?"Izin kamera ditolak. Aktifkan izin kamera pada browser lalu coba lagi.":"Kamera tidak tersedia atau sedang digunakan aplikasi lain.");
    }
  };
  const simulateBarcode = () => {
    const product=PRODUCTS[0];
    setQuery(product.sku);
    add(product);
    stopCamera();
    toast(`${product.name} berhasil dipindai dan masuk keranjang`);
  };
  return <div className="-m-5 flex h-[calc(100vh-64px)] overflow-hidden">
    <section className="flex min-w-0 flex-1 flex-col border-r bg-canvas p-4">
      <div className="mb-3 flex items-start justify-between"><div><h1 className="page-title">Kasir</h1><p className="page-subtitle">Pilih produk atau scan barcode</p></div><span className={`badge ${shiftOpen?"bg-emerald-50 text-emerald-700":"bg-red-50 text-red-600"}`}>{shiftOpen?"Shift Aktif":"Shift Belum Dibuka"}</span></div>
      {!shiftOpen&&<div className="mb-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700"><span><b>Transaksi dinonaktifkan.</b> Anda harus membuka shift terlebih dahulu.</span><NavLink to="/shift" className="font-bold underline">Buka shift</NavLink></div>}
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1"><Search size={17} className="absolute left-3 top-3 text-slate-400"/><input className="input h-11 pl-10" placeholder="Cari nama produk, SKU, atau scan barcode..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <button className="btn-secondary h-11 shrink-0 border-orange text-orange hover:bg-orange-50" onClick={openCamera}><ScanBarcode size={18}/> Scan Barcode</button>
      </div>
      <div className="mb-3 flex gap-2"><button className="badge bg-navy px-3 py-2 text-white">Semua</button><button className="badge border bg-white px-3 py-2 text-slate-600">Minuman</button><button className="badge border bg-white px-3 py-2 text-slate-600">Makanan</button></div>
      <div className="grid flex-1 grid-cols-4 content-start gap-2 overflow-auto pr-1">{PRODUCTS.filter(p=>p.name.toLowerCase().includes(query.toLowerCase())||p.sku.toLowerCase().includes(query.toLowerCase())).map(p=><button key={p.id} onClick={()=>add(p)} className="card min-h-32 p-3 text-left hover:border-orange hover:shadow-md"><span className={`grid h-9 w-9 place-items-center rounded-lg ${p.color}`}><Package size={17}/></span><div className="mt-3 line-clamp-2 text-xs font-bold">{p.name}</div><div className="mt-1 text-[10px] text-slate-400">{p.sku} • Stok {p.stock}</div><div className="mt-2 text-xs font-bold text-orange">{formatIDR(p.price)}</div></button>)}</div>
    </section>
    <aside className="flex w-[390px] shrink-0 flex-col bg-white">
      <div className="flex items-center justify-between border-b px-4 py-3"><div><h2 className="text-sm font-bold">Keranjang</h2><p className="text-[11px] text-slate-500">{cart.reduce((s,x)=>s+x.qty,0)} item</p></div><div className="flex gap-1"><button title="Hold keranjang" className="rounded-lg border p-2 text-slate-500 hover:bg-slate-50" onClick={holdCart}><Archive size={15}/></button><button title="Resume keranjang" disabled={!hold.length} className="rounded-lg border p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-30" onClick={resume}><History size={15}/></button><button title="Batalkan keranjang" disabled={!cart.length} className="rounded-lg border p-2 text-red-500 hover:bg-red-50 disabled:opacity-30" onClick={()=>setCancel(true)}><Trash2 size={15}/></button></div></div>
      <div className="min-h-0 flex-1 overflow-auto p-4">{!cart.length?<div className="grid h-full place-items-center text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400"><ShoppingCart size={22}/></span><p className="mt-3 text-sm font-semibold">Keranjang kosong</p><p className="mt-1 text-xs text-slate-400">Klik produk untuk menambahkan</p></div></div>:<div className="space-y-3">{cart.map(p=><div key={p.id} className="rounded-lg border p-3"><div className="flex justify-between gap-2"><div><div className="text-xs font-bold">{p.name}</div><div className="mt-1 text-[11px] text-slate-500">{formatIDR(p.price)}</div></div><button className="text-slate-400 hover:text-red-500" onClick={()=>setCart(c=>c.filter(x=>x.id!==p.id))}><X size={15}/></button></div><div className="mt-3 flex items-center justify-between"><div className="flex items-center rounded-lg border"><button className="p-1.5" onClick={()=>qty(p.id,-1)}><Minus size={13}/></button><span className="w-8 text-center text-xs font-bold">{p.qty}</span><button className="p-1.5" onClick={()=>qty(p.id,1)}><Plus size={13}/></button></div><span className="text-xs font-bold">{formatIDR(p.price*p.qty)}</span></div></div>)}</div>}</div>
      <div className="border-t bg-slate-50 p-4">
        <div className="space-y-1.5 text-xs"><div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{formatIDR(subtotal)}</span></div><div className="flex justify-between text-emerald-600"><span>Diskon Otomatis</span><span>-{formatIDR(discount)}</span></div><div className="flex justify-between text-slate-500"><span>Pajak Otomatis (11%)</span><span>{formatIDR(tax)}</span></div><div className="flex justify-between border-t pt-2 text-sm font-bold"><span>Total Sistem</span><span>{formatIDR(systemTotal)}</span></div></div>
        <label className="mt-3 flex items-center justify-between rounded-lg border bg-white p-2.5 text-xs font-semibold"><span>Input Total Manual</span><input type="checkbox" className="accent-orange" checked={manual} onChange={e=>setManual(e.target.checked)}/></label>
        {manual&&<div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3"><div className="grid grid-cols-2 gap-2"><div><label className="label">Total manual</label><input type="number" className="input" value={manualTotal} onChange={e=>setManualTotal(e.target.value)}/></div><div><label className="label">Selisih</label><div className="input flex items-center bg-white">{formatIDR(Number(manualTotal||0)-systemTotal)}</div></div></div><div className="mt-2"><label className="label">Alasan penyesuaian *</label><input className="input" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Wajib diisi"/></div><Status value="Menunggu Admin"/></div>}
        <div className="mt-3 grid grid-cols-3 gap-2">{["Tunai","QRIS Manual","Transfer Manual"].map(m=><button key={m} onClick={()=>setPayment(m)} className={`rounded-lg border p-2 text-[10px] font-semibold ${payment===m?"border-orange bg-orange-50 text-orange":"bg-white text-slate-600"}`}>{m}</button>)}</div>
        {payment==="Tunai"&&<div className="mt-2"><label className="label">Uang Diterima</label><input type="number" className="input" placeholder="0" value={cash} onChange={e=>setCash(e.target.value)}/>{Number(cash)>0&&<div className={`mt-1.5 text-right text-xs font-semibold ${Number(cash)<finalTotal?"text-red-500":"text-emerald-600"}`}>{Number(cash)<finalTotal?"Pembayaran kurang":`Kembalian ${formatIDR(Number(cash)-finalTotal)}`}</div>}</div>}
        <button className="btn-primary mt-3 h-11 w-full" disabled={processing||!shiftOpen} onClick={pay}>{processing?<><RefreshCw size={16} className="animate-spin"/>Memproses...</>:<><CreditCard size={17}/>Bayar Sekarang • {formatIDR(finalTotal)}</>}</button>
      </div>
    </aside>
    <Modal open={success} title="Transaksi Berhasil" onClose={()=>setSuccess(false)} width="max-w-sm"><div className="text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={32}/></span><h3 className="mt-4 text-lg font-bold">Transaksi Berhasil</h3><p className="mt-1 text-xs text-slate-500">{online?"Pembayaran berhasil dicatat":"Transaksi tersimpan lokal dan menunggu sinkronisasi"}</p><div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm font-bold">{online?"INV-2026-0709-0129":"LOCAL-2026-07-00002"}</div><div className="mt-5 grid grid-cols-2 gap-2"><button className="btn-secondary" onClick={()=>toast("Struk siap dicetak")}><Printer size={15}/> Cetak Struk</button><button className="btn-primary" onClick={()=>{setCart([]);setCash("");setSuccess(false)}}>Transaksi Baru</button></div></div></Modal>
    <Modal open={cancel} title="Batalkan Keranjang" onClose={()=>setCancel(false)}><p className="text-xs text-slate-500">Pembatalan keranjang akan dicatat sebagai aktivitas sensitif.</p><div className="mt-4"><label className="label">Alasan pembatalan *</label><textarea className="input h-auto py-2" rows="3" value={cancelReason} onChange={e=>setCancelReason(e.target.value)} placeholder="Masukkan alasan..."/></div><div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={()=>setCancel(false)}>Kembali</button><button className="btn-danger" onClick={confirmCancel}>Batalkan Keranjang</button></div></Modal>
    <Modal open={cameraOpen} title="Scan Barcode Produk" onClose={stopCamera} width="max-w-xl">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-950">
        {cameraStatus==="active"&&<video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover"/>}
        {cameraStatus==="active"&&<><div className="pointer-events-none absolute inset-x-[14%] top-1/2 h-px -translate-y-1/2 bg-red-500 shadow-[0_0_10px_#ef4444]"/><div className="pointer-events-none absolute inset-[14%] rounded-lg border-2 border-white/80"/></>}
        {cameraStatus==="requesting"&&<div className="absolute inset-0 grid place-items-center text-center text-white"><div><RefreshCw size={28} className="mx-auto animate-spin text-orange"/><p className="mt-3 text-sm font-semibold">Meminta akses kamera...</p><p className="mt-1 text-xs text-slate-400">Izinkan kamera pada dialog browser</p></div></div>}
        {cameraStatus==="error"&&<div className="absolute inset-0 grid place-items-center p-8 text-center text-white"><div><ScanBarcode size={34} className="mx-auto text-slate-500"/><p className="mt-3 text-sm font-semibold">Kamera belum dapat digunakan</p><p className="mt-2 text-xs leading-5 text-slate-400">{cameraError}</p></div></div>}
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700"><ScanBarcode size={20} className="shrink-0"/><span>Arahkan barcode ke dalam bingkai. Untuk prototype desktop tanpa barcode fisik, gunakan tombol simulasi.</span></div>
      <div className="mt-4 flex justify-end gap-2">
        {cameraStatus==="error"&&<button className="btn-secondary" onClick={openCamera}><RefreshCw size={15}/> Coba Lagi</button>}
        <button className="btn-primary" onClick={simulateBarcode}><ScanBarcode size={16}/> Simulasikan Barcode Produk</button>
      </div>
    </Modal>
  </div>;
}

function ReportsPage() {
  const toast = useToast();
  const paymentData=[{name:"Tunai",value:48,color:"#F97316"},{name:"QRIS",value:36,color:"#2563EB"},{name:"Transfer",value:16,color:"#10B981"}];
  const exportCsv=()=>{const csv="Metrik,Nilai\nPenjualan Kotor,4425000\nPenjualan Bersih,4250000\nPajak,421000\nRefund,175000";const blob=new Blob([csv],{type:"text/csv"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="laporan-pos-kasir.csv";a.click();toast("Laporan CSV berhasil diekspor");};
  return <><PageHeader title="Laporan" subtitle="Analisis penjualan dan operasional outlet" actions={<><select className="input w-44"><option>Hari ini</option><option>7 hari terakhir</option><option>Bulan ini</option></select><button className="btn-primary" onClick={exportCsv}><Download size={15}/> Ekspor CSV</button></>}/>
    <div className="grid grid-cols-4 gap-3"><Kpi icon={TrendingUp} label="Penjualan Kotor" value="Rp 4.425.000" note="+9,2% dari kemarin" tone="orange"/><Kpi icon={CircleDollarSign} label="Penjualan Bersih" value="Rp 4.250.000" note="Setelah refund" tone="emerald"/><Kpi icon={FileText} label="Pajak Tercatat" value="Rp 421.000" note="Tarif otomatis 11%" tone="blue"/><Kpi icon={RefreshCw} label="Refund" value="Rp 175.000" note="2 transaksi" tone="amber"/></div>
    <div className="mt-3 grid grid-cols-12 gap-3"><div className="card col-span-8 p-4"><h3 className="text-sm font-bold">Penjualan 7 Hari</h3><div className="mt-3 h-56"><ResponsiveContainer><BarChart data={SALES_TREND}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tick={{fontSize:11}} axisLine={false}/><YAxis hide/><Tooltip formatter={v=>formatIDR(v)}/><Bar dataKey="sales" fill="#F97316" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></div><div className="card col-span-4 p-4"><h3 className="text-sm font-bold">Metode Pembayaran</h3><div className="h-40"><ResponsiveContainer><PieChart><Pie data={paymentData} dataKey="value" innerRadius={48} outerRadius={68} paddingAngle={3}>{paymentData.map(x=><Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div><div className="flex justify-center gap-4">{paymentData.map(x=><span key={x.name} className="text-[10px] text-slate-500"><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{background:x.color}}/>{x.name} {x.value}%</span>)}</div></div>
      <div className="card col-span-6 p-4"><h3 className="text-sm font-bold">Produk Terlaris</h3><div className="mt-3 space-y-3">{PRODUCTS.slice(0,4).map((p,i)=><div key={p.id} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-md bg-slate-100 text-xs font-bold">{i+1}</span><span className="flex-1 text-xs font-semibold">{p.name}</span><span className="text-xs text-slate-500">{76-i*11} terjual</span><b className="w-24 text-right text-xs">{formatIDR((76-i*11)*p.price)}</b></div>)}</div></div>
      <div className="card col-span-6 p-4"><h3 className="text-sm font-bold">Ringkasan Shift & Audit</h3><div className="mt-3 grid grid-cols-3 divide-x rounded-lg bg-slate-50 p-4 text-center"><div><div className="text-lg font-bold">5</div><div className="text-[10px] text-slate-500">Shift selesai</div></div><div><div className="text-lg font-bold text-amber-600">2</div><div className="text-[10px] text-slate-500">Ada selisih</div></div><div><div className="text-lg font-bold text-red-500">7</div><div className="text-[10px] text-slate-500">Butuh approval</div></div></div><div className="mt-3 flex items-center justify-between text-xs"><span className="text-slate-500">Total selisih shift</span><b className="text-red-500">-Rp 27.000</b></div></div>
    </div></>;
}

function InventoryPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin=user.role==="Admin";
  const tabs=["Ringkasan","Produk","Kategori","Penerimaan Stok","Penyesuaian Stok","Pergerakan Stok","Riwayat Pengajuan"];
  const [tab,setTab]=useState("Ringkasan");
  const [products,setProducts]=useState(PRODUCTS);
  const [formModal,setFormModal]=useState(null);
  const [unauthorized,setUnauthorized]=useState(false);
  const switchTab=(name)=>{if(!isAdmin&&["Produk","Kategori"].includes(name)){setUnauthorized(true);return;}setTab(name)};
  return <><PageHeader title="Inventaris" subtitle={isAdmin?"Kelola produk, kategori, dan pergerakan stok":"Operasional dan pengajuan stok"}/>
    <div className="mb-3 flex overflow-x-auto border-b">{tabs.map(t=><button key={t} onClick={()=>switchTab(t)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold ${tab===t?"border-orange text-orange":"border-transparent text-slate-500 hover:text-slate-800"}`}>{t}{!isAdmin&&["Produk","Kategori"].includes(t)&&<ShieldCheck size={11} className="ml-1 inline"/>}</button>)}</div>
    {tab==="Ringkasan"&&<InventorySummary products={products}/>}
    {tab==="Produk"&&<ProductsTab products={products} setProducts={setProducts} toast={toast}/>}
    {tab==="Kategori"&&<CategoriesTab toast={toast}/>}
    {tab==="Penerimaan Stok"&&<StockReceipt products={products} setProducts={setProducts} toast={toast}/>}
    {tab==="Penyesuaian Stok"&&<StockAdjustment products={products} isAdmin={isAdmin} toast={toast}/>}
    {tab==="Pergerakan Stok"&&<StockMovements/>}
    {tab==="Riwayat Pengajuan"&&<SubmissionHistory isAdmin={isAdmin} toast={toast}/>}
    <Modal open={unauthorized} title="Akses Ditolak" onClose={()=>setUnauthorized(false)} width="max-w-md"><div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-500"><ShieldCheck size={23}/></span><h3 className="mt-4 text-lg font-bold">Anda tidak bisa mengakses ini</h3><p className="mt-2 text-xs text-slate-500">Tab Produk dan Kategori hanya dapat dikelola oleh Admin.</p><button className="btn-primary mt-5" onClick={()=>setUnauthorized(false)}>Kembali ke Ringkasan</button></div></Modal>
  </>;
}

function InventorySummary({products}) {
  return <><div className="grid grid-cols-4 gap-3"><Kpi icon={Package} label="Total Produk Aktif" value="64" note="2 diarsipkan" tone="blue"/><Kpi icon={Boxes} label="Nilai Persediaan" value="Rp 18.420.000" note="Harga modal estimasi" tone="orange"/><Kpi icon={AlertTriangle} label="Stok Rendah" value="12" note="Perlu segera dipesan" tone="amber"/><Kpi icon={ArrowDownToLine} label="Stok Masuk Hari Ini" value="86" note="5 penerimaan stok" tone="emerald"/></div><div className="mt-3 grid grid-cols-2 gap-3"><div className="card p-4"><h3 className="text-sm font-bold">Produk Stok Rendah</h3><div className="mt-2">{products.filter(p=>p.stock<=12).map(p=><div key={p.id} className="flex items-center gap-3 border-b py-3 last:border-0"><span className={`grid h-8 w-8 place-items-center rounded-lg ${p.color}`}><Package size={15}/></span><div className="flex-1"><div className="text-xs font-semibold">{p.name}</div><div className="text-[10px] text-slate-400">{p.sku}</div></div><div className="text-right"><div className="text-xs font-bold text-amber-600">{p.stock} {p.unit}</div><div className="text-[10px] text-slate-400">Min. 10</div></div></div>)}</div></div><div className="card p-4"><h3 className="text-sm font-bold">Aktivitas Stok Terbaru</h3><div className="mt-2">{[["Penerimaan","Kopi Susu Gula Aren","+24","Dina • 13:12"],["Penyesuaian","Croissant Butter","-2","Dina • 12:48"],["Penjualan","Matcha Latte","-1","Sistem • 12:42"],["Penerimaan","Mineral Water","+48","Alya • 10:30"]].map(x=><div key={x.join()} className="flex items-center gap-3 border-b py-3 last:border-0"><span className={`grid h-8 w-8 place-items-center rounded-lg ${x[2].startsWith("+")?"bg-emerald-50 text-emerald-600":"bg-red-50 text-red-500"}`}>{x[2].startsWith("+")?<ArrowDownToLine size={14}/>:<ArrowDownToLine size={14} className="rotate-180"/>}</span><div className="flex-1"><div className="text-xs font-semibold">{x[1]}</div><div className="text-[10px] text-slate-400">{x[0]} • {x[3]}</div></div><b className={`text-xs ${x[2].startsWith("+")?"text-emerald-600":"text-red-500"}`}>{x[2]}</b></div>)}</div></div></div></>;
}

function ProductsTab({products,setProducts,toast}) {
  const [modal,setModal]=useState(null);
  const save=(e)=>{e.preventDefault();const fd=new FormData(e.currentTarget);const p={id:modal?.id||Date.now(),name:fd.get("name"),sku:fd.get("sku"),category:fd.get("category"),unit:fd.get("unit"),price:Number(fd.get("price")),stock:Number(fd.get("stock")),color:"bg-blue-100 text-blue-700"};setProducts(modal?.id?products.map(x=>x.id===modal.id?p:x):[...products,p]);setModal(null);toast("Produk disimpan dan perubahan dicatat di audit")};
  return <><div className="card overflow-hidden"><div className="flex items-center justify-between p-4"><div><h3 className="text-sm font-bold">Manajemen Produk</h3><p className="mt-1 text-xs text-slate-500">{products.length} produk aktif</p></div><button className="btn-primary" onClick={()=>setModal({})}><Plus size={15}/>Tambah Produk</button></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Produk</th><th>Kategori</th><th>Unit</th><th>Harga</th><th>Stok</th><th>Status</th><th className="pr-4 text-right">Aksi</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td className="table-cell"><div className="font-semibold">{p.name}</div><div className="text-[10px] text-slate-400">{p.sku}</div></td><td className="table-cell">{p.category}</td><td className="table-cell">{p.unit}</td><td className="table-cell font-semibold">{formatIDR(p.price)}</td><td className="table-cell">{p.stock}</td><td className="table-cell"><Status value="Aktif"/></td><td className="table-cell text-right"><button className="mr-2 rounded-md border p-2" onClick={()=>setModal(p)}><Pencil size={14}/></button><button className="rounded-md border p-2 text-red-500" onClick={()=>{setProducts(products.filter(x=>x.id!==p.id));toast("Produk diarsipkan")}}><Archive size={14}/></button></td></tr>)}</tbody></table></div><Modal open={!!modal} title={modal?.id?"Edit Produk":"Tambah Produk"} onClose={()=>setModal(null)}><form onSubmit={save} className="grid grid-cols-2 gap-4"><div className="col-span-2"><label className="label">Nama produk</label><input name="name" required className="input" defaultValue={modal?.name}/></div><div><label className="label">SKU / Barcode</label><input name="sku" required className="input" defaultValue={modal?.sku}/></div><div><label className="label">Kategori</label><select name="category" className="input" defaultValue={modal?.category}><option>Minuman</option><option>Makanan</option></select></div><div><label className="label">Unit</label><input name="unit" className="input" defaultValue={modal?.unit||"Pcs"}/></div><div><label className="label">Harga</label><input name="price" type="number" className="input" defaultValue={modal?.price}/></div><div><label className="label">Stok awal</label><input name="stock" type="number" className="input" defaultValue={modal?.stock||0}/></div><div className="col-span-2 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Batal</button><button className="btn-primary">Simpan Produk</button></div></form></Modal></>;
}

function CategoriesTab({toast}) {
  const [cats,setCats]=useState([{name:"Minuman",count:31,active:true},{name:"Makanan",count:28,active:true},{name:"Merchandise",count:5,active:true}]);
  const [name,setName]=useState("");
  return <div className="grid grid-cols-12 gap-3"><div className="card col-span-8 overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">Daftar Kategori</h3></div>{cats.map((c,i)=><div key={c.name} className="flex items-center gap-3 border-t p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600"><SlidersHorizontal size={16}/></span><div className="flex-1"><div className="text-xs font-bold">{c.name}</div><div className="mt-1 text-[10px] text-slate-500">{c.count} produk</div></div><Status value={c.active?"Aktif":"Nonaktif"}/><button className="rounded-md border p-2" onClick={()=>{setCats(cats.map((x,j)=>j===i?{...x,active:!x.active}:x));toast("Status kategori diperbarui")}}>{c.active?<X size={14}/>:<Check size={14}/>}</button></div>)}</div><div className="card col-span-4 p-4"><h3 className="text-sm font-bold">Tambah Kategori</h3><div className="mt-4"><label className="label">Nama kategori</label><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Contoh: Paket Hemat"/></div><button className="btn-primary mt-4 w-full" onClick={()=>{if(!name)return;setCats([...cats,{name,count:0,active:true}]);setName("");toast("Kategori ditambahkan")}}><Plus size={15}/>Tambah Kategori</button></div></div>;
}

function StockReceipt({products,setProducts,toast}) {
  const [history,setHistory]=useState([["RCV-240709-05","Mineral Water",48,"PT Sumber Sehat","13:12"],["RCV-240709-04","Kopi Susu Gula Aren",24,"Gudang Pusat","10:30"]]);
  const submit=e=>{e.preventDefault();const fd=new FormData(e.currentTarget),id=Number(fd.get("product")),amount=Number(fd.get("amount")),p=products.find(x=>x.id===id);setProducts(products.map(x=>x.id===id?{...x,stock:x.stock+amount}:x));setHistory([[`RCV-240709-0${history.length+6}`,p.name,amount,fd.get("supplier"),"Baru saja"],...history]);e.currentTarget.reset();toast("Penerimaan disimpan, stok dan audit diperbarui")};
  return <div className="grid grid-cols-12 gap-3"><form onSubmit={submit} className="card col-span-4 p-4"><h3 className="text-sm font-bold">Penerimaan Stok Baru</h3><div className="mt-4 space-y-4"><div><label className="label">Produk</label><select name="product" className="input">{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="label">Jumlah masuk</label><input name="amount" required min="1" type="number" className="input"/></div><div><label className="label">Supplier / sumber</label><input name="supplier" required className="input"/></div><div><label className="label">Catatan</label><textarea name="note" className="input h-auto py-2" rows="3"/></div><button className="btn-primary w-full"><ArrowDownToLine size={15}/>Simpan Penerimaan</button></div></form><div className="card col-span-8 overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">Penerimaan Terbaru</h3></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Produk</th><th>Jumlah</th><th>Sumber</th><th>Waktu</th></tr></thead><tbody>{history.map(r=><tr key={r[0]}>{r.map((x,i)=><td className={`table-cell ${i===2?"font-bold text-emerald-600":""}`} key={i}>{i===2?`+${x}`:x}</td>)}</tr>)}</tbody></table></div></div>;
}

function StockAdjustment({products,isAdmin,toast}) {
  const [system,setSystem]=useState(products[0].stock),[physical,setPhysical]=useState(""),[reason,setReason]=useState("");
  const diff=Number(physical||system)-system;
  const submit=()=>{if(!reason.trim())return toast("Alasan penyesuaian stok wajib diisi","danger");toast(isAdmin?"Penyesuaian disetujui dan stok diperbarui":"Pengajuan dikirim dengan status Menunggu Admin");setPhysical("");setReason("")};
  return <div className="grid grid-cols-12 gap-3"><div className="card col-span-5 p-4"><h3 className="text-sm font-bold">Penyesuaian Stok</h3><div className="mt-4 space-y-4"><div><label className="label">Produk</label><select className="input" onChange={e=>setSystem(products.find(p=>p.id===Number(e.target.value)).stock)}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="grid grid-cols-3 gap-2"><div><label className="label">Stok sistem</label><div className="input flex items-center bg-slate-50">{system}</div></div><div><label className="label">Stok fisik</label><input type="number" className="input" value={physical} onChange={e=>setPhysical(e.target.value)}/></div><div><label className="label">Selisih</label><div className={`input flex items-center font-bold ${diff<0?"text-red-500":"text-emerald-600"}`}>{diff>0?"+":""}{diff}</div></div></div><div><label className="label">Alasan *</label><textarea className="input h-auto py-2" rows="3" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Jelaskan penyebab selisih..."/></div><div><label className="label">Bukti (opsional)</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-xs text-slate-500"><Upload size={16}/>Unggah foto atau dokumen<input type="file" className="hidden"/></label></div><button className="btn-primary w-full" onClick={submit}>{isAdmin?"Simpan Penyesuaian":"Ajukan ke Admin"}</button></div></div><div className="card col-span-7 p-4"><h3 className="text-sm font-bold">Alur Persetujuan</h3><div className="mt-5 space-y-5">{[["1","Operator mengisi stok fisik dan alasan"],["2","Pengajuan berstatus “Menunggu Admin”"],["3","Admin memeriksa bukti dan selisih"],["4","Stok berubah setelah disetujui"]].map((x,i)=><div className="flex gap-3" key={x[0]}><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i===0?"bg-orange text-white":"bg-slate-100 text-slate-500"}`}>{x[0]}</span><div className="pt-1 text-xs font-medium">{x[1]}</div></div>)}</div><div className="mt-6 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700"><b>Penting:</b> stok tidak berubah sebelum pengajuan disetujui Admin. Semua keputusan tercatat di Audit Log.</div></div></div>;
}

function StockMovements() {
  const rows=[["MOV-8701","Kopi Susu Gula Aren","Penerimaan","+24","34","Dina Maharani","13:12"],["MOV-8700","Croissant Butter","Penyesuaian","-2","8","Alya Pratama","12:48"],["MOV-8699","Matcha Latte","Penjualan","-1","12","Sistem","12:42"],["MOV-8698","Mineral Water","Penerimaan","+48","62","Alya Pratama","10:30"]];
  return <div className="card overflow-hidden"><div className="flex items-center justify-between p-4"><h3 className="text-sm font-bold">Pergerakan Stok</h3><button className="btn-secondary"><Download size={15}/>Ekspor</button></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Produk</th><th>Tipe</th><th>Perubahan</th><th>Saldo</th><th>Oleh</th><th>Waktu</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((x,i)=><td key={i} className={`table-cell ${i===3?(x.startsWith("+")?"font-bold text-emerald-600":"font-bold text-red-500"):""}`}>{x}</td>)}</tr>)}</tbody></table></div>;
}

function SubmissionHistory({isAdmin,toast}) {
  const [rows,setRows]=useState([["ADJ-0241","Croissant Butter","10 → 8","Selisih stok opname","Dina Maharani","Menunggu Admin"],["ADJ-0240","Matcha Latte","14 → 13","Produk rusak","Dina Maharani","Disetujui"],["ADJ-0239","Mineral Water","60 → 58","Botol bocor","Alya Pratama","Ditolak"]]);
  return <div className="card overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">Riwayat Pengajuan Penyesuaian</h3></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Produk</th><th>Perubahan</th><th>Alasan</th><th>Pengaju</th><th>Status</th>{isAdmin&&<th className="pr-4 text-right">Aksi</th>}</tr></thead><tbody>{rows.map((r,idx)=><tr key={r[0]}>{r.map((x,i)=><td className="table-cell" key={i}>{i===5?<Status value={x}/>:x}</td>)}{isAdmin&&<td className="table-cell text-right">{r[5]==="Menunggu Admin"&&<><button className="mr-1 rounded-md bg-emerald-50 p-2 text-emerald-600" onClick={()=>{setRows(rows.map((x,i)=>i===idx?[...x.slice(0,5),"Disetujui"]:x));toast("Pengajuan disetujui, stok diperbarui")}}><Check size={14}/></button><button className="rounded-md bg-red-50 p-2 text-red-500"><X size={14}/></button></>}</td>}</tr>)}</tbody></table></div>;
}

function AuditLogPage() {
  const toast=useToast();
  const [audits,setAudits]=useState(AUDITS);
  const [selected,setSelected]=useState(null);
  const [reject,setReject]=useState(false);
  const [reason,setReason]=useState("");
  const decide=(status)=>{setAudits(audits.map(a=>a.id===selected.id?{...a,status}:a));setSelected(null);setReject(false);setReason("");toast(`Aksi ${status.toLowerCase()} dan dicatat di audit`)};
  return <><PageHeader title="Audit Log" subtitle="Pantau dan putuskan aktivitas sensitif" actions={<button className="btn-secondary"><Download size={15}/>Ekspor Log</button>}/>
    <div className="grid grid-cols-4 gap-3"><Kpi icon={FileClock} label="Menunggu Approval" value="7" note="Perlu keputusan Admin" tone="amber"/><Kpi icon={CheckCircle2} label="Disetujui Hari Ini" value="14" note="Dari 4 jenis aksi" tone="emerald"/><Kpi icon={XCircle} label="Ditolak Hari Ini" value="3" note="Alasan tercatat" tone="orange"/><Kpi icon={Activity} label="Total Aktivitas" value="86" note="Hari ini" tone="blue"/></div>
    <div className="card mt-3 overflow-hidden"><div className="flex items-center gap-2 p-4"><div className="relative max-w-sm flex-1"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input pl-8" placeholder="Cari ID, aksi, atau pengguna..."/></div><select className="input w-44"><option>Semua aksi</option><option>Refund</option><option>Penyesuaian stok</option><option>Selisih shift</option></select></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Aksi Sensitif</th><th>Pelaku</th><th>Detail</th><th>Waktu</th><th>Status</th><th className="pr-4 text-right">Keputusan</th></tr></thead><tbody>{audits.map(a=><tr key={a.id}><td className="table-cell font-semibold">{a.id}</td><td className="table-cell">{a.action}</td><td className="table-cell">{a.actor}</td><td className="table-cell">{a.detail}</td><td className="table-cell">{a.time}</td><td className="table-cell"><Status value={a.status}/></td><td className="table-cell text-right">{a.status==="Menunggu"?<button className="btn-primary h-8 px-2" onClick={()=>setSelected(a)}>Review</button>:<button className="btn-secondary h-8 px-2" onClick={()=>setSelected(a)}><Eye size={14}/>Detail</button>}</td></tr>)}</tbody></table></div>
    <Drawer open={!!selected} title="Review Approval" onClose={()=>setSelected(null)}>{selected&&<><div className="rounded-lg bg-slate-50 p-4"><div className="flex justify-between"><span className="text-xs font-bold">{selected.id}</span><Status value={selected.status}/></div><h3 className="mt-4 text-base font-bold">{selected.action}</h3><p className="mt-1 text-xs text-slate-500">{selected.detail}</p></div><div className="mt-5 space-y-4 text-xs"><div><span className="text-slate-500">Diajukan oleh</span><div className="mt-1 font-semibold">{selected.actor}</div></div><div><span className="text-slate-500">Waktu</span><div className="mt-1 font-semibold">9 Juli 2026, {selected.time} WIB</div></div><div><span className="text-slate-500">Catatan pengaju</span><div className="mt-1 rounded-lg border p-3 leading-5">Data telah diperiksa sesuai kondisi operasional dan bukti terlampir.</div></div></div>{selected.status==="Menunggu"&&<div className="mt-6 grid grid-cols-2 gap-2"><button className="btn-danger" onClick={()=>setReject(true)}><X size={15}/>Tolak</button><button className="btn-primary bg-emerald-600 hover:bg-emerald-700" onClick={()=>decide("Disetujui")}><Check size={15}/>Setujui</button></div>}</>}</Drawer>
    <Modal open={reject} title="Tolak Approval" onClose={()=>setReject(false)}><p className="text-xs text-slate-500">Alasan penolakan wajib diisi dan akan terlihat oleh pengaju.</p><div className="mt-4"><label className="label">Alasan penolakan *</label><textarea rows="3" className="input h-auto py-2" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Masukkan alasan yang jelas..."/></div><div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={()=>setReject(false)}>Batal</button><button className="btn-danger" onClick={()=>reason.trim()?decide("Ditolak"):toast("Alasan penolakan wajib diisi","danger")}>Tolak Approval</button></div></Modal>
  </>;
}

function RouteGate({ path, children }) {
  const { user } = useAuth();
  const allowed=permissions[user.role];
  const ok=allowed.includes("*")||allowed.includes(path);
  return ok?children:<Navigate to="/unauthorized" replace/>;
}

export default function App() {
  return <AuthProvider><ToastProvider><Routes>
    <Route path="/login" element={<Login/>}/>
    <Route element={<ProtectedRoute><AppShell/></ProtectedRoute>}>
      <Route path="/dashboard" element={<ProtectedRoute allowed={["Admin"]}><Dashboard/></ProtectedRoute>}/>
      <Route path="/pengguna-role" element={<ProtectedRoute allowed={["Admin"]}><UsersPage/></ProtectedRoute>}/>
      <Route path="/shift" element={<ProtectedRoute allowed={["Admin","Kasir"]}><ShiftPage/></ProtectedRoute>}/>
      <Route path="/transaksi" element={<ProtectedRoute allowed={["Admin","Kasir"]}><TransactionsPage/></ProtectedRoute>}/>
      <Route path="/transaksi/kasir" element={<ProtectedRoute allowed={["Admin","Kasir"]}><CashierPage/></ProtectedRoute>}/>
      <Route path="/laporan" element={<ProtectedRoute allowed={["Admin"]}><ReportsPage/></ProtectedRoute>}/>
      <Route path="/inventaris" element={<ProtectedRoute allowed={["Admin","Operator Inventaris"]}><InventoryPage/></ProtectedRoute>}/>
      <Route path="/audit-log" element={<ProtectedRoute allowed={["Admin"]}><AuditLogPage/></ProtectedRoute>}/>
      <Route path="/unauthorized" element={<Unauthorized/>}/>
      <Route index element={<NavigateToHome/>}/>
      <Route path="*" element={<Navigate to="/unauthorized" replace/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/login" replace/>}/>
  </Routes></ToastProvider></AuthProvider>;
}

function NavigateToHome(){const {user}=useAuth();return <Navigate to={roleHome(user.role)} replace/>}
