export function validateProductForm({
  nama,
  harga,
  kategori,
  stok,
  deskripsi = '',
} = {}) {
  const trimmedNama = typeof nama === 'string' ? nama.trim() : '';
  const trimmedKategori = typeof kategori === 'string' ? kategori.trim() : '';
  const trimmedDeskripsi = typeof deskripsi === 'string' ? deskripsi.trim() : '';

  if (
    !trimmedNama ||
    !trimmedKategori ||
    harga === '' ||
    harga === null ||
    harga === undefined ||
    stok === '' ||
    stok === null ||
    stok === undefined
  ) {
    return {
      valid: false,
      error:
        'Harap isi Nama Produk, Kategori, Harga, dan Jumlah Stok terlebih dahulu!',
      data: null,
    };
  }

  const parsedHarga = Number(harga);
  const parsedStok = Number(stok);

  if (
    !Number.isFinite(parsedHarga) ||
    !Number.isFinite(parsedStok) ||
    !Number.isInteger(parsedHarga) ||
    !Number.isInteger(parsedStok) ||
    parsedHarga < 0 ||
    parsedStok < 0
  ) {
    return {
      valid: false,
      error: 'Harga dan stok harus berupa bilangan bulat valid minimal 0!',
      data: null,
    };
  }

  return {
    valid: true,
    error: null,
    data: {
      nama: trimmedNama,
      harga: parsedHarga,
      kategori: trimmedKategori,
      stok: parsedStok,
      deskripsi: trimmedDeskripsi || undefined,
    },
  };
}

export function filterProducts(
  products,
  { category = 'Semua', query = '' } = {},
) {
  if (!Array.isArray(products)) {
    return [];
  }

  const normalizedCategory =
    typeof category === 'string' ? category.trim().toLowerCase() : 'semua';
  const normalizedQuery =
    typeof query === 'string' ? query.trim().toLowerCase() : '';

  return products.filter((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }

    const itemNama = typeof item.nama === 'string' ? item.nama.toLowerCase() : '';
    const itemKategori =
      typeof item.kategori === 'string' ? item.kategori.toLowerCase() : '';
    const itemDeskripsi =
      typeof item.deskripsi === 'string' ? item.deskripsi.toLowerCase() : '';

    const cocokKategori =
      !normalizedCategory ||
      normalizedCategory === 'semua' ||
      itemKategori === normalizedCategory;

    const cocokCari =
      !normalizedQuery ||
      itemNama.includes(normalizedQuery) ||
      itemKategori.includes(normalizedQuery) ||
      itemDeskripsi.includes(normalizedQuery);

    return cocokKategori && cocokCari;
  });
}

export function calculateOrderSummary(hargaSatuan, jumlahDiminta, stokTersedia) {
  const validStok =
    Number.isFinite(Number(stokTersedia)) && Number(stokTersedia) > 0
      ? Math.floor(Number(stokTersedia))
      : 0;

  const validHarga =
    Number.isFinite(Number(hargaSatuan)) && Number(hargaSatuan) >= 0
      ? Number(hargaSatuan)
      : 0;

  if (validStok === 0) {
    return {
      isAvailable: false,
      maxQty: 0,
      safeQty: 0,
      totalHarga: 0,
    };
  }

  const parsedJumlah = Number(jumlahDiminta);
  const rawQty = Number.isFinite(parsedJumlah) ? Math.floor(parsedJumlah) : 1;
  const safeQty = Math.min(Math.max(1, rawQty), validStok);

  return {
    isAvailable: true,
    maxQty: validStok,
    safeQty,
    totalHarga: validHarga * safeQty,
  };
}
