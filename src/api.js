const RAW_API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '');

const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');

if (!API_BASE_URL && import.meta.env.PROD) {
  console.error(
    'VITE_API_URL belum diatur di environment production. Set VITE_API_URL ke URL backend publik Anda.',
  );
}

async function parseErrorMessage(response, defaultMessage) {
  try {
    const body = await response.json();
    if (Array.isArray(body?.message)) {
      return body.message.join(', ');
    }
    if (typeof body?.message === 'string' && body.message.trim()) {
      return body.message;
    }
  } catch {
    return `${defaultMessage} (HTTP ${response.status})`;
  }
  return `${defaultMessage} (HTTP ${response.status})`;
}

export async function fetchProducts() {
  const response = await fetch(`${API_BASE_URL}/products`);
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'Gagal mengambil data produk dari server'),
    );
  }
  return response.json();
}

export async function fetchProductById(id) {
  const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'Gagal mengambil detail produk'),
    );
  }
  return response.json();
}

export async function buyProduct(id, { jumlah, namaPembeli, alamat }) {
  const response = await fetch(
    `${API_BASE_URL}/products/${encodeURIComponent(id)}/buy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jumlah,
        ...(namaPembeli && namaPembeli.trim()
          ? { namaPembeli: namaPembeli.trim() }
          : {}),
        ...(alamat && alamat.trim() ? { alamat: alamat.trim() } : {}),
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'Gagal memproses pembelian produk'),
    );
  }
  return response.json();
}

export async function createProduct(payload) {
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'Gagal menyimpan produk ke database'),
    );
  }
  return response.json();
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Gagal login'));
  }
  return response.json();
}

export async function registerUser({ name, email, password }) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Gagal mendaftar akun'));
  }
  return response.json();
}

export async function fetchCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Sesi login tidak valid atau telah berakhir');
  }
  return response.json();
}

export async function suggestProductWithAi(token, { nama, catatan }) {
  const response = await fetch(`${API_BASE_URL}/ai/suggest-product`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      nama,
      ...(catatan && catatan.trim() ? { catatan: catatan.trim() } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'Gagal mendapatkan saran dari layanan AI'),
    );
  }
  return response.json();
}
