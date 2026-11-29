import { Platform, Share, ToastAndroid, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { Product } from '../types';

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
 * Bagikan produk beserta gambar dan teks deskripsi persis apa adanya (tanpa membuat-buat)
 */
export async function shareProduct(product: Product): Promise<void> {
  const descriptionText = product.description ? product.description.trim() : product.name;
  const imageUri =
    product.images && product.images.length > 0
      ? product.images[product.primaryImageIndex || 0] || product.images[0]
      : null;

  try {
    if (imageUri) {
      if (Platform.OS === 'ios') {
        // Di iOS, Share bawaan mendukung pengiriman message + url file sekaligus
        await Share.share({
          message: descriptionText,
          url: imageUri,
        });
      } else {
        // Di Android/lainnya, simpan deskripsi ke clipboard untuk ditempel langsung
        await Clipboard.setStringAsync(descriptionText);
        if (Platform.OS === 'android') {
          ToastAndroid.show('Teks deskripsi disalin ke papan klip!', ToastAndroid.SHORT);
        }

        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(imageUri, {
            dialogTitle: `Bagikan ${product.name}`,
            mimeType: 'image/jpeg',
            UTI: 'public.jpeg',
          });
        } else {
          await Share.share({
            message: descriptionText,
          });
        }
      }
    } else {
      // Jika tidak ada gambar sampel, langsung bagikan teks deskripsi murni
      await Share.share({
        message: descriptionText,
      });
    }
  } catch (error: any) {
    if (error?.message !== 'User did not share') {
      console.error('Failed to share product:', error);
    }
  }
}
