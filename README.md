<div align="center">

# 🚀 Launchpad Icon Studio & Changer
### *Kustomisasi Ikon macOS Semudah 1-Klik, Cepat, dan Tanpa Ribet.*

[![macOS](https://img.shields.io/badge/macOS-12.0+-black?style=for-the-badge&logo=apple&logoColor=white)](https://apple.com)
[![Electron](https://img.shields.io/badge/Electron-39+-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://electronjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

*Aplikasi desktop native macOS mandiri untuk mengganti ikon aplikasi di Launchpad & Dock — baik satuan maupun batch dari katalog [macosicons.com](https://macosicons.com), dilengkapi dokter pembersih basis data SQLite Launchpad.*

Developed with ❤️ by **[@ryandxter](https://github.com/ryandxter)**

</div>

---

## ✨ Kenapa Launchpad Icon Studio?

Pernah sebel gak sih liat ikon aplikasi di Launchpad atau Dock yang bentuknya beda sendiri dan gak seragam sama tema macOS? Atau setelah uninstall app, ikon "hantu" (*ghost icon*) masih nyangkut di Launchpad? 

**Launchpad Icon Studio** hadir buat nyelesaiin masalah itu semua dalam satu antarmuka desktop yang estetik, ringan, dan super responsif!

---

## 🌟 Fitur Unggulan (Milestone v5.0)

### 1. 🍎 App Explorer (1-Click Instant Apply & Undo)
- **1-Click Apply**: Ganti ikon aplikasi terpasang hanya dengan satu klik tanpa restart Mac.
- **5-Second Instant Undo**: Salah pilih ikon? Tenang, ada floating toast "Undo" interaktif selama 5 detik buat balikin ke ikon bawaan pabrik secara instan.
- **Finder Drag-and-Drop**: Tinggal tarik file `.icns`, `.png`, `.jpg`, atau `.svg` dari Finder langsung ke kartu aplikasi.
- **Fuzzy Search Kilat**: Cari aplikasi dalam hitungan milidetik (<5ms) didukung filter status (*Custom Icons*, *Running Apps*, dll).

### 2. ⚡ Batch Apply Workbench (Auto-Match macosicons.com)
- Pilih beberapa aplikasi sekaligus atau drop sekumpulan ikon.
- **Auto-Matching Pintar**: Otomatis mencocokkan aplikasi lokal kamu dengan ribuan ikon komunitas di [macosicons.com](https://macosicons.com) secara paralel.
- **Atomic Dock Restart**: Restart Dock dilakukan hanya **1 kali di akhir proses**, jadi gak ada lagi layar yang kedap-kedip berulang saat batch apply!

### 3. 🌐 macOSIcons Cloud Gallery Terintegrasi
- Akses langsung ke **10.000+ ikon komunitas** tanpa perlu buka browser.
- **3 Tab Discovery**: Jelajahi tab **All Icons**, **Popular** (ikon terfavorit/paling banyak diunduh), dan **Recent** (rilisan terbaru).
- **Multi-DPI ICNS Priority**: Mengutamakan aset beresolusi tinggi (hingga 1024×1024 Retina) lengkap dengan caching memori LRU hemat bandwidth.

### 4. 🩺 Launchpad SQLite Doctor
- **Scorecard Kesehatan Launchpad**: Pantau integritas database SQLite Launchpad kamu (*Healthy*, *Degraded*, *Corrupted*).
- **3 Tombol Perbaikan Mandiri**:
  - 🧹 **Clean Ghost Records**: Bersihkan record ikon aplikasi yang sudah dihapus.
  - 🔄 **Reset Grid Layout**: Kembalikan susunan tata letak grid Launchpad ke default.
  - ⚡ **Purge Icon Cache**: Hapus tuntas cache ikon sistem yang korup atau nyangkut.

### 5. 💎 Estetika Liquid Dark Glass & Native Momentum Scrolling
- Mengadopsi bahasa desain **Apple macOS Sequoia HIG** dengan bezel ganda (*Doppelrand*) dan glassmorphism gelap.
- **Native 120 FPS Momentum Scrolling**: Scrolling mouse wheel mulus hardware-accelerated tanpa trapping atau lag.
- **Zero Hover Menu Clipping**: Floating menu dan tooltip melayang di atas root body portal (`#portal-root`) sehingga tidak akan pernah terpotong kartu atau kontainer.

---

## ⌨️ Pintasan Keyboard (*Keyboard Shortcuts*)

Navigasi aplikasi secepat kilat dengan shortcut bawaan macOS:

| Shortcut | Aksi |
|---|---|
| <kbd>⌘</kbd> + <kbd>1</kbd> | Buka **App Explorer** |
| <kbd>⌘</kbd> + <kbd>2</kbd> | Buka **Batch Apply Workbench** |
| <kbd>⌘</kbd> + <kbd>3</kbd> | Buka **macOSIcons Cloud Gallery** |
| <kbd>⌘</kbd> + <kbd>D</kbd> | Buka **Launchpad SQLite Doctor** |
| <kbd>⌘</kbd> + <kbd>K</kbd> / <kbd>⌘</kbd> + <kbd>F</kbd> | Fokus ke pencarian aplikasi |
| <kbd>⌘</kbd> + <kbd>S</kbd> | Toggle ciutkan / buka NavSidebar |
| <kbd>⌘</kbd> + <kbd>R</kbd> | Refresh daftar aplikasi lokal |
| <kbd>⌥</kbd> + <kbd>⌘</kbd> + <kbd>R</kbd> | Restart Dock macOS secara manual |
| <kbd>⌘</kbd> + <kbd>/</kbd> | Buka contekan keyboard shortcuts |
| <kbd>Esc</kbd> | Tutup modal / batalkan aksi |

---

## 🚀 Panduan Memulai (*Getting Started*)

### Prasyarat Sistem
- **macOS 12.0 (Monterey)** hingga **macOS 15 (Sequoia)** — kompatibel Apple Silicon (M1/M2/M3/M4) & Intel.
- **Node.js 18+** & **npm 9+**
- **Python 3.10+** (hanya untuk mode pengembangan lokal)
- **Xcode Command Line Tools** (`xcode-select --install`)

### Instalasi & Mode Dev

1. **Clone repositori**:
   ```bash
   git clone https://github.com/ryandxter/Launchpad-Icon-Changer.git
   cd Launchpad-Icon-Changer
   ```

2. **Pasang dependency**:
   ```bash
   npm install
   ```

3. **Jalankan development app**:
   ```bash
   npm run dev
   ```

---

## 📦 Membangun File Distributable (`.app` & `.dmg`)

Untuk memaketkan aplikasi menjadi file installer `.dmg` atau aplikasi native `.app`:

```bash
# Kompilasi Swift helper, Sidecar Python, build Electron, dan buat DMG
npm run build:adhoc
```

File hasil packaging akan langsung tersedia di:
- 📁 `dist/bundle/Launchpad Icon Studio-3.0.0-arm64.dmg`
- 📁 `dist/bundle/mac-arm64/Launchpad Icon Studio.app`

---

## 🧪 Pengujian (*Test Suites*)

Seluruh modul telah divalidasi dengan coverage komprehensif:

```bash
# Validasi TypeScript (Strict typechecking)
npm run typecheck

# Jalankan Unit & Component Tests (Vitest)
npm test

# Jalankan Backend Cocoa & SQLite Tests (Pytest)
pytest -v
```

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi [MIT License](LICENSE).  
Hak Cipta (c) 2026 **[ryandxter](https://github.com/ryandxter)**.
