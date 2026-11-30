# 🛍️ Katalog — Personal Product Catalog & Sales Assistant

> **A playful, local-first mobile product catalog with multi-image support and instant WhatsApp/social sharing.**

Katalog adalah aplikasi mobile katalog produk dagangan pribadi yang dibangun menggunakan **React Native**, **Expo (SDK 58)**, dan **TypeScript**. Didesain dengan bahasa visual taktil dan menyenangkan ala Duolingo (*Eager Green* `#58CC02`, tombol berkedalaman 3D, *smooth bottom-sheet*, dan mikro-interaksi gestur), Katalog membantu penjual dan UMKM mengelola etalase produk lokal serta membagikan informasi jualan ke calon pembeli dengan cepat.

---

## ✨ Fitur Utama

- 📱 **Navigasi Tab Minimalis & Taktil**:
  - **Katalog**: Tampilan etalase produk, filter kategori interaktif, pencarian cepat, drag & drop susun ulang, serta kartu gestur swipe (swipe kiri untuk edit, swipe kanan untuk hapus).
  - **Galeri**: Masonry layout 2-kolom dinamis ala Pinterest (frameless, visual-first) menampilkan seluruh foto produk. Ketuk foto untuk melihat pratinjau penuh dan menuju produk.
  - **Kategori**: Manajemen kategori produk (tambah kategori baru, ganti nama, atau hapus).
  - **Pengaturan**: Konfigurasi mata uang dinamis (IDR, USD, EUR, JPY, GBP, Custom) dan pencadangan data (ekspor & impor JSON).
- 📸 **Multi-Image & Penyimpanan Lokal Permanen**:
  - 1 produk dapat memiliki banyak foto (tampak depan, varian, detail bahan).
  - Foto diambil dari **Galeri** atau **Kamera** dan disimpan secara internal (`FileSystem.documentDirectory`), aman dari pembersihan cache.
- 📲 **Fitur Berbagi Multi-Gambar & Teks Asli**:
  - Bagikan beberapa gambar produk sekaligus ke WhatsApp atau media sosial lainnya via native share intent.
  - Teks yang dikirimkan murni isi deskripsi asli produk tanpa manipulasi format promosi buatan.
  - Tekan tahan pada judul/deskripsi kartu produk untuk menyalin seluruh informasi ke clipboard.
- 🤹 **Interaksi Taktil Ala Duolingo**:
  - Tombol 3D bertekanan taktil (*tactile depression button*).
  - Kartu produk bersih tanpa drop shadow berlebih (mengikuti gaya Passman).
  - Kolom input pintar yang otomatis terangkat di atas keyboard (*keyboard-avoiding*).
- 💾 **Cadangan Data Lokal**:
  - Ekspor seluruh data katalog ke format JSON.
  - Impor kembali kapan pun dibutuhkan.
- 📦 **APK Android Super Ringan**:
  - Khusus arsitektur modern `arm64-v8a` dengan optimasi R8/ProGuard dan resource shrinking (~30 MB).
  - [Download APK Langsung (v1.0.0 Terbaru)](https://expo.dev/artifacts/eas/GNK_Z6rQH6c6HdhTox8iGOqV_tP3siLTnP9bU5OPUnY.apk)

---

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 58)
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based navigation with Bottom Tabs)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Local Storage**: `@react-native-async-storage/async-storage` & `expo-file-system`
- **Native Share**: `react-native-share` & `expo-sharing`
- **Media Picker**: `expo-image-picker`
- **Icons**: [lucide-react-native](https://lucide.dev/)
- **Build System**: Continuous Native Generation (CNG) & EAS Build

---

## 🚀 Memulai (Getting Started)

### Prasyarat
- Node.js (v18+)
- npm atau bun
- Aplikasi Expo Go di Android/iOS, atau install APK standalone

### Menjalankan Development Server
1. Masuk ke direktori:
   ```bash
   cd /home/faazamu/PROJECTS/katalog
   ```

2. Jalankan aplikasi:
   ```bash
   npx expo start --tunnel
   # atau:
   npm start
   ```

3. Buka di perangkat:
   - Pindai QR code via Expo Go di Android.

---

## 📁 Struktur Direktori

```text
katalog/
├── assets/images/           # Ikon aplikasi maskable & splash screen
├── src/
│   ├── app/                 # Expo Router
│   │   ├── _layout.tsx      # Root stack layout
│   │   └── (tabs)/          # Bottom Tabs Navigation
│   │       ├── _layout.tsx  # Tab bar navigation
│   │       ├── index.tsx    # Tab Katalog
│   │       ├── gallery.tsx  # Tab Galeri (Masonry)
│   │       ├── categories.tsx # Tab Manajemen Kategori
│   │       └── settings.tsx # Tab Pengaturan Mata Uang & Backup
│   ├── components/          # Komponen UI taktil
│   ├── constants/           # Token warna Duolingo & tipografi
│   ├── services/            # imageService & shareService
│   ├── stores/              # Zustand catalogStore
│   └── types/               # TypeScript definitions
├── app.json
├── eas.json
├── package.json
└── tsconfig.json
```
