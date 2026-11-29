import React, { useEffect } from 'react';
import { Platform, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { ShoppingBag, Image as GalleryIcon, Tag, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { loadProducts, loadCategories } = useCatalogStore();
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadSettings();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.eagerGreen,
        tabBarInactiveTintColor: Colors.pencilGray,
        tabBarButton: ({ ref, style, ...restProps }: any) => (
          <Pressable
            {...restProps}
            android_ripple={{
              color: 'rgba(88, 204, 2, 0.18)',
              borderless: true,
              radius: 30,
            }}
            style={({ pressed }) => [
              style,
              pressed && Platform.OS !== 'android' && {
                backgroundColor: 'rgba(88, 204, 2, 0.12)',
                borderRadius: 20,
              },
            ]}
          />
        ),
        tabBarStyle: {
          backgroundColor: Colors.paperWhite,
          borderTopWidth: 1.5,
          borderTopColor: Colors.borderLight,
          height: 60 + Math.max(insets.bottom, 10),
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Katalog',
          tabBarIcon: ({ color, focused }) => (
            <ShoppingBag size={22} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: 'Galeri',
          tabBarIcon: ({ color, focused }) => (
            <GalleryIcon size={22} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Kategori',
          tabBarIcon: ({ color, focused }) => (
            <Tag size={22} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color, focused }) => (
            <Settings size={22} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
    </Tabs>
  );
}
