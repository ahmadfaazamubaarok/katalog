import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { Colors, Radius, Typography } from '../constants/theme';
import { Product } from '../types';
import { SlideBottomSheet } from './SlideBottomSheet';
import { DuolingoButton } from './DuolingoButton';

interface DeleteConfirmModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onConfirmDelete: () => Promise<void>;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  visible,
  product,
  onClose,
  onConfirmDelete,
}) => {
  if (!product) return null;

  return (
    <SlideBottomSheet
      visible={visible}
      title="Konfirmasi Hapus"
      onClose={onClose}
      maxHeight="50%"
    >
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Trash2 size={28} color={Colors.danger} />
        </View>

        <Text style={styles.title}>Hapus Produk Ini?</Text>
        <Text style={styles.message}>
          Apakah Anda yakin ingin menghapus <Text style={styles.boldName}>{product.name}</Text>? Seluruh data dan gambar sampel yang tersimpan di perangkat akan dihapus permanen.
        </Text>

        <View style={styles.buttonStack}>
          <DuolingoButton
            variant="danger"
            title="Ya, Hapus Produk"
            onPress={async () => {
              await onConfirmDelete();
              onClose();
            }}
            height={48}
            style={{ width: '100%', marginBottom: 10 }}
          />

          <DuolingoButton
            variant="surface"
            title="Batal"
            onPress={onClose}
            height={48}
            style={{ width: '100%' }}
          />
        </View>
      </View>
    </SlideBottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    alignItems: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
    backgroundColor: '#ffebeb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    ...Typography.headline,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    ...Typography.body,
    fontSize: 15,
    color: Colors.pencilGray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  boldName: {
    color: Colors.nightInk,
    fontWeight: '700',
  },
  buttonStack: {
    width: '100%',
    marginTop: 6,
  },
});
