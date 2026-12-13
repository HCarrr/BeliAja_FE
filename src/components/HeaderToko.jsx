export default function HeaderToko({ namaToko = 'beli-aja', user = null, onLogout }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 shadow-md text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-3">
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
                {namaToko}
              </span>
              <span className="text-xs text-blue-400 font-medium hidden sm:inline-block">
                Katalog Produk &amp; Inventaris
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="hidden md:flex items-center space-x-5 text-sm font-medium">
              <a
                href="#ringkasan"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Ringkasan
              </a>
              <a
                href="#form-tambah"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Form Input
              </a>
              <a
                href="#daftar-produk"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Katalog
              </a>
            </nav>

            {user && (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-700">
                <div className="text-right hidden sm:block">
                  <span className="block text-xs font-semibold text-white leading-tight">
                    {user.name}
                  </span>
                  <span className="block text-[11px] text-slate-400 leading-tight">
                    {user.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-xs font-semibold px-3 py-1.5 rounded-md bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white border border-slate-700 hover:border-red-500 transition-colors cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
