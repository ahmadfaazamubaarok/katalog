import { Platform, Share as RNShare, ToastAndroid, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { Product } from '../types';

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

/**
 * Format seluruh informasi produk untuk disalin saat teks/judul ditekan tahan (long-press)
 */
export function getAllProductInfoText(product: Product): string {
  const lines: string[] = [];
  lines.push(product.name);
  lines.push(`Harga: Rp ${formatRupiah(product.price)}`);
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
 * Bagikan produk beserta SEMUA gambar sampel dan teks deskripsi persis apa adanya
 */
export async function shareProduct(product: Product): Promise<void> {
  const descriptionText = product.description ? product.description.trim() : product.name;
  const images = product.images || [];

  // 1. Jika aplikasi berjalan sebagai APK / Native Build, gunakan react-native-share untuk kirim SEMUA gambar sekaligus
  if (NativeShare && NativeShare.open) {
    try {
      if (images.length > 0) {
        await NativeShare.open({
          title: product.name,
          urls: images,
          message: descriptionText,
          failOnCancel: false,
        });
        return;
      } else {
        await NativeShare.open({
          title: product.name,
          message: descriptionText,
          failOnCancel: false,
        });
        return;
      }
    } catch (error: any) {
      if (
        error?.message?.includes('User did not share') ||
        error?.message?.includes('CANCELLED') ||
        error?.message?.includes('dismissed')
      ) {
        return;
      }
      console.warn('NativeShare failed, trying fallback:', error);
    }
  }

  // 2. Fallback jika berjalan di lingkungan tanpa native module (misal: Expo Go)
  try {
    if (images.length > 0) {
      const primaryUri = images[product.primaryImageIndex || 0] || images[0];
      await Clipboard.setStringAsync(descriptionText);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Teks deskripsi disalin ke papan klip!', ToastAndroid.SHORT);
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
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
    if (error?.message !== 'User did not share') {
      console.error('Failed to share product:', error);
    }
  }
}
