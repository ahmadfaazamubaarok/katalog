import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Pressable,
  FlatList,
  ScrollView,
  Animated,
  StatusBar,
} from 'react-native';
import { Search, Plus } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useCatalogStore } from '../../stores/catalogStore';
import { Product } from '../../types';
import { ProductCard } from '../../components/ProductCard';
import { ProductFormModal } from '../../components/ProductFormModal';
import { ProductDetailModal } from '../../components/ProductDetailModal';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import { shareProduct } from '../../services/shareService';

const CARD_SLOT = 106; // ProductCard height (94) + marginBottom (12)

export default function CatalogHomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    products,
    categories,
    loadProducts,
    loadCategories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    reorderProducts,
  } = useCatalogStore();

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  // Reorder Drag & Drop states
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const draggingIndexRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const placeholderAnim = useRef(new Animated.Value(0)).current;
  const shiftAnims = useRef<Animated.Value[]>([]).current;

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const allCategoryChips = ['Semua', ...(categories || [])];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'Semua' ||
      selectedCategory === 'All' ||
      p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  while (shiftAnims.length < filteredProducts.length) {
    shiftAnims.push(new Animated.Value(0));
  }

  const handleDragStart = (idx: number) => {
    draggingIndexRef.current = idx;
    hoverIndexRef.current = idx;
    setDraggingIndex(idx);
    setHoverIndex(idx);
    placeholderAnim.setValue(0);

    shiftAnims.forEach((anim) => {
      anim.stopAnimation();
      anim.setValue(0);
    });
  };

  const handleDragMove = (dy: number) => {
    const curDrag = draggingIndexRef.current;
    if (curDrag === null) return;

    placeholderAnim.setValue(dy);

    const shift = Math.round(dy / CARD_SLOT);
    const targetIdx = Math.max(0, Math.min(filteredProducts.length - 1, curDrag + shift));

    if (targetIdx !== hoverIndexRef.current) {
      hoverIndexRef.current = targetIdx;
      setHoverIndex(targetIdx);

      filteredProducts.forEach((_, i) => {
        if (i === curDrag) return;
        let toValue = 0;
        if (curDrag < targetIdx) {
          if (i > curDrag && i <= targetIdx) toValue = -CARD_SLOT;
        } else if (curDrag > targetIdx) {
          if (i >= targetIdx && i < curDrag) toValue = CARD_SLOT;
        }

        Animated.spring(shiftAnims[i], {
          toValue,
          useNativeDriver: true,
          bounciness: 4,
          speed: 16,
        }).start();
      });
    }
  };

  const handleDragEnd = () => {
    const fromIdx = draggingIndexRef.current;
    const toIdx = hoverIndexRef.current;

    if (fromIdx !== null && toIdx !== null && fromIdx !== toIdx) {
      const fromItem = filteredProducts[fromIdx];
      const toItem = filteredProducts[toIdx];
      if (fromItem && toItem) {
        reorderProducts(fromItem.id, toItem.id);
      }
      shiftAnims.forEach((anim) => {
        anim.stopAnimation();
        anim.setValue(0);
      });
    } else {
      shiftAnims.forEach((anim) => {
        Animated.spring(anim, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();
      });
    }
    draggingIndexRef.current = null;
    hoverIndexRef.current = null;
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header - Bersih tanpa logo */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brandTitle}>Katalog</Text>
            <Text style={styles.brandSubtitle}>
              {filteredProducts.length} {filteredProducts.length === products.length ? 'Produk Tersedia' : 'Produk Ditemukan'}
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.pencilGray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari produk / deskripsi..."
            placeholderTextColor={Colors.pencilGray}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>

        {/* Category Chips */}
        <View style={styles.chipsContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={allCategoryChips}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.chipsList}
            renderItem={({ item }) => {
              const isActive = selectedCategory === item;
              return (
                <TouchableOpacity
                  style={[
                    styles.chip,
                    isActive ? styles.chipActive : styles.chipInactive,
                  ]}
                  onPress={() => setSelectedCategory(item)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isActive && styles.chipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>

      {/* Scrollable Products List */}
      <ScrollView
        style={styles.scrollList}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 12) + 90 },
        ]}
        scrollEnabled={draggingIndex === null}
        showsVerticalScrollIndicator={false}
      >
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Tidak ada produk ditemukan</Text>
            <Text style={styles.emptySubtext}>
              Ketuk tombol (+) di pojok kanan bawah untuk menambah produk baru ke katalog.
            </Text>
          </View>
        ) : (
          <View style={styles.relativeListWrapper}>
            {/* Bayangan saat kartu digeser */}
            {draggingIndex !== null && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.placeholderCard,
                  {
                    top: draggingIndex * CARD_SLOT,
                    transform: [{ translateY: placeholderAnim }],
                  },
                ]}
              >
                <View style={styles.placeholderInner}>
                  <Text style={styles.placeholderText}>Lepaskan untuk memindahkan posisi</Text>
                </View>
              </Animated.View>
            )}

            {filteredProducts.map((item, index) => {
              const isDragging = draggingIndex === index;
              const shiftStyle = shiftAnims[index]
                ? { transform: [{ translateY: shiftAnims[index] }] }
                : undefined;

              return (
                <Animated.View
                  key={item.id}
                  style={[
                    styles.cardWrapper,
                    shiftStyle,
                    isDragging && styles.draggingCardWrapper,
                  ]}
                >
                  <ProductCard
                    product={item}
                    index={index}
                    totalItems={filteredProducts.length}
                    onPress={() => setSelectedProduct(item)}
                    onEdit={() => setEditingProduct(item)}
                    onDelete={() => setDeletingProduct(item)}
                    onShare={() => shareProduct(item)}
                    onDragStart={() => handleDragStart(index)}
                    onDragMove={handleDragMove}
                    onDragEnd={handleDragEnd}
                    shiftY={shiftAnims[index]}
                  />
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* FAB: Tambah Produk Baru */}
      <Pressable
        style={({ pressed }) => [
          styles.fabBtn,
          pressed ? styles.fabBtnPressed : styles.fabBtnUnpressed,
        ]}
        onPress={() => setIsCreateModalOpen(true)}
      >
        <Plus size={30} color={Colors.paperWhite} strokeWidth={2.8} />
      </Pressable>

      {/* Modal Tambah Produk Baru */}
      <ProductFormModal
        visible={isCreateModalOpen}
        mode="create"
        onClose={() => setIsCreateModalOpen(false)}
        onSave={async (data) => {
          await addProduct(data);
        }}
      />

      {/* Modal Detail Produk */}
      <ProductDetailModal
        visible={!!selectedProduct}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Modal Edit Produk (ketika swipe kiri pada kartu) */}
      <ProductFormModal
        visible={!!editingProduct}
        mode="edit"
        initialProduct={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={async (data) => {
          if (editingProduct) {
            await updateProduct(editingProduct.id, data);
            if (selectedProduct && selectedProduct.id === editingProduct.id) {
              setSelectedProduct({
                ...selectedProduct,
                ...data,
              });
            }
          }
        }}
      />

      {/* Modal Konfirmasi Hapus Produk (ketika swipe kanan pada kartu) */}
      <DeleteConfirmModal
        visible={!!deletingProduct}
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirmDelete={async () => {
          if (deletingProduct) {
            await deleteProduct(deletingProduct.id);
            if (selectedProduct && selectedProduct.id === deletingProduct.id) {
              setSelectedProduct(null);
            }
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  fixedHeader: {
    backgroundColor: Colors.paperWhite,
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.borderLight,
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    ...Typography.titleMedium,
    fontSize: 24,
    color: Colors.charcoal,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.pencilGray,
    fontWeight: '700',
    marginTop: 1,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.button,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    ...Typography.body,
    fontSize: 14,
    color: Colors.charcoal,
    paddingVertical: 0,
  },
  chipsContainer: {
    marginLeft: -16,
    marginRight: -16,
  },
  chipsList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
  },
  chipActive: {
    backgroundColor: Colors.sparkBlue,
    borderColor: Colors.sparkBlueDark,
  },
  chipInactive: {
    backgroundColor: Colors.paperWhite,
    borderColor: Colors.borderLight,
  },
  chipText: {
    ...Typography.caption,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
  },
  chipTextActive: {
    color: Colors.paperWhite,
  },
  scrollList: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingTop: 16,
  },
  relativeListWrapper: {
    position: 'relative',
  },
  cardWrapper: {
    marginBottom: 12,
  },
  draggingCardWrapper: {
    opacity: 0.15,
  },
  placeholderCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 94,
    zIndex: 99,
  },
  placeholderInner: {
    flex: 1,
    backgroundColor: 'rgba(88, 204, 2, 0.12)',
    borderWidth: 2,
    borderColor: Colors.eagerGreen,
    borderStyle: 'dashed',
    borderRadius: Radius.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    ...Typography.caption,
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    ...Typography.titleMedium,
    fontSize: 18,
    color: Colors.charcoal,
    marginBottom: 6,
  },
  emptySubtext: {
    ...Typography.body,
    fontSize: 14,
    color: Colors.pencilGray,
    textAlign: 'center',
    lineHeight: 20,
  },
  fabBtn: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.eagerGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopColor: Colors.eagerGreenDark,
    borderLeftColor: Colors.eagerGreenDark,
    borderRightColor: Colors.eagerGreenDark,
    borderBottomColor: Colors.eagerGreenDark,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    shadowColor: Colors.eagerGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  fabBtnUnpressed: {
    borderBottomWidth: 4,
    transform: [{ translateY: 0 }],
  },
  fabBtnPressed: {
    borderBottomWidth: 1,
    transform: [{ translateY: 3 }],
  },
});
