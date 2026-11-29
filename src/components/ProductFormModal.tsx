import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  FlatList,
} from 'react-native';
import {
  ImagePlus,
  Camera,
  Trash2,
  Star,
  Check,
} from 'lucide-react-native';
import { Colors, Radius, Typography } from '../constants/theme';
import { Product, ProductFormData } from '../types';
import { SlideBottomSheet } from './SlideBottomSheet';
import { FloatingInput } from './FloatingInput';
import { DuolingoButton } from './DuolingoButton';
import { pickImagesFromGallery, captureImageFromCamera } from '../services/imageService';
import { formatRupiah } from '../services/shareService';
import { useCatalogStore } from '../stores/catalogStore';
import { useSettingsStore } from '../stores/settingsStore';

interface ProductFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialProduct?: Product | null;
  onClose: () => void;
  onSave: (data: ProductFormData) => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  visible,
  mode,
  initialProduct,
  onClose,
  onSave,
}) => {
  const storeCategories = useCatalogStore((state) => state.categories);
  const currencySymbol = useSettingsStore((state) => state.currencySymbol);
  const formCategories = (storeCategories && storeCategories.length > 0)
    ? storeCategories
    : ['Pakaian', 'Sepatu', 'Aksesoris', 'Elektronik', 'Lainnya'];

  const [name, setName] = useState('');
  const [category, setCategory] = useState(formCategories[0] || 'Lainnya');
  const [priceStr, setPriceStr] = useState('');
  const [stockStr, setStockStr] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      if (mode === 'edit' && initialProduct) {
        setName(initialProduct.name);
        setCategory(initialProduct.category || formCategories[0] || 'Lainnya');
        setPriceStr(initialProduct.price ? initialProduct.price.toString() : '');
        setStockStr(
          initialProduct.stock !== undefined && initialProduct.stock !== null
            ? initialProduct.stock.toString()
            : ''
        );
        setDescription(initialProduct.description || '');
        setImages(initialProduct.images || []);
        setPrimaryImageIndex(initialProduct.primaryImageIndex || 0);
      } else {
        setName('');
        setCategory(formCategories[0] || 'Lainnya');
        setPriceStr('');
        setStockStr('');
        setDescription('');
        setImages([]);
        setPrimaryImageIndex(0);
      }
    }
  }, [visible, mode, initialProduct, storeCategories]);

  const handlePickGallery = async () => {
    const picked = await pickImagesFromGallery();
    if (picked.length > 0) {
      setImages((prev) => [...prev, ...picked]);
    }
  };

  const handlePickCamera = async () => {
    const captured = await captureImageFromCamera();
    if (captured) {
      setImages((prev) => [...prev, captured]);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const nextImages = images.filter((_, idx) => idx !== indexToRemove);
    setImages(nextImages);
    if (primaryImageIndex === indexToRemove) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > indexToRemove) {
      setPrimaryImageIndex(primaryImageIndex - 1);
    }
  };

  const handleSetPrimary = (idx: number) => {
    setPrimaryImageIndex(idx);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Nama Wajib Diisi', 'Silakan masukkan nama produk.');
      return;
    }

    const priceNum = parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Harga Tidak Valid', 'Silakan masukkan harga produk yang valid.');
      return;
    }

    let stockNum: number | undefined = undefined;
    if (stockStr.trim()) {
      const parsedStock = parseInt(stockStr.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(parsedStock)) {
        stockNum = parsedStock;
      }
    }

    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        category,
        price: priceNum,
        stock: stockNum,
        description: description.trim(),
        images,
        primaryImageIndex: Math.min(primaryImageIndex, Math.max(0, images.length - 1)),
      });
      onClose();
    } catch (err) {
      console.error('Failed to save product:', err);
      Alert.alert('Kesalahan', 'Gagal menyimpan produk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SlideBottomSheet
      visible={visible}
      title={mode === 'create' ? 'Tambah Produk Baru' : 'Edit Produk'}
      onClose={onClose}
      maxHeight="94%"
    >
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        {/* Nama Produk */}
        <FloatingInput
          label="NAMA PRODUK *"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Kaos Oversize Premium"
        />

        {/* Kategori Produk (Chips Horizontal) */}
        <Text style={styles.sectionCaption}>KATEGORI PRODUK</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsScroll}
        >
          {formCategories.map((cat) => {
            const isSelected = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.categoryChip,
                  isSelected ? styles.categoryChipSelected : styles.categoryChipUnselected,
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected && styles.categoryChipTextSelected,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Harga & Stok Row */}
        <View style={styles.rowTwoCols}>
          <View style={{ flex: 1.2, marginRight: 8 }}>
            <FloatingInput
              label={`HARGA (${currencySymbol.trim()}) *`}
              value={priceStr ? formatRupiah(parseInt(priceStr.replace(/[^0-9]/g, '') || '0', 10)) : ''}
              onChangeText={(text) => setPriceStr(text.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              prefix={`${currencySymbol} `}
            />
          </View>

          <View style={{ flex: 0.8, marginLeft: 8 }}>
            <FloatingInput
              label="STOK (OPSIONAL)"
              value={stockStr}
              onChangeText={(text) => setStockStr(text.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
        </View>

        {/* Deskripsi Produk */}
        <FloatingInput
          label="DESKRIPSI LENGKAP PRODUK"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Tulis spesifikasi bahan, ukuran, varian warna, atau catatan penting..."
        />

        {/* Upload & Kelola Gambar Sampel */}
        <View style={styles.imagesSection}>
          <View style={styles.imagesHeaderRow}>
            <Text style={styles.sectionCaption}>
              FOTO SAMPEL PRODUK ({images.length})
            </Text>
            {images.length > 0 && (
              <Text style={styles.primaryHint}>*Ketuk bintang untuk pilih foto sampul</Text>
            )}
          </View>

          {/* Tombol Ambil Foto */}
          <View style={styles.imageActionButtons}>
            <TouchableOpacity
              style={styles.imagePickerBtn}
              onPress={handlePickGallery}
              activeOpacity={0.8}
            >
              <ImagePlus size={18} color={Colors.sparkBlue} style={{ marginRight: 6 }} />
              <Text style={styles.imagePickerBtnText}>Pilih dari Galeri</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.imagePickerBtn, { marginLeft: 10 }]}
              onPress={handlePickCamera}
              activeOpacity={0.8}
            >
              <Camera size={18} color={Colors.eagerGreen} style={{ marginRight: 6 }} />
              <Text style={styles.imagePickerBtnText}>Buka Kamera</Text>
            </TouchableOpacity>
          </View>

          {/* Grid Preview Foto-Foto */}
          {images.length > 0 ? (
            <View style={styles.imagesGrid}>
              {images.map((imgUri, idx) => {
                const isPrimary = idx === primaryImageIndex;
                return (
                  <View key={idx} style={styles.imageCard}>
                    <Image source={{ uri: imgUri }} style={styles.imagePreview} />

                    {/* Tombol Set Sampul Utama */}
                    <TouchableOpacity
                      style={[
                        styles.starCoverBtn,
                        isPrimary && styles.starCoverBtnActive,
                      ]}
                      onPress={() => handleSetPrimary(idx)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Star
                        size={14}
                        color={isPrimary ? '#ff9900' : Colors.pencilGray}
                        fill={isPrimary ? '#ff9900' : 'none'}
                      />
                    </TouchableOpacity>

                    {/* Badge Sampul */}
                    {isPrimary && (
                      <View style={styles.primaryBadge}>
                        <Text style={styles.primaryBadgeText}>Sampul</Text>
                      </View>
                    )}

                    {/* Tombol Hapus Gambar */}
                    <TouchableOpacity
                      style={styles.deleteImageBtn}
                      onPress={() => handleRemoveImage(idx)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Trash2 size={13} color={Colors.paperWhite} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyImageBox}>
              <Text style={styles.emptyImageSub}>
                Belum ada gambar yang di-upload. Anda bisa menambahkan 1 atau banyak foto sampel sekaligus.
              </Text>
            </View>
          )}
        </View>

        {/* Tombol Simpan dengan Animasi 3D Duolingo */}
        <DuolingoButton
          variant="primary"
          title={isSubmitting ? 'Menyimpan...' : mode === 'create' ? 'Tambah ke Katalog' : 'Simpan Perubahan'}
          height={52}
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={{ marginTop: 14, marginBottom: 20 }}
        />
      </ScrollView>
    </SlideBottomSheet>
  );
};

const styles = StyleSheet.create({
  contentScroll: {
    flexGrow: 0,
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 80,
  },
  sectionCaption: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  categoryChipsScroll: {
    gap: 8,
    marginBottom: 14,
    paddingVertical: 2,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.button,
    borderWidth: 1.5,
  },
  categoryChipSelected: {
    backgroundColor: '#edf7e5',
    borderColor: Colors.eagerGreen,
  },
  categoryChipUnselected: {
    backgroundColor: Colors.paperWhite,
    borderColor: Colors.border,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  categoryChipTextSelected: {
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  rowTwoCols: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imagesSection: {
    marginTop: 6,
    marginBottom: 10,
  },
  imagesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  primaryHint: {
    fontSize: 11,
    color: Colors.pencilGray,
    fontStyle: 'italic',
  },
  imageActionButtons: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  imagePickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7f8',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.button,
    paddingVertical: 10,
  },
  imagePickerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  imageCard: {
    width: '30.8%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: '#f0f2f5',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  starCoverBtn: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    padding: 4,
  },
  starCoverBtnActive: {
    backgroundColor: Colors.paperWhite,
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: Colors.eagerGreen,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  primaryBadgeText: {
    color: Colors.paperWhite,
    fontSize: 9,
    fontWeight: '800',
  },
  deleteImageBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(229, 9, 20, 0.85)',
    borderRadius: 12,
    padding: 4,
  },
  emptyImageBox: {
    backgroundColor: '#fafbfc',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderStyle: 'dashed',
    borderRadius: Radius.card,
    padding: 16,
    alignItems: 'center',
  },
  emptyImageSub: {
    fontSize: 13,
    color: Colors.pencilGray,
    textAlign: 'center',
    lineHeight: 18,
  },
});
