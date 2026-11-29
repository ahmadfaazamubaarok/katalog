import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import {
  Share2,
  ShoppingBag,
  Package,
} from 'lucide-react-native';
import { Colors, Radius, Typography } from '../constants/theme';
import { Product } from '../types';
import { SlideBottomSheet } from './SlideBottomSheet';
import { DuolingoButton } from './DuolingoButton';
import {
  formatPriceWithCurrency,
  copyAllProductInfo,
  shareProduct,
} from '../services/shareService';

interface ProductDetailModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  visible,
  product,
  onClose,
}) => {
  const lastProductRef = useRef<Product | null>(product);
  if (product) {
    lastProductRef.current = product;
  }
  const currentProduct = product || lastProductRef.current;

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!currentProduct && !visible) return null;
  if (!currentProduct) return null;

  const target = currentProduct;
  const images = target.images || [];

  const handleCopyOnLongPress = async () => {
    await copyAllProductInfo(target);
  };

  const handleShare = async () => {
    await shareProduct(target);
  };

  return (
    <SlideBottomSheet
      visible={visible}
      title="Detail Produk"
      onClose={onClose}
      maxHeight="92%"
    >
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Galeri Foto Sampel */}
        {images.length > 0 ? (
          <View style={styles.galleryContainer}>
            <Image
              source={{ uri: images[activeImageIndex] || images[0] }}
              style={styles.mainImage}
              resizeMode="cover"
            />

            {/* Indikator Jumlah Foto */}
            {images.length > 1 && (
              <View style={styles.galleryBadge}>
                <Text style={styles.galleryBadgeText}>
                  {activeImageIndex + 1} / {images.length}
                </Text>
              </View>
            )}

            {/* Thumbnail Carousel Horizontal */}
            {images.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbScroll}
              >
                {images.map((imgUri, idx) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => setActiveImageIndex(idx)}
                    activeOpacity={0.8}
                    style={[
                      styles.thumbBox,
                      idx === activeImageIndex && styles.thumbBoxActive,
                    ]}
                  >
                    <Image source={{ uri: imgUri }} style={styles.thumbImage} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        ) : (
          <View style={styles.imagePlaceholder}>
            <ShoppingBag size={48} color={Colors.eagerGreen} />
            <Text style={styles.noImageText}>Belum ada foto produk</Text>
          </View>
        )}

        {/* Info Utama: Ketuk tahan judul untuk salin semua info */}
        <Pressable
          style={({ pressed }) => [
            styles.mainInfoCard,
            pressed && styles.cardPressed,
          ]}
          onLongPress={handleCopyOnLongPress}
          delayLongPress={220}
        >
          <View style={styles.categoryRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{target.category}</Text>
            </View>

            {target.stock !== undefined && (
              <View style={styles.stockBadge}>
                <Package size={13} color={Colors.pencilGray} style={{ marginRight: 4 }} />
                <Text style={styles.stockBadgeText}>Stok: {target.stock}</Text>
              </View>
            )}
          </View>

          <Text style={styles.productTitle}>{target.name}</Text>
          <Text style={styles.productPrice}>{formatPriceWithCurrency(target.price)}</Text>
        </Pressable>

        {/* Deskripsi Produk: Ketuk tahan deskripsi untuk salin semua info */}
        {target.description ? (
          <Pressable
            style={({ pressed }) => [
              styles.sectionCard,
              pressed && styles.cardPressed,
            ]}
            onLongPress={handleCopyOnLongPress}
            delayLongPress={220}
          >
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>DESKRIPSI</Text>
              <Text style={styles.copyHint}>Tahan untuk salin info</Text>
            </View>
            <Text style={styles.descriptionText}>{target.description}</Text>
          </Pressable>
        ) : null}

        {/* SATU TOMBOL SHARE SAJA */}
        <View style={styles.shareActionContainer}>
          <DuolingoButton
            variant="primary"
            title="Bagikan Produk"
            icon={<Share2 size={20} color={Colors.paperWhite} />}
            height={52}
            onPress={handleShare}
          />
        </View>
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
    paddingTop: 8,
    paddingBottom: 30,
  },
  galleryContainer: {
    borderRadius: Radius.button,
    overflow: 'hidden',
    backgroundColor: '#f5f7f8',
    marginBottom: 14,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  mainImage: {
    width: '100%',
    height: 220,
  },
  galleryBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  galleryBadgeText: {
    color: Colors.paperWhite,
    fontSize: 12,
    fontWeight: '700',
  },
  thumbScroll: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  thumbBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbBoxActive: {
    borderColor: Colors.eagerGreen,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    height: 150,
    borderRadius: Radius.button,
    backgroundColor: Colors.storybookGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  noImageText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.eagerGreenDark,
    marginTop: 8,
  },
  mainInfoCard: {
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.button,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    padding: 16,
    marginBottom: 12,
  },
  cardPressed: {
    backgroundColor: '#f7fdf4',
    borderColor: Colors.eagerGreen,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: '#edf7e5',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.eagerGreenDark,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stockBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.nightInk,
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.eagerGreen,
  },
  sectionCard: {
    backgroundColor: '#fafbfc',
    borderRadius: Radius.button,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
  },
  copyHint: {
    fontSize: 11,
    color: Colors.pencilGray,
    fontStyle: 'italic',
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  shareActionContainer: {
    marginTop: 4,
    marginBottom: 10,
  },
});
