import { useState, useMemo } from 'react';
import KartuProduk from './KartuProduk.jsx';

const PAGE_SIZE = 6;

export default function DaftarProduk({ daftar }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleProducts = useMemo(
    () => daftar.slice(0, visibleCount),
    [daftar, visibleCount],
  );

  const hasMore = visibleCount < daftar.length;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleProducts.map((produk) => (
          <KartuProduk key={produk.id} produk={produk} />
        ))}
      </div>

      {daftar.length > PAGE_SIZE && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <p className="text-xs sm:text-sm text-slate-500">
            Menampilkan <strong>{visibleProducts.length}</strong> dari{' '}
            <strong>{daftar.length}</strong> produk
          </p>
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
            >
              Muat Lebih Banyak ({Math.min(PAGE_SIZE, daftar.length - visibleCount)} lagi)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
