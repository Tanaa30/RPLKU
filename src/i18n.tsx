import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// Dua bahasa untuk seluruh aplikasi. Kamus `id` menjadi sumber kebenaran:
// `en` bertipe Record<StringKey, string>, jadi menambah kunci di `id` tanpa
// menerjemahkannya di `en` (atau memakai kunci yang tidak ada) langsung
// gagal saat kompilasi, bukan diam-diam tampil mentah di layar.

export type Lang = "id" | "en";

const LANG_KEY = "tix-lang";

const id = {
  // Shell: navigasi dan topbar
  "nav.home": "Home",
  "nav.cinemas": "Bioskop",
  "nav.tickets": "Tiket",
  "nav.admin": "Admin",
  "nav.logout": "Keluar",
  "nav.search": "Cari",
  "nav.searchPlaceholder": "Cari judul film, bioskop, kota...",
  "nav.searchClear": "Bersihkan pencarian",
  "nav.notif": "Notifikasi",
  "nav.theme": "Ganti tema",
  "nav.themeToLight": "Terang",
  "nav.themeToDark": "Gelap",
  "nav.account": "Akun",
  "nav.lang": "Ganti bahasa",

  // Halaman masuk, daftar, dan lupa password
  "auth.tagline": "Film terbaik, kursi favoritmu, dalam satu tempat.",
  "label.back": "Kembali",
  "auth.title.login": "Masuk ke CINETIX",
  "auth.title.register": "Daftar CINETIX",
  "auth.title.reset": "Reset Password",
  "auth.desc.login": "Masuk untuk melanjutkan pemesanan tiketmu.",
  "auth.desc.register": "Buat akun dan nikmati pengalaman menonton yang lebih mudah.",
  "auth.desc.reset": "Kami akan mengirim tautan pemulihan ke nomor handphonemu.",
  "auth.phone": "Nomor handphone",
  "auth.password": "Password",
  "auth.passwordPlaceholder": "Minimal 8 karakter",
  "auth.showPassword": "Tampilkan password",
  "auth.hidePassword": "Sembunyikan password",
  "auth.agree": "Saya menyetujui syarat dan kebijakan privasi CINETIX.",
  "auth.forgot": "Lupa password?",
  "auth.submit.login": "Masuk",
  "auth.submit.register": "Daftar",
  "auth.submit.reset": "Reset Password",
  "auth.switchText": "Belum punya akun?",
  "auth.switchAction": "Daftar sekarang",
  "auth.help": "Butuh bantuan? Hubungi layanan pelanggan kami.",

  // Banner promosi
  "promo.aria": "Banner promosi",
  "promo.slideAria": "Slide {n} dari {total}: {title}",
  "promo.prev": "Banner sebelumnya",
  "promo.next": "Banner berikutnya",
  "promo.dots": "Pilih banner",
  "promo1.pill": "PRE-SALE SUDAH DIBUKA",
  "promo1.h1": "Cerita yang dekat,",
  "promo1.h2": "di layar yang besar.",
  "promo1.blurb": "Tunggu Aku Sukses Nanti segera tayang. Amankan kursimu sekarang.",
  "promo2.pill": "PRE-SALE MULAI HARI INI",
  "promo2.h1": "Semua berubah,",
  "promo2.h2": "di hari yang baru.",
  "promo2.blurb": "Peter Parker memulai lembaran baru dengan musuh yang tak lagi ia kenali.",
  "promo3.pill": "TAYANG PERDANA",
  "promo3.h1": "Dingin kembali,",
  "promo3.h2": "misteri makin dalam.",
  "promo3.blurb": "Ancaman baru dari utara memaksa Anna dan Elsa menghadapi kekuatan tua Arendelle.",
  "promo.ctaSchedule": "Lihat jadwal",
  "promo.ctaBook": "Pesan tiket",

  // Home
  "home.location": "Lokasi kamu",
  "home.changeLocation": "Ganti lokasi",
  "home.cityPicker": "Pilih kota",
  "home.eyebrowSearch": "HASIL PENCARIAN",
  "home.eyebrowWatchlist": "WATCHLIST SAYA",
  "home.eyebrowDefault": "PILIHAN MINGGU INI",
  "home.headingSearch": "{n} film ditemukan",
  "home.headingSearchOne": "1 film ditemukan",
  "home.headingWatchlist": "Film yang kamu simpan",
  "home.headingDefault": "Sedang tayang",
  "home.emptySearchTitle": "Tidak ada film yang cocok",
  "home.emptySearchBody": 'Tidak ada hasil untuk "{query}". Coba kata kunci lain, atau bersihkan pencarian untuk melihat semua film.',
  "home.emptyWatchlistTitle": "Watchlist masih kosong",
  "home.emptyWatchlistBody": "Ketik ikon hati di poster film untuk menyimpannya ke sini.",
  "home.savedSuffix": " · Diwatchlist",

  // Chip filter
  "filter.all": "Semua Film",
  "filter.xxi": "XXI",
  "filter.cinepolis": "Cinepolis",
  "filter.watchlist": "Watchlist",

  // Tombol aksi yang dipakai lintas layar
  "cta.seeAll": "Lihat semua",
  "cta.seeAllMovies": "Lihat semua film",
  "cta.pickMovie": "Pilih film",

  // Poster dan ikon hati
  "poster.alt": "Poster {title}",
  "heart.add": "Tambah {title} ke watchlist",
  "heart.remove": "Hapus {title} dari watchlist",

  // Penilaian bintang
  "stars.group": "Beri penilaian",
  "stars.item": "Beri {n} bintang",

  // Ulasan
  "reviews.eyebrow": "ULASAN PENONTON",
  "reviews.heading": "Apa kata mereka",
  "reviews.none": "Belum ada",
  "reviews.error": "Nama dan ulasan wajib diisi.",
  "reviews.name": "Nama",
  "reviews.namePlaceholder": "Nama kamu",
  "reviews.rating": "Penilaian",
  "reviews.comment": "Ulasan",
  "reviews.commentPlaceholder": "Ceritakan pengalaman menontonmu...",
  "reviews.submit": "Kirim ulasan",
  "reviews.emptyTitle": "Belum ada ulasan",
  "reviews.emptyBody": "Jadilah penonton pertama yang memberikan ulasan untuk film ini.",
  "reviews.aria": "Penilaian {rating} dari 5",

  // Detail film
  "detail.trailer": "Nonton trailer",
  "detail.scheduleEyebrow": "JADWAL",
  "detail.scheduleHeading": "Pilih waktu menonton",
  "detail.timeFull": "Penuh",
  "detail.timeFew": "Sisa 10",
  "detail.timeAvailable": "Tersedia",
  "detail.pickSeat": "Pilih kursi · {time}",

  // Hari pada baris jadwal
  "date.today": "Hari ini",
  "date.mon": "Sen",
  "date.tue": "Sel",
  "date.wed": "Rab",

  // Pemilih kursi
  "seats.heading": "Pilih kursi",
  "seats.screen": "Layar bioskop",
  "seats.seatAria": "Kursi {seat}",
  "seats.legendAvailable": "Tersedia",
  "seats.legendYours": "Pilihanmu",
  "seats.legendTaken": "Tidak tersedia",
  "seats.summaryEyebrow": "PILIHANMU",
  "seats.noSeat": "Belum ada kursi",
  "seats.count": "{n} tiket × {price}",
  "seats.countOne": "1 tiket × {price}",
  "seats.continue": "Lanjut pembayaran",

  // Pembayaran
  "checkout.eyebrow": "LANGKAH TERAKHIR",
  "checkout.heading": "Detail transaksi",
  "checkout.countdown": "Selesaikan pembayaran dalam",
  "checkout.seatsLine": "{date}, {time} · Studio 2D · Kursi {seats}",
  "checkout.methodsHeading": "Metode pembayaran",
  "checkout.detailEyebrow": "RINCIAN",
  "checkout.totalHeading": "Total pembayaran",
  "checkout.ticketPrice": "Harga tiket ({n})",
  "checkout.serviceFee": "Biaya layanan",
  "checkout.pay": "Bayar sekarang",
  "pay.dana": "DANA",
  "pay.gopay": "GoPay",
  "pay.ovo": "OVO",
  "pay.card": "Kartu debit / kredit",
  "pay.enough": "Saldo cukup",
  "pay.secure": "Pembayaran aman",

  // Tiket saya
  "tickets.eyebrow": "TIKET SAYA",
  "tickets.heading": "Daftar transaksi",
  "tickets.tabUpcoming": "Akan datang",
  "tickets.tabHistory": "Riwayat transaksi",
  "tickets.emptyTitle": "Belum ada tiket",
  "tickets.emptyBody": "Pilih film favoritmu di halaman utama, lalu selesaikan pembayaran. Tiketmu akan muncul di sini.",
  "tickets.pill": "AKAN DATANG",
  "ticket.seatsLine": "Studio 2D · Kursi {seats}",

  // Bioskop
  "cinemas.eyebrow": "DI SEKITARMU",
  "cinemas.heading": "Bioskop di {city}",
  "cinemas.schedule": "{km} km · Lihat jadwal film",

  // Panel admin
  "admin.eyebrow": "MODE ADMIN",
  "admin.heading": "Kelola film",
  "admin.reset": "Reset daftar awal",
  "admin.formHeading": "Tambah film baru",
  "admin.fTitle": "Judul",
  "admin.fGenre": "Genre",
  "admin.fChain": "Jaringan",
  "admin.fRating": "Rating",
  "admin.fTag": "Status",
  "admin.fDuration": "Durasi",
  "admin.fImage": "Poster (URL gambar)",
  "admin.fSynopsis": "Sinopsis",
  "admin.pTitle": "Judul film",
  "admin.pDuration": "1 jam 50 menit",
  "admin.pImage": "https://... (opsional)",
  "admin.pSynopsis": "Ringkasan cerita film",
  "admin.submit": "Tambah film",
  "admin.listHeading": "Daftar film ({n})",
  "admin.remove": "Hapus",
  "admin.removeAria": "Hapus {title}",
  "admin.empty": "Belum ada film. Tambahkan film pertama lewat formulir di samping.",
  "admin.errTitle": "Judul film wajib diisi.",
  "admin.errDuration": "Durasi wajib diisi.",
  "admin.errSynopsis": "Sinopsis wajib diisi.",
  "admin.errDuplicate": 'Film "{title}" sudah ada di daftar.',
  "admin.errSave": "Film gagal disimpan. Periksa koneksi internet, lalu coba lagi.",

  // Halaman berhasil
  "success.noneEyebrow": "BELUM ADA TIKET",
  "success.noneHeading": "Belum ada transaksi",
  "success.noneBody": "Tiketmu akan muncul di sini setelah kamu menyelesaikan pembayaran.",
  "success.eyebrow": "TRANSAKSI BERHASIL",
  "success.heading": "Pembayaran berhasil!",
  "success.body": "Tiketmu sudah siap. Selamat menonton!",
  "success.qrAlt": "QR tiket masuk studio",
  "success.qrHint": "Tunjukkan QR ini di pintu masuk studio",
  "success.txId": "ID Transaksi",
  "success.method": "Metode",
  "success.viewTickets": "Lihat tiket saya",
  "success.backHome": "Kembali ke home",

  // Genre film
  "genre.aksi": "Aksi",
  "genre.drama": "Drama",
  "genre.komedi": "Komedi",
  "genre.animasi": "Animasi",
  "genre.horor": "Horor",
  "genre.romansa": "Romansa",
  "genre.thriller": "Thriller",

  // Durasi dan tanggal relatif disimpan sebagai data mentah, lalu diterjemahkan
  // saat dirender lewat pola baku di bawah.
  "dur.hours": "{n} jam",
  "dur.minutes": "{n} menit",
  "date.justNow": "Baru saja",
  "date.daysAgo": "{n} hari lalu",
  "date.weeksAgo": "{n} minggu lalu",

  // Label generik
  "label.total": "Total",
} as const;

export type StringKey = keyof typeof id;

const en: Record<StringKey, string> = {
  "nav.home": "Home",
  "nav.cinemas": "Cinemas",
  "nav.tickets": "Tickets",
  "nav.admin": "Admin",
  "nav.logout": "Log out",
  "nav.search": "Search",
  "nav.searchPlaceholder": "Search movie titles, cinemas, cities...",
  "nav.searchClear": "Clear search",
  "nav.notif": "Notifications",
  "nav.theme": "Toggle theme",
  "nav.themeToLight": "Light",
  "nav.themeToDark": "Dark",
  "nav.account": "Account",
  "nav.lang": "Switch language",

  "auth.tagline": "The best films, your favorite seat, in one place.",
  "label.back": "Back",
  "auth.title.login": "Log in to CINETIX",
  "auth.title.register": "Sign up for CINETIX",
  "auth.title.reset": "Reset Password",
  "auth.desc.login": "Log in to continue your ticket booking.",
  "auth.desc.register": "Create an account and enjoy an easier movie experience.",
  "auth.desc.reset": "We will send a recovery link to your phone number.",
  "auth.phone": "Phone number",
  "auth.password": "Password",
  "auth.passwordPlaceholder": "At least 8 characters",
  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
  "auth.agree": "I agree to the CINETIX terms and privacy policy.",
  "auth.forgot": "Forgot password?",
  "auth.submit.login": "Log in",
  "auth.submit.register": "Sign up",
  "auth.submit.reset": "Reset Password",
  "auth.switchText": "Do not have an account?",
  "auth.switchAction": "Sign up now",
  "auth.help": "Need help? Contact our customer service.",

  "promo.aria": "Promotion banner",
  "promo.slideAria": "Slide {n} of {total}: {title}",
  "promo.prev": "Previous banner",
  "promo.next": "Next banner",
  "promo.dots": "Choose banner",
  "promo1.pill": "PRE-SALE IS OPEN",
  "promo1.h1": "A story close to home,",
  "promo1.h2": "on the big screen.",
  "promo1.blurb": "Tunggu Aku Sukses Nanti is coming soon. Secure your seat now.",
  "promo2.pill": "PRE-SALE STARTS TODAY",
  "promo2.h1": "Everything changes,",
  "promo2.h2": "on a brand new day.",
  "promo2.blurb": "Peter Parker starts a fresh chapter with an enemy he no longer recognizes.",
  "promo3.pill": "PREMIERE",
  "promo3.h1": "The cold returns,",
  "promo3.h2": "the mystery deepens.",
  "promo3.blurb": "A new threat from the north forces Anna and Elsa to face an ancient power of Arendelle.",
  "promo.ctaSchedule": "View showtimes",
  "promo.ctaBook": "Book tickets",

  "home.location": "Your location",
  "home.changeLocation": "Change location",
  "home.cityPicker": "Choose a city",
  "home.eyebrowSearch": "SEARCH RESULTS",
  "home.eyebrowWatchlist": "MY WATCHLIST",
  "home.eyebrowDefault": "THIS WEEK PICKS",
  "home.headingSearch": "{n} movies found",
  "home.headingSearchOne": "1 movie found",
  "home.headingWatchlist": "Movies you saved",
  "home.headingDefault": "Now showing",
  "home.emptySearchTitle": "No matching movies",
  "home.emptySearchBody": 'No results for "{query}". Try another keyword, or clear the search to see every movie.',
  "home.emptyWatchlistTitle": "Your watchlist is empty",
  "home.emptyWatchlistBody": "Tap the heart icon on a movie poster to save it here.",
  "home.savedSuffix": " · In watchlist",

  "filter.all": "All Movies",
  "filter.xxi": "XXI",
  "filter.cinepolis": "Cinepolis",
  "filter.watchlist": "Watchlist",

  "cta.seeAll": "See all",
  "cta.seeAllMovies": "See all movies",
  "cta.pickMovie": "Pick a movie",

  "poster.alt": "Poster for {title}",
  "heart.add": "Add {title} to watchlist",
  "heart.remove": "Remove {title} from watchlist",

  "stars.group": "Give a rating",
  "stars.item": "Give {n} stars",

  "reviews.eyebrow": "AUDIENCE REVIEWS",
  "reviews.heading": "What they said",
  "reviews.none": "Not yet",
  "reviews.error": "Name and review are required.",
  "reviews.name": "Name",
  "reviews.namePlaceholder": "Your name",
  "reviews.rating": "Rating",
  "reviews.comment": "Review",
  "reviews.commentPlaceholder": "Tell us about your movie experience...",
  "reviews.submit": "Submit review",
  "reviews.emptyTitle": "No reviews yet",
  "reviews.emptyBody": "Be the first to leave a review for this movie.",
  "reviews.aria": "Rating {rating} out of 5",

  "detail.trailer": "Watch trailer",
  "detail.scheduleEyebrow": "SCHEDULE",
  "detail.scheduleHeading": "Pick your showtime",
  "detail.timeFull": "Sold out",
  "detail.timeFew": "10 left",
  "detail.timeAvailable": "Available",
  "detail.pickSeat": "Choose seats · {time}",

  "date.today": "Today",
  "date.mon": "Mon",
  "date.tue": "Tue",
  "date.wed": "Wed",

  "seats.heading": "Choose seats",
  "seats.screen": "Cinema screen",
  "seats.seatAria": "Seat {seat}",
  "seats.legendAvailable": "Available",
  "seats.legendYours": "Your pick",
  "seats.legendTaken": "Unavailable",
  "seats.summaryEyebrow": "YOUR PICKS",
  "seats.noSeat": "No seats selected",
  "seats.count": "{n} tickets × {price}",
  "seats.countOne": "1 ticket × {price}",
  "seats.continue": "Continue to payment",

  "checkout.eyebrow": "FINAL STEP",
  "checkout.heading": "Transaction details",
  "checkout.countdown": "Complete your payment within",
  "checkout.seatsLine": "{date}, {time} · Studio 2D · Seats {seats}",
  "checkout.methodsHeading": "Payment method",
  "checkout.detailEyebrow": "SUMMARY",
  "checkout.totalHeading": "Total payment",
  "checkout.ticketPrice": "Ticket price ({n})",
  "checkout.serviceFee": "Service fee",
  "checkout.pay": "Pay now",
  "pay.dana": "DANA",
  "pay.gopay": "GoPay",
  "pay.ovo": "OVO",
  "pay.card": "Debit / credit card",
  "pay.enough": "Balance sufficient",
  "pay.secure": "Secure payment",

  "tickets.eyebrow": "MY TICKETS",
  "tickets.heading": "Transaction history",
  "tickets.tabUpcoming": "Upcoming",
  "tickets.tabHistory": "Past transactions",
  "tickets.emptyTitle": "No tickets yet",
  "tickets.emptyBody": "Pick your favorite movie on the home page, then complete the payment. Your tickets will show up here.",
  "tickets.pill": "UPCOMING",
  "ticket.seatsLine": "Studio 2D · Seats {seats}",

  "cinemas.eyebrow": "AROUND YOU",
  "cinemas.heading": "Cinemas in {city}",
  "cinemas.schedule": "{km} km · View showtimes",

  "admin.eyebrow": "ADMIN MODE",
  "admin.heading": "Manage movies",
  "admin.reset": "Reset to defaults",
  "admin.formHeading": "Add a new movie",
  "admin.fTitle": "Title",
  "admin.fGenre": "Genre",
  "admin.fChain": "Chain",
  "admin.fRating": "Rating",
  "admin.fTag": "Status",
  "admin.fDuration": "Duration",
  "admin.fImage": "Poster (image URL)",
  "admin.fSynopsis": "Synopsis",
  "admin.pTitle": "Movie title",
  "admin.pDuration": "1 hr 50 min",
  "admin.pImage": "https://... (optional)",
  "admin.pSynopsis": "Story summary",
  "admin.submit": "Add movie",
  "admin.listHeading": "Movie list ({n})",
  "admin.remove": "Delete",
  "admin.removeAria": "Delete {title}",
  "admin.empty": "No movies yet. Add your first movie with the form on the left.",
  "admin.errTitle": "Movie title is required.",
  "admin.errDuration": "Duration is required.",
  "admin.errSynopsis": "Synopsis is required.",
  "admin.errDuplicate": 'Movie "{title}" is already in the list.',
  "admin.errSave": "The movie could not be saved. Check your internet connection and try again.",

  "success.noneEyebrow": "NO TICKETS YET",
  "success.noneHeading": "No transactions yet",
  "success.noneBody": "Your tickets will show up here once you finish the payment.",
  "success.eyebrow": "TRANSACTION SUCCESSFUL",
  "success.heading": "Payment successful!",
  "success.body": "Your tickets are ready. Enjoy the movie!",
  "success.qrAlt": "Studio entry QR code",
  "success.qrHint": "Show this QR at the studio entrance",
  "success.txId": "Transaction ID",
  "success.method": "Method",
  "success.viewTickets": "View my tickets",
  "success.backHome": "Back to home",

  "genre.aksi": "Action",
  "genre.drama": "Drama",
  "genre.komedi": "Comedy",
  "genre.animasi": "Animation",
  "genre.horor": "Horror",
  "genre.romansa": "Romance",
  "genre.thriller": "Thriller",

  "dur.hours": "{n} hr",
  "dur.minutes": "{n} min",
  "date.justNow": "Just now",
  "date.daysAgo": "{n} days ago",
  "date.weeksAgo": "{n} weeks ago",

  "label.total": "Total",
};

const dictionaries: Record<Lang, Record<StringKey, string>> = { id, en };

export type T = (key: StringKey, vars?: Record<string, string | number>) => string;

function translate(lang: Lang, key: StringKey, vars?: Record<string, string | number>): string {
  const raw = dictionaries[lang][key];
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

type LangState = { lang: Lang; setLang: (lang: Lang) => void };

const LangContext = createContext<LangState>({ lang: "id", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "id";
    } catch {
      return "id";
    }
  });

  // Pilihan bahasa bertahan setelah reload, dan <html lang> ikut menyesuaikan
  // supaya pembaca layar serta fallback font mengikuti bahasa yang aktif.
  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* storage penuh atau ditolak: pilihan tetap berlaku selama sesi */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangState {
  return useContext(LangContext);
}

// Hook utama: setiap komponen memanggil useT() lalu memakai t("kunci").
export function useT(): T {
  const { lang } = useContext(LangContext);
  return useMemo<T>(() => (key, vars) => translate(lang, key, vars), [lang]);
}

// --- Pembantu untuk data yang tersimpan mentah -----------------------------
// Judul film, sinopsis, dan isi ulasan adalah konten buatan pengguna sehingga
// tidak diterjemahkan. Genre, durasi, dan tanggal relatif punya pola baku,
// jadi cukup diterjemahkan saat dirender tanpa mengubah data tersimpan.

const GENRE_KEYS: Record<string, StringKey> = {
  Aksi: "genre.aksi",
  Drama: "genre.drama",
  Komedi: "genre.komedi",
  Animasi: "genre.animasi",
  Horor: "genre.horor",
  Romansa: "genre.romansa",
  Thriller: "genre.thriller",
};

export const GENRE_OPTIONS = Object.keys(GENRE_KEYS);

export const genreText = (t: T, genre: string): string => {
  const key = GENRE_KEYS[genre];
  return key ? t(key) : genre;
};

const HOURS_RE = /^(\d+)\s+jam(?:\s+(\d+)\s+menit)?$/;
const MINUTES_RE = /^(\d+)\s+menit$/;

export const durationText = (t: T, duration: string): string => {
  const hours = duration.match(HOURS_RE);
  if (hours) {
    const head = t("dur.hours", { n: Number(hours[1]) });
    return hours[2] ? `${head} ${t("dur.minutes", { n: Number(hours[2]) })}` : head;
  }
  const minutes = duration.match(MINUTES_RE);
  if (minutes) return t("dur.minutes", { n: Number(minutes[1]) });
  return duration;
};

const DAYS_RE = /^(\d+)\s+hari lalu$/;
const WEEKS_RE = /^(\d+)\s+minggu lalu$/;

export const relativeDateText = (t: T, date: string): string => {
  if (date === "Baru saja") return t("date.justNow");
  const days = date.match(DAYS_RE);
  if (days) return t("date.daysAgo", { n: Number(days[1]) });
  const weeks = date.match(WEEKS_RE);
  if (weeks) return t("date.weeksAgo", { n: Number(weeks[1]) });
  return date;
};

// Tiket lama menyimpan label metode apa adanya; id "card" baru dipakai sejak
// labelnya diterjemahkan, jadi keduanya dilewati apa adanya.
export const paymentLabel = (t: T, method: string): string => (method === "card" ? t("pay.card") : method);
