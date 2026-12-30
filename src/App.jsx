import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import LoginPage from './components/LoginPage.jsx';
import SellerDashboard from './components/SellerDashboard.jsx';
import { createProduct, fetchCurrentUser, fetchProducts } from './api.js';

const GuestStorePage = lazy(() => import('./components/GuestStorePage.jsx'));

const TOKEN_STORAGE_KEY = 'beliaja_jwt_token';
const USER_STORAGE_KEY = 'beliaja_auth_user';

function readCachedUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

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

function App() {
  const [authToken, setAuthToken] = useState(
    () => localStorage.getItem(TOKEN_STORAGE_KEY) || null,
  );
  const [authUser, setAuthUser] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY) ? readCachedUser() : null,
  );
  const [isGuest, setIsGuest] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(
    () => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)) && !readCachedUser(),
  );

  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  );
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authToken) {
      return;
    }

    let aktif = true;

    fetchCurrentUser(authToken)
      .then((user) => {
        if (aktif) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
          setAuthUser(user);
        }
      })
      .catch(() => {
        if (aktif) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          setAuthToken(null);
          setAuthUser(null);
        }
      })
      .finally(() => {
        if (aktif) {
          setCheckingAuth(false);
        }
      });

    return () => {
      aktif = false;
    };
  }, [authToken]);

  useEffect(() => {
    if (!authToken) {
      return;
    }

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
          setError(
            err.message ||
              'Terjadi kesalahan jaringan saat memuat produk dari backend.',
          );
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
  }, [authToken]);

  const handleAuthSuccess = useCallback((token, user) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    setAuthToken(token);
    setAuthUser(user);
    setIsGuest(false);
    setCheckingAuth(false);
    setLoading(true);
    setError(null);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setAuthToken(null);
    setAuthUser(null);
    setIsGuest(false);
    setProduk([]);
    setError(null);
  }, []);

  const muatUlangData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const hasil = await fetchProducts();
      setProduk(hasil.map(mapProductItem));
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan jaringan saat memuat produk.');
    } finally {
      setLoading(false);
    }
  }, []);

  const tambahProduk = useCallback(async (produkBaru) => {
    setIsSubmitting(true);

    try {
      const itemBaru = await createProduct({
        nama: produkBaru.nama,
        harga: produkBaru.harga,
        kategori: produkBaru.kategori,
        stok: produkBaru.stok,
        ...(produkBaru.deskripsi ? { deskripsi: produkBaru.deskripsi } : {}),
      });

      setProduk((prevProduk) => [mapProductItem(itemBaru), ...prevProduk]);
      return true;
    } catch (err) {
      alert(err.message || 'Gagal menambahkan produk ke backend.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const { totalJenisProduk, totalBarang } = useMemo(
    () => ({
      totalJenisProduk: produk.length,
      totalBarang: produk.reduce((total, item) => total + (item.stok || 0), 0),
    }),
    [produk],
  );

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-3 text-slate-200">
        <svg className="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <p className="text-sm font-medium">Memverifikasi sesi login...</p>
      </main>
    );
  }

  if (!authUser) {
    if (isGuest) {
      return (
        <Suspense
          fallback={
            <main className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
              Memuat katalog toko...
            </main>
          }
        >
          <GuestStorePage onSwitchToLogin={() => setIsGuest(false)} />
        </Suspense>
      );
    }

    return (
      <LoginPage
        onAuthSuccess={handleAuthSuccess}
        onEnterGuest={() => setIsGuest(true)}
      />
    );
  }

  return (
    <SellerDashboard
      authUser={authUser}
      authToken={authToken}
      onLogout={handleLogout}
      totalJenisProduk={totalJenisProduk}
      totalBarang={totalBarang}
      onTambah={tambahProduk}
      isSubmitting={isSubmitting}
      loading={loading}
      error={error}
      produk={produk}
      onMuatUlang={muatUlangData}
    />
  );
}

export default App;
