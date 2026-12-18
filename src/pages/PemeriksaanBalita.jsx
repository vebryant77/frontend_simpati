import { useState, useMemo, useEffect } from 'react';
import {
  Save,
  AlertCircle,
  CheckCircle2,
  Activity,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  hitungUsiaBulan,
  hitungSkriningGizi,
  parseAngkaDesimal,
} from '../utils/whoGizi';
import { api } from '../services/api';

function getTodayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function toIsoDateOnly(dateStr) {
  if (!dateStr) return '';
  const match = String(dateStr).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

const createInitialForm = () => ({
  balita_id: '',
  nama_balita: '',
  nama_ibu: '',
  tanggal_lahir: '',
  tanggal_periksa: getTodayIso(),
  jenis_kelamin: '',
  posisi_ukur: '',
  berat_badan: '',
  tinggi_badan: '',
  catatan: '',
});

export default function PemeriksaanBalita({ user }) {
  const [form, setForm] = useState(createInitialForm);
  const [balitaList, setBalitaList] = useState([]);
  const [loadingBalita, setLoadingBalita] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [riwayatTersimpan, setRiwayatTersimpan] = useState([]);

  const [refreshKey, setRefreshKey] = useState(0);

  const handleRetryBalita = () => {
    setLoadingBalita(true);
    setLoadError('');
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let cancelled = false;
    api
      .getBalita()
      .then((data) => {
        if (cancelled) return;
        setBalitaList(data || []);
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Gagal memuat daftar balita.');
      })
      .finally(() => {
        if (!cancelled) setLoadingBalita(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const usiaBulan = useMemo(
    () => hitungUsiaBulan(form.tanggal_lahir, form.tanggal_periksa),
    [form.tanggal_lahir, form.tanggal_periksa]
  );

  const hasilSkrining = useMemo(() => {
    if (usiaBulan === null || usiaBulan < 0) return null;
    return hitungSkriningGizi({
      jenisKelamin: form.jenis_kelamin,
      posisi: form.posisi_ukur,
      beratBadan: form.berat_badan,
      tinggiBadan: form.tinggi_badan,
    });
  }, [usiaBulan, form.jenis_kelamin, form.posisi_ukur, form.berat_badan, form.tinggi_badan]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSelectBalita = (e) => {
    const selectedId = e.target.value;
    if (!selectedId) {
      setForm((prev) => ({
        ...prev,
        balita_id: '',
        nama_balita: '',
        nama_ibu: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
      }));
      return;
    }

    const found = balitaList.find((b) => String(b.id) === String(selectedId));
    if (found) {
      setForm((prev) => ({
        ...prev,
        balita_id: String(found.id),
        nama_balita: found.nama_balita || '',
        nama_ibu: found.nama_ibu || '',
        tanggal_lahir: toIsoDateOnly(found.tanggal_lahir),
        jenis_kelamin: found.jenis_kelamin || '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.nama_balita.trim() ||
      !form.nama_ibu.trim() ||
      !form.tanggal_lahir ||
      !form.tanggal_periksa ||
      !form.jenis_kelamin ||
      !form.posisi_ukur ||
      !form.berat_badan.trim() ||
      !form.tinggi_badan.trim()
    ) {
      setError('Harap isi seluruh kolom pemeriksaan terlebih dahulu.');
      return;
    }

    if (usiaBulan < 0) {
      setError('Tanggal pemeriksaan tidak boleh lebih awal dari tanggal lahir.');
      return;
    }

    if (!hasilSkrining) {
      setError('Pastikan berat badan (kg) dan panjang/tinggi badan (45–120 cm) valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        balita_id: form.balita_id ? Number(form.balita_id) : null,
        nama_balita: form.nama_balita.trim(),
        nama_ibu: form.nama_ibu.trim(),
        tanggal_lahir: form.tanggal_lahir,
        jenis_kelamin: form.jenis_kelamin,
        tanggal_periksa: form.tanggal_periksa,
        usia_bulan: usiaBulan,
        posisi_ukur: form.posisi_ukur === 'terlentang' ? 'Terlentang' : 'Berdiri',
        berat_badan: parseAngkaDesimal(form.berat_badan),
        tinggi_badan: parseAngkaDesimal(form.tinggi_badan),
        status_gizi: hasilSkrining.status,
        catatan: form.catatan.trim(),
        created_by: user?.id || null,
      };

      const saved = await api.createPemeriksaan(payload);
      setRiwayatTersimpan((prev) => [saved, ...prev]);

      if (!form.balita_id) {
        setRefreshKey((k) => k + 1);
      }

      setForm(createInitialForm());
      setToast(`Pemeriksaan ${saved.nama_balita} berhasil disimpan!`);
      setTimeout(() => setToast(''), 3500);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data pemeriksaan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const badgeStyle = (kode) => {
    switch (kode) {
      case 'normal':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'kurang':
      case 'risiko':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'buruk':
      case 'lebih':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const isExistingSelected = Boolean(form.balita_id);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-slate-900">Pemeriksaan Balita</h2>
        <p className="text-sm text-slate-500 mt-1">
          Catat pengukuran balita dan lihat hasil skrining gizi awal secara otomatis.
        </p>
      </div>

      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={handleRetryBalita}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer shrink-0"
          >
            <RefreshCw size={13} />
            <span>Muat ulang</span>
          </button>
        </div>
      )}

      {/* Layout 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Kolom Kiri (2/3): Form Data Pemeriksaan */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 h-full"
        >
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900">Data pemeriksaan</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih balita terdaftar atau masukkan data balita baru, lalu isi hasil pengukuran.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Pilihan Balita Terdaftar */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Pilih balita terdaftar
                </label>
                {loadingBalita && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Loader2 size={12} className="animate-spin" />
                    Memuat...
                  </span>
                )}
              </div>
              <select
                value={form.balita_id}
                onChange={handleSelectBalita}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="">+ Input data balita baru</option>
                {balitaList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nama_balita} (Ibu: {b.nama_ibu} · {b.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nama balita
                </label>
                <input
                  type="text"
                  name="nama_balita"
                  value={form.nama_balita}
                  onChange={handleChange}
                  disabled={isExistingSelected}
                  placeholder="Contoh: Aisyah Putri"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-100 disabled:text-slate-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nama ibu
                </label>
                <input
                  type="text"
                  name="nama_ibu"
                  value={form.nama_ibu}
                  onChange={handleChange}
                  disabled={isExistingSelected}
                  placeholder="Nama lengkap ibu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-100 disabled:text-slate-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Tanggal lahir
                </label>
                <input
                  type="date"
                  name="tanggal_lahir"
                  value={form.tanggal_lahir}
                  onChange={handleChange}
                  disabled={isExistingSelected}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-100 disabled:text-slate-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Tanggal pemeriksaan
                </label>
                <input
                  type="date"
                  name="tanggal_periksa"
                  value={form.tanggal_periksa}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Jenis kelamin
                </label>
                <select
                  name="jenis_kelamin"
                  value={form.jenis_kelamin}
                  onChange={handleChange}
                  disabled={isExistingSelected}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-100 disabled:text-slate-600"
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Posisi pengukuran
                </label>
                <select
                  name="posisi_ukur"
                  value={form.posisi_ukur}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="">Pilih posisi</option>
                  <option value="terlentang">Terlentang (PB)</option>
                  <option value="berdiri">Berdiri (TB)</option>
                </select>
              </div>
            </div>

            {/* Info Usia Otomatis */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm flex items-center justify-between">
              <span className="text-slate-600">Usia saat diperiksa:</span>
              <span className="font-bold text-slate-900">
                {usiaBulan === null
                  ? '—'
                  : usiaBulan < 0
                  ? 'Tanggal tidak valid'
                  : `${usiaBulan} bulan`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Berat badan (kg)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  name="berat_badan"
                  value={form.berat_badan}
                  onChange={handleChange}
                  placeholder="Contoh: 12,5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Gunakan koma atau titik untuk angka desimal.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Panjang/tinggi badan (cm)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  name="tinggi_badan"
                  value={form.tinggi_badan}
                  onChange={handleChange}
                  placeholder="Contoh: 90,2"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          </div>
          {/* Catatan Konsultasi Kader */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Hasil konsultasi dengan kader
            </label>

            <textarea
              name="catatan"
              value={form.catatan}
              onChange={handleChange}
              rows={4}
              placeholder="Tuliskan hasil konsultasi atau saran untuk orang tua balita..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 resize-y"
            />

            <p className="text-xs text-slate-400">
              Catatan ini akan ditampilkan pada halaman Data Diri Anak milik warga.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <Save size={16} />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Pemeriksaan'}</span>
            </button>
          </div>
        </form>

        {/* Kolom Kanan (1/3): Panel Skrining Gizi */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 h-full">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <Activity size={18} className="text-teal-700" />
            <h3 className="text-base font-bold text-slate-900">Skrining gizi</h3>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            {hasilSkrining ? (
              <div className="space-y-3">
                <div className={`p-5 rounded-xl border ${badgeStyle(hasilSkrining.kode)}`}>
                  <p className="text-xs font-medium opacity-80">Hasil skrining awal</p>
                  <p className="text-xl font-bold mt-0.5">{hasilSkrining.status}</p>
                  <p className="text-xs mt-1.5 leading-relaxed">{hasilSkrining.keterangan}</p>
                </div>
                <div className="text-xs text-slate-500 flex justify-between px-1">
                  <span>Estimasi Z-Score (BB/TB)</span>
                  <span className="font-semibold text-slate-800">{hasilSkrining.zScore} SD</span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center h-full flex flex-col items-center justify-center">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mb-3">
                  <Activity size={18} />
                </div>
                <p className="text-xs font-semibold text-slate-700 mb-1">
                  Menunggu data pengukuran
                </p>
                <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                  Hasil akan terlihat setelah tanggal, jenis kelamin, posisi, berat, dan
                  panjang/tinggi diisi.
                </p>
              </div>
            )}
          </div>

          {/* Disclaimer Standar WHO */}
          <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-4 text-xs text-teal-900 leading-relaxed flex gap-2.5 mt-auto">
            <Info size={16} className="text-teal-700 shrink-0 mt-0.5" />
            <p>
              Hasil ini adalah skrining awal berdasarkan standar WHO (BB/PB atau BB/TB), bukan
              diagnosis. Hasil perlu diverifikasi tenaga kesehatan. Stunting dinilai dengan
              indikator PB/U atau TB/U, bukan BB/PB atau BB/TB.
            </p>
          </div>
        </div>
      </div>

      {/* Ringkasan Input Sesi Ini */}
      {riwayatTersimpan.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Baru saja dicatat ({riwayatTersimpan.length})
          </h3>
          <div className="divide-y divide-slate-100 text-sm">
            {riwayatTersimpan.map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{item.nama_balita}</p>
                  <p className="text-xs text-slate-500">
                    {item.nama_ibu} · {item.usia_bulan} bulan · {item.berat_badan} kg /{' '}
                    {item.tinggi_badan} cm
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
                  {item.status_gizi}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
