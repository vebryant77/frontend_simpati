import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, AlertCircle, CheckCircle2 } from 'lucide-react';
import PosyanduIllustration from '../components/PosyanduIllustration';
import logoSimpati from '../assets/logo-simpati.jpg';
import { api } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: '',
    email: '',
    nik: '',
    no_telepon: '',
    alamat: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.nama.trim() || !form.email.trim() || !form.password) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (!/^\d{16}$/.test(form.nik)) {
      setError('NIK harus terdiri dari 16 digit angka.');
      return;
    }
    if (form.password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      await api.register({
        nama_lengkap: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
        no_telepon: form.no_telepon.trim(),
        alamat: form.alamat.trim(),
      });
      setSuccess('Akun warga berhasil dibuat! Mengalihkan ke halaman masuk...');
      setTimeout(() => navigate('/masuk'), 1200);
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan akun. Silakan coba lagi.');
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

      {/* Kolom Kanan: Form Registrasi */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-wider text-teal-700 uppercase">
              Registrasi Warga
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              Buat akun warga
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Daftarkan akun untuk melihat jadwal, mengelola data diri, dan
              menyampaikan keluhan.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nama lengkap
              </label>
              <input
                type="text"
                name="nama"
                value={form.nama}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>
            {/* Nomor Induk Kependudukan */}
            <div>
              <label
                htmlFor="nik"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Nomor Induk Kependudukan (NIK)
              </label>

              <input
                id="nik"
                type="text"
                name="nik"
                inputMode="numeric"
                maxLength={16}
                value={form.nik}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nik: e.target.value.replace(/\D/g, '').slice(0, 16),
                  }))
                }
                placeholder="Masukkan 16 digit NIK"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />

              <p className="text-xs text-slate-400 mt-1">
                Masukkan NIK sesuai KTP atau Kartu Keluarga.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Alamat email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@contoh.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nomor telepon
                </label>
                <input
                  type="text"
                  name="no_telepon"
                  value={form.no_telepon}
                  onChange={handleChange}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Alamat
                </label>
                <input
                  type="text"
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                  placeholder="RT/RW Desa Sukamaju"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Kata sandi
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimal 8 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Konfirmasi kata sandi
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi kata sandi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {isLoading ? 'Mendaftarkan...' : 'Buat akun'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-center text-sm">
            <p className="text-slate-600">
              Sudah punya akun?{' '}
              <Link to="/masuk" className="font-semibold text-teal-700 hover:underline">
                Masuk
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
