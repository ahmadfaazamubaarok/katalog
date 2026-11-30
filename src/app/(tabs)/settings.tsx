import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Coins,
  Check,
  Plus,
  Download,
  Upload,
  Info,
  ChevronRight,
  ShieldCheck,
  Edit2,
  Trash2,
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useSettingsStore } from '../../stores/settingsStore';
import { useCatalogStore } from '../../stores/catalogStore';
import { SlideBottomSheet } from '../../components/SlideBottomSheet';
import { FloatingInput } from '../../components/FloatingInput';
import { DuolingoButton } from '../../components/DuolingoButton';
import { formatPriceWithCurrency } from '../../services/shareService';
import { CurrencyOption } from '../../types';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    currencies,
    currencyCode,
    currencySymbol,
    selectCurrency,
    addCurrency,
    updateCurrency,
    deleteCurrency,
  } = useSettingsStore();
  const { exportBackup, importBackup, loadProducts } = useCatalogStore();

  // Modal states
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const [isAddCurrencyOpen, setIsAddCurrencyOpen] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<CurrencyOption | null>(null);

  // Form states for Add / Edit Currency
  const [currencySymbolInput, setCurrencySymbolInput] = useState('');
  const [currencyCodeInput, setCurrencyCodeInput] = useState('');
  const [currencyLabelInput, setCurrencyLabelInput] = useState('');

  // Backup modal state
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  const handleSelectCurrency = async (id: string) => {
    await selectCurrency(id);
  };

  const handleOpenAddCurrency = () => {
    setCurrencySymbolInput('');
    setCurrencyCodeInput('');
    setCurrencyLabelInput('');
    setIsAddCurrencyOpen(true);
  };

  const handleSaveNewCurrency = async () => {
    const sym = currencySymbolInput.trim();
    const cod = currencyCodeInput.trim().toUpperCase() || sym;
    const lab = currencyLabelInput.trim() || cod;

    if (!sym) {
      Alert.alert('Simbol Wajib Diisi', 'Silakan masukkan simbol mata uang (e.g. Rp, $, €, £, Kr).');
      return;
    }

    const created = await addCurrency({ symbol: sym, code: cod, label: lab });
    if (created) {
      setIsAddCurrencyOpen(false);
      setCurrencySymbolInput('');
      setCurrencyCodeInput('');
      setCurrencyLabelInput('');
    } else {
      Alert.alert('Gagal', 'Tidak dapat menambahkan mata uang.');
    }
  };

  const handleOpenEditCurrency = (curr: CurrencyOption) => {
    setEditingCurrency(curr);
    setCurrencySymbolInput(curr.symbol);
    setCurrencyCodeInput(curr.code);
    setCurrencyLabelInput(curr.label);
  };

  const handleSaveEditCurrency = async () => {
    if (!editingCurrency) return;
    const sym = currencySymbolInput.trim();
    const cod = currencyCodeInput.trim().toUpperCase() || sym;
    const lab = currencyLabelInput.trim() || cod;

    if (!sym) {
      Alert.alert('Simbol Wajib Diisi', 'Silakan masukkan simbol mata uang (e.g. Rp, $, €, £, Kr).');
      return;
    }

    const success = await updateCurrency(editingCurrency.id, {
      symbol: sym,
      code: cod,
      label: lab,
    });

    if (success) {
      setEditingCurrency(null);
      setCurrencySymbolInput('');
      setCurrencyCodeInput('');
      setCurrencyLabelInput('');
    } else {
      Alert.alert('Gagal', 'Tidak dapat memperbarui mata uang.');
    }
  };

  const handleDeleteCurrency = (curr: CurrencyOption) => {
    if (currencies.length <= 1) {
      Alert.alert('Peringatan', 'Minimal harus ada 1 mata uang di aplikasi.');
      return;
    }

    Alert.alert(
      'Hapus Mata Uang',
      `Yakin ingin menghapus mata uang "${curr.label} (${curr.symbol})"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteCurrency(curr.id);
            if (!success) {
              Alert.alert('Gagal', 'Minimal harus ada 1 mata uang di aplikasi.');
            }
          },
        },
      ]
    );
  };

  const handleExportBackup = async () => {
    const json = await exportBackup();
    await Clipboard.setStringAsync(json);
    Alert.alert(
      'Cadangan Berhasil Disalin',
      'Seluruh data produk & kategori Anda telah disalin ke papan klip dalam format JSON.'
    );
  };

  const handleImportBackup = async () => {
    if (!importJsonText.trim()) {
      Alert.alert('Data Kosong', 'Tempelkan teks JSON cadangan terlebih dahulu.');
      return;
    }
    const success = await importBackup(importJsonText.trim());
    if (success) {
      setIsBackupModalOpen(false);
      setImportJsonText('');
      Alert.alert('Berhasil', 'Seluruh data produk berhasil dipulihkan!');
      loadProducts();
    } else {
      Alert.alert('Gagal', 'Format data JSON tidak valid.');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <Text style={styles.title}>Pengaturan</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 70 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* SEKSI 1: PENGATURAN MATA UANG */}
        <Text style={styles.sectionHeader}>MATA UANG</Text>
        <TouchableOpacity
          style={styles.cardItem}
          activeOpacity={0.7}
          onPress={() => setIsCurrencyModalOpen(true)}
        >
          <View style={styles.cardItemLeft}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 150, 0, 0.12)' }]}>
              <Coins size={22} color={Colors.warning} />
            </View>
            <Text style={styles.cardItemTitle}>Mata Uang</Text>
          </View>
          <View style={styles.cardItemRightRow}>
            <Text style={styles.cardItemValue}>{currencyCode} ({currencySymbol})</Text>
            <ChevronRight size={18} color={Colors.pencilGray} />
          </View>
        </TouchableOpacity>

        {/* SEKSI 2: CADANGAN & PEMULIHAN DATA */}
        <Text style={styles.sectionHeader}>DATA & CADANGAN</Text>
        <View style={styles.cardGroup}>
          <TouchableOpacity
            style={[styles.cardItem, styles.groupItemTop]}
            activeOpacity={0.7}
            onPress={handleExportBackup}
          >
            <View style={styles.cardItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(88, 204, 2, 0.12)' }]}>
                <Download size={20} color={Colors.eagerGreen} />
              </View>
              <Text style={styles.cardItemTitle}>Cadangan Data (Ekspor)</Text>
            </View>
            <ChevronRight size={18} color={Colors.pencilGray} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={[styles.cardItem, styles.groupItemBottom]}
            activeOpacity={0.7}
            onPress={() => setIsBackupModalOpen(true)}
          >
            <View style={styles.cardItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(28, 176, 246, 0.12)' }]}>
                <Upload size={20} color={Colors.sparkBlue} />
              </View>
              <Text style={styles.cardItemTitle}>Pulihkan Data (Impor)</Text>
            </View>
            <ChevronRight size={18} color={Colors.pencilGray} />
          </TouchableOpacity>
        </View>

        {/* SEKSI 3: INFORMASI APLIKASI */}
        <Text style={styles.sectionHeader}>TENTANG APLIKASI</Text>
        <View style={styles.cardGroup}>
          <View style={[styles.cardItem, styles.groupItemTop]}>
            <View style={styles.cardItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(175, 175, 175, 0.15)' }]}>
                <Info size={20} color={Colors.charcoal} />
              </View>
              <Text style={styles.cardItemTitle}>Versi Aplikasi</Text>
            </View>
            <Text style={styles.badgeText}>v1.1.0</Text>
          </View>

          <View style={styles.divider} />

          <View style={[styles.cardItem, styles.groupItemBottom]}>
            <View style={styles.cardItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(88, 204, 2, 0.12)' }]}>
                <ShieldCheck size={20} color={Colors.eagerGreen} />
              </View>
              <Text style={styles.cardItemTitle}>Penyimpanan Lokal</Text>
            </View>
            <Text style={styles.badgeTextActive}>Tersimpan Mandiri</Text>
          </View>
        </View>
      </ScrollView>

      {/* MODAL KELOLA MATA UANG (FULL CRUD) */}
      <SlideBottomSheet
        visible={isCurrencyModalOpen}
        title="Kelola Mata Uang"
        onClose={() => setIsCurrencyModalOpen(false)}
        maxHeight="85%"
      >
        <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
          {currencies.map((curr) => {
            const isSelected = currencyCode === curr.code && currencySymbol === curr.symbol;
            return (
              <View
                key={curr.id}
                style={[
                  styles.currencyRow,
                  isSelected ? styles.currencyRowSelected : styles.currencyRowUnselected,
                ]}
              >
                {/* Bagian Kiri: Ketuk untuk memilih mata uang aktif */}
                <TouchableOpacity
                  style={styles.currencyRowLeft}
                  onPress={() => handleSelectCurrency(curr.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.currencySymbolBadge}>
                    <Text style={styles.currencySymbolBadgeText}>{curr.symbol}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.currencyRowName}>{curr.label}</Text>
                    <Text style={styles.currencyRowSub}>Kode: {curr.code}</Text>
                  </View>
                </TouchableOpacity>

                {/* Bagian Kanan: Status Aktif & Aksi Edit / Hapus */}
                <View style={styles.currencyRightActions}>
                  {isSelected ? (
                    <View style={styles.checkCircle}>
                      <Check size={15} color={Colors.paperWhite} strokeWidth={3} />
                    </View>
                  ) : null}

                  {/* Tombol Edit */}
                  <TouchableOpacity
                    style={styles.currencyActionIconBtn}
                    onPress={() => handleOpenEditCurrency(curr)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Edit2 size={15} color={Colors.pencilGray} />
                  </TouchableOpacity>

                  {/* Tombol Hapus */}
                  <TouchableOpacity
                    style={[styles.currencyActionIconBtn, styles.deleteCurrencyIconBtn]}
                    onPress={() => handleDeleteCurrency(curr)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2 size={15} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {/* Tombol Tambah Mata Uang Baru */}
          <View style={{ marginTop: 8 }}>
            <DuolingoButton
              variant="primary"
              title="Tambah Mata Uang Baru"
              icon={<Plus size={18} color={Colors.paperWhite} strokeWidth={2.5} />}
              onPress={handleOpenAddCurrency}
            />
          </View>
        </ScrollView>
      </SlideBottomSheet>

      {/* MODAL TAMBAH MATA UANG */}
      <SlideBottomSheet
        visible={isAddCurrencyOpen}
        title="Tambah Mata Uang"
        onClose={() => setIsAddCurrencyOpen(false)}
      >
        <View style={styles.customModalContent}>
          <FloatingInput
            label="SIMBOL MATA UANG *"
            value={currencySymbolInput}
            onChangeText={setCurrencySymbolInput}
            placeholder="e.g. Rp, $, €, £, Kr, ৳"
            autoFocus
          />

          <View style={{ marginTop: 12 }}>
            <FloatingInput
              label="KODE MATA UANG (OPSIONAL)"
              value={currencyCodeInput}
              onChangeText={setCurrencyCodeInput}
              placeholder="e.g. IDR, USD, EUR, GBP"
              autoCapitalize="characters"
            />
          </View>

          <View style={{ marginTop: 12 }}>
            <FloatingInput
              label="NAMA MATA UANG (OPSIONAL)"
              value={currencyLabelInput}
              onChangeText={setCurrencyLabelInput}
              placeholder="e.g. Rupiah Indonesia"
            />
          </View>

          <View style={{ marginTop: 20 }}>
            <DuolingoButton
              variant="primary"
              title="Simpan Mata Uang"
              onPress={handleSaveNewCurrency}
            />
          </View>
        </View>
      </SlideBottomSheet>

      {/* MODAL EDIT MATA UANG */}
      <SlideBottomSheet
        visible={editingCurrency !== null}
        title="Edit Mata Uang"
        onClose={() => setEditingCurrency(null)}
      >
        <View style={styles.customModalContent}>
          <FloatingInput
            label="SIMBOL MATA UANG *"
            value={currencySymbolInput}
            onChangeText={setCurrencySymbolInput}
            placeholder="e.g. Rp, $, €, £, Kr, ৳"
            autoFocus
          />

          <View style={{ marginTop: 12 }}>
            <FloatingInput
              label="KODE MATA UANG (OPSIONAL)"
              value={currencyCodeInput}
              onChangeText={setCurrencyCodeInput}
              placeholder="e.g. IDR, USD, EUR, GBP"
              autoCapitalize="characters"
            />
          </View>

          <View style={{ marginTop: 12 }}>
            <FloatingInput
              label="NAMA MATA UANG (OPSIONAL)"
              value={currencyLabelInput}
              onChangeText={setCurrencyLabelInput}
              placeholder="e.g. Rupiah Indonesia"
            />
          </View>

          <View style={{ marginTop: 20 }}>
            <DuolingoButton
              variant="primary"
              title="Simpan Perubahan"
              onPress={handleSaveEditCurrency}
            />
          </View>
        </View>
      </SlideBottomSheet>

      {/* MODAL IMPOR CADANGAN */}
      <SlideBottomSheet
        visible={isBackupModalOpen}
        title="Pulihkan Data Cadangan"
        onClose={() => setIsBackupModalOpen(false)}
      >
        <View style={styles.customModalContent}>
          <Text style={styles.backupHint}>
            Tempelkan teks JSON cadangan yang sebelumnya Anda salin untuk memulihkan seluruh katalog produk & kategori.
          </Text>

          <TextInput
            style={styles.backupTextInput}
            placeholder="Tempel teks JSON di sini..."
            placeholderTextColor={Colors.pencilGray}
            value={importJsonText}
            onChangeText={setImportJsonText}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <View style={{ marginTop: 16 }}>
            <DuolingoButton
              variant="primary"
              title="Pulihkan Data Sekarang"
              icon={<Upload size={18} color={Colors.paperWhite} />}
              onPress={handleImportBackup}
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
  title: {
    ...Typography.titleMedium,
    fontSize: 24,
    color: Colors.charcoal,
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  sectionHeader: {
    ...Typography.caption,
    fontSize: 12,
    fontWeight: '800',
    color: Colors.pencilGray,
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
  },
  cardItem: {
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
  cardGroup: {
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  groupItemTop: {
    borderWidth: 0,
    borderRadius: 0,
  },
  groupItemBottom: {
    borderWidth: 0,
    borderRadius: 0,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 62,
  },
  cardItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardItemTitle: {
    ...Typography.body,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  cardItemRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardItemValue: {
    ...Typography.caption,
    fontSize: 13,
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  badgeText: {
    ...Typography.caption,
    fontSize: 13,
    color: Colors.pencilGray,
    fontWeight: '700',
  },
  badgeTextActive: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: Radius.card,
    borderWidth: 1.5,
  },
  currencyRowSelected: {
    backgroundColor: '#f3faea',
    borderColor: Colors.eagerGreen,
  },
  currencyRowUnselected: {
    backgroundColor: Colors.paperWhite,
    borderColor: Colors.borderLight,
  },
  currencyRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  currencySymbolBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  currencySymbolBadgeText: {
    ...Typography.titleMedium,
    fontSize: 17,
    color: Colors.charcoal,
  },
  currencyRowName: {
    ...Typography.body,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.charcoal,
    marginBottom: 2,
  },
  currencyRowSub: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.pencilGray,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.eagerGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyActionIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteCurrencyIconBtn: {
    borderColor: '#ffd6d6',
    backgroundColor: '#fff5f5',
  },
  customModalContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 8,
  },
  backupHint: {
    ...Typography.body,
    fontSize: 13,
    color: Colors.pencilGray,
    lineHeight: 18,
    marginBottom: 14,
  },
  backupTextInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: Radius.card,
    padding: 12,
    fontSize: 13,
    color: Colors.charcoal,
    height: 120,
  },
});
