import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { COLORS } from '../src/theme/colors';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="group/create"
          options={{ title: 'Tạo nhóm mới', presentation: 'modal' }}
        />
        <Stack.Screen name="group/[id]" options={{ title: 'Chi tiết nhóm' }} />
        <Stack.Screen
          name="expense/add"
          options={{ title: 'Thêm khoản chi' }}
        />
        <Stack.Screen name="scan" options={{ title: 'Quét hóa đơn (OCR)' }} />
      </Stack>
    </>
  );
}
