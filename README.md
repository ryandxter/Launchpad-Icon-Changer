<div align="center">

# 🚀 Launchpad Icon Studio & Changer
### *The Ultimate 3rd-Party Customization & Tweaking Tool for macOS Launchpad & Dock Icons*

[![macOS Sequoia / Sonoma / Ventura](https://img.shields.io/badge/macOS-12.0+_Monterey_|_Ventura_|_Sonoma_|_Sequoia-black?style=for-the-badge&logo=apple&logoColor=white)](https://apple.com)
[![Release v5.0.0](https://img.shields.io/badge/Release-v5.0.0-emerald?style=for-the-badge&logo=github&logoColor=white)](https://github.com/ryandxter/Launchpad-Icon-Changer/releases/tag/v5.0.0)
[![Electron 39](https://img.shields.io/badge/Electron-39.8-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://electronjs.org)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![TailwindCSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

[📥 **Download DMG Installer (.dmg)**](https://github.com/ryandxter/Launchpad-Icon-Changer/releases/download/v5.0.0/Launchpad.Icon.Studio-3.0.0-arm64.dmg) • [📦 **Download Portable Zip (.zip)**](https://github.com/ryandxter/Launchpad-Icon-Changer/releases/download/v5.0.0/Launchpad.Icon.Studio-3.0.0-arm64-mac.zip) • [🌟 **Report Issues**](https://github.com/ryandxter/Launchpad-Icon-Changer/issues)

<br/>

*Aplikasi desktop native macOS mandiri untuk mengganti dan merapikan ikon aplikasi di Launchpad & Dock — baik satuan (1-Click) maupun massal (Batch Auto-Match) langsung dari katalog komunitas [macosicons.com](https://macosicons.com), dilengkapi dokter pembersih basis data SQLite Launchpad.*

Developed with ❤️ by **[@ryandxter](https://github.com/ryandxter)**

</div>

---

## 🔍 Ringkasan & Nilai Utama (SEO & Overview)

**Launchpad Icon Studio & Changer** adalah *open-source 3rd-party customization & tweaking tool* untuk pengguna macOS yang menginginkan tampilan Launchpad dan Dock yang bersih, seragam (*uniform squircle aesthetics*), dan bebas dari ikon "hantu" (*ghost icons*).

Aplikasi ini menggabungkan kemudahan antarmuka desktop modern **Liquid Dark Glass (macOS Sequoia HIG)** dengan keandalan low-level Cocoa Swift API dan manipulasi aman SQLite Launchpad database.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                               LAUNCHPAD ICON STUDIO v5.0                                 │
├──────────────────────┬────────────────────────────────────────────┬──────────────────────┤
│  NAV SIDEBAR (⌘S)    │        MAIN VIEWPORT (0ms DOM Cache)       │  APP META INSPECTOR  │
│                      │                                            │                      │
│  📁 App Explorer (⌘1)│  ┌──────────┐ ┌──────────┐ ┌──────────┐   │  [ App Icon Preview] │
│  ⚡ Batch Apply (⌘2) │  │ VS Code  │ │ Spotify  │ │ Slack    │   │  Xcode.app           │
│  🌐 Cloud Hub   (⌘3) │  │ [1-Click]│ │ [1-Click]│ │ [1-Click]│   │  Bundle: com.apple...│
│                      │  └──────────┘ └──────────┘ └──────────┘   │                      │
│  ─── LIBRARY ───     │                                            │  [☁️ Search Cloud]   │
│  • Custom Icons      │  ⚡ Toast: Icon injected! [ Undo (5s) ]    │  [📂 Open in Finder] │
│  • Running Apps      │                                            │  [🔄 Factory Reset]  │
│                      ├────────────────────────────────────────────┴──────────────────────┤
│  🩺 Launchpad Doctor │  STATUS: 🩺 SQLite Healthy (0 Ghost Icons)  •  GPU 120 FPS Scroll │
└──────────────────────┴───────────────────────────────────────────────────────────────────┘
```

---

## 🌟 Fitur Unggulan (Milestone v5.0)

### 1. 🍎 App Explorer (1-Click Instant Apply & Undo Rollback)
- **1-Click Direct Injection**: Ganti ikon aplikasi terpasang (`/Applications`, `~/Applications`, System Apps) langsung secara instan tanpa perlu reboot.
- **5-Second Instant Undo Toast**: Salah pasang ikon? Muncul floating capsule toast "Undo" interaktif selama 5 detik untuk mengembalikan ikon asli pabrik secara otomatis.
- **Universal Finder Drag-and-Drop**: Tarik file `.icns`, `.png`, `.jpg`, `.jpeg`, atau `.svg` dari Finder langsung ke kartu aplikasi di layar.
- **Fuzzy Search Kilat (<5ms)**: Pencarian cepat berbasis Fuse.js yang mendukung filter chip (*Custom Icons*, *Running Apps*, *Default Icons*).

### 2. ⚡ Batch Apply Workbench (Auto-Matching macosicons.com)
- **Multi-App Selection**: Pilih puluhan aplikasi sekaligus untuk diganti secara massal.
- **Parallel Community Auto-Matching**: Algoritma cerdas mencocokkan nama aplikasi lokal dengan katalog komunitas [macosicons.com](https://macosicons.com) secara paralel (chunk 4 workers).
- **Atomic Single Dock Restart**: Dock hanya direstart **1 kali di akhir antrean proses**, mengeliminasi kedipan layar berulang-ulang (*zero screen flickering*).

### 3. 🌐 macOSIcons Cloud Gallery Terintegrasi
- **10.000+ Aset Ikon Komunitas**: Jelajahi ribuan karya desainer berbakat tanpa perlu membuka browser.
- **3 Tab Segmented Discovery**:
  - ⭐ **All Icons**: Seluruh katalog komunitas dengan sub-filter kategori.
  - 🔥 **Popular**: Ikon paling banyak diunduh dan terfavorit.
  - 🆕 **Recent**: Rilisan dan pembaruan ikon terbaru.
- **Multi-DPI ICNS Priority**: Mengunduh format `.icns` resolusi tinggi (hingga 1024×1024 Retina) lengkap dengan *bounded LRU memory caching*.

### 4. 🩺 Launchpad SQLite Doctor (Ghost & Orphan Cleaner)
- **Scorecard Diagnostik Real-Time**: Deteksi otomatis anomali database SQLite Launchpad macOS (*Healthy*, *Degraded*, *Corrupted*).
- **3 Aksi Perbaikan Aman**:
  - 🧹 **Clean Ghost Records**: Menghapus baris ikon aplikasi yang sudah di-uninstall tapi masih nyangkut di Launchpad.
  - 🔄 **Reset Grid Layout**: Menata ulang susunan grid Launchpad ke konfigurasi default macOS.
  - ⚡ **Purge System Icon Cache**: Membersihkan cache `com.apple.iconservices` dan `quicklook` yang korup dengan transaksi aman (`PRAGMA busy_timeout = 5000;`).

### 5. 💎 Estetika Liquid Dark Glass & Aksesibilitas Sempurna
- **Native 120 FPS Momentum Scrolling**: Menghapus wrapper JavaScript berat (`lenis`), mengembalikan akselerasi GPU native Chromium dengan auto-hide glass scrollbar.
- **Zero Hover Menu Clipping**: Floating actions dan tooltips dipasang langsung ke `#portal-root` body portal dengan kalkulasi auto-flipping dinamis sehingga tidak akan pernah terpotong kartu atau kontainer `overflow: hidden`.

---

## 🏛️ Arsitektur Sistem

```mermaid
graph TD
    A[Electron Main Window] -->|Preload IPC Bridge| B[Frontend TypeScript OOP]
    B --> C[MainViewportRouter - 0ms DOM Cache]
    C --> D[App Explorer View]
    C --> E[Batch Workbench View]
    C --> F[macOSIcons Cloud Gallery]
    C --> G[Launchpad Doctor Modal]
    
    B -->|X-Studio-Token REST API| H[Python Sidecar Daemon]
    H -->|Cocoa Mach-O Bridge| I[Swift Helper: NSWorkspace & AppKit]
    H -->|Direct Transactional SQL| J[(Launchpad SQLite Database)]
    H -->|HTTPS Stream| K[macosicons.com Community API]
    
    I -->|Inject Icon| L[macOS Applications & Dock]
    J -->|Clean Orphans / Reset| M[macOS Launchpad System]
```

---

## ⌨️ Pintasan Keyboard (*Keyboard Shortcuts*)

| Shortcut | Aksi | Deskripsi |
|---|---|---|
| <kbd>⌘</kbd> + <kbd>1</kbd> | **App Explorer** | Buka penjelajah aplikasi lokal |
| <kbd>⌘</kbd> + <kbd>2</kbd> | **Batch Workbench** | Buka meja kerja kustomisasi massal |
| <kbd>⌘</kbd> + <kbd>3</kbd> | **Cloud Gallery** | Buka katalog online macosicons.com |
| <kbd>⌘</kbd> + <kbd>D</kbd> | **Launchpad Doctor** | Buka modal diagnosis & perbaikan SQLite |
| <kbd>⌘</kbd> + <kbd>K</kbd> / <kbd>⌘</kbd> + <kbd>F</kbd> | **Quick Search** | Fokus otomatis ke input pencarian aplikasi |
| <kbd>⌘</kbd> + <kbd>S</kbd> | **Toggle Sidebar** | Ciutkan atau buka NavSidebar |
| <kbd>⌘</kbd> + <kbd>R</kbd> | **Reload Apps** | Pindai ulang seluruh aplikasi terpasang |
| <kbd>⌥</kbd> + <kbd>⌘</kbd> + <kbd>R</kbd> | **Restart Dock** | Muat ulang Dock macOS secara manual |
| <kbd>⌘</kbd> + <kbd>/</kbd> | **Shortcuts Cheatsheet** | Tampilkan contekan keyboard shortcuts |
| <kbd>Esc</kbd> | **Dismiss** | Tutup modal / batalkan aksi aktif |

---

## 🤝 Komunitas & Atribusi Lisensi Ikon (*Community & Attribution*)

Aplikasi ini adalah utilitas independen pihak ketiga (*3rd-party utility*) dan dibangun atas rasa apresiasi mendalam kepada ekosistem kustomisasi macOS:

- 🌐 **[macosicons.com](https://macosicons.com)**: Terima kasih sebesar-besarnya kepada **Eli S.** dan seluruh kontributor desainer komunitas terbuka di [macosicons.com](https://macosicons.com). Seluruh hak cipta, merek dagang, dan kepemilikan artistik dari setiap aset ikon yang diunduh melalui Cloud Gallery adalah milik masing-masing kreator aslinya.
- 📜 **Ketentuan Penggunaan Ikon**: Ikon yang disediakan melalui integrasi cloud ditujukan untuk kustomisasi personal pada perangkat masing-masing pengguna. Mohon selalu menghormati lisensi dan atribusi yang ditentukan oleh masing-masing desainer di platform macosicons.com.
- 🍏 **Apple Inc.**: macOS, Launchpad, Dock, Finder, dan Cocoa adalah merek dagang terdaftar milik Apple Inc. Aplikasi ini tidak berafiliasi resmi dengan Apple Inc.

---

## 🚀 Panduan Memulai (*Developer Guide*)

### Prasyarat
- **macOS 12.0 (Monterey)** hingga **macOS 15 (Sequoia)** (Apple Silicon M-Series & Intel).
- **Node.js 18+** & **npm 9+**
- **Python 3.10+** (untuk dev server sidecar).
- **Xcode Command Line Tools** (`xcode-select --install`).

### Instalasi & Mode Dev

```bash
# 1. Clone repositori
git clone https://github.com/ryandxter/Launchpad-Icon-Changer.git
cd Launchpad-Icon-Changer

# 2. Pasang dependensi
npm install

# 3. Jalankan aplikasi (Electron + Vite HMR)
npm run dev
```

### Membangun Distributable (`.app` & `.dmg`)

```bash
# Kompilasi Swift helper, Python sidecar, Electron SSR bundle, dan buat DMG
npm run build:adhoc
```

File rilis akan dibuat di:
- 📁 `dist/bundle/Launchpad Icon Studio-3.0.0-arm64.dmg`
- 📁 `dist/bundle/mac-arm64/Launchpad Icon Studio.app`

---

## 🛡️ Panduan Izin macOS & Gatekeeper Bypass (*Permissions & Troubleshooting*)

Karena aplikasi ini didistribusikan secara independen (*ad-hoc signed*), macOS Gatekeeper & sistem keamanan macOS Sequoia / Sonoma memerlukan beberapa konfigurasi izin berikut:

### 1. ⚡ Melewati Blokir Gatekeeper (*Bypass Quarantine*)
Jika macOS menampilkan pesan *"Launchpad Icon Studio is damaged and can't be opened"* atau memblokir aplikasi setelah diunduh, buka **Terminal** dan jalankan perintah:

```bash
xattr -cr "/Applications/Launchpad Icon Studio.app"
```

> [!TIP]
> Anda juga dapat menggunakan tombol **1-Click Copy Command** langsung di dalam menu **Launchpad Doctor** (`⌘ + D`) pada aplikasi.

### 2. 🗄️ Full Disk Access (Akses Disk Penuh)
Diperlukan agar fitur **Launchpad Doctor** dapat membaca dan memperbaiki basis data SQLite Launchpad di `~/Library/Application Support/Dock/` dan `/private/var/folders/...`.
- Buka **System Settings (Pengaturan Sistem)** ➜ **Privacy & Security (Privasi & Keamanan)** ➜ **Full Disk Access**.
- Klik tombol `+` dan tambahkan `Launchpad Icon Studio.app`.

### 3. 📂 App Management (Manajemen Aplikasi)
Diperlukan agar injeksi ikon ke dalam bundle aplikasi `/Applications` dapat berjalan lancar tanpa dialog konfirmasi berulang.
- Buka **System Settings** ➜ **Privacy & Security** ➜ **App Management**.
- Berikan izin aktif pada `Launchpad Icon Studio.app`.


---

## 🧪 Validasi Pengujian (*Test Suites*)

```bash
# 1. Typecheck TypeScript ketat
npm run typecheck

# 2. Pengujian Unit & Komponen Frontend (Vitest - 41 suites, 257 tests)
npm test

# 3. Pengujian Backend Cocoa & SQLite (Pytest - 12 suites, 118 tests)
pytest -v
```

---

## 🏷️ Kata Kunci SEO & Topik (*Topics & Tags*)

`macos-customization` • `launchpad-icon-changer` • `macos-dock-tweaker` • `macosicons-client` • `launchpad-cleaner` • `sqlite-doctor` • `electron-macos` • `apple-silicon` • `sequoia-tweaks` • `desktop-customization` • `icns-manager` • `swift-cocoa-bridge`

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi terbuka [MIT License](LICENSE).  
Hak Cipta (c) 2026 **[ryandxter](https://github.com/ryandxter)**.
