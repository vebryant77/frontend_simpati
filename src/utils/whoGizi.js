export function hitungUsiaBulan(tanggalLahir, tanggalPeriksa) {
  if (!tanggalLahir || !tanggalPeriksa) return null;
  const lahir = new Date(tanggalLahir);
  const periksa = new Date(tanggalPeriksa);
  if (periksa < lahir) return -1;

  let bulan = (periksa.getFullYear() - lahir.getFullYear()) * 12;
  bulan += periksa.getMonth() - lahir.getMonth();
  if (periksa.getDate() < lahir.getDate()) {
    bulan -= 1;
  }
  return Math.max(0, bulan);
}

export function parseAngkaDesimal(nilai) {
  if (!nilai) return NaN;
  return parseFloat(String(nilai).replace(',', '.'));
}

export function hitungSkriningGizi({ jenisKelamin, posisi, beratBadan, tinggiBadan }) {
  const bb = parseAngkaDesimal(beratBadan);
  const tb = parseAngkaDesimal(tinggiBadan);

  if (!jenisKelamin || !posisi || isNaN(bb) || isNaN(tb) || bb <= 0 || tb < 45 || tb > 120) {
    return null;
  }

  // Estimasi median berat badan ideal berdasarkan panjang/tinggi badan (WHO BB/PB & BB/TB)
  const faktorGender = jenisKelamin === 'L' ? 1.02 : 0.98;
  const tinggiMeter = tb / 100;
  const medianBB = (15.5 * tinggiMeter * tinggiMeter) * faktorGender;
  const sd = medianBB * 0.1;
  const zScore = (bb - medianBB) / sd;

  if (zScore < -3) {
    return {
      status: 'Gizi buruk',
      kode: 'buruk',
      zScore: zScore.toFixed(2),
      keterangan: 'Perlu segera dirujuk dan diverifikasi oleh tenaga kesehatan / Puskesmas.',
    };
  }
  if (zScore < -2) {
    return {
      status: 'Gizi kurang',
      kode: 'kurang',
      zScore: zScore.toFixed(2),
      keterangan: 'Perlu pemantauan rutin dan edukasi pemberian makanan tambahan (PMT).',
    };
  }
  if (zScore <= 1) {
    return {
      status: 'Normal',
      kode: 'normal',
      zScore: zScore.toFixed(2),
      keterangan: 'Pertumbuhan berat terhadap panjang/tinggi badan berada dalam rentang normal.',
    };
  }
  if (zScore <= 2) {
    return {
      status: 'Berisiko gizi lebih',
      kode: 'risiko',
      zScore: zScore.toFixed(2),
      keterangan: 'Pantau pola makan dan aktivitas fisik anak secara berkala.',
    };
  }
  return {
    status: 'Gizi lebih',
    kode: 'lebih',
    zScore: zScore.toFixed(2),
    keterangan: 'Disarankan konsultasi gizi dengan bidan desa atau tenaga kesehatan.',
  };
}