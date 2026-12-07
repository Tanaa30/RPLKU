// Sumber data film bersama lewat Supabase.
//
// Sebelumnya daftar film disimpan di localStorage, sehingga film yang ditambah
// lewat panel admin hanya terlihat di browser admin itu sendiri. Dengan
// Supabase, film disimpan di tabel `movies` dan dibaca semua pengguna, jadi
// penambahan di panel admin langsung muncul di halaman siapa pun.
//
// Dua nilai di bawah harus diganti dengan milikmu sendiri:
//   Supabase dashboard -> Project Settings -> API
//   - Project URL  : https://<ref>.supabase.co
//   - anon public   : eyJhbGciOi...
//
// Kunci anon memang dirancang untuk dipakai klien dan selalu ikut ter-bundle
// di JavaScript setiap pengunjung, jadi menyimpannya di sini bukan kebocoran.
// Yang menjaga tabelnya adalah Row Level Security yang diaktifkan pada SQL
// di bawah.
//
// Selama nilai masih placeholder, isSupabaseConfigured bernilai false dan
// seluruh fungsi di file ini mengembalikan hasil netral, sehingga aplikasi
// tetap berjalan memakai localStorage persis seperti sebelumnya.

import type { Movie } from "./App";

export const SUPABASE_URL = "https://GANTI-DENGAN.supabase.co";
export const SUPABASE_ANON_KEY = "GANTI-DENGAN";

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("GANTI-DENGAN") &&
  SUPABASE_ANON_KEY !== "GANTI-DENGAN";

const TABLE = "movies";

const authHeaders = (): Record<string, string> => ({
  "Content-Type": "application/json",
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
});

const endpoint = (query: string) => `${SUPABASE_URL}/rest/v1/${TABLE}${query}`;

const request = (query: string, init?: RequestInit): Promise<Response> =>
  fetch(endpoint(query), { ...init, headers: { ...authHeaders(), ...init?.headers } });

// Pemetaan baris tabel ke objek film. Dipetakan field per field supaya kolom
// tambahan di tabel (created_at) tidak ikut bocor ke state aplikasi.
const toMovie = (row: Record<string, unknown>): Movie => ({
  id: String(row.id),
  title: String(row.title),
  image: String(row.image),
  tag: String(row.tag),
  chain: String(row.chain),
  genre: String(row.genre),
  rating: String(row.rating),
  duration: String(row.duration),
  synopsis: String(row.synopsis),
  ...(row.trailer ? { trailer: String(row.trailer) } : {}),
});

const toRow = (movie: Movie) => ({
  id: movie.id,
  title: movie.title,
  image: movie.image,
  tag: movie.tag,
  chain: movie.chain,
  genre: movie.genre,
  rating: movie.rating,
  duration: movie.duration,
  synopsis: movie.synopsis,
  trailer: movie.trailer ?? null,
});

// Menulis daftar awal beserta urutannya. created_at dihitung menurun per
// indeks supaya film pertama selalu tampil paling atas, sementara film yang
// ditambah belakangan memakai default now() sehingga otomatis berada di depan
// daftar awal.
const writeSeeds = async (seed: Movie[]): Promise<boolean> => {
  const base = Date.now();
  const rows = seed.map((movie, index) => ({
    ...toRow(movie),
    created_at: new Date(base - index * 1000).toISOString(),
  }));
  const res = await request("", {
    method: "POST",
    body: JSON.stringify(rows),
    headers: { Prefer: "return=minimal" },
  });
  if (!res.ok) console.error("[supabase] gagal menulis daftar awal:", res.status, await res.text());
  return res.ok;
};

// React StrictMode menjalankan efek pembuka dua kali saat pengembangan, jadi
// tanpa pengaman ini daftar awal bisa ditulis dua kali dan bentrok primary
// key. Panggilan bersamaan ditunggu pada pekerjaan yang sama.
let seedJob: Promise<boolean> | null = null;

const writeSeedsOnce = (seed: Movie[]): Promise<boolean> => {
  if (!seedJob) {
    seedJob = writeSeeds(seed).then((ok) => {
      if (!ok) seedJob = null;
      return ok;
    });
  }
  return seedJob;
};

// Mengambil daftar film terbaru. Mengembalikan null kalau Supabase belum
// dikonfigurasi atau tidak terjangkau, agar pemanggil bisa jatuh ke salinan
// lokal tanpa mengubah perilaku aplikasi.
export const fetchMovies = async (seed: Movie[]): Promise<Movie[] | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const res = await request("?select=*&order=created_at.desc");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows: unknown = await res.json();
    if (!Array.isArray(rows)) return null;
    // Tabel masih kosong: isi dengan daftar awal sekali supaya halaman tidak
    // pernah tampil tanpa film sama sekali.
    if (rows.length === 0) {
      await writeSeedsOnce(seed);
      return seed;
    }
    return rows.map(toMovie);
  } catch (error) {
    console.error("[supabase] gagal memuat film:", error);
    return null;
  }
};

// Menyimpan satu film baru. Mengembalikan false kalau tulisannya gagal,
// supaya panel admin tidak menganggap film sudah tersimpan.
export const saveMovie = async (movie: Movie): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await request("", {
      method: "POST",
      body: JSON.stringify(toRow(movie)),
      headers: { Prefer: "return=minimal" },
    });
    if (!res.ok) console.error("[supabase] gagal menyimpan film:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("[supabase] gagal menyimpan film:", error);
    return false;
  }
};

// Menghapus satu film berdasarkan id.
export const deleteMovie = async (id: string): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await request(`?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) console.error("[supabase] gagal menghapus film:", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("[supabase] gagal menghapus film:", error);
    return false;
  }
};

// Mengembalikan tabel ke daftar awal: hapus semua baris lalu tulis ulang.
export const resetMovies = async (seed: Movie[]): Promise<boolean> => {
  if (!isSupabaseConfigured) return true;
  try {
    const res = await request("?id=not.is.null", { method: "DELETE" });
    if (!res.ok) {
      console.error("[supabase] gagal mengosongkan tabel:", res.status, await res.text());
      return false;
    }
    return writeSeeds(seed);
  } catch (error) {
    console.error("[supabase] gagal mengatur ulang film:", error);
    return false;
  }
};
