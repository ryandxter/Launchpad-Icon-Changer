# 🚀 Panduan Lengkap: Pembersihan Mac, Perbaikan Launchpad, & macOSIcons Studio + AGY Engine Editor

Dokumen ini berisi dokumentasi teknis dan alur pemeliharaan sistem macOS, perbaikan basis data Launchpad, pembersihan *orphaned files*, serta penggunaan **macOSIcons Studio & Editor yang terintegrasi dengan Google Antigravity (AGY) AI Engine**.

---

## 📁 Direktori Proyek Utama

Proyek dan seluruh skrip telah dipindahkan & terorganisir di lokasi berikut:
```bash
/Users/chiio/VSCode/launchpad-ico/
├── mac_icon_studio.py                    # Web GUI Studio, AGY AI Generator & Editor Canvas
├── mac_icon_injector.py                  # CLI Script untuk macOSIcons API & injection
└── PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md # Panduan komprehensif ini
```

---

## 1. Pembersihan File Yatim (*Orphaned Files*) & Cache Sistem

Pembersihan dilakukan secara aman pada berkas sisa aplikasi yang telah di-uninstall serta direktori pemeliharaan pengembang.

### Lokasi Utama Scan & Deletion:
* **Application Support Sisa**:
  - `~/Library/Application Support/FluidAudio` (~462 MB)
  - `~/Library/Application Support/com.adobe.dunamis` (~358 MB)
  - `~/Library/Application Support/Topaz Labs LLC` (~34 MB)
  - `~/Library/Application Support/Capture One` (~0.6 MB)
* **Containers Yatim**:
  - `~/Library/Containers/reels-maker-one` (~12.3 MB)
  - `~/Library/Containers/com.ibit.UNPOSED` (~8.9 MB)
* **Development & System Cache**:
  - `~/Library/Caches/*`
  - `~/.gradle/caches`
  - `npm cache` & `~/.Trash/*`

---

## 2. Diagnosa & Perbaikan Ghost Icon Launchpad (Aplikasi "Shuffle")

Aplikasi **"Shuffle"** yang tidak dapat dibuka di Launchpad merupakan entitas ghost dari basis data SQLite Launchpad macOS.

### Langkah Perbaikan Basis Data SQLite:
1. **Lokasi Basis Data**:
   ```bash
   db_path=$(getconf DARWIN_USER_DIR)com.apple.dock.launchpad/db/db
   ```
2. **Kueri Penghapusan Record Ghost**:
   ```sql
   DELETE FROM apps WHERE bundleid = 'com.shuffle.app';
   ```
3. **Reset & Refresh Dock**:
   ```bash
   defaults write com.apple.dock ResetLaunchPad -bool true && killall Dock
   ```

---

## 3. Penjelasan Icon "Claude Code URL Handler"

Ikon **"Claude Code URL Handler"** di Launchpad berfungsi untuk menangani *deep link protocol* `claude-cli://` saat melakukan otentikasi OAuth Claude CLI.

* **Lokasi Bundle**: `/Users/chiio/Applications/Claude Code URL Handler.app`
* **Properti Invariant**: Memiliki flag `LSBackgroundOnly = true` pada `Info.plist`, sehingga aplikasi ini hanya berjalan sebagai latar belakang penangan URL auth.

---

## 4. macOSIcons Studio & AGY Engine Editor (Web GUI)

Web GUI ini menyediakan studio interaktif untuk mengelola ikon macOS secara langsung dari browser.

### Cara Menjalankan Studio:
```bash
python3 /Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py
```
Buka browser pada alamat: **`http://localhost:8999`**

### Fitur Utama Studio:
1. **🤖 AGY AI Icon Generator**:
   - Memanfaatkan **Google Antigravity (AGY) SDK** untuk memproses *prompt* bahasa alami pengguna (misal: *"Sleek dark mode glass icon with glowing purple code bracket"*).
   - Menghasilkan rincian komponen estetika (gradien warna, jenis simbol/glyph, opacity glassmorphism, dan bayangan ambient).

2. **🎨 Interactive High-DPI Squircle Canvas Editor**:
   - Editor 512x512 piksel dengan topeng *squircle* khas macOS Big Sur/Sequoia.
   - Fitur *live preview* pada baris Dock macOS simulasi.
   - Pilihan penyesuaian gradien, warna glyph, teks/simbol, dan opacity bayangan.

3. **✨ Direct macOSIcons API (.ICNS Native Priority)**:
   - Terhubung langsung dengan API `macosicons.com` menggunakan API Key pengembang.
   - **Memprioritaskan format `.ICNS` asli** yang memiliki layer vektor multi-resolusi, kelengkungan presisi, dan *drop shadow* pabrikan.

4. **⚡ High-Performance Batch Operations (No Blinking)**:
   - Mengatur penulisan hak akses secara otomatis (`chmod u+w` & `chown` jika aplikasi milik root).
   - Perintah `killall Dock Finder` hanya dipanggil **1 kali di akhir operasi massal** untuk mencegah layar berkedip.

---

## 5. CLI macOSIcons Injector

Untuk penggunaan cepat melalui Terminal:
```bash
cd /Users/chiio/VSCode/launchpad-ico

# 1. Pindai seluruh aplikasi
python3 mac_icon_injector.py scan

# 2. Auto-fetch ikon .ICNS dari macOSIcons API untuk seluruh aplikasi
python3 mac_icon_injector.py autofetch all

# 3. Inject ikon tertentu
python3 mac_icon_injector.py inject "/Applications/Visual Studio Code.app" "/path/to/icon.icns"

# 4. Restore seluruh ikon ke bawaan asli
python3 mac_icon_injector.py restore all

# 5. Reset cache Launchpad & Dock
python3 mac_icon_injector.py refresh
```

---
*Diproduksi & Diperbarui oleh AGY (Google Antigravity AI Engine).*
