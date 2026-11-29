import { Platform, Share as RNShare, ToastAndroid, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import { Product } from '../types';
import { useSettingsStore } from '../stores/settingsStore';

let NativeShare: any = null;
try {
  NativeShare = require('react-native-share').default;
} catch {
  NativeShare = null;
}

export function formatRupiah(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '0';
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatPriceWithCurrency(amount: number): string {
  const { currencySymbol } = useSettingsStore.getState();
  return `${currencySymbol} ${formatRupiah(amount)}`;
}

/**
 * Format seluruh informasi produk untuk disalin saat teks/judul ditekan tahan (long-press)
 */
export function getAllProductInfoText(product: Product): string {
  const { currencySymbol } = useSettingsStore.getState();
  const lines: string[] = [];
  lines.push(product.name);
  lines.push(`Harga: ${currencySymbol} ${formatRupiah(product.price)}`);
  lines.push(`Kategori: ${product.category}`);
  if (product.stock !== undefined && product.stock !== null) {
    lines.push(`Stok: ${product.stock}`);
  }
  if (product.description && product.description.trim()) {
    lines.push('');
    lines.push(product.description.trim());
  }
  return lines.join('\n');
}

/**
 * Salin semua informasi produk ke clipboard
 */
export async function copyAllProductInfo(product: Product): Promise<boolean> {
  try {
    const text = getAllProductInfoText(product);
    await Clipboard.setStringAsync(text);
    if (Platform.OS === 'android') {
      ToastAndroid.show('Semua informasi produk disalin!', ToastAndroid.SHORT);
    } else {
      Alert.alert('Tersalin', 'Semua informasi produk berhasil disalin ke papan klip.');
    }
    return true;
  } catch (error) {
    console.error('Failed to copy product info:', error);
    return false;
  }
}

/**
 * Menyiapkan berkas-berkas gambar di direktori cache agar dapat diakses oleh FileProvider Android
 */
async function prepareImagesInCache(images: string[]): Promise<string[]> {
  if (Platform.OS === 'web' || !FileSystem.cacheDirectory) {
    return images;
  }

  const shareCacheDir = `${FileSystem.cacheDirectory}share_cache/`;
  try {
    const dirInfo = await FileSystem.getInfoAsync(shareCacheDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(shareCacheDir, { intermediates: true });
    }
  } catch {
    // Abaikan jika folder sudah ada
  }

  const cachedUris: string[] = [];
  for (let i = 0; i < images.length; i++) {
    const imgUri = images[i];
    try {
      // Buat file target di cacheDir dengan ekstensi yang jelas
      const filename = `share_${Date.now()}_${i}.jpg`;
      const targetUri = `${shareCacheDir}${filename}`;
      await FileSystem.copyAsync({
        from: imgUri,
        to: targetUri,
      });
      cachedUris.push(targetUri);
    } catch (e) {
      // Jika copy gagal, gunakan URI asli
      cachedUris.push(imgUri);
    }
  }

  return cachedUris;
}

/**
 * Bagikan produk beserta SEMUA gambar sampel dan teks deskripsi murni apa adanya
 */
export async function shareProduct(product: Product): Promise<void> {
  const descriptionText = product.description ? product.description.trim() : product.name;
  const rawImages = product.images || [];

  // Salin teks deskripsi ke clipboard terlebih dahulu sebagai backup jika aplikasi penerima hanya menerima gambar
  try {
    await Clipboard.setStringAsync(descriptionText);
  } catch {
    // non-fatal
  }

  // 1. Coba gunakan react-native-share untuk mengirim SEMUA gambar sekaligus (Native Android / iOS APK)
  if (NativeShare && typeof NativeShare.open === 'function' && rawImages.length > 0) {
    try {
      const cachedImages = await prepareImagesInCache(rawImages);
      if (cachedImages.length > 0) {
        await NativeShare.open({
          title: product.name,
          urls: cachedImages,
          message: descriptionText,
          failOnCancel: false,
        });
        return;
      }
    } catch (error: any) {
      const msg = error?.message || '';
      // Jika pengguna hanya menutup/membatalkan share sheet, jangan anggap error
      if (
        msg.includes('User did not share') ||
        msg.includes('CANCELLED') ||
        msg.includes('dismissed') ||
        msg.includes('canceled')
      ) {
        return;
      }
      console.warn('NativeShare error, attempting fallback:', error);
    }
  }

  // 2. Coba gunakan IntentLauncher ACTION_SEND_MULTIPLE untuk Android (misal saat berjalan di Expo Go)
  if (Platform.OS === 'android' && rawImages.length > 1) {
    try {
      const cachedImages = await prepareImagesInCache(rawImages);
      const contentUris = await Promise.all(
        cachedImages.map((img) => FileSystem.getContentUriAsync(img))
      );
      const IntentLauncher = require('expo-intent-launcher');
      await IntentLauncher.startActivityAsync('android.intent.action.SEND_MULTIPLE', {
        type: 'image/*',
        extra: {
          'android.intent.extra.TEXT': descriptionText,
          'android.intent.extra.STREAM': contentUris,
        },
        flags: 1, // Intent.FLAG_GRANT_READ_URI_PERMISSION
      });
      return;
    } catch (e) {
      console.warn('IntentLauncher SEND_MULTIPLE fallback failed:', e);
    }
  }

  // 3. Fallback untuk gambar tunggal atau saat berjalan di Expo Go iOS
  try {
    if (rawImages.length > 0) {
      const primaryUri = rawImages[product.primaryImageIndex || 0] || rawImages[0];
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        if (Platform.OS === 'android') {
          ToastAndroid.show('Teks deskripsi disalin ke papan klip!', ToastAndroid.SHORT);
        }
        await Sharing.shareAsync(primaryUri, {
          dialogTitle: `Bagikan ${product.name}`,
          mimeType: 'image/jpeg',
          UTI: 'public.jpeg',
        });
      } else {
        await RNShare.share({
          message: descriptionText,
        });
      }
    } else {
      await RNShare.share({
        message: descriptionText,
      });
    }
  } catch (error: any) {
    const msg = error?.message || '';
    if (!msg.includes('User did not share') && !msg.includes('dismissed')) {
      console.error('Failed to share product:', error);
    }
  }
}
