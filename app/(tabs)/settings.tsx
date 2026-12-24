import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { useSplitMateStore } from '../../src/store/useSplitMateStore';
import { COLORS } from '../../src/theme/colors';

export default function SettingsScreen() {
  const ocrMockMode = useSplitMateStore((s) => s.ocrMockMode);
  const setOcrMockMode = useSplitMateStore((s) => s.setOcrMockMode);
  const resetDemoData = useSplitMateStore((s) => s.resetDemoData);

  const handleReset = () => {
    Alert.alert(
      'Khôi phục dữ liệu mẫu',
      'Thao tác này sẽ đưa danh sách nhóm và chi tiêu về trạng thái demo ban đầu.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Khôi phục',
          style: 'destructive',
          onPress: () => {
            resetDemoData();
            Alert.alert('Hoàn tất', 'Đã khôi phục dữ liệu mẫu.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Cấu hình OCR Hóa đơn</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>Chế độ mô phỏng OCR (Demo)</Text>
            <Text style={styles.hint}>
              Trả về dữ liệu hóa đơn mẫu tiếng Việt khi chưa gắn API key thật.
            </Text>
          </View>
          <Switch
            value={ocrMockMode}
            onValueChange={setOcrMockMode}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Dữ liệu cục bộ (AsyncStorage)</Text>
        <Text style={styles.hint}>
          Toàn bộ nhóm, thành viên, khoản chi và lịch sử thanh toán được lưu
          trực tiếp trên thiết bị.
        </Text>
        <Button
          title="Khôi phục dữ liệu mẫu"
          variant="outline"
          onPress={handleReset}
          icon={<RotateCcw size={16} color={COLORS.text} />}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Về SplitMate</Text>
        <Text style={styles.hint}>
          Phiên bản MVP 1.0.0 · Expo Router + Zustand + VietQR + Min-Cash-Flow.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  card: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  hint: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
