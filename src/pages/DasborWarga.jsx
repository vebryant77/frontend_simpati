import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  User,
  Edit3,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Check,
  X,
  Loader2,
  RefreshCw,
  MapPin,
} from 'lucide-react';
import { api } from '../services/api';

const BULAN_SINGKAT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function parseDateSafe(dateStr) {
  if (!dateStr) return new Date();
  const isoMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  return new Date(dateStr);
}

const keluhanStatusBadge = (status) => {
  if (status === 'selesai') {
    return { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700' };
  }
  if (status === 'diproses') {
    return { label: 'Diproses', cls: 'bg-sky-50 text-sky-700' };
  }
  return { label: 'Baru', cls: 'bg-amber-50 text-amber-700' };
};

export default function DasborWarga({ user, onUserUpdate }) {
  const [toast, setToast] = useState('');
  const [jadwalList, setJadwalList] = useState([]);
  const [riwayatKeluhan, setRiwayatKeluhan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const userId = user?.id;
  const profil = {
    nama_lengkap: user?.nama_lengkap || user?.nama || 'Warga',
    no_telepon: user?.no_telepon || '',
    email: user?.email || '',
    alamat: user?.alamat || '',
  };
  const [isEditingProfil, setIsEditingProfil] = useState(false);
  const [formProfil, setFormProfil] = useState(profil);
  const [profilError, setProfilError] = useState('');
  const [isSavingProfil, setIsSavingProfil] = useState(false);

  // State Form Keluhan
  const [keluhanForm, setKeluhanForm] = useState({
    judul_keluhan: '',
    isi_keluhan: '',
  });
  const [keluhanError, setKeluhanError] = useState('');
  const [isSendingKeluhan, setIsSendingKeluhan] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleRetry = () => {
    setLoading(true);
    setLoadError('');
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.getJadwal(), api.getKeluhan(userId || null)])
      .then(([jadwalData, keluhanData]) => {
        if (cancelled) return;
        setJadwalList(jadwalData || []);
        setRiwayatKeluhan(keluhanData || []);
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Gagal memuat data dasbor dari server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshKey]);

  // Ambil 4 jadwal terbaru yang berstatus terjadwal
  const notifikasiJadwal = [...jadwalList]
    .filter((j) => j.status === 'terjadwal')
    .sort((a, b) => parseDateSafe(a.tanggal_kegiatan) - parseDateSafe(b.tanggal_kegiatan))
    .slice(0, 4);

  const formatTanggal = (dateStr) => {
    const d = parseDateSafe(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr || '-';
    return `${d.getDate()} ${BULAN_SINGKAT[d.getMonth()]} ${d.getFullYear()}`;
  };

  const handleSimpanProfil = async (e) => {
    e.preventDefault();
    setProfilError('');

    if (!formProfil.nama_lengkap.trim()) {
      setProfilError('Nama lengkap wajib diisi.');
      return;
    }

    setIsSavingProfil(true);
    try {
      const updated = await api.updateProfile(user.id, {
        nama_lengkap: formProfil.nama_lengkap.trim(),
        no_telepon: formProfil.no_telepon.trim(),
        alamat: formProfil.alamat.trim(),
      });
      if (onUserUpdate) {
        onUserUpdate(updated);
      }
      setIsEditingProfil(false);
      showToast('Data diri berhasil diperbarui.');
    } catch (err) {
      setProfilError(err.message || 'Gagal memperbarui data diri.');
    } finally {
      setIsSavingProfil(false);
    }
  };

  const handleKirimKeluhan = async (e) => {
    e.preventDefault();
    setKeluhanError('');

    if (!keluhanForm.judul_keluhan.trim() || !keluhanForm.isi_keluhan.trim()) {
      setKeluhanError('Judul dan isi keluhan wajib diisi.');
      return;
    }

    setIsSendingKeluhan(true);
    try {
      const created = await api.createKeluhan({
        user_id: user?.id || null,
        nama_pengirim: profil.nama_lengkap,
        judul_keluhan: keluhanForm.judul_keluhan.trim(),
        isi_keluhan: keluhanForm.isi_keluhan.trim(),
      });
      setRiwayatKeluhan((prev) => [created, ...prev]);
      setKeluhanForm({ judul_keluhan: '', isi_keluhan: '' });
      showToast('Keluhan berhasil dikirim ke kader Posyandu.');
    } catch (err) {
      setKeluhanError(err.message || 'Gagal mengirim keluhan.');
    } finally {
      setIsSendingKeluhan(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Banner Sambutan Warga */}
      <div className="relative overflow-hidden rounded-2xl border border-[#B2EFE0] bg-gradient-to-r from-[#F0FDF9] via-[#E5FCF5] to-[#D6FAF0] p-6 sm:p-8 shadow-xs">
        <div className="pointer-events-none absolute -right-10 -top-24 w-72 h-72 rounded-full border border-[#9EEAD7]/70" />
        <div className="pointer-events-none absolute -right-20 -top-12 w-[420px] h-[420px] rounded-full border border-[#9EEAD7]/50" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#CEFAEE] border border-[#9DEBD7] text-[#0F766E] text-[11px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
              RUANG KERJA WARGA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#162334] mt-3.5 tracking-tight">
              Selamat datang, {profil.nama_lengkap}!
            </h2>
            <p className="text-sm text-[#4A5D70] mt-2.5 leading-relaxed">
              Lihat jadwal terbaru, kelola data diri, dan sampaikan keluhan kepada
              kader Posyandu.
            </p>
          </div>

          <div className="bg-white/95 border border-[#CBEFE5] rounded-2xl px-4 py-3.5 shadow-xs flex items-center gap-3.5 shrink-0 self-start md:self-center">
            <div className="w-10 h-10 rounded-xl bg-[#D8FAF0] text-[#0F766E] flex items-center justify-center shrink-0">
              <MapPin size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#162334] leading-tight">
                Posyandu Melati
              </p>
              <p className="text-xs text-[#5A6C7F] mt-0.5">Desa Sukamaju</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer shrink-0"
          >
            <RefreshCw size={13} />
            <span>Muat ulang</span>
          </button>
        </div>
      )}

      {/* Baris Atas: Notifikasi & Data Diri */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Kartu Notifikasi Jadwal */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Bell size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Notifikasi</h3>
                <p className="text-xs text-slate-500">
                  Informasi jadwal terbaru dari kader
                </p>
              </div>
            </div>
            <Link
              to="/warga/jadwal"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              <span>Semua jadwal</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="p-10 flex-1 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Loader2 size={24} className="animate-spin text-teal-700" />
              <p className="text-xs">Memuat jadwal terbaru...</p>
            </div>
          ) : notifikasiJadwal.length === 0 ? (
            <div className="p-10 flex-1 flex flex-col items-center justify-center text-center text-slate-500">
              <Bell size={24} className="text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">Belum ada jadwal aktif</p>
              <p className="text-xs text-slate-500 mt-1">
                Jadwal kegiatan terbaru akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 flex-1 flex flex-col">
              {notifikasiJadwal.map((item) => (
                <Link
                  key={item.id}
                  to="/warga/jadwal"
                  className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {item.nama_kegiatan}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatTanggal(item.tanggal_kegiatan)} · {item.lokasi}
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Kartu Data Diri */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5 h-full">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <User size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Data diri</h3>
                <p className="text-xs text-slate-500">
                  Informasi kontak dan domisili warga
                </p>
              </div>
            </div>
            {!isEditingProfil && (
              <button
                onClick={() => {
                  setFormProfil(profil);
                  setProfilError('');
                  setIsEditingProfil(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Edit3 size={14} />
                <span>Ubah data</span>
              </button>
            )}
          </div>

          {isEditingProfil ? (
            <form onSubmit={handleSimpanProfil} className="space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {profilError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{profilError}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama lengkap
                  </label>
                  <input
                    type="text"
                    value={formProfil.nama_lengkap}
                    onChange={(e) =>
                      setFormProfil({ ...formProfil, nama_lengkap: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nomor telepon
                  </label>
                  <input
                    type="text"
                    value={formProfil.no_telepon}
                    onChange={(e) =>
                      setFormProfil({ ...formProfil, no_telepon: e.target.value })
                    }
                    placeholder="Contoh: 08123456789"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Alamat
                  </label>
                  <input
                    type="text"
                    value={formProfil.alamat}
                    onChange={(e) =>
                      setFormProfil({ ...formProfil, alamat: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfil(false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X size={14} />
                  <span>Batal</span>
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfil}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check size={14} />
                  <span>{isSavingProfil ? 'Menyimpan...' : 'Simpan'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-4 text-sm flex-1">
              {/* Nama Lengkap */}
              <div className="min-w-0 min-h-[104px] bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-start">
                <p className="text-xs font-medium text-slate-500">Nama lengkap</p>
                <p className="text-sm font-semibold text-slate-800 mt-2 break-words">
                  {profil.nama_lengkap}
                </p>
              </div>

              {/* Nomor Telepon */}
              <div className="min-w-0 min-h-[104px] bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-start">
                <p className="text-xs font-medium text-slate-500">Nomor telepon</p>
                <p className="text-sm font-semibold text-slate-800 mt-2 break-words">
                  {profil.no_telepon || (
                    <span className="text-slate-400 font-normal italic">
                      Belum diisi
                    </span>
                  )}
                </p>
              </div>

              {/* Alamat Email */}
              <div className="min-w-0 min-h-[104px] bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-start">
                <p className="text-xs font-medium text-slate-500">Alamat email</p>
                <p className="text-sm font-semibold text-slate-800 mt-2 break-all">
                  {profil.email}
                </p>
              </div>

              {/* Alamat Domisili */}
              <div className="min-w-0 min-h-[104px] bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-start">
                <p className="text-xs font-medium text-slate-500">Alamat</p>
                <p className="text-sm font-semibold text-slate-800 mt-2 break-words">
                  {profil.alamat || (
                    <span className="text-slate-400 font-normal italic">
                      Belum diisi
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Baris Bawah: Form Keluhan & Riwayat Keluhan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Form Sampaikan Keluhan */}
        <form
          onSubmit={handleKirimKeluhan}
          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 h-full"
        >
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900">Sampaikan keluhan</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pesan ini hanya dapat dilihat oleh Anda dan petugas yang berwenang.
              </p>
            </div>

            {keluhanError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{keluhanError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Judul keluhan
              </label>
              <input
                type="text"
                value={keluhanForm.judul_keluhan}
                onChange={(e) =>
                  setKeluhanForm({ ...keluhanForm, judul_keluhan: e.target.value })
                }
                placeholder="Contoh: Pertanyaan tentang jadwal imunisasi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Isi keluhan
              </label>
              <textarea
                rows="3"
                value={keluhanForm.isi_keluhan}
                onChange={(e) =>
                  setKeluhanForm({ ...keluhanForm, isi_keluhan: e.target.value })
                }
                placeholder="Tuliskan keluhan atau pertanyaan Anda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={isSendingKeluhan}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <Send size={15} />
              <span>{isSendingKeluhan ? 'Mengirim...' : 'Kirim keluhan'}</span>
            </button>
          </div>
        </form>

        {/* Riwayat Keluhan */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 h-full">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Riwayat keluhan</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pesan yang sudah Anda sampaikan kepada kader.
            </p>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-500 gap-2">
              <Loader2 size={24} className="animate-spin text-teal-700" />
              <p className="text-xs">Memuat riwayat keluhan...</p>
            </div>
          ) : riwayatKeluhan.length === 0 ? (
            <div className="flex-1 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center flex flex-col items-center justify-center">
              <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <MessageSquare size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-700">Belum ada keluhan</p>
              <p className="text-xs text-slate-500 mt-1">
                Pesan yang telah dikirim akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {riwayatKeluhan.map((item) => {
                const badge = keluhanStatusBadge(item.status);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {item.judul_keluhan}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.isi_keluhan}
                    </p>
                    {item.tanggapan_kader && (
                      <div className="p-2.5 rounded-lg bg-teal-50 border border-teal-100 text-xs text-teal-900">
                        <span className="font-semibold">Tanggapan kader:</span>{' '}
                        {item.tanggapan_kader}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400 pt-0.5">
                      {item.created_at}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
