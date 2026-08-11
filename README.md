# Launchpad Icon Changer 🚀

Aplikasi macOS modern untuk mengganti dan mengustomisasi ikon aplikasi di Launchpad dan Dock secara langsung. Dilengkapi dengan Web GUI Studio Canvas editor, pencarian live dari galeri komunitas **macosicons.com**, integrasi ikon Lucide, serta engine otomatisasi pembersihan cache Launchpad.

Dikembangkan oleh **[@ryandxter](https://github.com/ryandxter)**.

---

## 📌 Prasyarat Sistem (Pre-requirements)

Sebelum menjalankan atau membangun aplikasi ini, pastikan sistem macOS Anda memenuhi kebutuhan berikut:

1. **Sistem Operasi**:
   - macOS 10.15 (Catalina) hingga **macOS 15 (Sequoia)**.
   - *Catatan Kepatuhan*: Aplikasi ini telah diuji dan dioptimalkan hingga macOS Sequoia. **Belum diuji untuk versi macOS Tahoe ke atas**.

2. **Perangkat Lunak & Dependency**:
   - **Python 3.10** atau versi yang lebih baru (`python3 --version`).
   - **Xcode Command Line Tools** (Dibutuhkan untuk kompilasi Swift helper & interop API Cocoa native):
     ```bash
     xcode-select --install
     ```

3. **Python Packages**:
   Install seluruh dependency Python yang dibutuhkan dengan menjalankan:
   ```bash
   pip install pillow rumps pytest
   ```
   *(Opsional: `pip install pyinstaller` jika Anda ingin melakukan kompilasi executable mandiri)*.

---

## ⚡ Fitur Utama

- 🎨 **Studio Canvas Editor**: Buat ikon Kustom berstandar Apple HIG (squircle mask, gradient, glassmorphism shine overlay, shadow).
- 🌐 **Live macosicons.com Gallery**: Cari dan unduh 10.000+ ikon buatan komunitas secara *real-time* langsung dari antarmuka Web GUI.
- ⚡ **Direct Inject & Batch Auto-Fetch**: Ganti ikon aplikasi pilihan secara tunggal atau sekaligus (*batch*) hanya dengan satu klik.
- 🔄 **Launchpad SQLite Maintenance**: Otomatis membersihkan ikon *ghost/orphaned* pada basis data Launchpad macOS.
- 🍏 **Menu Bar Status Item**: Berjalan efisien di bar menu macOS menggunakan `rumps`.

---

## 🛠️ Cara Jalankan (Development Mode)

1. Clone repositori ini:
   ```bash
   git clone https://github.com/ryandxter/Launchpad-Icon-Changer.git
   cd Launchpad-Icon-Changer
   ```

2. Jalankan aplikasi via Python:
   ```bash
   python3 mac_icon_studio.py
   ```

3. Buka peramban di `http://127.0.0.1:8999` jika antarmuka GUI tidak terbuka secara otomatis.

---

## 📦 Build Standalone Executable (.app / binary)

Untuk membangun file executable mandiri (`dist/launchpad-ico` dan `dist/macOS Icon Studio.app`):

```bash
bash scripts/build_app.sh
```

Hasil kompilasi akan tersimpan di dalam direktori `dist/`.

---

## 🧪 Pengujian Unit Test

Jalankan suite pengujian otomatis untuk memastikan semua modul berfungsi dengan baik:

```bash
pytest
```

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi [MIT License](LICENSE).  
Hak Cipta (c) 2026 **ryandxter**.
