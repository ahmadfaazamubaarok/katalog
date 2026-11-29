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
  Alert,
} from 'react-native';
import { Search, Plus, ShoppingBag, Download, Upload } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../constants/theme';
import { useCatalogStore } from '../stores/catalogStore';
import { Product, DEFAULT_CATEGORIES } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductFormModal } from '../components/ProductFormModal';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { SlideBottomSheet } from '../components/SlideBottomSheet';
import { DuolingoButton } from '../components/DuolingoButton';
import {
  shareProductToWhatsApp,
  shareProductImageOrMedia,
} from '../services/shareService';

const CARD_SLOT = 106; // Tinggi ProductCard (94) + marginBottom (12)

export default function CatalogHomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    products,
    loadProducts,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    reorderProducts,
    exportBackup,
    importBackup,
  } = useCatalogStore();

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [importText, setImportText] = useState('');

  // Reorder Drag & Drop states
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const draggingIndexRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const placeholderAnim = useRef(new Animated.Value(0)).current;
  const shiftAnims = useRef<Animated.Value[]>([]).current;

  useEffect(() => {
    loadProducts();
  }, []);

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

  // Pastikan shift animation value tersedia untuk setiap baris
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

    let slotOffset = 0;
    if (dy > 30) {
      slotOffset = Math.max(1, Math.round((dy - 30) / CARD_SLOT) + 1);
    } else if (dy < -30) {
      slotOffset = Math.min(-1, Math.round((dy + 30) / CARD_SLOT) - 1);
    }
    const newHover = Math.max(0, Math.min(filteredProducts.length - 1, curDrag + slotOffset));

    if (newHover !== hoverIndexRef.current) {
      hoverIndexRef.current = newHover;
      setHoverIndex(newHover);

      const targetPlaceholderY = (newHover - curDrag) * CARD_SLOT;
      Animated.spring(placeholderAnim, {
        toValue: targetPlaceholderY,
        useNativeDriver: true,
        bounciness: 4,
      }).start();

      filteredProducts.forEach((_, i) => {
        if (i === curDrag) return;
        let targetShift = 0;
        if (curDrag < newHover) {
          if (i > curDrag && i <= newHover) {
            targetShift = -CARD_SLOT;
          }
        } else if (curDrag > newHover) {
          if (i >= newHover && i < curDrag) {
            targetShift = CARD_SLOT;
          }
        }
        if (shiftAnims[i]) {
          Animated.spring(shiftAnims[i], {
            toValue: targetShift,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        }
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

  const handleExport = async () => {
    const json = await exportBackup();
    await Clipboard.setStringAsync(json);
    Alert.alert(
      'Cadangan Berhasil Disalin',
      'Data cadangan JSON seluruh produk Anda telah disalin ke papan klip.'
    );
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      Alert.alert('Data Kosong', 'Tempel teks cadangan JSON terlebih dahulu.');
      return;
    }
    const success = await importBackup(importText.trim());
    if (success) {
      setIsBackupModalOpen(false);
      setImportText('');
      Alert.alert('Berhasil', 'Seluruh data produk berhasil dipulihkan.');
      loadProducts();
    } else {
      Alert.alert('Gagal', 'Format data cadangan JSON tidak valid.');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandIconBox}>
              <ShoppingBag size={22} color={Colors.eagerGreen} />
            </View>
            <View>
              <Text style={styles.brandTitle}>Katalog Saya</Text>
              <Text style={styles.brandSubtitle}>
                {products.length} Produk Tersedia
              </Text>
            </View>
          </View>

          {/* Tombol Cadangan Data */}
          <TouchableOpacity
            style={styles.backupHeaderBtn}
            onPress={() => setIsBackupModalOpen(true)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Download size={18} color={Colors.charcoal} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.pencilGray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama produk / deskripsi..."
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
            data={DEFAULT_CATEGORIES}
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
            <ShoppingBag size={48} color={Colors.fadedGray} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>Tidak ada produk ditemukan</Text>
            <Text style={styles.emptySubtext}>
              Ketuk tombol (+) di pojok kanan bawah untuk menambah produk baru ke katalog.
            </Text>
          </View>
        ) : (
          <View style={styles.relativeListWrapper}>
            {/* Bayangan Transparan saat kartu digeser (Drag & Drop Reorder) */}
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
                  <Text style={styles.placeholderText}>Lepas di sini</Text>
                </View>
              </Animated.View>
            )}

            {filteredProducts.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                index={index}
                totalItems={filteredProducts.length}
                shiftY={shiftAnims[index]}
                onDragStart={(idx) => handleDragStart(idx)}
                onDragMove={(dy) => handleDragMove(dy)}
                onDragEnd={() => handleDragEnd()}
                onPress={() => setSelectedProduct(item)}
                onEdit={() => setEditingProduct(item)}
                onDelete={() => setDeletingProduct(item)}
                onShareWhatsApp={() => shareProductToWhatsApp(item)}
                onShareOther={() => {
                  if (item.images && item.images.length > 0) {
                    shareProductImageOrMedia(item.images[item.primaryImageIndex || 0], item.name);
                  } else {
                    shareProductToWhatsApp(item);
                  }
                }}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB: Tombol Tambah Produk dengan Efek 3D Duolingo */}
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
        onEdit={() => {
          if (selectedProduct) {
            const p = selectedProduct;
            setSelectedProduct(null);
            setTimeout(() => {
              setEditingProduct(p);
            }, 100);
          }
        }}
        onDelete={() => {
          if (selectedProduct) {
            const p = selectedProduct;
            setSelectedProduct(null);
            setTimeout(() => {
              setDeletingProduct(p);
            }, 100);
          }
        }}
      />

      {/* Modal Edit Produk */}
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

      {/* Modal Konfirmasi Hapus Produk */}
      <DeleteConfirmModal
        visible={!!deletingProduct}
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirmDelete={async () => {
          if (deletingProduct) {
            await deleteProduct(deletingProduct.id);
            if (selectedProduct?.id === deletingProduct.id) {
              setSelectedProduct(null);
            }
          }
        }}
      />

      {/* Modal Cadangan & Pulihkan Data */}
      <SlideBottomSheet
        visible={isBackupModalOpen}
        title="Cadangan & Impor Data"
        onClose={() => {
          setIsBackupModalOpen(false);
          setImportText('');
        }}
        maxHeight="65%"
      >
        <View style={styles.backupContainer}>
          <Text style={styles.backupDesc}>
            Simpan data katalog Anda atau pulihkan dari cadangan JSON sebelumnya.
          </Text>

          <DuolingoButton
            variant="secondary"
            title="Salin Cadangan JSON"
            icon={<Download size={18} color={Colors.paperWhite} />}
            onPress={handleExport}
            height={48}
            style={{ marginBottom: 14 }}
          />

          <TextInput
            style={styles.backupInput}
            placeholder="Tempel teks JSON cadangan di sini untuk impor..."
            placeholderTextColor={Colors.pencilGray}
            value={importText}
            onChangeText={setImportText}
            multiline
            numberOfLines={4}
          />

          <DuolingoButton
            variant="primary"
            title="Impor Data Cadangan"
            icon={<Upload size={18} color={Colors.paperWhite} />}
            onPress={handleImport}
            height={48}
          />
        </View>
      </SlideBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  fixedHeader: {
    backgroundColor: Colors.paperWhite,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.storybookGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: Colors.eagerGreen,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  backupHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f0f2f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.button,
    paddingHorizontal: 12,
    marginHorizontal: 20,
    height: 42,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  chipsContainer: {
    marginBottom: 10,
  },
  chipsList: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  chipActive: {
    backgroundColor: '#edf7e5',
    borderColor: Colors.eagerGreen,
  },
  chipInactive: {
    backgroundColor: Colors.paperWhite,
    borderColor: Colors.border,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  chipTextActive: {
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  scrollList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  relativeListWrapper: {
    position: 'relative',
    width: '100%',
  },
  placeholderCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 94,
    zIndex: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderInner: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.card,
    borderWidth: 2,
    borderColor: Colors.eagerGreen,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(88, 204, 2, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.eagerGreenDark,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    ...Typography.headline,
    fontSize: 18,
    color: Colors.charcoal,
    marginTop: 14,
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
  backupContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  backupDesc: {
    fontSize: 14,
    color: Colors.pencilGray,
    lineHeight: 20,
    marginBottom: 14,
  },
  backupInput: {
    backgroundColor: '#f7f9fa',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.button,
    padding: 12,
    fontSize: 13,
    color: Colors.charcoal,
    height: 90,
    textAlignVertical: 'top',
    marginBottom: 14,
  },
});
