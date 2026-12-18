import { useState, useEffect } from 'react';
import {
  Baby,
  Weight,
  Ruler,
  Calendar,
  Activity,
  MessageSquare,
  Info,
  Clock,
  Plus,
  Edit3,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';

const toIsoDateOnly = (tanggal) => {
  if (!tanggal) return '';
  const match = String(tanggal).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
};

const formatTanggal = (tanggal) => {
  if (!tanggal) return 'Belum tercatat';
  const isoMatch = String(tanggal).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d = isoMatch
    ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
    : new Date(tanggal);
  if (Number.isNaN(d.getTime())) return 'Belum tercatat';

  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const formatJenisKelamin = (jk) => {
  if (jk === 'L') return 'Laki-laki';
  if (jk === 'P') return 'Perempuan';
  return jk || 'Belum tercatat';
};

const normalisasi = (text) => (text || '').trim().toLowerCase();

const statusStyle = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'normal' || s.includes('normal')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s === 'gizi kurang' || s === 'berisiko gizi lebih') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (s === 'malnutrisi' || s === 'gizi buruk' || s === 'gizi lebih') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-slate-50 text-slate-600 border-slate-200';
};

function KartuPengukuran({ icon, label, nilai, satuan }) {
  const IconComponent = icon;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-teal-50 text-teal-700 rounded-xl flex items-center justify-center shrink-0">
          <IconComponent size={22} />
        </div>

        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {nilai ?? '—'}
            <span className="text-sm font-medium text-slate-500 ml-1">
              {nilai != null ? satuan : ''}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function ProfilAnak({ anak, onEdit, onDelete }) {
  const catatan = anak.catatan ?? anak.catatan_konsultasi;
  const tanggalPeriksa = anak.tanggal_periksa ?? anak.tanggal_pemeriksaan;

  return (
    <div className="space-y-5">
      {/* Banner Profil Anak */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0C4A46] via-[#0E6A61] to-[#0D8273] text-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center">
              <Baby size={32} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                Profil Anak
              </p>
              <h2 className="text-2xl font-bold mt-1">{anak.nama_balita}</h2>
              <p className="text-sm text-teal-100 mt-1">
                Orang tua: {anak.nama_ibu}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 border rounded-full text-xs font-semibold ${statusStyle(
                anak.status_gizi
              )}`}
            >
              {anak.status_gizi || 'Belum diperiksa'}
            </span>
            <button
              type="button"
              onClick={() => onEdit(anak)}
              title="Ubah data anak"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              <Edit3 size={15} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(anak.id)}
              title="Hapus data anak"
              className="p-2 rounded-xl bg-white/15 hover:bg-rose-500/80 text-white transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Pengukuran Anak */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <KartuPengukuran
          icon={Weight}
          label="Berat badan"
          nilai={anak.berat_badan}
          satuan="kg"
        />
        <KartuPengukuran
          icon={Ruler}
          label="Panjang/tinggi badan"
          nilai={anak.tinggi_badan}
          satuan="cm"
        />
        <KartuPengukuran
          icon={Clock}
          label="Usia saat diperiksa"
          nilai={anak.usia_bulan}
          satuan="bulan"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Informasi Anak */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
            <Baby size={19} className="text-teal-700" />
            <h3 className="font-bold text-slate-900">Informasi anak</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-4">
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500">Nama lengkap</p>
              <p className="text-sm font-semibold text-slate-800 mt-2">
                {anak.nama_balita}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500">Tanggal lahir</p>
              <p className="text-sm font-semibold text-slate-800 mt-2">
                {formatTanggal(anak.tanggal_lahir)}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500">Jenis kelamin</p>
              <p className="text-sm font-semibold text-slate-800 mt-2">
                {formatJenisKelamin(anak.jenis_kelamin)}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500">Usia saat diperiksa</p>
              <p className="text-sm font-semibold text-slate-800 mt-2">
                {anak.usia_bulan != null
                  ? `${anak.usia_bulan} bulan`
                  : 'Belum tercatat'}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
              <p className="text-xs text-slate-500">Status gizi</p>
              <span
                className={`inline-block mt-2 px-2.5 py-1 rounded-full border text-xs font-semibold ${statusStyle(
                  anak.status_gizi
                )}`}
              >
                {anak.status_gizi || 'Belum diperiksa'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
            <Calendar size={15} />
            Pemeriksaan terakhir: {formatTanggal(tanggalPeriksa)}
          </div>
        </div>

        {/* Hasil Konsultasi Kader */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-4">
            <MessageSquare size={19} className="text-teal-700" />
            <h3 className="font-bold text-slate-900">
              Hasil Konsultasi dengan Kader
            </h3>
          </div>

          {catatan?.trim() ? (
            <div className="flex-1 bg-teal-50/60 border border-teal-100 rounded-xl p-5">
              <div className="flex items-center gap-2 text-teal-800 mb-3">
                <Activity size={17} />
                <p className="text-sm font-semibold">Catatan kader</p>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                {catatan}
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-[180px] bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-center">
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                <MessageSquare size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                Belum ada catatan konsultasi
              </p>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Hasil konsultasi akan ditampilkan setelah kader menambahkan
                catatan pemeriksaan anak.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const initialFormAnak = {
  nama_balita: '',
  tanggal_lahir: '',
  jenis_kelamin: '',
};

export default function DataAnakWarga({ user }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formAnak, setFormAnak] = useState(initialFormAnak);
  const [daftarAnak, setDaftarAnak] = useState([]);
  const [pemeriksaanList, setPemeriksaanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);
  const userId = user?.id;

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
    if (!userId) return;
    let cancelled = false;
    Promise.all([api.getBalita(userId), api.getPemeriksaan()])
      .then(([balitaData, pemeriksaanData]) => {
        if (cancelled) return;
        setDaftarAnak(balitaData || []);
        setPemeriksaanList(pemeriksaanData || []);
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Gagal memuat data anak dari server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshKey]);

  // Menggabungkan profil anak dengan pemeriksaan terbarunya
  const dataAnak = daftarAnak.map((anak) => {
    const latestPemeriksaan = pemeriksaanList.find(
      (p) =>
        p.balita_id === anak.id ||
        (normalisasi(p.nama_balita) === normalisasi(anak.nama_balita) &&
          normalisasi(p.nama_ibu) === normalisasi(anak.nama_ibu))
    );

    if (!latestPemeriksaan) {
      return {
        ...anak,
        status_gizi: 'Belum diperiksa',
      };
    }

    return {
      ...anak,
      berat_badan: latestPemeriksaan.berat_badan,
      tinggi_badan: latestPemeriksaan.tinggi_badan,
      usia_bulan: latestPemeriksaan.usia_bulan,
      status_gizi: latestPemeriksaan.status_gizi,
      tanggal_periksa: latestPemeriksaan.tanggal_periksa,
      catatan: latestPemeriksaan.catatan,
    };
  });

  const handleChange = (e) => {
    setFormAnak((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormAnak(initialFormAnak);
    setError('');
    setShowForm(!showForm);
  };

  const handleStartEdit = (anak) => {
    setEditingId(anak.id);
    setFormAnak({
      nama_balita: anak.nama_balita || '',
      tanggal_lahir: toIsoDateOnly(anak.tanggal_lahir),
      jenis_kelamin: anak.jenis_kelamin || '',
    });
    setError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAnak = async (id) => {
    try {
      await api.deleteBalita(id);
      setDaftarAnak((prev) => prev.filter((item) => item.id !== id));
      showToast('Data anak berhasil dihapus.');
    } catch (err) {
      setLoadError(err.message || 'Gagal menghapus data anak.');
    }
  };

  const handleSubmitAnak = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !formAnak.nama_balita.trim() ||
      !formAnak.tanggal_lahir ||
      !formAnak.jenis_kelamin
    ) {
      setError('Harap lengkapi seluruh data anak.');
      return;
    }

    if (new Date(`${formAnak.tanggal_lahir}T00:00:00`) > new Date()) {
      setError('Tanggal lahir tidak boleh melebihi hari ini.');
      return;
    }

    if (!editingId) {
      const sudahAda = daftarAnak.some(
        (item) =>
          normalisasi(item.nama_balita) === normalisasi(formAnak.nama_balita)
      );
      if (sudahAda) {
        setError('Nama anak tersebut sudah terdaftar.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const namaIbu = user?.nama_lengkap || user?.nama || 'Warga';
      if (editingId) {
        const updated = await api.updateBalita(editingId, {
          nama_balita: formAnak.nama_balita.trim(),
          nama_ibu: namaIbu,
          tanggal_lahir: formAnak.tanggal_lahir,
          jenis_kelamin: formAnak.jenis_kelamin,
        });
        setDaftarAnak((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item))
        );
        showToast('Data anak berhasil diperbarui.');
      } else {
        const created = await api.createBalita({
          user_id: user.id,
          nama_balita: formAnak.nama_balita.trim(),
          nama_ibu: namaIbu,
          tanggal_lahir: formAnak.tanggal_lahir,
          jenis_kelamin: formAnak.jenis_kelamin,
        });
        setDaftarAnak((prev) => [created, ...prev]);
        showToast('Data anak berhasil ditambahkan.');
      }

      setFormAnak(initialFormAnak);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Data gagal disimpan. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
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

      {/* Header Halaman */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Data Diri Anak</h2>
          <p className="text-sm text-slate-500 mt-1">
            Pantau data kesehatan dan hasil pemeriksaan anak yang dicatat oleh
            kader Posyandu.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
        >
          <Plus size={18} />
          {showForm ? 'Tutup Form' : 'Tambah Anak'}
        </button>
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

      {/* Form Tambah / Ubah Anak */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Baby size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">
                {editingId ? 'Ubah Data Anak' : 'Tambah Data Anak'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {editingId
                  ? 'Perbarui identitas anak terdaftar.'
                  : 'Daftarkan anak untuk memantau pemeriksaan.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitAnak} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nama Anak */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Nama lengkap anak
                </label>
                <input
                  type="text"
                  name="nama_balita"
                  value={formAnak.nama_balita}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap anak"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {/* Tanggal Lahir */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Tanggal lahir
                </label>
                <input
                  type="date"
                  name="tanggal_lahir"
                  value={formAnak.tanggal_lahir}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {/* Jenis Kelamin */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">
                  Jenis kelamin
                </label>
                <select
                  name="jenis_kelamin"
                  value={formAnak.jenis_kelamin}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 flex items-start gap-2">
              <Info size={17} className="text-teal-700 shrink-0 mt-0.5" />
              <p className="text-xs text-teal-800 leading-relaxed">
                Berat badan, tinggi badan, status gizi, dan hasil konsultasi
                akan dilengkapi melalui pemeriksaan oleh kader Posyandu.
              </p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormAnak(initialFormAnak);
                  setError('');
                }}
                className="px-4 py-2.5 border border-slate-300 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                {isSubmitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Anak'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Judul Daftar Anak */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Daftar Anak</h3>
        <span className="text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-100 px-3 py-1.5 rounded-full">
          {dataAnak.length} anak terdaftar
        </span>
      </div>

      {/* Konten Daftar Anak (Loading / Success / Empty) */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex flex-col items-center gap-2">
          <Loader2 size={28} className="animate-spin text-teal-700" />
          <p className="text-sm">Memuat data anak...</p>
        </div>
      ) : dataAnak.length > 0 ? (
        <div className="space-y-6">
          {dataAnak.map((anak, index) => (
            <div key={anak.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </span>
                <h3 className="text-sm font-semibold text-slate-600">
                  Anak {index + 1}
                </h3>
              </div>

              <ProfilAnak
                anak={anak}
                onEdit={handleStartEdit}
                onDelete={handleDeleteAnak}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-14 h-14 bg-teal-50 rounded-xl flex items-center justify-center text-teal-700 mx-auto mb-4">
            <Baby size={28} />
          </div>
          <h3 className="font-semibold text-slate-800">Belum ada data anak</h3>
          <p className="text-sm text-slate-500 mt-2">
            Tambahkan data anak untuk mulai memantau hasil pemeriksaan.
          </p>
        </div>
      )}

      {/* Informasi Tambahan */}
      <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-5 flex items-start gap-3">
        <Info size={18} className="text-teal-700 shrink-0 mt-0.5" />
        <p className="text-xs text-teal-900 leading-relaxed">
          Data kesehatan anak bersumber dari pemeriksaan kader Posyandu dan
          tidak dapat diubah oleh warga. Hasil skrining gizi merupakan informasi
          awal, bukan diagnosis medis.
        </p>
      </div>
    </div>
  );
}
