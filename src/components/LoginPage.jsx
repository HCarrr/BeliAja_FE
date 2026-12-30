import { useState } from 'react';
import { loginUser, registerUser } from '../api.js';

export default function LoginPage({ onAuthSuccess, onEnterGuest }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data =
        mode === 'login'
          ? await loginUser({ email, password })
          : await registerUser({ name, email, password });

      onAuthSuccess(data.access_token, data.user);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Autentikasi gagal. Pastikan backend sedang berjalan.');
    } finally {
      setLoading(false);
    }
  };

  const isiAkunDemo = () => {
    setMode('login');
    setEmail('admin@beliaja.id');
    setPassword('beliaja123');
    setError('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">beli-aja</h1>
          <p className="text-sm text-slate-300 mt-1">
            Katalog Produk, Inventaris &amp; AI Product Enricher
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              {mode === 'login' ? 'Masuk ke Dashboard Toko' : 'Buat Akun Penjual Baru'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {mode === 'login'
                ? 'Silakan login dengan akun Anda untuk mengelola katalog produk dan fitur AI.'
                : 'Daftarkan akun untuk mulai mengelola produk dengan bantuan Groq AI.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Nama Lengkap
                </label>
                <input
                  id="login-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@beliaja.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading && (
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              )}
              <span>
                {loading
                  ? 'Memverifikasi...'
                  : mode === 'login'
                    ? 'Masuk ke Beli Aja'
                    : 'Daftar & Masuk'}
              </span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              Akun demo: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">admin@beliaja.id</code> /{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">beliaja123</code>
            </div>
            <button
              type="button"
              onClick={isiAkunDemo}
              className="font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
            >
              Isi Otomatis
            </button>
          </div>

          {onEnterGuest && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-center text-xs text-slate-600 mb-3">
                Ingin langsung melihat &amp; membeli barang tanpa login?
              </div>
              <button
                type="button"
                onClick={onEnterGuest}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Masuk sebagai Guest (Pembeli)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
