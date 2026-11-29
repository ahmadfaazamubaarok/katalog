import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tag, Plus, Edit2, Trash2, FolderCheck } from 'lucide-react-native';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useCatalogStore } from '../../stores/catalogStore';
import { SlideBottomSheet } from '../../components/SlideBottomSheet';
import { FloatingInput } from '../../components/FloatingInput';
import { DuolingoButton } from '../../components/DuolingoButton';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { categories, products, addCategory, updateCategory, deleteCategory } =
    useCatalogStore();

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [editCatName, setEditCatName] = useState('');

  // Hitung jumlah produk untuk tiap kategori
  const getProductCount = (catName: string) => {
    return products.filter((p) => p.category === catName).length;
  };

  const handleOpenAdd = () => {
    setNewCatName('');
    setIsAddModalOpen(true);
  };

  const handleSaveNew = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      Alert.alert('Nama Kosong', 'Silakan masukkan nama kategori.');
      return;
    }
    const success = await addCategory(trimmed);
    if (success) {
      setIsAddModalOpen(false);
      setNewCatName('');
    } else {
      Alert.alert('Gagal', 'Kategori tersebut sudah ada.');
    }
  };

  const handleOpenEdit = (catName: string) => {
    setEditingCategory(catName);
    setEditCatName(catName);
  };

  const handleSaveEdit = async () => {
    if (!editingCategory) return;
    const trimmed = editCatName.trim();
    if (!trimmed) {
      Alert.alert('Nama Kosong', 'Silakan masukkan nama kategori.');
      return;
    }
    const success = await updateCategory(editingCategory, trimmed);
    if (success) {
      setEditingCategory(null);
      setEditCatName('');
    } else {
      Alert.alert('Gagal', 'Kategori dengan nama tersebut sudah ada.');
    }
  };

  const handleDelete = (catName: string) => {
    const count = getProductCount(catName);
    Alert.alert(
      'Hapus Kategori',
      count > 0
        ? `Kategori "${catName}" memiliki ${count} produk. Jika dihapus, produk akan dipindahkan ke kategori "Lainnya". Yakin ingin menghapus?`
        : `Yakin ingin menghapus kategori "${catName}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteCategory(catName);
            if (!success) {
              Alert.alert('Peringatan', 'Minimal harus ada 1 kategori di aplikasi.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Kategori</Text>
            <Text style={styles.subtitle}>{categories.length} Kategori Tersedia</Text>
          </View>
          <TouchableOpacity
            style={styles.addHeaderBtn}
            onPress={handleOpenAdd}
            activeOpacity={0.8}
          >
            <Plus size={20} color={Colors.paperWhite} strokeWidth={2.8} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Daftar Kategori */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentList,
          { paddingBottom: Math.max(insets.bottom, 16) + 70 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {categories.map((cat) => {
          const count = getProductCount(cat);
          return (
            <View key={cat} style={styles.categoryCard}>
              <View style={styles.categoryInfo}>
                <View style={styles.iconCircle}>
                  <Tag size={20} color={Colors.sparkBlue} />
                </View>
                <View style={styles.categoryTexts}>
                  <Text style={styles.categoryName}>{cat}</Text>
                  <Text style={styles.categoryCount}>
                    {count} {count === 1 ? 'Produk' : 'Produk'}
                  </Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleOpenEdit(cat)}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Edit2 size={18} color={Colors.pencilGray} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, styles.deleteActionBtn]}
                  onPress={() => handleDelete(cat)}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Trash2 size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Tombol Tambah Kategori Baru di Bawah List */}
        <View style={styles.bottomAddContainer}>
          <DuolingoButton
            variant="secondary"
            title="Tambah Kategori Baru"
            icon={<Plus size={18} color={Colors.charcoal} strokeWidth={2.5} />}
            onPress={handleOpenAdd}
          />
        </View>
      </ScrollView>

      {/* Modal Tambah Kategori */}
      <SlideBottomSheet
        visible={isAddModalOpen}
        title="Kategori Baru"
        onClose={() => setIsAddModalOpen(false)}
      >
        <View style={styles.modalContent}>
          <FloatingInput
            label="NAMA KATEGORI *"
            value={newCatName}
            onChangeText={setNewCatName}
            placeholder="e.g. Kosmetik, Hijab, Sepatu"
            autoFocus
          />
          <View style={{ marginTop: 16 }}>
            <DuolingoButton
              variant="primary"
              title="Simpan Kategori"
              icon={<FolderCheck size={20} color={Colors.paperWhite} />}
              onPress={handleSaveNew}
            />
          </View>
        </View>
      </SlideBottomSheet>

      {/* Modal Edit Kategori */}
      <SlideBottomSheet
        visible={!!editingCategory}
        title="Ubah Nama Kategori"
        onClose={() => setEditingCategory(null)}
      >
        <View style={styles.modalContent}>
          <FloatingInput
            label="NAMA KATEGORI *"
            value={editCatName}
            onChangeText={setEditCatName}
            placeholder="Nama kategori baru"
            autoFocus
          />
          <View style={{ marginTop: 16 }}>
            <DuolingoButton
              variant="primary"
              title="Perbarui Kategori"
              icon={<FolderCheck size={20} color={Colors.paperWhite} />}
              onPress={handleSaveEdit}
            />
          </View>
        </View>
      </SlideBottomSheet>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.eagerGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.eagerGreenDark,
    borderBottomWidth: 3,
  },
  scrollView: {
    flex: 1,
  },
  contentList: {
    padding: 16,
    gap: 12,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  categoryTexts: {
    flex: 1,
  },
  categoryName: {
    ...Typography.body,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 2,
  },
  categoryCount: {
    ...Typography.caption,
    fontSize: 13,
    color: Colors.pencilGray,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteActionBtn: {
    backgroundColor: '#fff0f0',
    borderColor: '#ffd0d0',
  },
  bottomAddContainer: {
    marginTop: 8,
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
  },
});
