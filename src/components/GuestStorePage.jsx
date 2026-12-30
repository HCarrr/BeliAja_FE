import { useState, useEffect, useMemo, useCallback, memo, lazy, Suspense } from 'react';
import { fetchProducts } from '../api.js';
import { filterProducts } from '../utils/productUtils.js';
import { useDebounce } from '../hooks/useDebounce.js';

const DetailProdukPage = lazy(() => import('./DetailProdukPage.jsx'));
const PAGE_SIZE = 6;

function mapProductItem(item) {
  return {
    id: item.id,
    nama: item.nama,
    harga: item.harga,
    kategori: item.kategori,
    stok: item.stok,
    deskripsi: item.deskripsi || '',
    thumbnail: item.thumbnail || '',
  };
}

const GuestProductCard = memo(function GuestProductCard({
  produk,
  onLihatDetail,
}) {
  const [imgError, setImgError] = useState(false);
  const isTersedia = produk.stok > 0;
  const showPlaceholder = !produk.thumbnail || imgError;

  return (
    <div
      onClick={() => onLihatDetail(produk.id)}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 hover:shadow-lg hover:border-blue-300 transition-all duration-200 flex flex-col justify-between cursor-pointer group"
    >
      <div>
        <div className="w-full h-44 bg-slate-100 rounded-lg overflow-hidden mb-3.5 flex items-center justify-center border border-slate-200/60">
          {showPlaceholder ? (
            <div className="flex flex-col items-center justify-center text-slate-400 gap-1.5 select-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-10 h-10 text-slate-300"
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
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                No Image
              </span>
            </div>
          ) : (
            <img
              src={produk.thumbnail}
              alt={produk.nama}
              loading="lazy"
              decoding="async"
              width={400}
              height={176}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
        </div>

        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="font-bold text-slate-800 group-hover:text-blue-700 text-base sm:text-lg leading-tight line-clamp-2 transition-colors">
            {produk.nama}
          </h3>
          <span className="inline-block bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap capitalize">
            {produk.kategori}
          </span>
        </div>

        {produk.deskripsi && (
          <p className="text-xs text-slate-500 line-clamp-2 mb-2">
            {produk.deskripsi}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between my-3">
          <p className="text-blue-600 font-bold text-xl">
            Rp {produk.harga.toLocaleString('id-ID')}
          </p>
          <span
            className={`text-xs font-semibold ${
              isTersedia ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {isTersedia ? `Stok: ${produk.stok}` : 'Stok Habis'}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLihatDetail(produk.id);
          }}
          className={`w-full py-2 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            isTersedia
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
          }`}
        >
          {isTersedia ? 'Lihat Detail & Beli' : 'Lihat Detail (Habis)'}
        </button>
      </div>
    </div>
  );
});

export default function GuestStorePage({ onSwitchToLogin }) {
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const muatProduk = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const hasil = await fetchProducts();
      setProduk(hasil.map(mapProductItem));
    } catch (err) {
      setError(err.message || 'Gagal memuat katalog produk dari server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;

    fetchProducts()
      .then((hasil) => {
        if (aktif) {
          setProduk(hasil.map(mapProductItem));
          setError(null);
        }
      })
      .catch((err) => {
        if (aktif) {
          setError(err.message || 'Gagal memuat katalog produk dari server.');
        }
      })
      .finally(() => {
        if (aktif) {
          setLoading(false);
        }
      });

    return () => {
      aktif = false;
    };
  }, []);

  const daftarKategori = useMemo(() => {
    const unik = new Set(produk.map((p) => p.kategori).filter(Boolean));
    return ['Semua', ...Array.from(unik)];
  }, [produk]);

  const produkTersaring = useMemo(
    () =>
      filterProducts(produk, {
        category: selectedCategory,
        query: debouncedSearchQuery,
      }),
    [produk, selectedCategory, debouncedSearchQuery],
  );

  const visibleProducts = useMemo(
    () => produkTersaring.slice(0, visibleCount),
    [produkTersaring, visibleCount],
  );

  const hasMore = visibleCount < produkTersaring.length;

  const selectedProduct = useMemo(
    () => produk.find((item) => item.id === selectedProductId) || null,
    [produk, selectedProductId],
  );

  const handleProdukTerbeli = useCallback((updatedRaw) => {
    const updated = mapProductItem(updatedRaw);
    setProduk((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }, []);

  const handleLihatDetail = useCallback((id) => {
    setSelectedProductId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCategoryChange = useCallback((kat) => {
    setSelectedCategory(kat);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 shadow-md text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            <button
              type="button"
              onClick={() => setSelectedProductId(null)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <div>
                <span className="text-base sm:text-lg font-bold tracking-tight block leading-tight text-white">
                  beli-aja
                </span>
                <span className="text-xs text-emerald-400 font-medium">
                  Toko Online — Mode Guest (Pembeli)
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
            >
              Masuk Penjual
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {selectedProduct ? (
          <Suspense
            fallback={
              <div className="max-w-5xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
                Memuat detail produk...
              </div>
            }
          >
            <DetailProdukPage
              produk={selectedProduct}
              onKembali={() => setSelectedProductId(null)}
              onProdukTerbeli={handleProdukTerbeli}
            />
          </Suspense>
        ) : (
          <div className="max-w-5xl w-full mx-auto px-4 py-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-sm mb-8">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full mb-3">
                Etalase Pembeli
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">
                Temukan &amp; Beli Produk Favoritmu di Beli Aja
              </h1>
              <p className="text-sm sm:text-base text-blue-100 max-w-2xl">
                Klik produk mana saja untuk melihat halaman detail lengkap, memeriksa
                ketersediaan stok, dan melakukan pembelian langsung.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    aria-label="Cari nama produk atau deskripsi"
                    placeholder="Cari nama produk atau deskripsi..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={muatProduk}
                  className="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-50 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Segarkan</span>
                </button>
              </div>

              {daftarKategori.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {daftarKategori.map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => handleCategoryChange(kat)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors capitalize cursor-pointer ${
                        selectedCategory === kat
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((key) => (
                  <div
                    key={key}
                    className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
                  >
                    <div className="w-full h-44 bg-slate-200 rounded-lg mb-4"></div>
                    <div className="h-5 bg-slate-200 rounded w-3/4 mb-3"></div>
                    <div className="h-6 bg-slate-200 rounded w-1/2 mb-4"></div>
                    <div className="h-9 bg-slate-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                <h3 className="text-lg font-bold text-red-800 mb-1">Gagal Memuat Katalog</h3>
                <p className="text-sm text-red-600 mb-4">{error}</p>
                <button
                  type="button"
                  onClick={muatProduk}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-2 rounded-lg cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {!loading && !error && produkTersaring.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-8 text-center text-sm font-medium">
                Tidak ada produk yang cocok dengan pencarian atau filter Anda.
              </div>
            )}

            {!loading && !error && produkTersaring.length > 0 && (
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleProducts.map((item) => (
                    <GuestProductCard
                      key={item.id}
                      produk={item}
                      onLihatDetail={handleLihatDetail}
                    />
                  ))}
                </div>

                {produkTersaring.length > PAGE_SIZE && (
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
                    <p className="text-xs sm:text-sm text-slate-500">
                      Menampilkan <strong>{visibleProducts.length}</strong> dari{' '}
                      <strong>{produkTersaring.length}</strong> produk
                    </p>
                    {hasMore && (
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                      >
                        Muat Lebih Banyak (
                        {Math.min(PAGE_SIZE, produkTersaring.length - visibleCount)} lagi)
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
