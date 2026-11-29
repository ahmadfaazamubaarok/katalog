import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Animated,
  PanResponder,
  Image,
} from 'react-native';
import { Trash2, Edit3, Share2, ShoppingBag, MessageCircle } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';
import { Product } from '../types';
import { formatRupiah } from '../services/shareService';

interface ProductCardProps {
  product: Product;
  index: number;
  totalItems: number;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onShareWhatsApp: () => void;
  onShareOther: () => void;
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
  onShareWhatsApp,
  onShareOther,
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

      onPanResponderTerminationRequest: () => false,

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

        // Tangani gestur swipe kiri atau kanan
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
    <View style={[styles.wrapper, isDragging && styles.wrapperDragging]}>
      {/* Background Action: HAPUS (Kiri terbuka saat swipe kanan) */}
      <View style={[styles.actionBackground, styles.deleteBackground]}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => {
            closeSwipe();
            onDelete();
          }}
          activeOpacity={0.8}
        >
          <Trash2 size={24} color={Colors.paperWhite} />
          <Text style={styles.actionText}>Hapus</Text>
        </TouchableOpacity>
      </View>

      {/* Background Action: EDIT (Kanan terbuka saat swipe kiri) */}
      <View style={[styles.actionBackground, styles.editBackground]}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => {
            closeSwipe();
            onEdit();
          }}
          activeOpacity={0.8}
        >
          <Edit3 size={24} color={Colors.paperWhite} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Kartu Utama yang Digeser */}
      <Animated.View
        style={[
          styles.card,
          isDragging && styles.cardElevated,
          {
            transform: [
              { translateX: pan },
              { translateY: cardTranslateY },
              { scale: scaleAnim },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Gambar Sampel / Thumbnail Utama */}
        <View style={styles.imageContainer}>
          {primaryImage ? (
            <Image source={{ uri: primaryImage }} style={styles.thumbnail} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <ShoppingBag size={26} color={Colors.eagerGreen} />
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
          <View style={styles.titleRow}>
            <Text style={styles.productName} numberOfLines={1}>
              {product.name}
            </Text>
          </View>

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
            Rp {formatRupiah(product.price)}
          </Text>
        </View>

        {/* Aksi Cepat Share */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickWaBtn}
            onPress={(e) => {
              e.stopPropagation();
              onShareWhatsApp();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <MessageCircle size={18} color={Colors.paperWhite} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickShareBtn}
            onPress={(e) => {
              e.stopPropagation();
              onShareOther();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <Share2 size={17} color={Colors.pencilGray} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    height: 94,
    marginBottom: 12,
    position: 'relative',
  },
  wrapperDragging: {
    zIndex: 999,
  },
  actionBackground: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    borderRadius: Radius.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBackground: {
    left: 0,
    backgroundColor: Colors.danger,
  },
  editBackground: {
    right: 0,
    backgroundColor: Colors.sparkBlue,
  },
  actionBtn: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: Colors.paperWhite,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  card: {
    height: 94,
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardElevated: {
    borderColor: Colors.eagerGreen,
    shadowColor: Colors.eagerGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 12,
  },
  imageContainer: {
    width: 72,
    height: 72,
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
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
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
  titleRow: {
    marginBottom: 4,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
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
  quickActions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  quickWaBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.whatsappGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickShareBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f2f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
