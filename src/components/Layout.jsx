import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Stethoscope,
  FileText,
  MessageSquare,
  LayoutDashboard,
  LogOut,
  Baby,
} from 'lucide-react';
import logoSimpati from '../assets/logo-simpati.jpg';

export default function Layout({ user, onLogout }) {
  const navigate = useNavigate();

  const kaderMenus = [
    { name: 'Jadwal Posyandu', path: '/kader/jadwal', icon: Calendar },
    { name: 'Pemeriksaan Balita', path: '/kader/pemeriksaan', icon: Stethoscope },
    { name: 'Laporan Posyandu', path: '/kader/laporan', icon: FileText },
    { name: 'Keluhan Warga', path: '/kader/keluhan', icon: MessageSquare },
  ];

  const wargaMenus = [
    {
      name: 'Dasbor Warga',
      path: '/warga/dasbor',
      icon: LayoutDashboard,
    },
    {
      name: 'Data Diri Anak',
      path: '/warga/data-anak',
      icon: Baby,
    },
    {
      name: 'Jadwal Posyandu',
      path: '/warga/jadwal',
      icon: Calendar,
    },
  ];

  const role = user?.role || 'warga';
  const menus = role === 'kader' ? kaderMenus : wargaMenus;
  const displayName = user?.nama_lengkap || user?.nama || 'Pengguna';
  const computedInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';
  const userInfo = {
    initials: user?.initials || computedInitials,
    name: displayName,
    subtitle: user?.subtitle || (role === 'kader' ? 'Kader Posyandu' : 'Warga'),
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Brand Logo */}
          <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
            <img
              src={logoSimpati}
              alt="Logo SIMPATI"
              className="w-9 h-9 rounded-xl object-contain bg-white border border-slate-100 p-0.5 shrink-0"
            />
            <div>
              <h1 className="font-bold text-sm text-slate-900 leading-tight">
                SIMPATI
              </h1>
              <p className="text-xs text-slate-500">Desa Sukamaju</p>
            </div>
          </div>

          {/* Info Posyandu */}
          <div className="px-6 py-4">
            <div className="bg-teal-50/70 border border-teal-100 rounded-xl px-3.5 py-2.5">
              <p className="text-xs font-semibold text-teal-900">Posyandu Melati</p>
              <p className="text-[11px] text-teal-700">Desa Sukamaju</p>
            </div>
          </div>

          {/* Menu Navigasi */}
          <div className="px-4">
            <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              {role === 'kader' ? 'Menu Kader' : 'Menu Warga'}
            </p>
            <nav className="space-y-1">
              {menus.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bagian Bawah Sidebar */}
        <div className="p-4 border-t border-slate-100 space-y-3 shrink-0 bg-white">
          {/* Profil User */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center shrink-0">
                {userInfo.initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 leading-tight truncate">
                  {userInfo.name}
                </p>
                <p className="text-xs text-slate-500">{userInfo.subtitle}</p>
              </div>
            </div>
            <button
              onClick={() => {
                onLogout();
                navigate('/masuk');
              }}
              title="Keluar"
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="text-sm text-slate-500">
            <span className="font-medium text-slate-800">
              {role === 'kader' ? 'Dasbor Kader' : 'Dasbor Warga'}
            </span>
          </div>
          <button
            onClick={() => {
              onLogout();
              navigate('/masuk');
            }}
            className="text-sm font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            Keluar →
          </button>
        </header>

        {/* Isi Halaman (berubah sesuai route) */}
        <main className="flex-1 p-6 w-full">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-slate-200 bg-white text-xs text-slate-400 flex justify-between">
          <span>SIMPATI · Pencatatan pelayanan ibu dan anak</span>
          <span>Posyandu Melati, Desa Sukamaju</span>
        </footer>
      </div>
    </div>
  );
}
