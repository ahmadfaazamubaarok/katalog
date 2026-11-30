import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Image,
} from 'react-native';
import { Trash2, Edit3, Share2, ShoppingBag } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';
import { Product } from '../types';
import { formatPriceWithCurrency } from '../services/shareService';

interface ProductCardProps {
  product: Product;
  index: number;
  totalItems: number;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
  onDragStart?: (index: number) => void;
  onDragMove?: (dy: number) => void;
  onDragEnd?: () => void;
  shiftY?: Animated.Value;
}

const SWIPE_THRESHOLD = 60;
const ACTION_WIDTH = 76;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  totalItems,
  onPress,
  onEdit,
  onDelete,
  onShare,
  onDragStart,
  onDragMove,
  onDragEnd,
  shiftY,
}) => {
  const pan = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fallbackZero = useRef(new Animated.Value(0)).current;
  const activeShiftY = shiftY || fallbackZero;
  const cardTranslateY = Animated.add(dragY, activeShiftY);

  const [isOpen, setIsOpen] = useState<'left' | 'right' | false>(false);
  const [isDragging, setIsDragging] = useState(false);

  const primaryImage =
    product.images && product.images.length > 0
      ? product.images[product.primaryImageIndex || 0] || product.images[0]
      : null;

  const propsRef = useRef({
    index,
    onPress,
    onDragStart,
    onDragMove,
    onDragEnd,
  });
  propsRef.current = {
    index,
    onPress,
    onDragStart,
    onDragMove,
    onDragEnd,
  };

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDragActiveRef = useRef(false);
  const currentGestureDyRef = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => false,

      onMoveShouldSetPanResponder: (_, gestureState) => {
        if (isDragActiveRef.current) return true;
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onMoveShouldSetPanResponderCapture: () => false,

      onPanResponderGrant: () => {
        isDragActiveRef.current = false;
        currentGestureDyRef.current = 0;
        dragY.setValue(0);
        pan.setValue(0);

        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
        }

        // Tahan 220ms untuk mulai geser urutan produk (drag & drop reorder)
        longPressTimerRef.current = setTimeout(() => {
          isDragActiveRef.current = true;
          dragY.setValue(currentGestureDyRef.current);
          pan.setValue(0);
          setIsOpen(false);
          setIsDragging(true);

          Animated.spring(scaleAnim, {
            toValue: 1.03,
            useNativeDriver: true,
            friction: 6,
          }).start();

          if (propsRef.current.onDragStart) {
            propsRef.current.onDragStart(propsRef.current.index);
          }
          if (propsRef.current.onDragMove && currentGestureDyRef.current !== 0) {
            propsRef.current.onDragMove(currentGestureDyRef.current);
          }
        }, 220);
      },

      onPanResponderMove: (_, gestureState) => {
        currentGestureDyRef.current = gestureState.dy;

        if (isDragActiveRef.current) {
          dragY.setValue(gestureState.dy);
          if (propsRef.current.onDragMove) {
            propsRef.current.onDragMove(gestureState.dy);
          }
          return;
        }

        const absX = Math.abs(gestureState.dx);
        const absY = Math.abs(gestureState.dy);

        if (absX > 8 || absY > 8) {
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
        }

        if (absX > absY && absX > 10) {
          pan.setValue(gestureState.dx);
        }
      },

      onPanResponderTerminationRequest: () => {
        return !isDragActiveRef.current;
      },

      onPanResponderRelease: (_, gestureState) => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }

        if (isDragActiveRef.current) {
          isDragActiveRef.current = false;
          setIsDragging(false);

          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();

          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            friction: 6,
          }).start();

          if (propsRef.current.onDragEnd) {
            propsRef.current.onDragEnd();
          }
          return;
        }

        const absX = Math.abs(gestureState.dx);
        const absY = Math.abs(gestureState.dy);

        // Jika hanya tap singkat tanpa geseran berarti buka detail produk
        if (absX < 8 && absY < 8) {
          if (isOpen) {
            closeSwipe();
          } else {
            propsRef.current.onPress();
          }
          return;
        }

        // Tangani gestur swipe kiri (edit) atau swipe kanan (hapus)
        if (gestureState.dx < -SWIPE_THRESHOLD) {
          Animated.spring(pan, {
            toValue: -ACTION_WIDTH,
            useNativeDriver: true,
            friction: 6,
          }).start(() => setIsOpen('left'));
        } else if (gestureState.dx > SWIPE_THRESHOLD) {
          Animated.spring(pan, {
            toValue: ACTION_WIDTH,
            useNativeDriver: true,
            friction: 6,
          }).start(() => setIsOpen('right'));
        } else {
          closeSwipe();
        }
      },

      onPanResponderTerminate: () => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
        if (isDragActiveRef.current) {
          isDragActiveRef.current = false;
          setIsDragging(false);
          dragY.setValue(0);
          scaleAnim.setValue(1);
          if (propsRef.current.onDragEnd) {
            propsRef.current.onDragEnd();
          }
        }
        closeSwipe();
      },
    })
  ).current;

  const closeSwipe = () => {
    Animated.spring(pan, {
      toValue: 0,
      useNativeDriver: true,
      friction: 6,
    }).start(() => setIsOpen(false));
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: cardTranslateY },
            { scale: scaleAnim },
          ],
          zIndex: isDragging ? 999 : 1,
          elevation: isDragging ? 12 : 0,
        },
      ]}
    >
      {/* Background Action: HAPUS (Kiri terbuka saat swipe kanan) - Sembunyikan saat sedang drag */}
      {!isDragging && (
        <View style={styles.leftActionContainer}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => {
              closeSwipe();
              onDelete();
            }}
            activeOpacity={0.8}
          >
            <Trash2 size={24} color={Colors.paperWhite} />
            <Text style={styles.actionBtnText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Background Action: EDIT (Kanan terbuka saat swipe kiri) - Sembunyikan saat sedang drag */}
      {!isDragging && (
        <View style={styles.rightActionContainer}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => {
              closeSwipe();
              onEdit();
            }}
            activeOpacity={0.8}
          >
            <Edit3 size={24} color={Colors.paperWhite} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Kartu Depan: Persis seperti Passman (tanpa shadow biasa) */}
      <Animated.View
        style={[
          styles.frontCard,
          isDragging && styles.frontCardDragging,
          {
            transform: [
              { translateX: pan },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.cardInner}>
          {/* Gambar Sampel / Thumbnail Utama */}
          <View style={styles.imageContainer}>
            {primaryImage ? (
              <Image source={{ uri: primaryImage }} style={styles.thumbnail} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <ShoppingBag size={24} color={Colors.eagerGreen} />
              </View>
            )}

            {/* Badge Jumlah Gambar */}
            {product.images && product.images.length > 1 && (
              <View style={styles.imageCountBadge}>
                <Text style={styles.imageCountText}>{product.images.length}</Text>
              </View>
            )}
          </View>

          {/* Informasi Produk */}
          <View style={styles.infoContainer}>
            <Text style={styles.productName} numberOfLines={1}>
              {product.name}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{product.category}</Text>
              </View>

              {product.stock !== undefined && (
                <Text style={styles.stockText}>
                  Stok: <Text style={styles.stockNumber}>{product.stock}</Text>
                </Text>
              )}
            </View>

            <Text style={styles.priceText}>
              {formatPriceWithCurrency(product.price)}
            </Text>
          </View>

          {/* Tombol Share Tunggal (Tidak langsung ke WhatsApp) */}
          <TouchableOpacity
            style={styles.shareBtn}
            onPress={(e) => {
              e.stopPropagation();
              onShare();
            }}
            hitSlop={{ top: 14, bottom: 14, left: 10, right: 14 }}
            activeOpacity={0.7}
          >
            <Share2 size={20} color={Colors.sparkBlue} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 12,
    borderRadius: Radius.button,
    overflow: 'visible',
    height: 94,
  },
  containerDragging: {
    zIndex: 999,
  },
  leftActionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ff4b4b',
    borderRadius: Radius.button,
    zIndex: 1,
  },
  rightActionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.sparkBlue,
    borderRadius: Radius.button,
    zIndex: 1,
  },
  actionBtn: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnText: {
    color: Colors.paperWhite,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  frontCard: {
    height: 94,
    backgroundColor: Colors.paperWhite,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    zIndex: 2,
    justifyContent: 'center',
  },
  frontCardDragging: {
    borderColor: Colors.eagerGreen,
    borderWidth: 1.5,
    backgroundColor: Colors.paperWhite,
    shadowColor: Colors.charcoal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 12,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  imageContainer: {
    width: 68,
    height: 68,
    borderRadius: Radius.md,
    backgroundColor: '#f5f7f8',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.storybookGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageCountBadge: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 7,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  imageCountText: {
    color: Colors.paperWhite,
    fontSize: 10,
    fontWeight: '800',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: '#f0f3f5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  stockText: {
    fontSize: 12,
    color: Colors.pencilGray,
  },
  stockNumber: {
    fontWeight: '700',
    color: Colors.nightInk,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.eagerGreen,
  },
  shareBtn: {
    padding: 8,
    marginLeft: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
