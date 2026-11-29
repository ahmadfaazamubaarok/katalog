import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  Modal,
  Pressable,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, ExternalLink, Image as ImageIcon } from 'lucide-react-native';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useCatalogStore } from '../../stores/catalogStore';
import { Product } from '../../types';
import { ProductDetailModal } from '../../components/ProductDetailModal';
import { DuolingoButton } from '../../components/DuolingoButton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_PADDING = 12;
const GRID_GAP = 10;
const COLUMN_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP) / 2;

// Variasi rasio tinggi untuk memberikan nuansa masonry Pinterest yang natural & estetik
const ASPECT_RATIOS = [1.25, 0.95, 1.4, 1.1, 1.3, 0.85, 1.2];

interface GalleryItem {
  id: string;
  uri: string;
  product: Product;
  aspectRatio: number;
}

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const products = useCatalogStore((state) => state.products);

  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  // Kumpulkan semua gambar dari seluruh produk
  const galleryItems = useMemo<GalleryItem[]>(() => {
    const items: GalleryItem[] = [];
    let counter = 0;

    products.forEach((product) => {
      if (product.images && product.images.length > 0) {
        product.images.forEach((imgUri, imgIdx) => {
          const ratio = ASPECT_RATIOS[counter % ASPECT_RATIOS.length];
          counter++;
          items.push({
            id: `${product.id}-img-${imgIdx}`,
            uri: imgUri,
            product,
            aspectRatio: ratio,
          });
        });
      }
    });

    return items;
  }, [products]);

  // Algoritma Masonry: Masukkan gambar ke kolom dengan total tinggi terendah
  const { leftCol, rightCol } = useMemo(() => {
    const left: GalleryItem[] = [];
    const right: GalleryItem[] = [];
    let leftHeight = 0;
    let rightHeight = 0;

    galleryItems.forEach((item) => {
      const itemHeight = COLUMN_WIDTH * item.aspectRatio;
      if (leftHeight <= rightHeight) {
        left.push(item);
        leftHeight += itemHeight + GRID_GAP;
      } else {
        right.push(item);
        rightHeight += itemHeight + GRID_GAP;
      }
    });

    return { leftCol: left, rightCol: right };
  }, [galleryItems]);

  const handleOpenDetailFromPreview = () => {
    if (previewItem) {
      const prod = previewItem.product;
      setPreviewItem(null);
      setTimeout(() => {
        setDetailProduct(prod);
      }, 150);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Header Halaman Galeri */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <Text style={styles.title}>Galeri</Text>
        <Text style={styles.subtitle}>
          {galleryItems.length} Foto Produk
        </Text>
      </View>

      {/* Konten Masonry Pinterest */}
      {galleryItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <ImageIcon size={44} color={Colors.pencilGray} />
          </View>
          <Text style={styles.emptyTitle}>Belum Ada Foto Produk</Text>
          <Text style={styles.emptySubtitle}>
            Semua gambar yang Anda unggah saat menambah produk akan muncul di sini dengan tata letak masonry Pinterest.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.masonryContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 70 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Kolom Kiri */}
          <View style={[styles.column, { width: COLUMN_WIDTH, marginRight: GRID_GAP }]}>
            {leftCol.map((item) => {
              const height = COLUMN_WIDTH * item.aspectRatio;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.88}
                  style={[styles.imageCard, { height }]}
                  onPress={() => setPreviewItem(item)}
                >
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Kolom Kanan */}
          <View style={[styles.column, { width: COLUMN_WIDTH }]}>
            {rightCol.map((item) => {
              const height = COLUMN_WIDTH * item.aspectRatio;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.88}
                  style={[styles.imageCard, { height }]}
                  onPress={() => setPreviewItem(item)}
                >
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Modal Preview Gambar Layar Penuh */}
      <Modal
        visible={!!previewItem}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <StatusBar barStyle="light-content" />

          {/* Tombol Tutup Preview */}
          <Pressable
            style={[styles.closePreviewBtn, { top: Math.max(insets.top, 16) + 8 }]}
            onPress={() => setPreviewItem(null)}
          >
            <X size={24} color="#ffffff" />
          </Pressable>

          {/* Gambar Pratinjau Penuh */}
          {previewItem && (
            <View style={styles.previewContent}>
              <Image
                source={{ uri: previewItem.uri }}
                style={styles.fullPreviewImage}
                resizeMode="contain"
              />

              {/* Aksi Cepat: Buka Detail Produk */}
              <View style={[styles.previewBottomBar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <DuolingoButton
                  variant="primary"
                  title={`Lihat "${previewItem.product.name}"`}
                  icon={<ExternalLink size={18} color="#ffffff" />}
                  height={48}
                  onPress={handleOpenDetailFromPreview}
                />
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Modal Detail Produk */}
      <ProductDetailModal
        visible={!!detailProduct}
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    backgroundColor: Colors.paperWhite,
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.borderLight,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  title: {
    ...Typography.titleMedium,
    fontSize: 24,
    color: Colors.charcoal,
    letterSpacing: -0.5,
  },
  subtitle: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.pencilGray,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  masonryContainer: {
    flexDirection: 'row',
    padding: GRID_PADDING,
  },
  column: {
    flexDirection: 'column',
  },
  imageCard: {
    width: '100%',
    marginBottom: GRID_GAP,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#e6ebed',
    // Murni tanpa teks dan tanpa bingkai/border sesuai instruksi user
    borderWidth: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(175, 175, 175, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.titleMedium,
    fontSize: 18,
    color: Colors.charcoal,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    fontSize: 14,
    color: Colors.pencilGray,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closePreviewBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullPreviewImage: {
    width: '92%',
    height: '75%',
  },
  previewBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
  },
});
