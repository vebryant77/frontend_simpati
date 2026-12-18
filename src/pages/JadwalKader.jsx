import { useState, useEffect } from 'react';
import {
  Plus,
  Calendar,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Check,
  X,
  Info,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import PosyanduIllustration from '../components/PosyanduIllustration';
import GrafikPemeriksaanBalita from '../components/GrafikPemeriksaanBalita';

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const BULAN_SINGKAT = [
  'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
  'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES',
];
const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function parseDateSafe(dateStr) {
  if (!dateStr) return new Date();
  const isoMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  return new Date(dateStr);
}

export default function JadwalKader({ user }) {
  const now = new Date();
  const [jadwalList, setJadwalList] = useState([]);
  const [pemeriksaanList, setPemeriksaanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bulanAktif, setBulanAktif] = useState(now.getMonth());
  const [tahunAktif, setTahunAktif] = useState(now.getFullYear());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  // State Form Modal
  const [form, setForm] = useState({
    nama_kegiatan: '',
    tanggal_kegiatan: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
    waktu_mulai: '08:00',
    waktu_selesai: '11:00',
    lokasi: '',
    keterangan: '',
  });
  const [formError, setFormError] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.getJadwal(), api.getPemeriksaan()])
      .then(([jadwalData, pemeriksaanData]) => {
        if (cancelled) return;
        setJadwalList(jadwalData || []);
        setPemeriksaanList(pemeriksaanData || []);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat data jadwal dari server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  // Filter jadwal sesuai bulan & tahun aktif
  const filteredJadwal = jadwalList
    .filter((item) => {
      const date = parseDateSafe(item.tanggal_kegiatan);
      return date.getMonth() === bulanAktif && date.getFullYear() === tahunAktif;
    })
    .sort((a, b) => parseDateSafe(a.tanggal_kegiatan) - parseDateSafe(b.tanggal_kegiatan));

  const totalKegiatan = filteredJadwal.length;
  const totalTerjadwal = filteredJadwal.filter((j) => j.status === 'terjadwal').length;
  const totalSelesai = filteredJadwal.filter((j) => j.status === 'selesai').length;

  const handlePrevMonth = () => {
    if (bulanAktif === 0) {
      setBulanAktif(11);
      setTahunAktif((y) => y - 1);
    } else {
      setBulanAktif((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (bulanAktif === 11) {
      setBulanAktif(0);
      setTahunAktif((y) => y + 1);
    } else {
      setBulanAktif((m) => m + 1);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const updated = await api.toggleJadwalStatus(id);
      setJadwalList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      showToast('Status kegiatan berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status jadwal.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteJadwal(id);
      setJadwalList((prev) => prev.filter((item) => item.id !== id));
      showToast('Jadwal kegiatan dihapus.');
    } catch (err) {
      setError(err.message || 'Gagal menghapus jadwal.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (
      !form.nama_kegiatan.trim() ||
      !form.tanggal_kegiatan ||
      !form.waktu_mulai ||
      !form.waktu_selesai ||
      !form.lokasi.trim()
    ) {
      setFormError('Harap lengkapi semua kolom yang bertanda bintang (*).');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await api.createJadwal({
        ...form,
        created_by: user?.id || null,
      });
      setJadwalList((prev) => [...prev, created]);
      setIsModalOpen(false);
      setForm({
        nama_kegiatan: '',
        tanggal_kegiatan: `${tahunAktif}-${String(bulanAktif + 1).padStart(2, '0')}-02`,
        waktu_mulai: '08:00',
        waktu_selesai: '11:00',
        lokasi: '',
        keterangan: '',
      });
      showToast('Jadwal baru berhasil ditambahkan!');
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan jadwal baru.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTanggal = (dateStr) => {
    const d = parseDateSafe(dateStr);
    return {
      tanggal: String(d.getDate()).padStart(2, '0'),
      bulan: BULAN_SINGKAT[d.getMonth()],
      hari: HARI_ID[d.getDay()],
    };
  };

  return (
    <div className="space-y-6">
      {/* Notifikasi Toast Sukses */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Banner Sambutan Kader */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0C4A46] via-[#0E6A61] to-[#0D8273] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-300" />
            Ruang Kerja Kader
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold mt-3">
            Selamat datang, {user?.nama_lengkap || user?.nama || 'Kader'}!
          </h2>
          <p className="text-sm text-teal-100 mt-2 leading-relaxed">
            Kelola jadwal pelayanan dan pantau kegiatan Posyandu Melati dari satu tempat.
          </p>
        </div>

        {/* Tombol Tambah Jadwal di Sisi Kanan Banner */}
        <div className="relative z-10 shrink-0">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-teal-800 hover:bg-teal-50 text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={18} />
            <span>Tambah Jadwal</span>
          </button>
        </div>

        {/* Ilustrasi Kalender */}
        <PosyanduIllustration className="hidden md:block absolute right-36 -top-8 w-64 opacity-90" />
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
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

      {/* 3 Kartu Ringkasan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 h-full">
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <Calendar size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total kegiatan</p>
            <p className="text-2xl font-bold text-slate-900">{totalKegiatan}</p>
            <p className="text-xs text-slate-400">
              {BULAN_ID[bulanAktif]} {tahunAktif}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 h-full">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Akan datang</p>
            <p className="text-2xl font-bold text-slate-900">{totalTerjadwal}</p>
            <p className="text-xs text-slate-400">Kegiatan terjadwal</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4 h-full">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Selesai</p>
            <p className="text-2xl font-bold text-slate-900">{totalSelesai}</p>
            <p className="text-xs text-slate-400">Kegiatan terlaksana</p>
          </div>
        </div>
      </div>

      {/* Tabel Daftar Jadwal */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Jadwal Posyandu</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {totalKegiatan} kegiatan pada {BULAN_ID[bulanAktif]} {tahunAktif}
            </p>
          </div>

          {/* Navigasi Bulan */}
          <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-slate-800 px-3 min-w-[130px] text-center">
              {BULAN_ID[bulanAktif]} {tahunAktif}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
            <Loader2 size={28} className="animate-spin text-teal-700" />
            <p className="text-sm">Memuat jadwal Posyandu...</p>
          </div>
        ) : filteredJadwal.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar size={36} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              Belum ada jadwal kegiatan
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Klik tombol &quot;+ Tambah Jadwal&quot; untuk menambahkan kegiatan pada bulan{' '}
              {BULAN_ID[bulanAktif]} {tahunAktif}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Tanggal</th>
                  <th className="py-3.5 px-5">Kegiatan</th>
                  <th className="py-3.5 px-5">Waktu</th>
                  <th className="py-3.5 px-5">Lokasi</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredJadwal.map((item) => {
                  const tgl = formatTanggal(item.tanggal_kegiatan);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex flex-col items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-teal-800 leading-none">
                              {tgl.tanggal}
                            </span>
                            <span className="text-[10px] font-bold text-teal-600 mt-0.5">
                              {tgl.bulan}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-slate-500">
                            {tgl.hari}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-semibold text-slate-900">{item.nama_kegiatan}</p>
                        {item.keterangan && (
                          <p className="text-xs text-slate-500 mt-0.5">{item.keterangan}</p>
                        )}
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap text-slate-600">
                        {item.waktu_mulai.replace(':', '.')} - {item.waktu_selesai.replace(':', '.')} WIB
                      </td>
                      <td className="py-4 px-5 text-slate-600">{item.lokasi}</td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            item.status === 'selesai'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-teal-50 text-teal-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.status === 'selesai' ? 'bg-emerald-500' : 'bg-teal-500'
                            }`}
                          />
                          {item.status === 'selesai' ? 'Selesai' : 'Terjadwal'}
                        </span>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item.id)}
                            title={
                              item.status === 'terjadwal'
                                ? 'Tandai Selesai'
                                : 'Kembalikan ke Terjadwal'
                            }
                            className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Hapus Jadwal"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grafik Pemeriksaan Balita */}
      <GrafikPemeriksaanBalita
        pemeriksaanList={pemeriksaanList}
        bulanAktif={bulanAktif}
        tahunAktif={tahunAktif}
        bulanLabel={BULAN_ID[bulanAktif]}
      />

      {/* Banner Pengingat Buku KIA */}
      <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-6 flex items-center gap-3 text-sm text-teal-900">
        <Info size={18} className="text-teal-700 shrink-0" />
        <p>
          <span className="font-semibold">Pengingat Buku KIA.</span> Ingatkan warga untuk
          membawa Buku KIA saat mengikuti pelayanan Posyandu.
        </p>
      </div>

      {/* MODAL TAMBAH JADWAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Tambah Jadwal</h3>
                <p className="text-xs text-slate-500">
                  Lengkapi data kegiatan pelayanan Posyandu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nama kegiatan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.nama_kegiatan}
                  onChange={(e) => setForm({ ...form, nama_kegiatan: e.target.value })}
                  placeholder="Contoh: Penimbangan dan pemeriksaan balita"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tanggal <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.tanggal_kegiatan}
                    onChange={(e) => setForm({ ...form, tanggal_kegiatan: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Mulai (WIB) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={form.waktu_mulai}
                    onChange={(e) => setForm({ ...form, waktu_mulai: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Selesai (WIB) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={form.waktu_selesai}
                    onChange={(e) => setForm({ ...form, waktu_selesai: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Lokasi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.lokasi}
                  onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                  placeholder="Contoh: Balai Desa Sukamaju"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Keterangan (opsional)
                </label>
                <textarea
                  rows="2"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Contoh: Mohon membawa Buku KIA."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold cursor-pointer"
                >
                  <Check size={16} />
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Jadwal'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
