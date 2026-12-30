import { useState, useMemo } from 'react';
import { buyProduct } from '../api.js';
import { calculateOrderSummary } from '../utils/productUtils.js';

export default function DetailProdukPage({
  produk,
  onKembali,
  onProdukTerbeli,
}) {
  const [jumlah, setJumlah] = useState(1);
  const [namaPembeli, setNamaPembeli] = useState('');
  const [alamat, setAlamat] = useState('');
  const [imgError, setImgError] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const { isAvailable: isTersedia, maxQty, safeQty, totalHarga } = useMemo(
    () => calculateOrderSummary(produk.harga, jumlah, produk.stok),
    [produk.harga, jumlah, produk.stok],
  );
  const showPlaceholder = !produk.thumbnail || imgError;

  const ubahJumlah = (delta) => {
    setJumlah((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > produk.stok) return produk.stok;
      return next;
    });
  };

  const handleBeli = async (e) => {
    e.preventDefault();
    if (!isTersedia || isBuying) return;

    setBuyError('');
    setIsBuying(true);

    try {
      const hasil = await buyProduct(produk.id, {
        jumlah: safeQty,
        namaPembeli,
        alamat,
      });

      setReceipt(hasil);
      setJumlah(1);
      onProdukTerbeli(hasil.product);
    } catch (err) {
      setBuyError(err.message || 'Gagal memproses pembelian.');
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
      <button
        type="button"
        onClick={onKembali}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 mb-6 transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span>Kembali ke Katalog Produk</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-slate-100 flex items-center justify-center min-h-[280px] sm:min-h-[380px] p-6 border-b md:border-b-0 md:border-r border-slate-200">
            {showPlaceholder ? (
              <div className="flex flex-col items-center justify-center text-slate-400 gap-2 select-none">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-16 h-16 text-slate-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-xs font-semibold tracking-wider uppercase">
                  Foto Produk Belum Tersedia
                </span>
              </div>
            ) : (
              <img
                src={produk.thumbnail}
                alt={produk.nama}
                decoding="async"
                width={600}
                height={380}
                onError={() => setImgError(true)}
                className="w-full max-h-[380px] object-contain rounded-xl"
              />
            )}
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-block bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-3 py-1 rounded-full capitalize">
                  {produk.kategori}
                </span>
                <span
                  className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                    isTersedia
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-600 border border-red-200'
                  }`}
                >
                  {isTersedia ? `Stok Tersedia: ${produk.stok} unit` : 'Stok Habis'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-3">
                {produk.nama}
              </h1>

              <p className="text-3xl font-extrabold text-blue-600 mb-5">
                Rp {produk.harga.toLocaleString('id-ID')}
              </p>

              <div className="border-t border-slate-100 pt-4 mb-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Deskripsi Produk
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {produk.deskripsi?.trim()
                    ? produk.deskripsi
                    : 'Belum ada deskripsi detail untuk produk ini. Barang siap dikirim sesuai ketersediaan stok di toko Beli Aja.'}
                </p>
              </div>
            </div>

            {receipt ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-base mb-3">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Pembelian Berhasil!</span>
                </div>

                <div className="space-y-1.5 text-sm text-emerald-900 mb-4">
                  <div className="flex justify-between">
                    <span className="text-emerald-700">No. Pesanan</span>
                    <span className="font-mono font-semibold">{receipt.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Pembeli</span>
                    <span className="font-semibold">{receipt.namaPembeli}</span>
                  </div>
                  {receipt.alamat && receipt.alamat !== '-' && (
                    <div className="flex justify-between gap-4">
                      <span className="text-emerald-700 shrink-0">Alamat</span>
                      <span className="font-medium text-right">{receipt.alamat}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Jumlah Dibeli</span>
                    <span className="font-semibold">{receipt.jumlah} unit</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-emerald-200 font-bold text-base">
                    <span>Total Dibayar</span>
                    <span>Rp {receipt.totalHarga.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {produk.stok > 0 && (
                    <button
                      type="button"
                      onClick={() => setReceipt(null)}
                      className="flex-1 py-2 px-4 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Beli Lagi
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onKembali}
                    className="flex-1 py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Kembali ke Katalog
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBeli} className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Beli Produk Ini</h3>

                {buyError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
                    {buyError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nama Pembeli <span className="text-slate-400">(Opsional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Andi"
                      value={namaPembeli}
                      onChange={(e) => setNamaPembeli(e.target.value)}
                      disabled={!isTersedia || isBuying}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Jumlah Beli
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => ubahJumlah(-1)}
                        disabled={!isTersedia || safeQty <= 1 || isBuying}
                        className="w-9 h-9 rounded-l-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 font-bold text-slate-700 cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={maxQty}
                        value={isTersedia ? safeQty : 0}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val)) setJumlah(val);
                        }}
                        disabled={!isTersedia || isBuying}
                        className="w-full h-9 text-center text-sm font-semibold border-y border-slate-300 bg-white focus:outline-none disabled:bg-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => ubahJumlah(1)}
                        disabled={!isTersedia || safeQty >= produk.stok || isBuying}
                        className="w-9 h-9 rounded-r-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 font-bold text-slate-700 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Alamat Pengiriman <span className="text-slate-400">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Jl. Telekomunikasi No. 1, Bandung"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    disabled={!isTersedia || isBuying}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div>
                    <span className="block text-xs text-slate-500">Total Pembayaran</span>
                    <span className="text-lg font-extrabold text-slate-900">
                      Rp {isTersedia ? totalHarga.toLocaleString('id-ID') : '0'}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={!isTersedia || isBuying}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-2.5 px-6 rounded-lg shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isBuying ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                        </svg>
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>{isTersedia ? 'Beli Sekarang' : 'Stok Habis'}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
