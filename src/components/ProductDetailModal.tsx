import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import {
  Edit3,
  Trash2,
  MessageCircle,
  Share2,
  Copy,
  Check,
  ShoppingBag,
  Package,
} from 'lucide-react-native';
import { Colors, Radius, Typography } from '../constants/theme';
import { Product } from '../types';
import { SlideBottomSheet } from './SlideBottomSheet';
import { DuolingoButton } from './DuolingoButton';
import {
  formatRupiah,
  copyProductText,
  shareProductToWhatsApp,
  shareProductImageOrMedia,
} from '../services/shareService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ProductDetailModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  visible,
  product,
  onClose,
  onDelete,
  onEdit,
}) => {
  const lastProductRef = useRef<Product | null>(product);
  if (product) {
    lastProductRef.current = product;
  }
  const currentProduct = product || lastProductRef.current;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!currentProduct && !visible) return null;
  if (!currentProduct) return null;

  const target = currentProduct;
  const images = target.images || [];

  const handleCopyText = async () => {
    const success = await copyProductText(target);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleShareWa = async () => {
    await shareProductToWhatsApp(target);
  };

  const handleShareMedia = async () => {
    if (images.length > 0) {
      const imgToShare = images[activeImageIndex] || images[0];
      await shareProductImageOrMedia(imgToShare, `Katalog: ${target.name}`);
    } else {
      await shareProductToWhatsApp(target);
    }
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
        {/* Galeri Gambar Produk */}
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

        {/* Info Utama */}
        <View style={styles.mainInfoCard}>
          <View style={styles.categoryRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{target.category}</Text>
            </View>

            {target.stock !== undefined && (
              <View style={styles.stockBadge}>
                <Package size={14} color={Colors.pencilGray} style={{ marginRight: 4 }} />
                <Text style={styles.stockBadgeText}>Stok: {target.stock}</Text>
              </View>
            )}
          </View>

          <Text style={styles.productTitle}>{target.name}</Text>
          <Text style={styles.productPrice}>Rp {formatRupiah(target.price)}</Text>
        </View>

        {/* Deskripsi Produk */}
        {target.description ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeader}>DESKRIPSI LENGKAP</Text>
            <Text style={styles.descriptionText}>{target.description}</Text>
          </View>
        ) : null}

        {/* Bagikan ke Calon Pembeli */}
        <View style={styles.shareSection}>
          <Text style={styles.sectionHeader}>BAGIKAN PRODUK</Text>

          {/* Tombol Kirim WhatsApp */}
          <DuolingoButton
            variant="whatsapp"
            title="Kirim ke WhatsApp"
            icon={<MessageCircle size={20} color={Colors.paperWhite} />}
            height={50}
            onPress={handleShareWa}
            style={{ marginBottom: 10 }}
          />

          <View style={styles.shareSecondaryRow}>
            {/* Tombol Bagikan Gambar ke Medsos */}
            <View style={{ flex: 1, marginRight: 6 }}>
              <DuolingoButton
                variant="secondary"
                title="Bagikan Gambar"
                icon={<Share2 size={18} color={Colors.paperWhite} />}
                height={46}
                onPress={handleShareMedia}
              />
            </View>

            {/* Tombol Salin Teks Jualan */}
            <View style={{ flex: 1, marginLeft: 6 }}>
              <DuolingoButton
                variant="surface"
                title={copied ? 'Tersalin!' : 'Salin Teks'}
                icon={
                  copied ? (
                    <Check size={18} color={Colors.eagerGreen} />
                  ) : (
                    <Copy size={18} color={Colors.charcoal} />
                  )
                }
                height={46}
                onPress={handleCopyText}
              />
            </View>
          </View>
        </View>

        {/* Tombol Aksi: Hapus di KIRI, Edit di KANAN */}
        <View style={styles.actionButtonsRow}>
          <View style={styles.deleteBtnWrapper}>
            <DuolingoButton
              variant="danger"
              title="Hapus"
              icon={<Trash2 size={18} color={Colors.paperWhite} />}
              height={48}
              onPress={() => {
                onClose();
                if (onDelete) onDelete();
              }}
            />
          </View>

          <View style={styles.editBtnWrapper}>
            <DuolingoButton
              variant="primary"
              title="Edit Produk"
              icon={<Edit3 size={18} color={Colors.paperWhite} />}
              height={48}
              onPress={() => {
                onClose();
                if (onEdit) onEdit();
              }}
            />
          </View>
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
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: '#f5f7f8',
    marginBottom: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.border,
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
    width: 50,
    height: 50,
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
    height: 160,
    borderRadius: Radius.card,
    backgroundColor: Colors.storybookGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noImageText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.eagerGreenDark,
    marginTop: 8,
  },
  mainInfoCard: {
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: '#edf7e5',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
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
    borderRadius: 8,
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
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: 16,
    marginBottom: 14,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  shareSection: {
    marginBottom: 20,
  },
  shareSecondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  deleteBtnWrapper: {
    flex: 1,
  },
  editBtnWrapper: {
    flex: 1.6,
  },
});
