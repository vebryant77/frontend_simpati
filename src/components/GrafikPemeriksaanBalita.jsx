import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Activity, ArrowRight, Stethoscope } from 'lucide-react';

const STATUS_CONFIG = [
  { key: 'Normal', color: '#0f766e', badgeBg: 'bg-teal-50 text-teal-700', barClass: 'bg-teal-700', dotClass: 'bg-teal-700' },
  { key: 'Gizi kurang', color: '#f59e0b', badgeBg: 'bg-amber-50 text-amber-700', barClass: 'bg-amber-500', dotClass: 'bg-amber-500' },
  { key: 'Malnutrisi', color: '#e11d48', badgeBg: 'bg-rose-50 text-rose-700', barClass: 'bg-rose-600', dotClass: 'bg-rose-600' },
  { key: 'Berisiko gizi lebih', color: '#fb923c', badgeBg: 'bg-orange-50 text-orange-700', barClass: 'bg-orange-400', dotClass: 'bg-orange-400' },
  { key: 'Gizi lebih', color: '#be123c', badgeBg: 'bg-rose-50 text-rose-800', barClass: 'bg-rose-700', dotClass: 'bg-rose-700' },
];

function normalizeStatusKey(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'normal' || s === 'gizi baik (normal)' || s.includes('normal')) {
    return 'Normal';
  }
  if (s === 'gizi buruk' || s === 'malnutrisi') {
    return 'Malnutrisi';
  }
  const matched = STATUS_CONFIG.find((item) => item.key.toLowerCase() === s);
  return matched ? matched.key : 'Normal';
}

function getStatusMeta(status) {
  const key = normalizeStatusKey(status);
  return STATUS_CONFIG.find((item) => item.key === key) || STATUS_CONFIG[0];
}

function parseDateSafe(dateStr) {
  if (!dateStr) return null;
  const isoMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function GrafikPemeriksaanBalita({
  pemeriksaanList = [],
  bulanAktif,
  tahunAktif,
  bulanLabel,
  modeLaporan = false,
}) {
  const [metrik, setMetrik] = useState('bb'); // 'bb' | 'tb'
  const [scope, setScope] = useState('bulan'); // 'bulan' | 'semua'
  const [hoveredId, setHoveredId] = useState(null);

  const dataBulanIni = useMemo(() => {
    return pemeriksaanList.filter((item) => {
      const d = parseDateSafe(item.tanggal_periksa || item.tanggal_pemeriksaan);
      return d && d.getMonth() === bulanAktif && d.getFullYear() === tahunAktif;
    });
  }, [pemeriksaanList, bulanAktif, tahunAktif]);

  const dataTampil =
    modeLaporan || scope === 'bulan' ? dataBulanIni : pemeriksaanList;

  const stats = useMemo(() => {
    if (dataTampil.length === 0) {
      return { avgBB: '0', avgTB: '0', avgUsia: '0', perluTindakLanjut: 0 };
    }
    const totalBB = dataTampil.reduce((acc, item) => acc + Number(item.berat_badan || 0), 0);
    const totalTB = dataTampil.reduce((acc, item) => acc + Number(item.tinggi_badan || 0), 0);
    const totalUsia = dataTampil.reduce((acc, item) => acc + Number(item.usia_bulan || 0), 0);
    const perluTindakLanjut = dataTampil.filter(
      (item) => normalizeStatusKey(item.status_gizi) !== 'Normal'
    ).length;

    return {
      avgBB: (totalBB / dataTampil.length).toFixed(1),
      avgTB: (totalTB / dataTampil.length).toFixed(1),
      avgUsia: Math.round(totalUsia / dataTampil.length),
      perluTindakLanjut,
    };
  }, [dataTampil]);

  const distribusiStatus = useMemo(() => {
    const total = dataTampil.length;
    return STATUS_CONFIG.map((cfg) => {
      const count = dataTampil.filter(
        (item) => normalizeStatusKey(item.status_gizi) === cfg.key
      ).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...cfg, count, pct };
    });
  }, [dataTampil]);

  const chartBars = useMemo(() => {
    const step = metrik === 'bb' ? 5 : 25;
    const rawMax = dataTampil.reduce((max, item) => {
      const val = metrik === 'bb' ? Number(item.berat_badan || 0) : Number(item.tinggi_badan || 0);
      return Math.max(max, val);
    }, 0);
    const yMax = Math.max(step * 4, Math.ceil((rawMax || step) / step) * step);
    const ticks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
    return { yMax, ticks };
  }, [dataTampil, metrik]);

  const activeItem = useMemo(
    () => dataTampil.find((item) => item.id === hoveredId) || null,
    [dataTampil, hoveredId]
  );

  // Hitung segmen donut SVG (radius 54, circumference ~339.29)
  const donutRadius = 54;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSegments = useMemo(() => {
    const total = dataTampil.length;
    if (total === 0) return [];
    let offset = 0;
    return distribusiStatus
      .filter((s) => s.count > 0)
      .map((s) => {
        const length = (s.count / total) * donutCircumference;
        const segment = {
          ...s,
          dashArray: `${length} ${donutCircumference - length}`,
          dashOffset: -offset,
        };
        offset += length;
        return segment;
      });
  }, [dataTampil.length, distribusiStatus, donutCircumference]);

  const periodeText =
    modeLaporan || scope === 'bulan'
      ? `${bulanLabel} ${tahunAktif}`
      : 'Semua Periode';

  return (
    <section aria-label="Grafik Pemeriksaan Balita" className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      {/* KARTU KIRI: Grafik Pengukuran Berat & Tinggi Badan Balita */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5 h-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <BarChart3 size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Grafik Pemeriksaan Balita
              </h3>
              <p className="text-xs text-slate-500">
                {dataTampil.length} balita tercatat · {periodeText}
              </p>
            </div>
          </div>

          {/* Switcher Metrik */}
          <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMetrik('bb')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                metrik === 'bb'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Berat (kg)
            </button>
            <button
              type="button"
              onClick={() => setMetrik('tb')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                metrik === 'tb'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tinggi (cm)
            </button>
          </div>
        </div>

        {dataTampil.length === 0 ? (
          <div className="flex-1 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-8 text-center flex flex-col items-center justify-center">
            <Stethoscope size={32} className="text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              Belum ada pemeriksaan pada {periodeText}
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Catat pemeriksaan balita atau tampilkan seluruh data yang tersimpan.
            </p>
            {!modeLaporan && pemeriksaanList.length > 0 && (
              <button
                type="button"
                onClick={() => setScope('semua')}
                className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Tampilkan Semua Data ({pemeriksaanList.length})
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Info Tooltip Interaktif */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              {activeItem ? (
                <>
                  <span className="font-semibold text-slate-800">
                    {activeItem.nama_balita} ({activeItem.usia_bulan} bln)
                  </span>
                  <div className="flex items-center gap-3 text-slate-600">
                    <span>
                      BB: <strong className="text-slate-900">{activeItem.berat_badan} kg</strong>
                    </span>
                    <span>
                      TB: <strong className="text-slate-900">{activeItem.tinggi_badan} cm</strong>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        getStatusMeta(activeItem.status_gizi).badgeBg
                      }`}
                    >
                      {activeItem.status_gizi}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-slate-500">
                    Arahkan kursor ke batang grafik untuk melihat detail balita.
                  </span>
                  {!modeLaporan && (
                    <button
                      type="button"
                      onClick={() => setScope(scope === 'bulan' ? 'semua' : 'bulan')}
                      className="font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                    >
                      {scope === 'bulan' ? 'Lihat semua periode' : 'Filter bulan aktif'}
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Area Bar Chart */}
            <div className="flex-1 flex flex-col justify-end pt-2">
              <div className="relative h-56 flex items-end gap-3 pl-9 pr-2 pb-7">
                {/* Garis Grid Y-Axis */}
                <div className="absolute inset-0 left-9 right-2 bottom-7 flex flex-col justify-between pointer-events-none">
                  {[...chartBars.ticks].reverse().map((tick, idx) => (
                    <div key={idx} className="relative flex items-center w-full">
                      <span className="absolute -left-9 w-7 text-right text-[11px] font-medium text-slate-400">
                        {Math.round(tick)}
                      </span>
                      <div className="w-full border-t border-dashed border-slate-200" />
                    </div>
                  ))}
                </div>

                {/* Batang Per Balita */}
                {dataTampil.slice(0, 8).map((item) => {
                  const val =
                    metrik === 'bb' ? Number(item.berat_badan || 0) : Number(item.tinggi_badan || 0);
                  const heightPct = Math.min(100, Math.max(6, (val / chartBars.yMax) * 100));
                  const meta = getStatusMeta(item.status_gizi);
                  const firstName = String(item.nama_balita || '').split(' ')[0];
                  const isHovered = hoveredId === item.id;

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
                    >
                      <span
                        className={`text-[11px] font-bold mb-1 transition-colors ${
                          isHovered ? 'text-teal-800' : 'text-slate-600'
                        }`}
                      >
                        {val}
                      </span>
                      <div
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: meta.color,
                        }}
                        className={`w-full max-w-[42px] rounded-t-xl transition-all duration-200 ${
                          isHovered ? 'opacity-100 scale-x-105 shadow-sm' : 'opacity-85 hover:opacity-100'
                        }`}
                      />
                      <span
                        title={item.nama_balita}
                        className="absolute -bottom-6 text-[11px] font-medium text-slate-600 truncate max-w-full"
                      >
                        {firstName}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Ringkasan Rata-rata */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center mt-auto">
          <div className="bg-slate-50 rounded-xl py-2.5 px-2">
            <p className="text-[11px] text-slate-500">Rata-rata BB</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{stats.avgBB} kg</p>
          </div>
          <div className="bg-slate-50 rounded-xl py-2.5 px-2">
            <p className="text-[11px] text-slate-500">Rata-rata TB</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{stats.avgTB} cm</p>
          </div>
          <div className="bg-slate-50 rounded-xl py-2.5 px-2">
            <p className="text-[11px] text-slate-500">Rata-rata Usia</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{stats.avgUsia} bln</p>
          </div>
        </div>
      </div>

      {/* KARTU KANAN: Distribusi Status Gizi Balita */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5 h-full">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Activity size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Distribusi Status Gizi
              </h3>
              <p className="text-xs text-slate-500">
                Rekap hasil skrining awal (standar WHO BB/TB)
              </p>
            </div>
          </div>

          {!modeLaporan && (
            <Link
              to="/kader/pemeriksaan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 shrink-0"
            >
              <span>Catat baru</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <div className="flex-1 flex flex-col sm:flex-row items-center gap-6 py-2">
          {/* Donut Chart SVG */}
          <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={donutRadius}
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth="18"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900 leading-none">
                {dataTampil.length}
              </span>
              <span className="text-[11px] font-medium text-slate-500 mt-1">
                Balita diperiksa
              </span>
            </div>
          </div>

          {/* Legenda Status Gizi */}
          <div className="flex-1 w-full space-y-3">
            {distribusiStatus.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dotClass}`} />
                    <span className="font-medium text-slate-700">{item.key}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.count} <span className="text-slate-400 font-normal">({item.pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.barClass} transition-all duration-300`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Catatan Tindak Lanjut */}
        <div
          className={`rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-2 mt-auto border ${
            stats.perluTindakLanjut > 0
              ? 'bg-rose-50/70 border-rose-100 text-rose-800'
              : 'bg-teal-50/70 border-teal-100 text-teal-900'
          }`}
        >
          <span>
            {stats.perluTindakLanjut > 0 ? (
              <>
                <strong>{stats.perluTindakLanjut} balita</strong> terdeteksi di luar kategori normal dan memerlukan pemantauan/rujukan lanjut.
              </>
            ) : (
              'Seluruh balita pada periode ini berada dalam rentang status gizi normal.'
            )}
          </span>
          {!modeLaporan && (
            <Link
              to="/kader/laporan"
              className="font-semibold underline underline-offset-2 shrink-0"
            >
              Lihat laporan
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
