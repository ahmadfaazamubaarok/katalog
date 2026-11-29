import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCatalogStore } from '../stores/catalogStore';
import { useSettingsStore } from '../stores/settingsStore';

export default function RootLayout() {
  const { loadProducts, loadCategories } = useCatalogStore();
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadSettings();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#ffffff' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
