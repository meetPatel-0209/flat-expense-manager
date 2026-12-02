import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, Route, Routes, Link } from 'react-router-dom';
import { LayoutDashboard, Receipt, Wallet, Users, FileText, Calculator, Menu, Moon, Sun, LogOut, LogIn } from 'lucide-react';
import { useStore } from './store'; import { MONTHS } from './utils'; import { Skeleton } from './ui';
import Dashboard from './pages/Dashboard'; import Expenses from './pages/Expenses'; import Rent from './pages/Rent';
import Members from './pages/Members'; import Reports from './pages/Reports'; import Settlement from './pages/Settlement'; import Login from './pages/Login';
function Shell({ admin }: any) {
    const { data, err, reload, live, period, setPeriod, logout, toasts } = useStore();
    const [open, setOpen] = useState(false), [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');
    useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('theme', dark ? 'dark' : 'light') }, [dark]);
    const nav: any[] = admin ? [['/admin/dashboard', 'Overview', LayoutDashboard], ['/admin/expenses', 'Expenses', Receipt], ['/admin/rent', 'Rent', Wallet], ['/admin/members', 'Members', Users], ['/admin/settlement', 'Settlement', Calculator], ['/admin/reports', 'Reports', FileText]] : [['/dashboard', 'Flat summary', LayoutDashboard]];
    const yr = new Date().getFullYear();
    return <div className="min-h-screen lg:flex">
        <aside className={`fixed lg:sticky top-0 z-40 h-screen w-56 shrink-0 bg-hero text-heroink p-4 flex flex-col transition-transform ${open ? '' : '-translate-x-full'} lg:translate-x-0`}>
            <div className="text-lg font-bold mb-6 leading-tight">Flat Expense<br />Manager</div>
            <nav className="space-y-1 flex-1">{nav.map(([to, l, I]: any) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }: any) => `flex items-center gap-2 px-3 py-2.5 rounded-md text-sm ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`}><I size={16} />{l}</NavLink>)}</nav>
            {admin ? <button className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/10 rounded-md" onClick={logout}><LogOut size={16} />Log out</button> : <Link to="/admin/login" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/10 rounded-md"><LogIn size={16} />Admin login</Link>}
        </aside>
        {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
        <div className="flex-1 min-w-0">
            <header className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-line bg-card sticky top-0 z-20">
                <button className="lg:hidden btn !px-2.5" aria-label="Menu" onClick={() => setOpen(true)}><Menu size={16} /></button>
                <span className="font-bold text-sm lg:hidden truncate">Flat Expense</span>
                <div className="flex-1" />
                <select aria-label="Month" className="inp !mt-0 !w-auto !px-2 sm:!px-3 text-xs sm:text-sm min-h-[40px]" value={period.m} onChange={e => setPeriod({ ...period, m: +e.target.value })}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}</select>
                <select aria-label="Year" className="inp !mt-0 !w-auto !px-2 sm:!px-3 text-xs sm:text-sm min-h-[40px]" value={period.y} onChange={e => setPeriod({ ...period, y: +e.target.value })}>{[yr - 2, yr - 1, yr, yr + 1].map(y => <option key={y}>{y}</option>)}</select>
                <button className="btn !px-2.5" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
            </header>
            {!live && <div className="px-3 sm:px-4 py-2 text-xs sm:text-sm" style={{ background: 'var(--warn)', color: 'var(--onacc)' }}>Demo mode: sample data only. Changes last until you refresh and are not saved to Google Sheets.</div>}
            {err && <div className="m-3 sm:m-4 card p-4 text-sm" style={{ borderColor: 'var(--bad)' }}>Could not load data: {err} <button className="btn ml-2" onClick={reload}>Retry</button></div>}
            <main className="p-3 sm:p-4 lg:p-6 max-w-6xl mx-auto">{data ? <Outlet /> : err ? null : <Skeleton />}</main>
        </div>
        <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 z-[60] space-y-2">{toasts.map((t: any) => <div key={t.id} className="card px-4 py-2.5 text-sm shadow-lg" style={{ borderColor: t.bad ? 'var(--bad)' : 'var(--acc)' }}>{t.msg}</div>)}</div>
    </div>;
}
const Guard = () => useStore().isAdmin ? <Shell admin /> : <Navigate to="/admin/login" replace />;
export default function App() {
    return <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<Shell />}><Route path="/dashboard" element={<Dashboard />} /></Route>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route element={<Guard />}>
            <Route path="/admin/dashboard" element={<Dashboard admin />} /><Route path="/admin/expenses" element={<Expenses />} />
            <Route path="/admin/rent" element={<Rent />} /><Route path="/admin/members" element={<Members />} /><Route path="/admin/reports" element={<Reports />} /><Route path="/admin/settlement" element={<Settlement />} />
        </Route><Route path="*" element={<Navigate to="/dashboard" replace />} /></Routes>
}
