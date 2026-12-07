import { FormEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { durationText, genreText, GENRE_OPTIONS, paymentLabel, relativeDateText, useLang, useT, type StringKey } from "./i18n";
import { deleteMovie, fetchMovies, resetMovies as resetMoviesRemote, saveMovie } from "./supabase";

const A = "/assets";

type Screen =
  | "login"
  | "register"
  | "reset"
  | "home"
  | "cinemas"
  | "tickets"
  | "detail"
  | "seats"
  | "checkout"
  | "success"
  | "admin";

export type Movie = {
  id: string;
  title: string;
  image: string;
  tag: string;
  chain: string;
  genre: string;
  rating: string;
  duration: string;
  synopsis: string;
  trailer?: string;
};

const seedMovies: Movie[] = [
  { id: "tunggu-aku-sukses-nanti", title: "Tunggu Aku Sukses Nanti", image: `${A}/2860f.png`, tag: "PRE-SALE", chain: "XXI", genre: "Drama", rating: "R 13+", duration: "1 jam 59 menit", synopsis: "Perjalanan seorang anak muda yang mengejar mimpinya, sembari belajar arti rumah dan orang-orang yang selalu menunggunya.", trailer: "https://youtu.be/Un3tacgTEFA?si=-hGahE6UptXImP--" },
  { id: "miracle-in-cell-no-7", title: "2nd miracle in cell no. 7", image: `${A}/db97e.png`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Drama", rating: "R 13+", duration: "2 jam 12 menit", synopsis: "Seorang ayah yang salah tuduh kembali diadili, sementara sang anak berusaha membebaskan dirinya dari balik jeruji." },
  { id: "cinta-dalam-ikhlas", title: "Cinta Dalam Ikhlas", image: `${A}/90c81.png`, tag: "NOW SHOWING", chain: "XXI", genre: "Drama", rating: "R 13+", duration: "1 jam 48 menit", synopsis: "Kisah dua insan yang belajar bahwa melepaskan kadang menjadi bentuk cinta yang paling tulus." },
  { id: "seporsi-mie-ayam", title: "Seporsi Mie Ayam Sebelum Mati", image: `${A}/seporsi-mie-ayam.jpg`, tag: "PRE-SALE", chain: "Cinepolis", genre: "Drama", rating: "R 13+", duration: "1 jam 54 menit", synopsis: "Di sebuah warung mie ayam sederhana, seorang pemuda mempertemukan kembali orang-orang yang pernah meninggalkannya." },
  { id: "barbie", title: "Barbie", image: `${A}/barbie.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Komedi", rating: "R 13+", duration: "1 jam 54 menit", synopsis: "Barbie mengalami krisis eksistensial dan harus memilih antara dunia fantasi yang sempurna atau kehidupan nyata yang berantakan." },
  { id: "jujutsu-kaisen", title: "Jujutsu Kaisen: Hidden Inventory", image: `${A}/jujutsu-kaisen.jpg`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Aksi", rating: "R 13+", duration: "1 jam 28 menit", synopsis: "Masa muda Gojo dan Geto saat misi rahasia mengambil jari Ryoumen Sukuna berubah menjadi titik balik sejarah dunia kutukan." },
  { id: "meg-2", title: "Meg 2: The Trench", image: `${A}/meg2.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Aksi", rating: "R 17+", duration: "1 jam 56 menit", synopsis: "Ekspedisi ilmiah di dasar samudra berubah menjadi pertarungan hidup melawan predator purba yang tak terbayangkan." },
  { id: "tangled", title: "Tangled", image: `${A}/tangled.jpg`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Animasi", rating: "SU", duration: "1 jam 40 menit", synopsis: "Seorang pencuri tampan membantu putri berambut emas keluar dari menara untuk pertama kali melihat dunia luar." },
  { id: "frozen-3", title: "Frozen 3", image: `${A}/frozen3.jpg`, tag: "PRE-SALE", chain: "XXI", genre: "Animasi", rating: "SU", duration: "1 jam 45 menit", synopsis: "Ancaman baru dari utara memaksa Anna dan Elsa menghadapi kekuatan yang lebih tua dari Arendelle sendiri." },
  { id: "project-silence", title: "Project Silence", image: `${A}/project-silence.jpg`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Aksi", rating: "R 17+", duration: "1 jam 50 menit", synopsis: "Kecelakaan beruntun di jembatan berkabut memerangkap para penyintas bersama proyek militer yang gagal dikendalikan." },
  { id: "cruella", title: "Cruella", image: `${A}/cruella.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Drama", rating: "R 13+", duration: "2 jam 14 menit", synopsis: "Seorang perancang muda berbakat berubah menjadi penjahat ikonik saat membalas dendam pada mode dan takdirnya." },
  { id: "white-snake", title: "White Snake", image: `${A}/white-snake.jpg`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Animasi", rating: "R 13+", duration: "1 jam 43 menit", synopsis: "Sepasang siluman ular dan pendekar manusia jatuh cinta di tengah perang antara dua dunia yang saling bermusuhan." },
  { id: "hololive", title: "Hololive: Multiverse of Promotion", image: `${A}/hololive.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Animasi", rating: "SU", duration: "1 jam 20 menit", synopsis: "Para Vtuber Hololive terlempar ke dalam dimensi game dan harus bekerja sama untuk kembali ke dunia mereka." },
  { id: "jurassic-world-2", title: "Jurassic World: Fallen Kingdom", image: `${A}/jurassic-world-2.jpg`, tag: "NOW SHOWING", chain: "Cinepolis", genre: "Aksi", rating: "R 13+", duration: "2 jam 8 menit", synopsis: "Island Nublar akan meletus, dan upaya penyelamatan dinosaurus justru membuka ancaman yang jauh lebih berbahaya." },
  { id: "my-little-pony", title: "My Little Pony: The Movie", image: `${A}/my-little-pony.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Animasi", rating: "SU", duration: "1 jam 39 menit", synopsis: "Twilight Sparkle dan teman-temannya melawan penakluk kabut untuk menyelamatkan Equestria dari kegelapan." },
  { id: "spiderman-brand-new-day", title: "Spider-Man: Brand New Day", image: `${A}/spiderman-brand-new-day.jpg`, tag: "PRE-SALE", chain: "Cinepolis", genre: "Aksi", rating: "R 13+", duration: "2 jam 5 menit", synopsis: "Setelah peristiwa multiversa, Peter Parker memulai lembaran baru dengan musuh yang tak lagi ia kenali." },
  { id: "inside-out-2", title: "Inside Out 2", image: `${A}/inside-out-2.jpg`, tag: "NOW SHOWING", chain: "XXI", genre: "Animasi", rating: "SU", duration: "1 jam 36 menit", synopsis: "Kedatangan emosi baru di kepala Riley membuat Joy dan kawan-kawan harus menghadapi kekacauan masa remaja." },
  { id: "reawaken-man", title: "Reawaken Man: The Red", image: `${A}/reawaken-man.jpg`, tag: "PRE-SALE", chain: "Cinepolis", genre: "Aksi", rating: "R 17+", duration: "1 jam 58 menit", synopsis: "Seorang pria bangkit dari kematian dengan kekuatan mematikan dan mengejar keadilan di kota yang penuh rahasia." },
];

const TICKET_PRICE = 20000;

// Banner promosi di halaman Home. Tiap slide punya copywriting sendiri,
// tapi filmnya di-resolve terhadap daftar film yang sedang berlaku saat
// render. Dulu objek filmnya dipegang langsung di sini, sehingga film yang
// dihapus lewat panel admin tetap tampil di banner; kini cukup id, dan
// promo yang filmnya sudah tidak ada otomatis gugur dari daftar.
// Banner menyimpan kunci kamus, bukan teks jadi, supaya tiga slide ini ikut
// berganti bahasa. Teksnya baru dirender lewat t() di dalam PromoBanner.
const promoDefs: { movieId: string; pill: StringKey; headline: [StringKey, StringKey]; blurb: StringKey; cta: StringKey }[] = [
  {
    movieId: "tunggu-aku-sukses-nanti",
    pill: "promo1.pill",
    headline: ["promo1.h1", "promo1.h2"],
    blurb: "promo1.blurb",
    cta: "promo.ctaSchedule",
  },
  {
    movieId: "spiderman-brand-new-day",
    pill: "promo2.pill",
    headline: ["promo2.h1", "promo2.h2"],
    blurb: "promo2.blurb",
    cta: "promo.ctaBook",
  },
  {
    movieId: "frozen-3",
    pill: "promo3.pill",
    headline: ["promo3.h1", "promo3.h2"],
    blurb: "promo3.blurb",
    cta: "promo.ctaBook",
  },
];
const SERVICE_FEE = 2000;
const TICKETS_KEY = "tix-tickets";
const REVIEWS_KEY = "tix-reviews";

const showDates: { day: string; sub: StringKey }[] = [
  { day: "28 Jun", sub: "date.today" },
  { day: "29 Jun", sub: "date.mon" },
  { day: "30 Jun", sub: "date.tue" },
  { day: "1 Jul", sub: "date.wed" },
];

// id dipakai sebagai nilai tersimpan supaya pilihan pembayaran tidak ikut
// berganti bahasa; label dan catatannya baru diterjemahkan saat dirender.
const paymentMethods: { id: string; label: StringKey; note: StringKey }[] = [
  { id: "DANA", label: "pay.dana", note: "pay.enough" },
  { id: "GoPay", label: "pay.gopay", note: "pay.secure" },
  { id: "OVO", label: "pay.ovo", note: "pay.secure" },
  { id: "card", label: "pay.card", note: "pay.secure" },
];

// Kota yang tersedia di prototipe. Tiap kota punya daftar bioskopnya
// sendiri, jadi halaman Bioskop selalu konsisten dengan pilihan
// "Ganti lokasi" di Home.
type CityCinema = { name: string; chain: "XXI" | "CGV"; distance: number };
type City = { id: string; name: string; cinemas: CityCinema[] };

const CITIES: City[] = [
  {
    id: "surabaya",
    name: "Surabaya",
    cinemas: [
      { name: "TRANSMART NGAGEL XXI", chain: "XXI", distance: 1.2 },
      { name: "TUNJUNGAN PLAZA XXI", chain: "XXI", distance: 2.9 },
      { name: "BG JUNCTION CGV", chain: "CGV", distance: 4.6 },
      { name: "PAKUWON MALL XXI", chain: "XXI", distance: 6.3 },
    ],
  },
  {
    id: "jakarta",
    name: "Jakarta",
    cinemas: [
      { name: "PLAZA INDONESIA XXI", chain: "XXI", distance: 1.4 },
      { name: "GRAND INDONESIA XXI", chain: "XXI", distance: 2.6 },
      { name: "KOTA KASABLANKA CGV", chain: "CGV", distance: 4.1 },
      { name: "CIKINI XXI", chain: "XXI", distance: 5.8 },
    ],
  },
  {
    id: "malang",
    name: "Malang",
    cinemas: [
      { name: "PLAZA MALANG XXI", chain: "XXI", distance: 1.1 },
      { name: "DINAMO SPORT MALL XXI", chain: "XXI", distance: 2.4 },
      { name: "LOWOKWARU CGV", chain: "CGV", distance: 3.7 },
      { name: "ABA JAYA XXI", chain: "XXI", distance: 5.2 },
    ],
  },
];

// Logo jaringan bioskop yang menayangkan suatu film. Konsisten dengan
// logika yang sudah dipakai di halaman Detail: film "Cinepolis" ditampilkan
// pada jaringan CGV, sisanya XXI.
const cinemaLogo = (chain: string) => (chain === "Cinepolis" ? "CGV" : "XXI");

// Nama bioskop untuk tiket dan jadwal, diambil dari kota yang sedang
// dipilih sehingga ikut berubah saat pengguna mengganti lokasi.
const cinemaFor = (chain: string, cinemas: CityCinema[]) => {
  const match = cinemas.find((cinema) => cinema.chain === cinemaLogo(chain)) ?? cinemas[0];
  return match.name;
};
const fullDate = (index: number) => `${showDates[index].day} 2026`;
const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

type Ticket = {
  id: string;
  title: string;
  image: string;
  cinema: string;
  date: string;
  time: string;
  seats: string[];
  method: string;
  total: number;
};

type Booking = {
  movie: Movie;
  date: string;
  time: string;
  seats: string[];
  method: string;
};

type Review = {
  id: string;
  movieId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
};

const seedReviews: Review[] = [
  { id: "r1", movieId: "tunggu-aku-sukses-nanti", author: "Rani P.", rating: 5, comment: "Ceritanya dekat banget sama keluarga. Aku nangis di 20 menit terakhir, recommended banget!", date: "2 hari lalu" },
  { id: "r2", movieId: "tunggu-aku-sukses-nanti", author: "Dimas A.", rating: 4, comment: "Akting pemain utamanya dapet. Cuma alur awalnya agak lambat menurutku.", date: "5 hari lalu" },
  { id: "r3", movieId: "miracle-in-cell-no-7", author: "Sinta W.", rating: 5, comment: "Sekuelnya tetap sedih sama kayak versi pertama. Siap-siap tisu ya.", date: "1 hari lalu" },
  { id: "r4", movieId: "cinta-dalam-ikhlas", author: "Bayu K.", rating: 4, comment: "Sweet tapi nggak norak. Cocok ditonton bareng pasangan.", date: "3 hari lalu" },
  { id: "r5", movieId: "barbie", author: "Nadia F.", rating: 5, comment: "Jauh lebih dalam dari yang aku kira. Lucu tapi tetap nyentuh isu penting.", date: "6 hari lalu" },
  { id: "r6", movieId: "jujutsu-kaisen", author: "Reza M.", rating: 5, comment: "Visual fight scene-nya gila. Gojo makin keren di arc ini.", date: "4 hari lalu" },
  { id: "r7", movieId: "meg-2", author: "Tio S.", rating: 3, comment: "Seru di bagian aksinya, tapi ceritanya tipis. Buat yang cari hiburan saja oke.", date: "1 minggu lalu" },
  { id: "r8", movieId: "tangled", author: "Melati D.", rating: 5, comment: "Animasinya indah dan musiknya enak. Klasik yang nggak membosankan.", date: "2 minggu lalu" },
  { id: "r9", movieId: "frozen-3", author: "Arga H.", rating: 4, comment: "Elsa tetap memukau. Ceritanya lebih seru dari sekuel sebelumnya.", date: "1 hari lalu" },
  { id: "r10", movieId: "cruella", author: "Putri N.", rating: 5, comment: "Kostum dan musiknya juara. Emma Stone cocok banget peran ini.", date: "3 hari lalu" },
];

const WATCHLIST_KEY = "tix-watchlist";
const MOVIES_KEY = "tix-movies";
const CITY_KEY = "tix-city";

// Nomor handphone yang membuka panel admin pada mode login. Dipilih khusus
// supaya tidak bentrok dengan nomor uji yang sudah ada di form.
const ADMIN_PHONE = "8999999999";

// Muat daftar film dari localStorage. Lolos validasi bentuk dulu, bukan hanya
// JSON.parse, supaya storage yang korup membuat aplikasi kembali ke daftar
// awal alih-alih crash saat render.
const isMovie = (value: unknown): value is Movie =>
  !!value &&
  typeof value === "object" &&
  typeof (value as Movie).id === "string" &&
  typeof (value as Movie).title === "string" &&
  typeof (value as Movie).image === "string";

const loadMovies = (): Movie[] => {
  try {
    const stored = localStorage.getItem(MOVIES_KEY);
    if (!stored) return seedMovies;
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every(isMovie) ? (parsed as Movie[]) : seedMovies;
  } catch {
    return seedMovies;
  }
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3.1" />
      {!open && <line x1="4" y1="20" x2="20" y2="4" />}
    </svg>
  );
}

function Icon({ name, className = "" }: { name: "search" | "bell" | "home" | "pin" | "back"; className?: string }) {
  const paths: Record<typeof name, { d: string; fill?: boolean }> = {
    search: { d: "M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" },
    bell: { d: "M4 19V17H6V10C6 8.61667 6.41667 7.39167 7.25 6.325C8.08333 5.24167 9.16667 4.53333 10.5 4.2V3.5C10.5 3.08333 10.6417 2.73333 10.925 2.45C11.225 2.15 11.5833 2 12 2C12.4167 2 12.7667 2.15 13.05 2.45C13.35 2.73333 13.5 3.08333 13.5 3.5V4.2C14.8333 4.53333 15.9167 5.24167 16.75 6.325C17.5833 7.39167 18 8.61667 18 10V17H20V19H4ZM12 22C11.45 22 10.975 21.8083 10.575 21.425C10.1917 21.025 10 20.55 10 20H14C14 20.55 13.8 21.025 13.4 21.425C13.0167 21.8083 12.55 22 12 22ZM8 17H16V10C16 8.9 15.6083 7.95833 14.825 7.175C14.0417 6.39167 13.1 6 12 6C10.9 6 9.95833 6.39167 9.175 7.175C8.39167 7.95833 8 8.9 8 10V17Z", fill: true },
    pin: { d: "M12 12C12.55 12 13.0208 11.8042 13.4125 11.4125C13.8042 11.0208 14 10.55 14 10C14 9.45 13.8042 8.97917 13.4125 8.5875C13.0208 8.19583 12.55 8 12 8C11.45 8 10.9792 8.19583 10.5875 8.5875C10.1958 8.97917 10 9.45 10 10C10 10.55 10.1958 11.0208 10.5875 11.4125C10.9792 11.8042 11.45 12 12 12ZM12 22C9.31667 19.7167 7.3125 17.5958 5.9875 15.6375C4.6625 13.6792 4 11.8667 4 10.2C4 7.7 4.80417 5.70833 6.4125 4.225C8.02083 2.74167 9.88333 2 12 2C14.1167 2 15.9792 2.74167 17.5875 4.225C19.1958 5.70833 20 7.7 20 10.2C20 11.8667 19.3375 13.6792 18.0125 15.6375C16.6875 17.5958 14.6833 19.7167 12 22Z", fill: true },
    home: { d: "M18 44V24H30V44M6 18L24 4L42 18V40C42 41.0609 41.5786 42.0783 40.8284 42.8284C40.0783 43.5786 39.0609 44 38 44H10C8.93913 44 7.92172 43.5786 7.17157 42.8284C6.42143 42.0783 6 41.0609 6 40V18Z", fill: false },
    back: { d: "M7.825 13L13.425 18.6L12 20L4 12L12 4L13.425 5.4L7.825 11H20V13H7.825Z", fill: true },
  };
  const path = paths[name];
  const filled = path.fill !== false;
  return (
    <svg
      aria-hidden="true"
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke={filled ? "none" : "currentColor"}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path.d} fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

function Auth({
  mode,
  go,
  movies,
  onAdmin,
}: {
  mode: "login" | "register" | "reset";
  go: (screen: Screen) => void;
  movies: Movie[];
  onAdmin: () => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState(mode === "login" ? "8123456789" : "");
  const t = useT();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "reset") {
      go("login");
      return;
    }
    // Nomor admin langsung membuka panel kelola film, bukan halaman utama.
    if (mode === "login" && phone.replace(/\D/g, "") === ADMIN_PHONE) {
      onAdmin();
      return;
    }
    go("home");
  };

  const titles: Record<typeof mode, StringKey> = {
    login: "auth.title.login",
    register: "auth.title.register",
    reset: "auth.title.reset",
  };

  const authPosters = movies.map(({ title, image }) => ({ title, image }));

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="poster-marquee" aria-hidden="true">
          <div className="poster-track">
            {[...authPosters, ...authPosters].map((poster, index) => (
              <div className="poster-tile" key={`${poster.title}-${index}`}>
                <img src={poster.image} alt="" />
              </div>
            ))}
          </div>
        </div>
        <div className="brand-mark">Cinetix</div>
        <p>{t("auth.tagline")}</p>
      </section>
      <section className="auth-panel">
        <button className="back-button" onClick={() => mode === "login" ? go("home") : go("login")} aria-label={t("label.back")}>
          <Icon name="back" />
        </button>
        <div className="auth-copy">
          <span className="eyebrow">CINETIX</span>
          <h1>{t(titles[mode])}</h1>
          <p>
            {mode === "login" && t("auth.desc.login")}
            {mode === "register" && t("auth.desc.register")}
            {mode === "reset" && t("auth.desc.reset")}
          </p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <label>
            {t("auth.phone")}
            <div className="phone-input">
              <span>+62</span>
              <input
                required
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="812 3456 7890"
              />
            </div>
          </label>
          {mode !== "reset" && (
            <label>
              {t("auth.password")}
              <div className="password-input">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  defaultValue={mode === "login" ? "bismillah" : ""}
                  placeholder={t("auth.passwordPlaceholder")}
                />
                <button
                  type="button"
                  className={`eye-button${showPassword ? " on" : ""}`}
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  aria-pressed={showPassword}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </label>
          )}
          {mode === "register" && (
            <label className="agreement">
              <input required type="checkbox" />
              <span>{t("auth.agree")}</span>
            </label>
          )}
          {mode === "login" && <button className="text-link start" type="button" onClick={() => go("reset")}>{t("auth.forgot")}</button>}
          <button className="primary wide" type="submit">
            {mode === "login" ? t("auth.submit.login") : mode === "register" ? t("auth.submit.register") : t("auth.submit.reset")}
          </button>
        </form>
        {mode === "login" && (
          <p className="auth-switch">{t("auth.switchText")} <button onClick={() => go("register")}>{t("auth.switchAction")}</button></p>
        )}
        <p className="help">{t("auth.help")}</p>
      </section>
    </main>
  );
}

function Shell({
  children,
  screen,
  go,
  dark,
  setDark,
  query,
  onQuery,
  isAdmin,
}: {
  children: React.ReactNode;
  screen: Screen;
  go: (screen: Screen) => void;
  dark: boolean;
  setDark: (dark: boolean) => void;
  query: string;
  onQuery: (value: string) => void;
  isAdmin: boolean;
}) {
  const t = useT();
  const { lang, setLang } = useLang();
  // Menu Admin hanya muncul setelah login memakai nomor khusus, supaya
  // pengguna biasa tidak melihat pintu masuk panel kelola film.
  const nav: { id: Screen; label: StringKey }[] = [
    { id: "home", label: "nav.home" },
    { id: "cinemas", label: "nav.cinemas" },
    { id: "tickets", label: "nav.tickets" },
  ];
  // Ditambahkan lewat push, bukan spread, supaya tipenya tetap { id; label }
  // dan tidak melebar jadi string biasa.
  if (isAdmin) nav.push({ id: "admin", label: "nav.admin" });
  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <aside className="side-nav">
        <div className="brand-mark small">Cinetix</div>
        <nav>
          {nav.map((item) => (
            <button className={screen === item.id ? "active" : ""} key={item.id} onClick={() => go(item.id)}>
              <span className="nav-dot" />{t(item.label)}
            </button>
          ))}
        </nav>
        <button className="account-button" onClick={() => go("login")}>{t("nav.logout")}</button>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="search-box">
            <Icon name="search" />
            <input
              aria-label={t("nav.search")}
              placeholder={t("nav.searchPlaceholder")}
              value={query}
              onChange={(event) => onQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label={t("nav.searchClear")}
                onClick={() => onQuery("")}
              >
                ×
              </button>
            )}
          </div>
          <button className="round-button" aria-label={t("nav.notif")}><Icon name="bell" /></button>
          <button className="theme-button" onClick={() => setDark(!dark)} aria-label={t("nav.theme")}>
            {dark ? t("nav.themeToLight") : t("nav.themeToDark")}
          </button>
          <button
            className="lang-button"
            onClick={() => setLang(lang === "id" ? "en" : "id")}
            aria-label={t("nav.lang")}
          >
            {lang === "id" ? "EN" : "ID"}
          </button>
          <button className="avatar" onClick={() => go("login")} aria-label={t("nav.account")}>A</button>
        </header>
        {children}
      </div>
      <nav className="bottom-nav" style={{ gridTemplateColumns: `repeat(${nav.length}, 1fr)` }}>
        {nav.map((item) => (
          <button className={screen === item.id ? "active" : ""} key={item.id} onClick={() => go(item.id)}>
            <span>{item.id === "home" ? "⌂" : item.id === "cinemas" ? "▦" : "▱"}</span>{t(item.label)}
          </button>
        ))}
      </nav>
    </div>
  );
}

// Banner promosi yang bisa digeser (drag / swipe) ke kanan-kiri, plus
// tombol panah dan titik navigasi. Gerakannya memakai Pointer Events sehingga
// mouse dan sentuhan layar memakai jalur kode yang sama.
function PromoBanner({ openDetail, movies }: { openDetail: (movie: Movie) => void; movies: Movie[] }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const draggingRef = useRef(false);

  // Resolve id promo terhadap daftar film yang sedang berlaku. Film yang
  // dihapus lewat panel admin ikut hilang dari banner, dan promo yang
  // filmnya sudah tidak ada gugur tanpa membuat render crash.
  type Promo = (typeof promoDefs)[number] & { movie: Movie };
  const promos: Promo[] = [];
  for (const def of promoDefs) {
    const movie = movies.find((item) => item.id === def.movieId);
    if (movie) promos.push({ ...def, movie });
  }

  const count = promos.length;
  // Indeks di-clamp supaya menghapus film yang sedang tampil tidak membuat
  // promos[index] menjadi undefined saat render.
  const activeIndex = count === 0 ? 0 : Math.min(index, count - 1);
  const widthRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const goTo = (next: number) => {
    if (count === 0) return;
    // Wrap-around: geser ke kanan di slide terakhir kembali ke awal.
    setIndex((next + count) % count);
    setDragOffset(0);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Hanya tombol kiri mouse; penarikan tidak mengganggu klik biasa.
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    startX.current = event.clientX;
    widthRef.current = trackRef.current?.offsetWidth ?? 0;
    setDragging(true);
    // Bisa melempar NotFoundError kalau pointer sudah tidak aktif (mis. sudah
    // dilepas atau elemennya sudah tercabut). Aman diabaikan: geseran tetap
    // jalan, hanya kehilangan capture.
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* no-op */
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setDragOffset(event.clientX - startX.current);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const delta = event.clientX - startX.current;
    const width = widthRef.current || 1;
    // Butuh geseran minimal 20% lebar banner supaya klik biasa tidak
    // ikut terbaca sebagai geseran.
    const threshold = width * 0.2;
    setDragOffset(0);
    if (count === 0) return;
    if (delta <= -threshold) setIndex((activeIndex + 1) % count);
    else if (delta >= threshold) setIndex((activeIndex - 1 + count) % count);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  // Semua film promo sudah terhapus: jangan render banner sama sekali
  // daripada menampilkan carousel kosong dengan modulo nol.
  if (count === 0) return null;

  return (
    <section className="hero" aria-roledescription="carousel" aria-label={t("promo.aria")}>
      <div
        className="hero-viewport"
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-roledescription="slide"
        aria-label={t("promo.slideAria", { n: activeIndex + 1, total: count, title: promos[activeIndex].movie.title })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <div
          className={`hero-track${dragging ? " dragging" : ""}`}
          style={{ transform: `translateX(calc(-${index * 100}% + ${dragging ? dragOffset : 0}px))` }}
        >
          {promos.map((promo, i) => (
            <article className="hero-slide" key={promo.movie.id} aria-hidden={i !== activeIndex}>
              <div className="hero-copy">
                <span className="pill yellow">{t(promo.pill)}</span>
                <h1>
                  {t(promo.headline[0])}
                  <br />
                  {t(promo.headline[1])}
                </h1>
                <p>{t(promo.blurb)}</p>
                <button
                  className="hero-cta"
                  onClick={() => openDetail(promo.movie)}
                  tabIndex={i === activeIndex ? 0 : -1}
                >
                  {t(promo.cta)}
                </button>
              </div>
              <img src={promo.movie.image} alt={t("poster.alt", { title: promo.movie.title })} draggable={false} />
            </article>
          ))}
        </div>
      </div>

      <button className="hero-arrow prev" onClick={() => goTo(index - 1)} aria-label={t("promo.prev")}>
        ‹
      </button>
      <button className="hero-arrow next" onClick={() => goTo(index + 1)} aria-label={t("promo.next")}>
        ›
      </button>

      <div className="hero-dots" role="tablist" aria-label={t("promo.dots")}>
        {promos.map((promo, i) => (
          <button
            key={promo.movie.id}
            role="tab"
            aria-selected={i === activeIndex}
            aria-label={promo.movie.title}
            className={i === activeIndex ? "active" : ""}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  );
}

function Home({
  watchlist,
  toggleWatchlist,
  openDetail,
  query,
  onQuery,
  city,
  onCity,
  movies,
}: {
  watchlist: string[];
  toggleWatchlist: (id: string) => void;
  openDetail: (movie: Movie) => void;
  query: string;
  onQuery: (value: string) => void;
  city: City;
  onCity: (id: string) => void;
  movies: Movie[];
}) {
  const t = useT();
  const [filter, setFilter] = useState("all");
  const [pickingCity, setPickingCity] = useState(false);
  const filters: { id: string; label: StringKey }[] = [
    { id: "all", label: "filter.all" },
    { id: "XXI", label: "filter.xxi" },
    { id: "Cinepolis", label: "filter.cinepolis" },
    { id: "watchlist", label: "filter.watchlist" },
  ];
  const byFilter =
    filter === "watchlist"
      ? movies.filter((movie) => watchlist.includes(movie.id))
      : filter === "all"
        ? movies
        : movies.filter((movie) => movie.chain === filter);

  // Kata kunci dari kolom pencarian di topbar. Kombinasi AND dengan filter
  // chip di bawah: pengguna bisa mencari "animasi" sambil filter "XXI".
  // Dinormalisasi dulu supaya huruf besar/kecil dan spasi di ujung tidak
  // mengubah hasil. Genre dicocokkan dalam dua bahasa supaya "action" maupun
  // "aksi" sama-sama menemukan film yang sama.
  const term = query.trim().toLowerCase();
  const visibleMovies = term
    ? byFilter.filter((movie) =>
        [movie.title, movie.genre, genreText(t, movie.genre), movie.chain, movie.tag].some((field) =>
          field.toLowerCase().includes(term),
        ),
      )
    : byFilter;

  return (
    <main className="content">
      <section className="location-row">
        <div><Icon name="pin" /><span>{t("home.location")}</span><strong>{city.name}</strong></div>
        <button aria-expanded={pickingCity} onClick={() => setPickingCity((open) => !open)}>{t("home.changeLocation")}</button>
      </section>
      {pickingCity && (
        <div className="city-picker" role="group" aria-label={t("home.cityPicker")}>
          {CITIES.map((option) => (
            <button
              key={option.id}
              className={option.id === city.id ? "active" : ""}
              aria-pressed={option.id === city.id}
              onClick={() => {
                onCity(option.id);
                setPickingCity(false);
              }}
            >
              {option.name}
            </button>
          ))}
        </div>
      )}
      <PromoBanner openDetail={openDetail} movies={movies} />
      <section className="section-heading">
        <div>
          <span className="eyebrow">
            {term ? t("home.eyebrowSearch") : filter === "watchlist" ? t("home.eyebrowWatchlist") : t("home.eyebrowDefault")}
          </span>
          <h2>
            {term
              ? t(visibleMovies.length === 1 ? "home.headingSearchOne" : "home.headingSearch", { n: visibleMovies.length })
              : filter === "watchlist"
                ? t("home.headingWatchlist")
                : t("home.headingDefault")}
          </h2>
        </div>
        <button onClick={() => { onQuery(""); setFilter("all"); }}>{t("cta.seeAll")}</button>
      </section>
      <div className="filter-row">
        {filters.map((item) => (
          <button
            className={filter === item.id ? "active" : ""}
            key={item.id}
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
          >
            {t(item.label)}{item.id === "watchlist" && watchlist.length > 0 ? ` (${watchlist.length})` : ""}
          </button>
        ))}
      </div>
      {visibleMovies.length === 0 && term ? (
        <div className="empty-state">
          <span className="empty-heart"><Icon name="search" /></span>
          <h3>{t("home.emptySearchTitle")}</h3>
          <p>{t("home.emptySearchBody", { query: query.trim() })}</p>
          <button className="secondary-button" onClick={() => onQuery("")}>{t("nav.searchClear")}</button>
        </div>
      ) : visibleMovies.length === 0 && filter === "watchlist" ? (
        <div className="empty-state">
          <span className="empty-heart"><HeartIcon filled={false} /></span>
          <h3>{t("home.emptyWatchlistTitle")}</h3>
          <p>{t("home.emptyWatchlistBody")}</p>
          <button className="secondary-button" onClick={() => setFilter("all")}>{t("cta.seeAllMovies")}</button>
        </div>
      ) : (
        <div className="movie-grid">
          {visibleMovies.map((movie) => {
            const saved = watchlist.includes(movie.id);
            return (
              <div className="movie-card" key={movie.id}>
                <button className="poster-wrap" onClick={() => openDetail(movie)}>
                  <img src={movie.image} alt={t("poster.alt", { title: movie.title })} />
                  <span>{movie.tag}</span>
                </button>
                <button
                  className={`heart-button${saved ? " saved" : ""}`}
                  aria-pressed={saved}
                  aria-label={saved ? t("heart.remove", { title: movie.title }) : t("heart.add", { title: movie.title })}
                  onClick={() => toggleWatchlist(movie.id)}
                >
                  <HeartIcon filled={saved} />
                </button>
                <h3>{movie.title}</h3>
                <p>{genreText(t, movie.genre)} · {movie.rating}{saved ? t("home.savedSuffix") : ""}</p>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = useT();
  return (
    <div className="star-picker" role="radiogroup" aria-label={t("stars.group")}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          role="radio"
          aria-checked={value === star}
          aria-label={t("stars.item", { n: star })}
          className={star <= value ? "on" : ""}
          onClick={() => onChange(star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function Reviews({
  movieId,
  reviews,
  onAdd,
}: {
  movieId: string;
  reviews: Review[];
  onAdd: (review: Omit<Review, "id" | "date">) => void;
}) {
  const t = useT();
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const list = reviews.filter((review) => review.movieId === movieId);
  const average = list.length ? list.reduce((sum, review) => sum + review.rating, 0) / list.length : 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!author.trim() || !comment.trim()) {
      setError(t("reviews.error"));
      return;
    }
    onAdd({ movieId, author: author.trim(), rating, comment: comment.trim() });
    setAuthor("");
    setComment("");
    setRating(5);
    setError("");
  };

  return (
    <section className="booking-card review-card">
      <div className="section-heading compact">
        <div><span className="eyebrow">{t("reviews.eyebrow")}</span><h2>{t("reviews.heading")}</h2></div>
        <span className="review-score">{list.length ? `${average.toFixed(1)} / 5` : t("reviews.none")}</span>
      </div>

      <form className="review-form" onSubmit={submit}>
        <div className="review-form-head">
          <label>
            {t("reviews.name")}
            <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={t("reviews.namePlaceholder")} maxLength={40} />
          </label>
          <div className="review-rating-field">
            <span>{t("reviews.rating")}</span>
            <StarPicker value={rating} onChange={setRating} />
          </div>
        </div>
        <label>
          {t("reviews.comment")}
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("reviews.commentPlaceholder")} rows={3} maxLength={400} />
        </label>
        {error && <p className="review-error">{error}</p>}
        <div className="review-form-foot">
          <small>{comment.length}/400</small>
          <button className="primary" type="submit">{t("reviews.submit")}</button>
        </div>
      </form>

      {list.length === 0 ? (
        <div className="empty-state">
          <span className="empty-heart">★</span>
          <h3>{t("reviews.emptyTitle")}</h3>
          <p>{t("reviews.emptyBody")}</p>
        </div>
      ) : (
        <ul className="review-list">
          {list.map((review) => (
            <li key={review.id}>
              <div className="review-meta">
                <span className="review-avatar">{review.author.charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{review.author}</strong>
                  <span className="review-stars" aria-label={t("reviews.aria", { rating: review.rating })}>
                    {"★".repeat(review.rating)}<i>{"★".repeat(5 - review.rating)}</i>
                  </span>
                </div>
                <time>{relativeDateText(t, review.date)}</time>
              </div>
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Detail({
  go,
  movie,
  onBooking,
  reviews,
  onAddReview,
  city,
}: {
  go: (screen: Screen) => void;
  movie: Movie;
  onBooking: (patch: Partial<Booking>) => void;
  reviews: Review[];
  onAddReview: (review: Omit<Review, "id" | "date">) => void;
  city: City;
}) {
  const t = useT();
  const [date, setDate] = useState(0);
  const [time, setTime] = useState("14.10");
  return (
    <main className="content detail-page">
      <button className="inline-back" onClick={() => go("home")}><Icon name="back" /> {t("label.back")}</button>
      <section className="detail-hero">
        <img src={movie.image} alt={t("poster.alt", { title: movie.title })} />
        <div>
          <span className="pill yellow">{movie.tag}</span>
          <h1>{movie.title}</h1>
          <p className="muted">{genreText(t, movie.genre)} · {durationText(t, movie.duration)} · {movie.rating}</p>
          <p>{movie.synopsis}</p>
          {movie.trailer && <a className="secondary-button" href={movie.trailer} target="_blank" rel="noreferrer">{t("detail.trailer")}</a>}
        </div>
      </section>
      <section className="booking-card">
        <div className="section-heading compact"><div><span className="eyebrow">{t("detail.scheduleEyebrow")}</span><h2>{t("detail.scheduleHeading")}</h2></div></div>
        <div className="date-row">
          {showDates.map((item, index) => (
            <button key={item.day} className={date === index ? "active" : ""} onClick={() => setDate(index)}><strong>{item.day}</strong><span>{t(item.sub)}</span></button>
          ))}
        </div>
        <div className="cinema-schedule">
          <div><span className="cinema-logo">{cinemaLogo(movie.chain)}</span><div><h3>{cinemaFor(movie.chain, city.cinemas)}</h3><p>2D · {city.name}</p></div></div>
          <div className="time-row">
            {["12.10", "14.10", "17.10"].map((value, index) => <button disabled={index === 2} className={time === value ? "active" : ""} onClick={() => setTime(value)} key={value}>{value}<small>{index === 2 ? t("detail.timeFull") : index === 1 ? t("detail.timeFew") : t("detail.timeAvailable")}</small></button>)}
          </div>
        </div>
        <button
          className="primary booking-action"
          onClick={() => {
            onBooking({ date: fullDate(date), time });
            go("seats");
          }}
        >
          {t("detail.pickSeat", { time })}
        </button>
      </section>
      <Reviews movieId={movie.id} reviews={reviews} onAdd={onAddReview} />
    </main>
  );
}

function Seats({ go, booking, setBooking, city }: { go: (screen: Screen) => void; booking: Booking; setBooking: (patch: Partial<Booking>) => void; city: City }) {
  const t = useT();
  const [selected, setSelected] = useState<string[]>(booking.seats.length ? booking.seats : ["D8"]);
  const unavailable = ["A2", "A3", "B6", "C4", "C5", "D3", "E7", "F2"];
  const seats = useMemo(() => Array.from({ length: 48 }, (_, i) => `${String.fromCharCode(65 + Math.floor(i / 8))}${(i % 8) + 1}`), []);
  const toggle = (seat: string) => setSelected((current) => current.includes(seat) ? current.filter((item) => item !== seat) : current.length < 4 ? [...current, seat] : current);
  const total = selected.length * TICKET_PRICE;
  return (
    <main className="content seats-page">
      <div className="page-title"><button className="back-button" onClick={() => go("detail")}><Icon name="back" /></button><div><span className="eyebrow">{cinemaFor(booking.movie.chain, city.cinemas)}</span><h1>{t("seats.heading")}</h1><p>{booking.movie.title} · {booking.date} · {booking.time} · Studio 2D</p></div></div>
      <section className="seat-panel">
        <div className="screen"><span>{t("seats.screen")}</span></div>
        <div className="seat-grid">
          {seats.map((seat) => <button aria-label={t("seats.seatAria", { seat })} disabled={unavailable.includes(seat)} className={selected.includes(seat) ? "selected" : ""} onClick={() => toggle(seat)} key={seat}>{seat}</button>)}
        </div>
        <div className="seat-legend"><span><i />{t("seats.legendAvailable")}</span><span><i className="picked" />{t("seats.legendYours")}</span><span><i className="taken" />{t("seats.legendTaken")}</span></div>
      </section>
      <aside className="selection-summary">
        <span className="eyebrow">{t("seats.summaryEyebrow")}</span>
        <h2>{selected.length ? selected.join(", ") : t("seats.noSeat")}</h2>
        <p>{t(selected.length === 1 ? "seats.countOne" : "seats.count", { n: selected.length, price: rupiah(TICKET_PRICE) })}</p>
        <div><span>{t("label.total")}</span><strong>{rupiah(total)}</strong></div>
        <button
          className="primary wide"
          disabled={!selected.length}
          onClick={() => {
            setBooking({ seats: selected });
            go("checkout");
          }}
        >
          {t("seats.continue")}
        </button>
      </aside>
    </main>
  );
}

function Checkout({
  go,
  booking,
  setBooking,
  onPaid,
  city,
}: {
  go: (screen: Screen) => void;
  booking: Booking;
  setBooking: (patch: Partial<Booking>) => void;
  onPaid: () => void;
  city: City;
}) {
  const t = useT();
  const [method, setMethod] = useState(booking.method);
  const seatCount = booking.seats.length;
  const subtotal = seatCount * TICKET_PRICE;
  const total = subtotal + SERVICE_FEE;
  return (
    <main className="content checkout-page">
      <div className="page-title"><button className="back-button" onClick={() => go("seats")}><Icon name="back" /></button><div><span className="eyebrow">{t("checkout.eyebrow")}</span><h1>{t("checkout.heading")}</h1></div></div>
      <div className="checkout-grid">
        <section>
          <div className="countdown">{t("checkout.countdown")} <strong>09:42</strong></div>
          <div className="order-movie">
            <img src={booking.movie.image} alt={t("poster.alt", { title: booking.movie.title })} />
            <div>
              <h2>{booking.movie.title}</h2>
              <p>{cinemaFor(booking.movie.chain, city.cinemas)}</p>
              <p>{t("checkout.seatsLine", { date: booking.date, time: booking.time, seats: booking.seats.join(", ") })}</p>
            </div>
          </div>
          <h3 className="subheading">{t("checkout.methodsHeading")}</h3>
          <div className="payment-list">
            {paymentMethods.map((item) => (
              <label className={method === item.id ? "active" : ""} key={item.id}>
                <input type="radio" name="method" checked={method === item.id} onChange={() => setMethod(item.id)} />
                <span>{t(item.label)}<small>{t(item.note)}</small></span>
              </label>
            ))}
          </div>
        </section>
        <aside className="price-card">
          <span className="eyebrow">{t("checkout.detailEyebrow")}</span>
          <h2>{t("checkout.totalHeading")}</h2>
          <div><span>{t("checkout.ticketPrice", { n: seatCount })}</span><strong>{rupiah(subtotal)}</strong></div>
          <div><span>{t("checkout.serviceFee")}</span><strong>{rupiah(SERVICE_FEE)}</strong></div>
          <div className="total"><span>{t("label.total")}</span><strong>{rupiah(total)}</strong></div>
          <button
            className="primary wide"
            onClick={() => {
              setBooking({ method });
              onPaid();
            }}
          >
            {t("checkout.pay")}
          </button>
        </aside>
      </div>
    </main>
  );
}

function Tickets({
  go,
  tickets,
  openTicket,
}: {
  go: (screen: Screen) => void;
  tickets: Ticket[];
  openTicket: (ticket: Ticket) => void;
}) {
  const t = useT();
  return (
    <main className="content">
      <div className="section-heading"><div><span className="eyebrow">{t("tickets.eyebrow")}</span><h1>{t("tickets.heading")}</h1></div></div>
      <div className="tabs"><button className="active">{t("tickets.tabUpcoming")}</button><button>{t("tickets.tabHistory")}</button></div>
      {tickets.length === 0 ? (
        <div className="empty-state">
          <span className="empty-heart">🎟</span>
          <h3>{t("tickets.emptyTitle")}</h3>
          <p>{t("tickets.emptyBody")}</p>
          <button className="secondary-button" onClick={() => go("home")}>{t("cta.pickMovie")}</button>
        </div>
      ) : (
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <button className="ticket-card" key={ticket.id} onClick={() => openTicket(ticket)}>
              <img src={ticket.image} alt={t("poster.alt", { title: ticket.title })} />
              <div>
                <span className="pill blue">{t("tickets.pill")}</span>
                <h2>{ticket.title}</h2>
                <p>{ticket.cinema}</p>
                <p>{ticket.date}, {ticket.time}</p>
                <strong>{t("ticket.seatsLine", { seats: ticket.seats.join(", ") })}</strong>
              </div>
              <span className="ticket-arrow">›</span>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}

function Cinemas({ city }: { city: City }) {
  const t = useT();
  return (
    <main className="content">
      <div className="section-heading"><div><span className="eyebrow">{t("cinemas.eyebrow")}</span><h1>{t("cinemas.heading", { city: city.name })}</h1></div></div>
      <div className="cinema-list">
        {city.cinemas.map((cinema) => (
          <button key={cinema.name}>
            <span className="cinema-logo">{cinema.chain}</span>
            <div><h3>{cinema.name}</h3><p>{t("cinemas.schedule", { km: cinema.distance.toFixed(1) })}</p></div>
            <span>›</span>
          </button>
        ))}
      </div>
    </main>
  );
}

function Admin({
  movies,
  onAdd,
  onRemove,
  onReset,
  go,
}: {
  movies: Movie[];
  onAdd: (movie: Movie) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
  onReset: () => Promise<boolean>;
  go: (screen: Screen) => void;
}) {
  const [form, setForm] = useState({
    title: "",
    genre: "Aksi",
    chain: "XXI",
    tag: "NOW SHOWING",
    rating: "R 13+",
    duration: "",
    synopsis: "",
    image: "",
  });
  const [error, setError] = useState("");
  const t = useT();

  const update = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const title = form.title.trim();
    const duration = form.duration.trim();
    const synopsis = form.synopsis.trim();
    if (!title) {
      setError(t("admin.errTitle"));
      return;
    }
    if (!duration) {
      setError(t("admin.errDuration"));
      return;
    }
    if (!synopsis) {
      setError(t("admin.errSynopsis"));
      return;
    }
    if (movies.some((movie) => movie.title.toLowerCase() === title.toLowerCase())) {
      setError(t("admin.errDuplicate", { title }));
      return;
    }

    // Id dibuat dari judul, tapi diberi sufiks waktu kalau slug-nya sudah
    // terpakai, supaya dua judul berbeda yang menghasilkan slug sama tidak
    // saling menimpa.
    let id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (!id || movies.some((movie) => movie.id === id)) id = `film-${Date.now()}`;

    const saved = await onAdd({
      id,
      title,
      image: form.image.trim() || `${A}/2860f.png`,
      tag: form.tag,
      chain: form.chain,
      genre: form.genre,
      rating: form.rating,
      duration,
      synopsis,
    });
    if (!saved) {
      setError(t("admin.errSave"));
      return;
    }
    setForm((current) => ({ ...current, title: "", duration: "", synopsis: "", image: "" }));
    setError("");
  };

  return (
    <main className="content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t("admin.eyebrow")}</span>
          <h1>{t("admin.heading")}</h1>
        </div>
        <button onClick={() => { void onReset(); }}>{t("admin.reset")}</button>
      </div>

      <div className="admin-grid">
        <section className="admin-panel">
          <h2 className="subheading">{t("admin.formHeading")}</h2>
          <form className="admin-form" onSubmit={submit}>
            <label>
              {t("admin.fTitle")}
              <input value={form.title} onChange={(event) => update({ title: event.target.value })} placeholder={t("admin.pTitle")} maxLength={80} />
            </label>
            <div className="admin-row">
              <label>
                {t("admin.fGenre")}
                <select value={form.genre} onChange={(event) => update({ genre: event.target.value })}>
                  {GENRE_OPTIONS.map((item) => <option key={item} value={item}>{genreText(t, item)}</option>)}
                </select>
              </label>
              <label>
                {t("admin.fChain")}
                <select value={form.chain} onChange={(event) => update({ chain: event.target.value })}>
                  {["XXI", "Cinepolis"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <div className="admin-row">
              <label>
                {t("admin.fRating")}
                <select value={form.rating} onChange={(event) => update({ rating: event.target.value })}>
                  {["SU", "R 13+", "R 17+"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label>
                {t("admin.fTag")}
                <select value={form.tag} onChange={(event) => update({ tag: event.target.value })}>
                  {["NOW SHOWING", "PRE-SALE"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <label>
              {t("admin.fDuration")}
              <input value={form.duration} onChange={(event) => update({ duration: event.target.value })} placeholder={t("admin.pDuration")} maxLength={30} />
            </label>
            <label>
              {t("admin.fImage")}
              <input value={form.image} onChange={(event) => update({ image: event.target.value })} placeholder={t("admin.pImage")} />
            </label>
            <label>
              {t("admin.fSynopsis")}
              <textarea value={form.synopsis} onChange={(event) => update({ synopsis: event.target.value })} rows={3} maxLength={400} placeholder={t("admin.pSynopsis")} />
            </label>
            {error && <p className="review-error">{error}</p>}
            <button className="primary wide" type="submit">{t("admin.submit")}</button>
          </form>
        </section>

        <section className="admin-panel">
          <h2 className="subheading">{t("admin.listHeading", { n: movies.length })}</h2>
          <ul className="admin-list">
            {movies.map((movie) => (
              <li key={movie.id}>
                <img src={movie.image} alt="" />
                <div>
                  <strong>{movie.title}</strong>
                  <p>{genreText(t, movie.genre)} · {movie.chain} · {movie.tag}</p>
                </div>
                <button
                  className="admin-remove"
                  onClick={() => { void onRemove(movie.id); }}
                  aria-label={t("admin.removeAria", { title: movie.title })}
                >
                  {t("admin.remove")}
                </button>
              </li>
            ))}
          </ul>
          {movies.length === 0 && (
            <p className="admin-empty">{t("admin.empty")}</p>
          )}
        </section>
      </div>
    </main>
  );
}

function Success({ go, ticket }: { go: (screen: Screen) => void; ticket: Ticket | null }) {
  const t = useT();
  if (!ticket) {
    return (
      <main className="success-page">
        <div className="success-check">🎟</div>
        <span className="eyebrow">{t("success.noneEyebrow")}</span>
        <h1>{t("success.noneHeading")}</h1>
        <p>{t("success.noneBody")}</p>
        <div className="success-actions"><button className="primary" onClick={() => go("home")}>{t("cta.pickMovie")}</button></div>
      </main>
    );
  }
  return (
    <main className="success-page">
      <div className="success-check">✓</div>
      <span className="eyebrow">{t("success.eyebrow")}</span>
      <h1>{t("success.heading")}</h1>
      <p>{t("success.body")}</p>
      <div className="digital-ticket">
        <div className="ticket-info">
          <img src={ticket.image} alt={t("poster.alt", { title: ticket.title })} />
          <div>
            <h2>{ticket.title}</h2>
            <p>{ticket.cinema}</p>
            <p>{ticket.date} · {ticket.time}</p>
            <strong>{t("ticket.seatsLine", { seats: ticket.seats.join(", ") })}</strong>
          </div>
        </div>
        <div className="perforation" />
        <img className="qr" src={`${A}/5af46.png`} alt={t("success.qrAlt")} />
        <small>{t("success.qrHint")}</small>
        <div className="transaction">
          <span>{t("success.txId")}</span>
          <strong>{ticket.id}</strong>
          <span>{t("success.method")}</span>
          <strong>{paymentLabel(t, ticket.method)}</strong>
        </div>
      </div>
      <div className="success-actions">
        <button className="primary" onClick={() => go("tickets")}>{t("success.viewTickets")}</button>
        <button className="secondary-button" onClick={() => go("home")}>{t("success.backHome")}</button>
      </div>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  // Disimpan sebagai id, bukan objeknya, supaya referensinya stabil dan tidak
  // mudah basi kalau daftar kota berubah. Pilihan ikut bertahan setelah
  // reload; id yang tidak dikenal jatuh kembali ke kota pertama.
  const [cityId, setCityId] = useState<string>(() => {
    try {
      return localStorage.getItem(CITY_KEY) ?? CITIES[0].id;
    } catch {
      return CITIES[0].id;
    }
  });
  const city = CITIES.find((item) => item.id === cityId) ?? CITIES[0];
  // Daftar film kini state, bukan konstanta module, supaya panel admin bisa
  // menambah dan menghapus film. Nilai awalnya dimuat dari localStorage sebagai
  // salinan cadangan, lalu diganti dengan data terbaru dari Supabase.
  const [movies, setMovies] = useState<Movie[]>(loadMovies);
  // Status admin hanya berlaku selama sesi; tombol Keluar melepaskannya.
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie>(seedMovies[0]);
  const [booking, setBookingState] = useState<Booking>({ movie: seedMovies[0], date: fullDate(0), time: "14.10", seats: ["D8"], method: "DANA" });
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    try {
      const stored = localStorage.getItem(TICKETS_KEY);
      return stored ? (JSON.parse(stored) as Ticket[]) : [];
    } catch {
      return [];
    }
  });
  const [viewedTicket, setViewedTicket] = useState<Ticket | null>(null);
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const stored = localStorage.getItem(REVIEWS_KEY);
      return stored ? (JSON.parse(stored) as Review[]) : seedReviews;
    } catch {
      return seedReviews;
    }
  });
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(WATCHLIST_KEY);
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem(MOVIES_KEY, JSON.stringify(movies));
  }, [movies]);

  // Ambil daftar film terbaru dari Supabase begitu aplikasi dibuka, supaya
  // film yang ditambah lewat panel admin terlihat oleh semua pengguna, bukan
  // hanya browser admin itu sendiri. Kalau Supabase belum dikonfigurasi atau
  // tidak terjangkau, fetchMovies mengembalikan null dan aplikasi tetap
  // memakai salinan lokal persis seperti sebelumnya.
  useEffect(() => {
    let alive = true;
    fetchMovies(seedMovies).then((remote) => {
      if (alive && remote) setMovies(remote);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(CITY_KEY, cityId);
  }, [cityId]);

  // Keluar dari aplikasi melepas status admin, supaya login berikutnya sebagai
  // pengguna biasa tidak lagi menampilkan menu Admin.
  useEffect(() => {
    if (screen === "login") setIsAdmin(false);
  }, [screen]);

  const toggleWatchlist = (id: string) =>
    setWatchlist((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  // Mengetik di kolom pencarian dari layar mana pun langsung membawa pengguna
  // ke Home, karena hasilnya ditampilkan pada grid film di sana.
  const handleQuery = (value: string) => {
    setQuery(value);
    if (value.trim() && screen !== "home") setScreen("home");
  };

  // Semua aksi admin menulis ke Supabase lebih dulu; state hanya diperbarui
  // kalau tulisannya berhasil. Nilai boolean hasilnya dipakai panel admin
  // untuk menampilkan pesan galat alih-alih menganggap film sudah tersimpan.
  const addMovie = async (movie: Movie) => {
    if (!(await saveMovie(movie))) return false;
    setMovies((current) => [movie, ...current]);
    return true;
  };

  const removeMovie = async (id: string) => {
    if (!(await deleteMovie(id))) return false;
    setMovies((current) => current.filter((item) => item.id !== id));
    return true;
  };

  const resetMovies = async () => {
    if (!(await resetMoviesRemote(seedMovies))) return false;
    setMovies(seedMovies);
    return true;
  };

  // Panel admin dibuka lewat nomor khusus pada form login.
  const handleAdmin = () => {
    setIsAdmin(true);
    setScreen("admin");
  };

  const setBooking = (patch: Partial<Booking>) => setBookingState((current) => ({ ...current, ...patch }));

  const addReview = (review: Omit<Review, "id" | "date">) =>
    setReviews((current) => [
      { ...review, id: `r${Date.now()}`, date: "Baru saja" },
      ...current,
    ]);

  const openDetail = (movie: Movie) => {
    setSelectedMovie(movie);
    setBookingState({ movie, date: fullDate(0), time: "14.10", seats: ["D8"], method: "DANA" });
    setScreen("detail");
  };

  const handlePaid = () => {
    const ticket: Ticket = {
      id: `CINETIX${Math.floor(10000000 + Math.random() * 90000000)}`,
      title: booking.movie.title,
      image: booking.movie.image,
      cinema: cinemaFor(booking.movie.chain, city.cinemas),
      date: booking.date,
      time: booking.time,
      seats: booking.seats,
      method: booking.method,
      total: booking.seats.length * TICKET_PRICE + SERVICE_FEE,
    };
    setTickets((current) => [ticket, ...current]);
    setViewedTicket(ticket);
    setScreen("success");
  };

  const openTicket = (ticket: Ticket) => {
    setViewedTicket(ticket);
    setScreen("success");
  };

  if (screen === "login" || screen === "register" || screen === "reset") return <Auth mode={screen} go={setScreen} movies={movies} onAdmin={handleAdmin} />;
  return (
    <Shell screen={screen} go={setScreen} dark={dark} setDark={setDark} query={query} onQuery={handleQuery} isAdmin={isAdmin}>
      {screen === "home" && (
        <Home
          watchlist={watchlist}
          toggleWatchlist={toggleWatchlist}
          openDetail={openDetail}
          query={query}
          onQuery={setQuery}
          city={city}
          onCity={setCityId}
          movies={movies}
        />
      )}
      {screen === "cinemas" && <Cinemas city={city} />}
      {screen === "tickets" && <Tickets go={setScreen} tickets={tickets} openTicket={openTicket} />}
      {screen === "detail" && (
        <Detail go={setScreen} movie={selectedMovie} onBooking={setBooking} reviews={reviews} onAddReview={addReview} city={city} />
      )}
      {screen === "seats" && <Seats go={setScreen} booking={booking} setBooking={setBooking} city={city} />}
      {screen === "checkout" && <Checkout go={setScreen} booking={booking} setBooking={setBooking} onPaid={handlePaid} city={city} />}
      {screen === "success" && <Success go={setScreen} ticket={viewedTicket} />}
      {screen === "admin" && (
        <Admin movies={movies} onAdd={addMovie} onRemove={removeMovie} onReset={resetMovies} go={setScreen} />
      )}
    </Shell>
  );
}
