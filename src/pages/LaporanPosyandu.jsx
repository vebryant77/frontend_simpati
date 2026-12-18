import { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FileSpreadsheet,
  Info,
  ClipboardList,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import GrafikPemeriksaanBalita from '../components/GrafikPemeriksaanBalita';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const BULAN_SINGKAT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function parseDateSafe(dateStr) {
  if (!dateStr) return null;
  const isoMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? null : d;
}

function normalizeStatusGizi(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'normal' || s === 'gizi baik (normal)' || s.includes('normal')) {
    return 'Normal';
  }
  if (s === 'gizi buruk' || s === 'malnutrisi') {
    return 'Malnutrisi';
  }
  if (s === 'gizi kurang') return 'Gizi kurang';
  if (s === 'berisiko gizi lebih') return 'Berisiko gizi lebih';
  if (s === 'gizi lebih') return 'Gizi lebih';
  return status || '-';
}

export default function LaporanPosyandu() {
  const now = new Date();
  const [jadwalList, setJadwalList] = useState([]);
  const [pemeriksaanList, setPemeriksaanList] = useState([]);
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
    Promise.all([api.getJadwal(), api.getPemeriksaan()])
      .then(([jadwalData, pemeriksaanData]) => {
        if (cancelled) return;
        setJadwalList(jadwalData || []);
        setPemeriksaanList(pemeriksaanData || []);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat data laporan dari server.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const jadwalBulanIni = jadwalList.filter((item) => {
    const d = parseDateSafe(item.tanggal_kegiatan);
    return d && d.getMonth() === bulanAktif && d.getFullYear() === tahunAktif;
  });

  const pemeriksaanBulanIni = pemeriksaanList.filter((item) => {
    const d = parseDateSafe(item.tanggal_periksa || item.tanggal_pemeriksaan);
    return d && d.getMonth() === bulanAktif && d.getFullYear() === tahunAktif;
  });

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
    if (!d) return '-';
    return `${d.getDate()} ${BULAN_SINGKAT[d.getMonth()]} ${d.getFullYear()}`;
  };

  // Ekspor ke Excel (format CSV UTF-8)
  const handleExportExcel = () => {
    const headers = [
      'Nama Balita',
      'Nama Ibu',
      'Tanggal Periksa',
      'Usia (Bulan)',
      'BB (kg)',
      'PB/TB (cm)',
      'Skrining Gizi',
    ];

    const rows = pemeriksaanBulanIni.map((item) => [
      `"${item.nama_balita}"`,
      `"${item.nama_ibu}"`,
      `"${formatTanggal(item.tanggal_periksa || item.tanggal_pemeriksaan)}"`,
      item.usia_bulan,
      item.berat_badan,
      item.tinggi_badan,
      `"${item.status_gizi}"`,
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan-Posyandu-${BULAN_ID[bulanAktif]}-${tahunAktif}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Ekspor dokumen laporan PDF
  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const periode = `${BULAN_ID[bulanAktif]} ${tahunAktif}`;

    // Identitas dokumen
    doc.setProperties({
      title: `Laporan Posyandu - ${periode}`,
      subject: 'Laporan Pemeriksaan Kesehatan Balita',
      author: 'SIMPATI',
    });

    // Kop laporan
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);

    doc.text('POSYANDU MELATI', pageWidth / 2, 17, {
      align: 'center',
    });

    doc.setFontSize(11);
    doc.text('DESA SUKAMAJU', pageWidth / 2, 23, {
      align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    doc.text(
      'Sistem Informasi Pelayanan Posyandu',
      pageWidth / 2,
      29,
      { align: 'center' }
    );

    // Garis kop dokumen
    doc.setLineWidth(0.6);
    doc.line(14, 34, pageWidth - 14, 34);

    doc.setLineWidth(0.2);
    doc.line(14, 35.5, pageWidth - 14, 35.5);

    // Judul laporan
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);

    doc.text(
      'LAPORAN PEMERIKSAAN KESEHATAN BALITA',
      pageWidth / 2,
      45,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    doc.text(`Periode: ${periode}`, 14, 56);

    doc.text(
      `Jumlah kegiatan terdaftar: ${jadwalBulanIni.length}`,
      14,
      62
    );

    doc.text(
      `Jumlah pemeriksaan: ${pemeriksaanBulanIni.length}`,
      14,
      68
    );

    // A. Data pemeriksaan
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('A. Data Pemeriksaan Balita', 14, 78);

    const dataTabel = pemeriksaanBulanIni.map((item, index) => [
      index + 1,
      item.nama_balita,
      item.nama_ibu,
      formatTanggal(item.tanggal_periksa || item.tanggal_pemeriksaan),
      item.usia_bulan ?? '-',
      item.berat_badan ?? '-',
      item.tinggi_badan ?? '-',
      item.status_gizi || '-',
    ]);

    autoTable(doc, {
      startY: 83,
      head: [[
        'No.',
        'Nama Balita',
        'Nama Ibu',
        'Tanggal Periksa',
        'Usia (bln)',
        'BB (kg)',
        'PB/TB (cm)',
        'Status Gizi',
      ]],
      body: dataTabel.length > 0
        ? dataTabel
        : [[{
            content: 'Belum ada data pemeriksaan pada periode ini.',
            colSpan: 8,
            styles: { halign: 'center' },
          }]],
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2.5,
        textColor: [30, 30, 30],
        lineColor: [180, 180, 180],
        lineWidth: 0.15,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        halign: 'center',
      },
      columnStyles: {
        0: { halign: 'center' },
        4: { halign: 'center' },
        5: { halign: 'center' },
        6: { halign: 'center' },
      },
      margin: {
        top: 15,
        bottom: 20,
        left: 14,
        right: 14,
      },
      showHead: 'everyPage',
    });

    // Menentukan posisi bagian berikutnya
    let posisiY = doc.lastAutoTable.finalY + 12;

    if (posisiY > 220) {
      doc.addPage();
      posisiY = 20;
    }

    // B. Ringkasan status gizi
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('B. Ringkasan Status Gizi', 14, posisiY);

    const kategoriGizi = [
      'Normal',
      'Gizi kurang',
      'Malnutrisi',
      'Berisiko gizi lebih',
      'Gizi lebih',
    ];

    const total = pemeriksaanBulanIni.length;

    const ringkasanGizi = kategoriGizi.map((status) => {
      const jumlah = pemeriksaanBulanIni.filter(
        (item) => normalizeStatusGizi(item.status_gizi) === status
      ).length;

      const persen =
        total > 0
          ? ((jumlah / total) * 100).toFixed(1)
          : '0';

      return [status, jumlah, `${persen}%`];
    });

    autoTable(doc, {
      startY: posisiY + 5,
      head: [[
        'Status Gizi',
        'Jumlah Pemeriksaan',
        'Persentase',
      ]],
      body: ringkasanGizi,
      theme: 'grid',
      styles: {
        fontSize: 10,
        cellPadding: 3,
        textColor: [30, 30, 30],
        lineColor: [180, 180, 180],
        lineWidth: 0.15,
      },
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
      },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'center' },
      },
      margin: {
        top: 15,
        bottom: 20,
        left: 14,
        right: 14,
      },
      showHead: 'everyPage',
    });

    // Catatan laporan
    posisiY = doc.lastAutoTable.finalY + 10;

    if (posisiY > 235) {
      doc.addPage();
      posisiY = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Catatan:', 14, posisiY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    const catatan = doc.splitTextToSize(
      'Hasil skrining gizi merupakan informasi awal ' +
      'berdasarkan estimasi pengukuran berat badan terhadap ' +
      'panjang atau tinggi badan, bukan diagnosis medis. ' +
      'Hasil perlu diverifikasi oleh tenaga kesehatan.',
      pageWidth - 28
    );

    doc.text(catatan, 14, posisiY + 5);

    posisiY += 5 + catatan.length * 4 + 10;

    // Bagian tanda tangan
    if (posisiY > 245) {
      doc.addPage();
      posisiY = 20;
    }

    const tanggalCetak = new Date().toLocaleDateString(
      'id-ID',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }
    );

    doc.setFontSize(10);

    doc.text(
      `Sukamaju, ${tanggalCetak}`,
      pageWidth - 50,
      posisiY,
      { align: 'center' }
    );

    doc.text(
      'Kader Posyandu',
      pageWidth - 50,
      posisiY + 6,
      { align: 'center' }
    );

    doc.text(
      '(................................)',
      pageWidth - 50,
      posisiY + 28,
      { align: 'center' }
    );

    // Nomor halaman
    const totalHalaman = doc.getNumberOfPages();

    for (let i = 1; i <= totalHalaman; i++) {
      doc.setPage(i);

      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);

      doc.text(
        `SIMPATI | Halaman ${i} dari ${totalHalaman}`,
        pageWidth / 2,
        288,
        { align: 'center' }
      );
    }

    // Unduh dokumen
    doc.save(
      `Laporan-Posyandu-${BULAN_ID[bulanAktif]}-${tahunAktif}.pdf`
    );
  };

  const getBadgeClass = (status) => {
    const s = String(status || '').toLowerCase();

    if (s.includes('kurang') || s.includes('risiko')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }

    if (s.includes('malnutrisi') || s.includes('buruk') || s.includes('lebih')) {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }

    if (s === 'normal' || s.includes('normal')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }

    return 'bg-slate-50 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Laporan Posyandu</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tinjau kegiatan dan catatan pemeriksaan, lalu unduh laporan bulanan.
          </p>
        </div>

        {/* Tombol Ekspor */}
        <div className="flex items-center gap-2.5 print:hidden">
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <FileText size={16} className="text-rose-600" />
            <span>Ekspor PDF</span>
          </button>
          <button
            onClick={handleExportExcel}
            disabled={pemeriksaanBulanIni.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={16} />
            <span>Ekspor Excel</span>
          </button>
        </div>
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

      {/* Periode & Ringkasan Bulanan */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Ringkasan bulanan
          </p>
          <p className="text-base font-bold text-slate-900 mt-1">
            {BULAN_ID[bulanAktif]} {tahunAktif} · {jadwalBulanIni.length} kegiatan ·{' '}
            {pemeriksaanBulanIni.length} pemeriksaan
          </p>
        </div>

        {/* Filter Bulan & Tahun */}
        <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1 print:hidden">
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
      {/* Grafik Pemeriksaan dan Distribusi Status Gizi */}
      <GrafikPemeriksaanBalita
        key={`${tahunAktif}-${bulanAktif}`}
        pemeriksaanList={pemeriksaanBulanIni}
        bulanAktif={bulanAktif}
        tahunAktif={tahunAktif}
        bulanLabel={BULAN_ID[bulanAktif]}
        modeLaporan
      />
      {/* Tabel Catatan Kesehatan Balita */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            Catatan kesehatan balita
          </h3>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
            <Loader2 size={28} className="animate-spin text-teal-700" />
            <p className="text-sm">Memuat data laporan...</p>
          </div>
        ) : pemeriksaanBulanIni.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList size={36} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-700">
              Belum ada data pemeriksaan
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tidak ada catatan pemeriksaan balita pada {BULAN_ID[bulanAktif]} {tahunAktif}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Nama balita</th>
                  <th className="py-3.5 px-5">Tanggal periksa</th>
                  <th className="py-3.5 px-5">Usia</th>
                  <th className="py-3.5 px-5">BB (kg)</th>
                  <th className="py-3.5 px-5">PB/TB (cm)</th>
                  <th className="py-3.5 px-5">Skrining gizi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {pemeriksaanBulanIni.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{item.nama_balita}</p>
                      <p className="text-xs text-slate-500">{item.nama_ibu}</p>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                      {formatTanggal(item.tanggal_periksa || item.tanggal_pemeriksaan)}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                      {item.usia_bulan} bulan
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-800">
                      {item.berat_badan}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-800">
                      {item.tinggi_badan}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${getBadgeClass(
                          item.status_gizi
                        )}`}
                      >
                        {item.status_gizi}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Disclaimer Standar WHO */}
      <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-6 flex items-start gap-3 text-xs text-teal-900 leading-relaxed">
        <Info size={16} className="text-teal-700 shrink-0 mt-0.5" />
        <p>
          Hasil ini adalah skrining awal berdasarkan standar WHO (BB/PB atau BB/TB), bukan
          diagnosis. Hasil perlu diverifikasi tenaga kesehatan. Stunting dinilai dengan
          indikator PB/U atau TB/U, bukan BB/PB atau BB/TB.
        </p>
      </div>
    </div>
  );
}
