import { useState } from 'react';
import { suggestProductWithAi } from '../api.js';

const KATEGORI_LIST = [
  'Elektronik',
  'Fashion',
  'Furnitur',
  'Makanan & Minuman',
  'Hobi & Olahraga',
  'Kesehatan & Kecantikan',
  'Lainnya',
];

export default function FormTambahProduk({
  onTambah,
  isSubmitting = false,
  authToken = null,
}) {
  const [mode, setMode] = useState('biasa');

  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [kategori, setKategori] = useState('');
  const [stok, setStok] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [catatanAi, setCatatanAi] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraft, setAiDraft] = useState(null);
  const [draftApplied, setDraftApplied] = useState(false);
  const [pesanSukses, setPesanSukses] = useState('');

  const handleMintaSaranAi = async () => {
    setAiError('');

    if (!authToken) {
      setAiError('Sesi login tidak ditemukan. Silakan masuk ulang untuk menggunakan fitur AI.');
      return;
    }

    if (nama.trim().length < 3) {
      setAiError('Isi Nama Produk minimal 3 karakter sebelum meminta saran AI.');
      return;
    }

    setAiLoading(true);
    setAiDraft(null);
    setDraftApplied(false);

    try {
      const suggestion = await suggestProductWithAi(authToken, {
        nama: nama.trim(),
        catatan: catatanAi.trim(),
      });
      setAiDraft(suggestion);
    } catch (err) {
      setAiError(err.message || 'Gagal menghubungi layanan AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleTerapkanDraf = () => {
    if (!aiDraft) return;

    setKategori(aiDraft.kategori || 'Lainnya');
    if (typeof aiDraft.estimasiHarga === 'number' && aiDraft.estimasiHarga > 0) {
      setHarga(String(aiDraft.estimasiHarga));
    }
    setDeskripsi(aiDraft.deskripsi || '');
    setDraftApplied(true);
  };

  const handleAbaikanDraf = () => {
    setAiDraft(null);
    setDraftApplied(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nama.trim() || harga === '' || !kategori.trim() || stok === '') {
      alert('Harap isi Nama Produk, Kategori, Harga, dan Jumlah Stok terlebih dahulu!');
      return;
    }

    const parsedHarga = parseInt(harga, 10);
    const parsedStok = parseInt(stok, 10);

    if (isNaN(parsedHarga) || isNaN(parsedStok) || parsedHarga < 0 || parsedStok < 0) {
      alert('Harga dan stok harus berupa angka valid minimal 0!');
      return;
    }

    const berhasil = await onTambah({
      nama: nama.trim(),
      harga: parsedHarga,
      kategori: kategori.trim(),
      stok: parsedStok,
      deskripsi: deskripsi.trim() || undefined,
    });

    if (berhasil !== false) {
      setNama('');
      setHarga('');
      setKategori('');
      setStok('');
      setDeskripsi('');
      setCatatanAi('');
      setAiDraft(null);
      setDraftApplied(false);
      setAiError('');
      setPesanSukses(
        mode === 'ai'
          ? 'Produk berhasil disimpan ke PostgreSQL setelah konfirmasi Anda!'
          : 'Produk berhasil dikirim ke API dan ditambahkan ke daftar!',
      );
      setTimeout(() => {
        setPesanSukses('');
      }, 4500);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Tambah Produk Baru (POST API)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {mode === 'biasa'
              ? 'Isi seluruh detail produk secara manual seperti biasa.'
              : 'Ketik nama produk lalu gunakan Groq AI untuk membuat draf kategori, estimasi harga, dan deskripsi.'}
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('biasa')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-all inline-flex items-center gap-1.5 cursor-pointer ${mode === 'biasa'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Tambah Produk Biasa</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-all inline-flex items-center gap-1.5 cursor-pointer ${mode === 'ai'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-indigo-700'
              }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Tambah dengan AI</span>
          </button>
        </div>
      </div>

      {pesanSukses && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{pesanSukses}</span>
        </div>
      )}

      {mode === 'biasa' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nama Produk <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Monitor Gaming 27 Inch"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Kategori <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                list="beliaja-kategori-options"
                placeholder="Contoh: Elektronik / Furnitur"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Harga (Rp) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Contoh: 3500000"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Jumlah Stok <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Contoh: 10"
                value={stok}
                onChange={(e) => setStok(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Deskripsi Produk <span className="text-xs text-slate-400">(Opsional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Deskripsi singkat produk..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-6 rounded-md shadow transition duration-150 inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting && (
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              )}
              <span>{isSubmitting ? 'Mengirim ke API...' : 'Tambah Produk'}</span>
            </button>
          </div>
        </>
      )}

      {mode === 'ai' && (
        <>
          <div className="bg-indigo-50/60 border border-indigo-200/80 rounded-lg p-4 mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                AI Product Enricher (Groq)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nama Produk <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Keyboard Mechanical Keychron K2 Wireless"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  disabled={isSubmitting || aiLoading}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Catatan Singkat untuk AI <span className="text-xs text-slate-400">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Switch brown, baru, garansi resmi 1 tahun"
                  value={catatanAi}
                  onChange={(e) => setCatatanAi(e.target.value)}
                  disabled={isSubmitting || aiLoading}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                AI akan menyarankan kategori, estimasi harga, dan deskripsi sebagai{' '}
                <strong>draf</strong> (tidak otomatis disimpan ke database).
              </p>
              <button
                type="button"
                onClick={handleMintaSaranAi}
                disabled={aiLoading || isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-semibold py-2 px-4 rounded-md shadow-sm transition duration-150 inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {aiLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <span>Meminta Saran Groq AI...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Bantu Lengkapi dengan AI</span>
                  </>
                )}
              </button>
            </div>

            {aiError && (
              <div
                role="alert"
                className="mt-3 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2"
              >
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <strong className="block">Layanan AI Gagal Merespons</strong>
                  <span>{aiError}</span>
                </div>
              </div>
            )}

            {aiDraft && (
              <div className="mt-4 bg-white border border-indigo-200 rounded-lg p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                      Pratinjau Draf AI
                    </span>
                    {aiDraft.usedFallback && (
                      <span className="text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded">
                        Fallback Normalisasi Aktif
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">
                    Belum tersimpan ke database
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm mb-3">
                  <div className="bg-slate-50 rounded p-2.5 border border-slate-100">
                    <span className="text-xs text-slate-500 block">Saran Kategori</span>
                    <strong className="text-slate-800">{aiDraft.kategori}</strong>
                  </div>
                  <div className="bg-slate-50 rounded p-2.5 border border-slate-100">
                    <span className="text-xs text-slate-500 block">Estimasi Harga</span>
                    <strong className="text-blue-700">
                      {aiDraft.estimasiHarga > 0
                        ? `Rp ${aiDraft.estimasiHarga.toLocaleString('id-ID')}`
                        : 'Rp 0 (Isi manual)'}
                    </strong>
                  </div>
                  <div className="sm:col-span-2 bg-slate-50 rounded p-2.5 border border-slate-100">
                    <span className="text-xs text-slate-500 block">Saran Deskripsi</span>
                    <p className="text-slate-700 mt-0.5">{aiDraft.deskripsi}</p>
                  </div>
                  <div className="sm:col-span-2 bg-slate-50 rounded p-2.5 border border-slate-100">
                    <span className="text-xs text-slate-500 block">Alasan AI</span>
                    <p className="text-xs text-slate-600 mt-0.5">{aiDraft.alasan}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleAbaikanDraf}
                    className="text-xs font-semibold px-3 py-1.5 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Abaikan
                  </button>
                  <button
                    type="button"
                    onClick={handleTerapkanDraf}
                    className="text-xs font-semibold px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer"
                  >
                    {draftApplied ? 'Terapkan Ulang ke Form' : 'Terapkan ke Form (Sebagai Draf)'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {draftApplied && (
            <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs sm:text-sm">
              <strong>Draf AI telah diisikan ke form.</strong> Silakan periksa atau ubah kategori,
              harga, stok, dan deskripsi sesuai kebutuhan Anda, lalu klik{' '}
              <strong>Konfirmasi &amp; Tambah Produk</strong> untuk menyimpan secara permanen ke database.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Kategori <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                list="beliaja-kategori-options"
                placeholder="Contoh: Elektronik / Furnitur"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Harga (Rp) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Contoh: 1250000"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Jumlah Stok <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Contoh: 10"
                value={stok}
                onChange={(e) => setStok(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Deskripsi Produk <span className="text-xs text-slate-400">(Diisi dari draf AI / bisa diedit)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Deskripsi singkat produk yang akan ditampilkan di katalog..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 px-6 rounded-md shadow transition duration-150 inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting && (
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              )}
              <span>{isSubmitting ? 'Mengirim ke API...' : 'Konfirmasi & Tambah Produk'}</span>
            </button>
          </div>
        </>
      )}

      <datalist id="beliaja-kategori-options">
        {KATEGORI_LIST.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </form>
  );
}
