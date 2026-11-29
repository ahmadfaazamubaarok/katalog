# 🛍️ Katalog — Personal Product Catalog & Sales Assistant

> **A playful, local-first mobile product catalog with multi-image support and instant WhatsApp/social sharing.**

Katalog adalah aplikasi mobile katalog produk dagangan pribadi yang dibangun menggunakan **React Native**, **Expo (SDK 58)**, dan **TypeScript**. Didesain dengan bahasa visual taktil dan menyenangkan ala Duolingo (*Eager Green* `#58CC02`, tombol berkedalaman 3D, *smooth bottom-sheet*, dan mikro-interaksi gestur), Katalog membantu penjual dan UMKM mengelola etalase produk lokal serta membagikan informasi jualan ke calon pembeli dengan cepat.

---

## ✨ Fitur Utama

- 📱 **Halaman Tunggal (Single-Page CRUD)**:
  - Antarmuka terfokus dan efisien tanpa navigasi bertingkat yang membingungkan.
  - Pencarian langsung (*live search*) dan filter kategori (*Semua, Pakaian, Kuliner, Elektronik, Kecantikan, Aksesori, Lainnya*).
- 📸 **Multi-Image Upload & Penyimpanan Lokal Permanen**:
  - 1 produk dapat memiliki banyak foto sampel (tampak depan, samping, varian warna, detail bahan).
  - Foto diambil dari **Galeri** atau langsung menggunakan **Kamera**.
  - Disalin dan disimpan secara aman & permanen ke penyimpanan internal dokumen aplikasi (`FileSystem.documentDirectory`) agar tidak hilang jika cache dibersihkan.
  - Bebas menentukan foto sampul utama (*cover photo*) dengan satu ketukan.
- 📲 **Fitur Berbagi Cepat (WhatsApp & Medsos)**:
  - **Kirim ke WhatsApp**: Langsung membuka chat WhatsApp dengan teks format jualan yang terstruktur rapi (Nama produk, Harga Rupiah, Kategori, Stok, Deskripsi lengkap).
  - **Bagikan Media ke Medsos**: Membuka dialog berbagi bawaan perangkat (Instagram, Telegram, Facebook, dsb.) via `expo-sharing`.
  - **Salin Teks Jualan**: Salin format caption promosi ke papan klip dengan satu sentuhan.
- 🤹 **Interaksi Taktil & Gestur Halus**:
  - **Drag & Drop Reordering**: Tahan kartu selama 220ms untuk menggeser posisi urutan produk terlaris dengan animasi bayangan transparan (*placeholder slot*) dan pergeseran tetangga yang halus.
  - **Swipe Kiri**: Buka modal **Edit Produk**.
  - **Swipe Kanan**: Buka modal konfirmasi **Hapus Produk** (otomatis membersihkan file foto dari storage).
  - **Ketuk Kartu**: Buka rincian produk lengkap dengan galeri foto *carousel*.
- 💾 **Cadangan Data Lokal**:
  - Ekspor seluruh data katalog ke format JSON.
  - Impor kembali kapan pun dibutuhkan.

---

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 58)
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Local Storage**: `@react-native-async-storage/async-storage` & `expo-file-system`
- **Media Picker**: `expo-image-picker`
- **Sharing**: `expo-sharing` & `expo-linking`
- **Icons**: [lucide-react-native](https://lucide.dev/)
- **Build System**: Continuous Native Generation (CNG) & EAS Build

---

## 🚀 Memulai (Getting Started)

### Prasyarat
- Node.js (v18+)
- npm atau bun
- Aplikasi Expo Go di perangkat mobile (Android/iOS)

### Menjalankan Development Server
1. Masuk ke direktori:
   ```bash
   cd /home/faazamu/PROJECTS/katalog
   ```

2. Jalankan aplikasi dengan tunnel ngrok:
   ```bash
   npx expo start --tunnel
   # atau cukup:
   npm start
   ```

3. Buka di perangkat:
   - Pindai QR code via aplikasi Expo Go di Android.
   - Atau tekan `a` untuk Android Emulator, atau `w` untuk browser web.

---

## 📁 Struktur Direktori

```text
katalog/
├── assets/images/           # Ikon aplikasi dan splash screen
├── src/
│   ├── app/                 # Expo Router file-based screen
│   │   ├── _layout.tsx      # Root application layout
│   │   └── index.tsx        # Halaman Tunggal CRUD Katalog
│   ├── components/          # Komponen UI
│   │   ├── DuolingoButton.tsx     # Tombol 3D bertekanan taktil
│   │   ├── FloatingInput.tsx      # Input beranimasi label mengambang
│   │   ├── ProductCard.tsx        # Kartu produk (swipe & drag-and-drop)
│   │   ├── ProductDetailModal.tsx # Modal detail produk & galeri
│   │   ├── ProductFormModal.tsx   # Modal form tambah/edit produk
│   │   ├── DeleteConfirmModal.tsx # Modal konfirmasi hapus
│   │   └── SlideBottomSheet.tsx   # Bottom sheet beranimasi spring
│   ├── constants/
│   │   └── theme.ts         # Token warna, typography, dan radius Duolingo
│   ├── services/
│   │   ├── imageService.ts  # Picker galeri/kamera & penyimpanan lokal
│   │   └── shareService.ts  # Format pesan promosi, WhatsApp & native share
│   ├── stores/
│   │   └── catalogStore.ts  # Zustand store katalog, CRUD, reorder, backup
│   └── types/
│       └── index.ts         # Tipe data TypeScript
├── app.json
├── package.json
└── tsconfig.json
```
