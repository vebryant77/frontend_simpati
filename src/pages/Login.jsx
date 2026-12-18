import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, ArrowRight, AlertCircle } from 'lucide-react';
import PosyanduIllustration from '../components/PosyanduIllustration';
import logoSimpati from '../assets/logo-simpati.jpg';
import { api } from '../services/api';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Alamat email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const userData = await api.login({
        email: email.trim(),
        password,
      });
      onLogin(userData);
      navigate(userData.role === 'kader' ? '/kader/jadwal' : '/warga/dasbor');
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Kolom Kiri: Banner Posyandu */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#0B3B38] via-[#0F5D56] to-[#0D7D6D] text-white p-12 flex-col justify-between">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center overflow-hidden shadow-xs shrink-0">
            <img
              src={logoSimpati}
              alt="Logo SIMPATI"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">SIMPATI</h1>
            <p className="text-xs text-teal-200">Desa Sukamaju</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/15 text-xs font-medium tracking-wide">
            <HeartPulse size={14} />
            Posyandu Melati
          </span>
          <h2 className="text-4xl font-bold leading-tight">
            Layanan Posyandu, lebih dekat dengan keluarga.
          </h2>
          <p className="text-teal-100/90 text-base leading-relaxed">
            Temukan jadwal kegiatan, catat pelayanan ibu dan anak, dan terhubung
            dengan kader Desa Sukamaju.
          </p>
        </div>

        <p className="relative z-10 text-xs text-teal-200/90">
          SIMPATI · Desa Sukamaju
        </p>

        {/* Ilustrasi Kalender di Kanan Bawah */}
        <PosyanduIllustration className="absolute -right-6 -bottom-4 w-88 opacity-95" />
      </div>

      {/* Kolom Kanan: Form Masuk */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-wider text-teal-700 uppercase">
              Selamat Datang
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              Masuk ke akun Anda
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan email dan kata sandi yang terdaftar untuk membuka dasbor.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Alamat email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Kata sandi
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isLoading ? 'Memproses...' : 'Masuk'}</span>
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-center text-sm">
            <p className="text-slate-600">
              Belum punya akun warga?{' '}
              <Link to="/daftar" className="font-semibold text-teal-700 hover:underline">
                Daftar di sini
              </Link>
            </p>
            <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl">
              Untuk kader: akun dibuat oleh pengelola pusat. Tidak perlu mendaftar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
