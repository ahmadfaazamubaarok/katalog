import { Linking, Platform, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { Product } from '../types';

export function formatRupiah(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '0';
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatProductShareText(product: Product): string {
  let text = `🛍️ *${product.name.trim()}*\n`;
  text += `💰 *Harga:* Rp ${formatRupiah(product.price)}\n`;
  text += `📦 *Kategori:* ${product.category}\n`;

  if (product.stock !== undefined && product.stock !== null && product.stock >= 0) {
    text += `📊 *Stok:* ${product.stock} pcs\n`;
  }

  if (product.description && product.description.trim()) {
    text += `\n📝 *Deskripsi:*\n${product.description.trim()}\n`;
  }

  text += `\n📲 Tertarik atau ingin pesan? Hubungi kami langsung ya! ✨`;
  return text;
}

export async function copyProductText(product: Product): Promise<boolean> {
  try {
    const text = formatProductShareText(product);
    await Clipboard.setStringAsync(text);
    return true;
  } catch (error) {
    console.error('Failed to copy product text:', error);
    return false;
  }
}

export async function shareProductToWhatsApp(product: Product): Promise<void> {
  const text = formatProductShareText(product);
  const encodedText = encodeURIComponent(text);
  const waUrl = `whatsapp://send?text=${encodedText}`;

  try {
    const canOpen = await Linking.canOpenURL(waUrl);
    if (canOpen) {
      // Jika memiliki gambar, kita juga salin teks ke clipboard agar mudah ditempel bersama foto
      if (product.images && product.images.length > 0) {
        await Clipboard.setStringAsync(text);
      }
      await Linking.openURL(waUrl);
    } else {
      // Fallback ke browser WA web / intent biasa
      const webWaUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
      await Linking.openURL(webWaUrl);
    }
  } catch (error) {
    console.error('Failed to open WhatsApp:', error);
    Alert.alert(
      'Gagal Membuka WhatsApp',
      'Pastikan aplikasi WhatsApp sudah terinstal di perangkat Anda.'
    );
  }
}

export async function shareProductImageOrMedia(
  imageUri: string,
  dialogTitle: string = 'Bagikan Produk'
): Promise<boolean> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('Perhatian', 'Fitur berbagi media tidak didukung pada perangkat ini.');
      return false;
    }

    await Sharing.shareAsync(imageUri, {
      dialogTitle,
      mimeType: 'image/jpeg',
      UTI: 'public.jpeg',
    });
    return true;
  } catch (error) {
    console.error('Failed to share image:', error);
    return false;
  }
}
