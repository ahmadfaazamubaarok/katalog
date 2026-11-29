import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const BASE_IMAGE_DIR = `${FileSystem.documentDirectory || ''}catalog_images/`;

export async function pickImagesFromGallery(): Promise<string[]> {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Izin akses galeri diperlukan untuk memilih gambar produk.');
      return [];
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.85,
    });

    if (result.canceled || !result.assets) {
      return [];
    }

    return result.assets.map((asset) => asset.uri);
  } catch (error) {
    console.error('Error picking images:', error);
    return [];
  }
}

export async function captureImageFromCamera(): Promise<string | null> {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Izin kamera diperlukan untuk mengambil foto produk.');
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error) {
    console.error('Error capturing image:', error);
    return null;
  }
}

export async function saveImagePermanently(sourceUri: string, productId: string): Promise<string> {
  // If running on web or if URI is already in local permanent storage, return it directly
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
    return sourceUri;
  }

  if (sourceUri.includes('/catalog_images/')) {
    return sourceUri;
  }

  try {
    const productDir = `${BASE_IMAGE_DIR}${productId}/`;
    const dirInfo = await FileSystem.getInfoAsync(productDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(productDir, { intermediates: true });
    }

    const filename = `img_${Date.now()}_${Math.floor(Math.random() * 10000)}.jpg`;
    const destUri = `${productDir}${filename}`;

    await FileSystem.copyAsync({
      from: sourceUri,
      to: destUri,
    });

    return destUri;
  } catch (error) {
    console.error('Failed to copy image to permanent storage, using original URI:', error);
    return sourceUri;
  }
}

export async function deleteProductImages(productId: string): Promise<void> {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
    return;
  }

  try {
    const productDir = `${BASE_IMAGE_DIR}${productId}/`;
    const dirInfo = await FileSystem.getInfoAsync(productDir);
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(productDir, { idempotent: true });
    }
  } catch (error) {
    console.error('Failed to delete product images folder:', error);
  }
}
