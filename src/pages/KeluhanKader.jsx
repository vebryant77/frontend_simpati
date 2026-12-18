import { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';

const statusMeta = (status) => {
  if (status === 'selesai') {
    return { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700' };
  }
  if (status === 'diproses') {
    return { label: 'Diproses', cls: 'bg-sky-50 text-sky-700' };
  }
  return { label: 'Baru', cls: 'bg-amber-50 text-amber-700' };
};

export default function KeluhanKader() {
  const [keluhanList, setKeluhanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [tanggapanDraft, setTanggapanDraft] = useState({});
  const [savingId, setSavingId] = useState(null);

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
    api
      .getKeluhan()
      .then((data) => {
        if (cancelled) return;
        setKeluhanList(data || []);
        const drafts = {};
        (data || []).forEach((item) => {
          drafts[item.id] = item.tanggapan_kader || '';
        });
        setTanggapanDraft(drafts);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat daftar keluhan warga.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const handleKirimTanggapan = async (item, nextStatus) => {
    setSavingId(item.id);
    setError('');
    try {
      const tanggapan = (tanggapanDraft[item.id] || '').trim();
      const updated = await api.updateKeluhan(item.id, {
        status: nextStatus,
        tanggapan_kader: tanggapan || item.tanggapan_kader || null,
      });
      setKeluhanList((prev) =>
        prev.map((row) => (row.id === item.id ? updated : row))
      );
      showToast('Tanggapan dan status keluhan berhasil diperbarui.');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui keluhan.');
    } finally {
      setSavingId(null);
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

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-slate-900">Keluhan Warga</h2>
        <p className="text-sm text-slate-500 mt-1">
          Tinjau dan berikan tanggapan atas pesan yang dikirim oleh warga Posyandu Melati.
        </p>
      </div>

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

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex flex-col items-center gap-2">
          <Loader2 size={28} className="animate-spin text-teal-700" />
          <p className="text-sm">Memuat daftar keluhan warga...</p>
        </div>
      ) : keluhanList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <MessageSquare size={22} />
          </div>
          <p className="text-sm font-semibold text-slate-800">Belum ada keluhan</p>
          <p className="text-xs text-slate-500 mt-1">
            Pesan yang telah dikirim oleh warga akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {keluhanList.map((item) => {
            const meta = statusMeta(item.status);
            const isSaving = savingId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {item.judul_keluhan}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${meta.cls}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{item.isi_keluhan}</p>
                    <p className="text-xs text-slate-400 pt-1">
                      Dikirim oleh {item.nama_pengirim} · {item.created_at}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() =>
                      handleKirimTanggapan(
                        item,
                        item.status === 'selesai' ? 'diproses' : 'selesai'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {item.status === 'selesai' ? (
                      <Clock size={14} />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    <span>
                      {item.status === 'selesai'
                        ? 'Tandai Diproses'
                        : 'Tandai Selesai'}
                    </span>
                  </button>
                </div>

                {/* Form Tanggapan Kader */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={tanggapanDraft[item.id] ?? ''}
                    onChange={(e) =>
                      setTanggapanDraft((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    placeholder="Tulis tanggapan atau solusi untuk warga..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleKirimTanggapan(item, 'selesai')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Send size={14} />
                    <span>{isSaving ? 'Menyimpan...' : 'Kirim Tanggapan'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
