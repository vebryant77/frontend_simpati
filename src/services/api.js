const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://sim-posyandu-api.vercel.app/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const result = await response.json();
  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Terjadi kesalahan pada server.');
  }
  return result.data;
}

export const api = {
  // 1. Auth & Profil Pengguna
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (userId, payload) =>
    request(`/auth/users/${userId}`, { method: 'PUT', body: JSON.stringify(payload) }),

  // 2. Jadwal Kegiatan Posyandu
  getJadwal: () => request('/jadwal'),
  createJadwal: (payload) =>
    request('/jadwal', { method: 'POST', body: JSON.stringify(payload) }),
  toggleJadwalStatus: (id) =>
    request(`/jadwal/${id}/status`, { method: 'PATCH' }),
  deleteJadwal: (id) =>
    request(`/jadwal/${id}`, { method: 'DELETE' }),

  // 3. Data Anak / Balita
  getBalita: (userId = null) =>
    request(userId ? `/balita?user_id=${userId}` : '/balita'),
  createBalita: (payload) =>
    request('/balita', { method: 'POST', body: JSON.stringify(payload) }),
  updateBalita: (id, payload) =>
    request(`/balita/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBalita: (id) =>
    request(`/balita/${id}`, { method: 'DELETE' }),

  // 4. Pemeriksaan Balita & Laporan
  getPemeriksaan: () => request('/pemeriksaan'),
  createPemeriksaan: (payload) =>
    request('/pemeriksaan', { method: 'POST', body: JSON.stringify(payload) }),

  // 5. Keluhan Warga
  getKeluhan: (userId = null) =>
    request(userId ? `/keluhan?user_id=${userId}` : '/keluhan'),
  createKeluhan: (payload) =>
    request('/keluhan', { method: 'POST', body: JSON.stringify(payload) }),
  updateKeluhan: (id, payload) =>
    request(`/keluhan/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
};