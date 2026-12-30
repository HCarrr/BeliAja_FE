import { describe, it, expect } from 'vitest';
import {
  validateProductForm,
  filterProducts,
  calculateOrderSummary,
} from './productUtils.js';

describe('validateProductForm', () => {
  it('meloloskan input valid dan menormalisasi spasi serta tipe angka (happy path)', () => {
    // Arrange
    const input = {
      nama: '  Monitor Gaming 27 Inch  ',
      harga: '3500000',
      kategori: '  Elektronik ',
      stok: '10',
      deskripsi: '  Layar IPS 165Hz  ',
    };

    // Act
    const result = validateProductForm(input);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeNull();
    expect(result.data).toEqual({
      nama: 'Monitor Gaming 27 Inch',
      harga: 3500000,
      kategori: 'Elektronik',
      stok: 10,
      deskripsi: 'Layar IPS 165Hz',
    });
  });

  it('mengizinkan deskripsi kosong sebagai opsional dan mengubahnya menjadi undefined (happy path)', () => {
    // Arrange
    const input = {
      nama: 'Meja Kerja Minimalis',
      harga: '1250000',
      kategori: 'Furnitur',
      stok: '0',
      deskripsi: '   ',
    };

    // Act
    const result = validateProductForm(input);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.data.stok).toBe(0);
    expect(result.data.deskripsi).toBeUndefined();
  });

  it('menolak input jika salah satu field wajib kosong atau hanya berisi spasi (edge case)', () => {
    // Arrange
    const input = {
      nama: '   ',
      harga: '500000',
      kategori: 'Elektronik',
      stok: '5',
    };

    // Act
    const result = validateProductForm(input);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toContain('Harap isi Nama Produk');
  });

  it('menolak input jika harga atau stok bernilai negatif, bukan angka, atau desimal (invalid input)', () => {
    // Arrange
    const inputNegatif = {
      nama: 'Keyboard Mechanical',
      harga: '-10000',
      kategori: 'Elektronik',
      stok: '5',
    };
    const inputDesimal = {
      nama: 'Keyboard Mechanical',
      harga: '500000',
      kategori: 'Elektronik',
      stok: '2.5',
    };
    const inputBukanAngka = {
      nama: 'Keyboard Mechanical',
      harga: 'gratis',
      kategori: 'Elektronik',
      stok: '5',
    };

    // Act
    const resNegatif = validateProductForm(inputNegatif);
    const resDesimal = validateProductForm(inputDesimal);
    const resBukanAngka = validateProductForm(inputBukanAngka);

    // Assert
    expect(resNegatif.valid).toBe(false);
    expect(resDesimal.valid).toBe(false);
    expect(resBukanAngka.valid).toBe(false);
    expect(resNegatif.data).toBeNull();
  });
});

describe('filterProducts', () => {
  const sampleProducts = [
    {
      id: '1',
      nama: 'Laptop ASUS ROG Strix',
      kategori: 'Elektronik',
      deskripsi: 'Laptop gaming RTX 4060',
    },
    {
      id: '2',
      nama: 'Meja Kerja Minimalis',
      kategori: 'Furnitur',
      deskripsi: 'Kayu solid rangka besi',
    },
    {
      id: '3',
      nama: 'Kursi Ergonomis Mesh',
      kategori: 'Furnitur',
      deskripsi: 'Nyaman untuk kerja dan gaming',
    },
  ];

  it('menyaring produk berdasarkan kategori dan kata kunci pencarian secara case-insensitive (happy path)', () => {
    // Arrange
    const filter = { category: 'furnitur', query: '  GAMING ' };

    // Act
    const result = filterProducts(sampleProducts, filter);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('mengembalikan semua produk jika kategori "Semua" dan kata kunci kosong tanpa memutasi array asal (happy path)', () => {
    // Arrange
    const filter = { category: 'Semua', query: '' };

    // Act
    const result = filterProducts(sampleProducts, filter);

    // Assert
    expect(result).toHaveLength(3);
    expect(result).not.toBe(sampleProducts);
  });

  it('mengembalikan array kosong jika tidak ada produk yang cocok dengan kata kunci (edge case)', () => {
    // Arrange
    const filter = { category: 'Elektronik', query: 'kulkas' };

    // Act
    const result = filterProducts(sampleProducts, filter);

    // Assert
    expect(result).toEqual([]);
  });

  it('menangani input produk tidak valid (null/bukan array) dan item dengan field opsional kosong tanpa error (edge case)', () => {
    // Arrange
    const brokenList = [{ id: '99', nama: 'Mouse Wireless' }, null];

    // Act
    const resNull = filterProducts(null, { category: 'Semua', query: 'mouse' });
    const resPartial = filterProducts(brokenList, {
      category: 'Semua',
      query: 'mouse',
    });

    // Assert
    expect(resNull).toEqual([]);
    expect(resPartial).toHaveLength(1);
    expect(resPartial[0].id).toBe('99');
  });
});

describe('calculateOrderSummary', () => {
  it('menghitung total harga dengan benar pada pembelian normal (happy path)', () => {
    // Arrange
    const hargaSatuan = 850000;
    const jumlahDiminta = 3;
    const stokTersedia = 10;

    // Act
    const result = calculateOrderSummary(hargaSatuan, jumlahDiminta, stokTersedia);

    // Assert
    expect(result).toEqual({
      isAvailable: true,
      maxQty: 10,
      safeQty: 3,
      totalHarga: 2550000,
    });
  });

  it('membatasi jumlah beli agar tidak melebihi stok dan tidak kurang dari 1 saat stok tersedia (edge case)', () => {
    // Arrange
    const hargaSatuan = 100000;
    const stokTersedia = 4;

    // Act
    const resMelebihiStok = calculateOrderSummary(hargaSatuan, 10, stokTersedia);
    const resNolAtauNegatif = calculateOrderSummary(hargaSatuan, -2, stokTersedia);

    // Assert
    expect(resMelebihiStok.safeQty).toBe(4);
    expect(resMelebihiStok.totalHarga).toBe(400000);
    expect(resNolAtauNegatif.safeQty).toBe(1);
    expect(resNolAtauNegatif.totalHarga).toBe(100000);
  });

  it('mengembalikan status tidak tersedia dan total 0 jika stok habis atau negatif (edge case)', () => {
    // Arrange
    const hargaSatuan = 1250000;

    // Act
    const resHabis = calculateOrderSummary(hargaSatuan, 2, 0);
    const resStokNegatif = calculateOrderSummary(hargaSatuan, 2, -5);

    // Assert
    expect(resHabis).toEqual({
      isAvailable: false,
      maxQty: 0,
      safeQty: 0,
      totalHarga: 0,
    });
    expect(resStokNegatif.isAvailable).toBe(false);
    expect(resStokNegatif.totalHarga).toBe(0);
  });

  it('tidak menghasilkan total harga negatif atau NaN jika harga atau jumlah tidak valid (invalid input)', () => {
    // Arrange
    const hargaNegatif = -50000;
    const jumlahNaN = Number.NaN;
    const stokTersedia = 5;

    // Act
    const result = calculateOrderSummary(hargaNegatif, jumlahNaN, stokTersedia);

    // Assert
    expect(result.isAvailable).toBe(true);
    expect(result.safeQty).toBe(1);
    expect(result.totalHarga).toBe(0);
  });
});
