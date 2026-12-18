import { useState, useEffect } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';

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

export default function JadwalWarga() {
  const now = new Date();
  const [jadwalList, setJadwalList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bulanAktif, setBulanAktif] = useState(now.getMonth());
  const [tahunAktif, setTahunAktif] = useState(now.getFullYear());

  const [refreshKey, setRefreshKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let cancelled = false;
    api
      .getJadwal()
      .then((data) => {
        if (cancelled) return;
        setJadwalList(data || []);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat jadwal Posyandu.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const filteredJadwal = jadwalList
    .filter((item) => {
      const date = parseDateSafe(item.tanggal_kegiatan);
      return date.getMonth() === bulanAktif && date.getFullYear() === tahunAktif;
    })
    .sort((a, b) => parseDateSafe(a.tanggal_kegiatan) - parseDateSafe(b.tanggal_kegiatan));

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
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-slate-900">Jadwal Posyandu</h2>
        <p className="text-sm text-slate-500 mt-1">
          Lihat tanggal, waktu, dan lokasi setiap kegiatan Posyandu.
        </p>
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

      {/* Tabel Jadwal */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Kegiatan bulan ini</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {filteredJadwal.length} kegiatan · {BULAN_ID[bulanAktif]} {tahunAktif}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-slate-800 px-3 min-w-[130px] text-center">
              {BULAN_ID[bulanAktif]} {tahunAktif}
            </span>
            <button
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
              Tidak ada kegiatan Posyandu pada {BULAN_ID[bulanAktif]} {tahunAktif}.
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pengingat Buku KIA */}
      <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-6 flex items-center gap-3 text-sm text-teal-900">
        <Info size={18} className="text-teal-700 shrink-0" />
        <p>
          <span className="font-semibold">Pengingat Buku KIA.</span> Bawa Buku KIA saat
          mengikuti kegiatan Posyandu.
        </p>
      </div>
    </div>
  );
}
