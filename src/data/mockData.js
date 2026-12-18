export const initialJadwal = [
  {
    id: 1,
    nama_kegiatan: 'Penimbangan & pemeriksaan balita',
    keterangan: 'Posyandu Melati - Ruang pelayanan utama',
    tanggal_kegiatan: '2026-11-05',
    waktu_mulai: '08:00',
    waktu_selesai: '11:00',
    lokasi: 'Balai Desa Sukamaju',
    status: 'terjadwal',
  },
  {
    id: 2,
    nama_kegiatan: 'Pelayanan ibu hamil',
    keterangan: 'Pemeriksaan rutin bulanan',
    tanggal_kegiatan: '2026-11-12',
    waktu_mulai: '09:00',
    waktu_selesai: '11:00',
    lokasi: 'Puskesmas Pembantu',
    status: 'terjadwal',
  },
  {
    id: 3,
    nama_kegiatan: 'Imunisasi & konsultasi balita',
    keterangan: 'Bersama bidan desa',
    tanggal_kegiatan: '2026-11-19',
    waktu_mulai: '08:00',
    waktu_selesai: '11:00',
    lokasi: 'Balai Desa Sukamaju',
    status: 'terjadwal',
  },
  {
    id: 4,
    nama_kegiatan: 'Penyuluhan gizi keluarga',
    keterangan: 'Untuk orang tua balita',
    tanggal_kegiatan: '2026-11-26',
    waktu_mulai: '09:00',
    waktu_selesai: '10:30',
    lokasi: 'Balai Dusun Mawar',
    status: 'terjadwal',
  },
];

export const initialPemeriksaan = [
  {
    id: 1,
    nama_balita: 'Aisyah Putri',
    nama_ibu: 'Ibu Rina',
    tanggal_pemeriksaan: '2026-11-01',
    usia_bulan: 30,
    berat_badan: 12.5,
    tinggi_badan: 90.2,
    status_gizi: 'Normal',
  },
  {
    id: 2,
    nama_balita: 'Bima Pratama',
    nama_ibu: 'Ibu Wulan',
    tanggal_pemeriksaan: '2026-11-01',
    usia_bulan: 24,
    berat_badan: 7,
    tinggi_badan: 81,
    status_gizi: 'Malnutrisi',
  },
  {
    id: 3,
    nama_balita: 'Citra Lestari',
    nama_ibu: 'Ibu Lia',
    tanggal_pemeriksaan: '2026-11-01',
    usia_bulan: 36,
    berat_badan: 13.8,
    tinggi_badan: 96,
    status_gizi: 'Normal',
  },
  {
    id: 4,
    nama_balita: 'Daffa Saputra',
    nama_ibu: 'Ibu Maya',
    tanggal_pemeriksaan: '2026-11-01',
    usia_bulan: 18,
    berat_badan: 10.5,
    tinggi_badan: 81.5,
    status_gizi: 'Normal',
  },
  {
    id: 5,
    nama_balita: 'Nabila Zahra',
    nama_ibu: 'Ibu Dina',
    tanggal_pemeriksaan: '2026-11-01',
    usia_bulan: 42,
    berat_badan: 15,
    tinggi_badan: 101,
    status_gizi: 'Normal',
  },
];

export const initialKeluhan = [];

const PEMERIKSAAN_STORAGE_KEY = 'sim_posyandu_pemeriksaan';

export function getPemeriksaanList() {
  try {
    const saved = localStorage.getItem(PEMERIKSAAN_STORAGE_KEY);

    if (!saved) return initialPemeriksaan;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return initialPemeriksaan;
    }

    return parsed.map((item) => ({
      ...item,
      status_gizi:
        item.status_gizi === 'Gizi buruk'
          ? 'Malnutrisi'
          : item.status_gizi,
    }));

  } catch {
    return initialPemeriksaan;
  }
}

export function addPemeriksaanItem(item) {
  const current = getPemeriksaanList();
  const updated = [item, ...current];
  try {
    localStorage.setItem(PEMERIKSAAN_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan jika storage penuh/tidak tersedia
  }
  return updated;
}