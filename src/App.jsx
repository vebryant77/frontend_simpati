import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import JadwalKader from './pages/JadwalKader';
import PemeriksaanBalita from './pages/PemeriksaanBalita';
import LaporanPosyandu from './pages/LaporanPosyandu';
import KeluhanKader from './pages/KeluhanKader';
import DasborWarga from './pages/DasborWarga';
import JadwalWarga from './pages/JadwalWarga';
import DataAnakWarga from './pages/DataAnakWarga';

function getInitials(name) {
  const parts = String(name || 'U').trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';
}

function normalizeUser(raw) {
  if (!raw) return null;
  const namaLengkap = raw.nama_lengkap || raw.nama || 'Pengguna';
  return {
    ...raw,
    nama_lengkap: namaLengkap,
    nama: namaLengkap,
    initials: raw.initials || getInitials(namaLengkap),
    subtitle:
      raw.subtitle || (raw.role === 'kader' ? 'Kader Posyandu' : 'Warga'),
  };
}

export default function App() {
  // Simpan sesi user di localStorage agar tidak hilang saat halaman di-refresh
  const [user, setUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem('sim_posyandu_user') ||
        localStorage.getItem('user');
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (userData) => {
    const normalized = normalizeUser(userData);
    localStorage.setItem('sim_posyandu_user', JSON.stringify(normalized));
    localStorage.setItem('user', JSON.stringify(normalized));
    setUser(normalized);
  };

  const handleLogout = () => {
    localStorage.removeItem('sim_posyandu_user');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Pertama: Login & Register */}
        <Route
          path="/masuk"
          element={
            user ? (
              <Navigate
                to={user.role === 'kader' ? '/kader/jadwal' : '/warga/dasbor'}
                replace
              />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route path="/daftar" element={<Register />} />

        {/* Rute Khusus Kader */}
        <Route
          element={
            user?.role === 'kader' ? (
              <Layout user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/masuk" replace />
            )
          }
        >
          <Route path="/kader/jadwal" element={<JadwalKader user={user} />} />
          <Route
            path="/kader/pemeriksaan"
            element={<PemeriksaanBalita user={user} />}
          />
          <Route path="/kader/laporan" element={<LaporanPosyandu />} />
          <Route path="/kader/keluhan" element={<KeluhanKader />} />
        </Route>

        {/* Rute Khusus Warga */}
        <Route
          element={
            user?.role === 'warga' ? (
              <Layout user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/masuk" replace />
            )
          }
        >
          <Route
            path="/warga/dasbor"
            element={<DasborWarga user={user} onUserUpdate={handleLogin} />}
          />
          <Route
            path="/warga/data-anak"
            element={<DataAnakWarga user={user} />}
          />
          <Route path="/warga/jadwal" element={<JadwalWarga />} />
        </Route>

        {/* Semua rute tak dikenal / halaman awal diarahkan ke /masuk */}
        <Route path="*" element={<Navigate to="/masuk" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
