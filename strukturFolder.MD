
## 📁 Struktur & Fungsi File

### Root Files
| File | Fungsi |
|---|---|
| `index.html` | Entry point HTML, tempat React di-mount ke `<div id="root">` |
| `vite.config.js` | Konfigurasi Vite (build tool) + PWA plugin |
| `tailwind.config.js` | Konfigurasi Tailwind CSS, dark mode, font |
| `postcss.config.js` | Wajib ada agar Tailwind bisa diproses, tidak perlu diutak-atik |
| `package.json` | Daftar semua library yang dipakai |
| `firebase.json` | Konfigurasi Firebase Hosting (dibuat saat `firebase init`) |

---

### `src/` — Inti Aplikasi

#### `main.jsx`
Titik masuk React. Hanya render `<App />`. Jarang diutak-atik.

#### `App.jsx`
**Otak utama aplikasi.** Di sini:
- Semua provider (Auth, Theme) dibungkus
- Logic navigasi bulan (prev/next) ada di sini
- Memutuskan tampilkan Login atau Dashboard

---

### `src/firebase.js`
Koneksi ke Firebase. Jika kamu pindah project Firebase atau ganti config, **edit file ini**.

---

### `src/context/` — State Global

| File | Fungsi |
|---|---|
| `AuthContext.jsx` | Menyimpan state user login. Sediakan `user`, `signInWithGoogle`, `logout` ke seluruh app |
| `ThemeContext.jsx` | Menyimpan state dark/light mode, simpan ke localStorage |

> Kalau mau tambah fitur "ingat user" atau ganti metode login → **`AuthContext.jsx`**
> Kalau mau ganti behavior dark mode → **`ThemeContext.jsx`**

---

### `src/hooks/useHabits.js`
**Semua logic database ada di sini.** Ini custom hook yang handle:
- Ambil data dari Firestore (real-time)
- `addHabit` — tambah habit baru
- `deleteHabit` — hapus habit
- `toggleDay` — centang/uncentang hari
- `renameHabit` — ganti nama habit

> Kalau mau ubah struktur data, tambah field baru, atau ganti cara simpan data → **edit file ini**

---

### `src/utils/dateUtils.js`
Kumpulan fungsi matematika murni, tidak ada UI di sini:
- `getDaysArray` — generate array hari dalam sebulan
- `calcHabitPercent` — hitung % per habit
- `calcDayPercent` — hitung % per hari
- `calcStreak` — hitung streak berturut-turut
- `getPercentColor` — tentukan warna berdasarkan % (hijau/kuning/merah)

> Kalau mau ubah cara hitung persentase atau streak → **edit file ini**

---

### `src/components/` — Tampilan UI

| File | Fungsi | Utak-atik kalau... |
|---|---|---|
| `LoginPage.jsx` | Halaman login Google | Mau ganti tampilan halaman login |
| `MonthNavigation.jsx` | Header sticky — logo, navigasi bulan, toggle dark mode, tombol logout | Mau ganti header/navbar |
| `HabitGrid.jsx` | **Grid utama spreadsheet** — tabel hari, checkbox, % Habit, % Harian, streak | Mau ubah tampilan tabel utama |
| `AddHabitModal.jsx` | Modal popup form tambah habit + color picker | Mau ubah form tambah habit |
| `Analytics.jsx` | Section chart di bawah grid — Line chart & Bar chart + summary stats | Mau ubah tampilan/jenis grafik |

---

## 🗺️ Panduan Modifikasi Cepat

**Mau ubah warna/font/spacing?**
→ Edit class Tailwind langsung di file component `.jsx` yang bersangkutan

**Mau ubah logika hitung persentase?**
→ `src/utils/dateUtils.js`

**Mau tambah field baru ke habit (misal: target per hari)?**
→ `src/hooks/useHabits.js` (tambah field) + `src/components/HabitGrid.jsx` (tampilkan)

**Mau tambah halaman baru?**
→ Buat file baru di `src/components/`, import di `App.jsx`

**Mau ganti jenis chart?**
→ `src/components/Analytics.jsx`

**Mau ganti database / struktur Firestore?**
→ `src/hooks/useHabits.js`
