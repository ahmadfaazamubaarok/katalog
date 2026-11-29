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
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useSettingsStore, PRESET_CURRENCIES } from '../../stores/settingsStore';
import { useCatalogStore } from '../../stores/catalogStore';
import { SlideBottomSheet } from '../../components/SlideBottomSheet';
import { FloatingInput } from '../../components/FloatingInput';
import { DuolingoButton } from '../../components/DuolingoButton';
import { formatPriceWithCurrency } from '../../services/shareService';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { currencyCode, currencySymbol, setCurrency } = useSettingsStore();
  const { exportBackup, importBackup, loadProducts } = useCatalogStore();

  // Modal states
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const [isCustomCurrencyOpen, setIsCustomCurrencyOpen] = useState(false);
  const [customSymbol, setCustomSymbol] = useState('');
  const [customCode, setCustomCode] = useState('');

  // Backup modal state
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  const handleSelectPreset = async (code: string, symbol: string) => {
    await setCurrency(code, symbol);
    setIsCurrencyModalOpen(false);
  };

  const handleSaveCustomCurrency = async () => {
    const sym = customSymbol.trim();
    const cod = customCode.trim().toUpperCase();

    if (!sym) {
      Alert.alert('Simbol Kosong', 'Silakan masukkan simbol mata uang (e.g. £, Kr, Rp, $).');
      return;
    }

    await setCurrency(cod || sym, sym);
    setIsCustomCurrencyOpen(false);
    setIsCurrencyModalOpen(false);
    setCustomSymbol('');
    setCustomCode('');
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
        <Text style={styles.subtitle}>Preferensi & Data Aplikasi</Text>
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
            <View>
              <Text style={styles.cardItemTitle}>Mata Uang Aplikasi</Text>
              <Text style={styles.cardItemValue}>
                {currencyCode} ({currencySymbol}) • Contoh: {formatPriceWithCurrency(150000)}
              </Text>
            </View>
          </View>
          <ChevronRight size={20} color={Colors.pencilGray} />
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
              <View>
                <Text style={styles.cardItemTitle}>Salin Cadangan JSON</Text>
                <Text style={styles.cardItemDesc}>
                  Ekspor semua produk & kategori ke clipboard
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color={Colors.pencilGray} />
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
              <View>
                <Text style={styles.cardItemTitle}>Pulihkan dari Cadangan</Text>
                <Text style={styles.cardItemDesc}>
                  Impor data produk dari teks JSON
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color={Colors.pencilGray} />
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
              <View>
                <Text style={styles.cardItemTitle}>Versi Aplikasi</Text>
                <Text style={styles.cardItemDesc}>Katalog v1.1.0 (Produksi)</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={[styles.cardItem, styles.groupItemBottom]}>
            <View style={styles.cardItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(88, 204, 2, 0.12)' }]}>
                <ShieldCheck size={20} color={Colors.eagerGreen} />
              </View>
              <View>
                <Text style={styles.cardItemTitle}>Penyimpanan Lokal Mandiri</Text>
                <Text style={styles.cardItemDesc}>
                  Semua gambar & data tersimpan aman di perangkat Anda
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* MODAL PILIH MATA UANG */}
      <SlideBottomSheet
        visible={isCurrencyModalOpen}
        title="Pilih Mata Uang"
        onClose={() => setIsCurrencyModalOpen(false)}
        maxHeight="85%"
      >
        <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
          {PRESET_CURRENCIES.map((preset) => {
            const isSelected = currencyCode === preset.code;
            return (
              <TouchableOpacity
                key={preset.code}
                style={[
                  styles.currencyRow,
                  isSelected ? styles.currencyRowSelected : styles.currencyRowUnselected,
                ]}
                onPress={() => handleSelectPreset(preset.code, preset.symbol)}
                activeOpacity={0.7}
              >
                <View style={styles.currencyRowLeft}>
                  <View style={styles.currencySymbolBadge}>
                    <Text style={styles.currencySymbolBadgeText}>{preset.symbol}</Text>
                  </View>
                  <View>
                    <Text style={styles.currencyRowName}>{preset.label}</Text>
                    <Text style={styles.currencyRowSub}>Kode: {preset.code}</Text>
                  </View>
                </View>

                {isSelected ? (
                  <View style={styles.checkCircle}>
                    <Check size={16} color={Colors.paperWhite} strokeWidth={3} />
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}

          {/* Tombol Kustom Mata Uang */}
          <View style={{ marginTop: 8 }}>
            <DuolingoButton
              variant="secondary"
              title="Gunakan Simbol Lain / Kustom..."
              icon={<Plus size={18} color={Colors.charcoal} strokeWidth={2.5} />}
              onPress={() => setIsCustomCurrencyOpen(true)}
            />
          </View>
        </ScrollView>
      </SlideBottomSheet>

      {/* MODAL KUSTOM MATA UANG */}
      <SlideBottomSheet
        visible={isCustomCurrencyOpen}
        title="Kustom Mata Uang"
        onClose={() => setIsCustomCurrencyOpen(false)}
      >
        <View style={styles.customModalContent}>
          <FloatingInput
            label="SIMBOL MATA UANG *"
            value={customSymbol}
            onChangeText={setCustomSymbol}
            placeholder="e.g. £, Kr, ৳, S/."
            autoFocus
          />

          <View style={{ marginTop: 12 }}>
            <FloatingInput
              label="KODE MATA UANG (OPSIONAL)"
              value={customCode}
              onChangeText={setCustomCode}
              placeholder="e.g. GBP, SEK, BDT"
              autoCapitalize="characters"
            />
          </View>

          <View style={{ marginTop: 20 }}>
            <DuolingoButton
              variant="primary"
              title="Terapkan Mata Uang"
              onPress={handleSaveCustomCurrency}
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
    marginBottom: 2,
  },
  cardItemValue: {
    ...Typography.caption,
    fontSize: 13,
    color: Colors.eagerGreenDark,
    fontWeight: '700',
  },
  cardItemDesc: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.pencilGray,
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
