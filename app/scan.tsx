import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Camera, Image as ImageIcon, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { useSplitMateStore } from '../src/store/useSplitMateStore';
import { COLORS } from '../src/theme/colors';
import { ParsedReceipt } from '../src/types';
import { formatVND } from '../src/utils/format';
import { extractReceiptFromImage } from '../src/utils/receiptParser';

export default function ScanReceiptScreen() {
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const router = useRouter();
  const ocrMockMode = useSplitMateStore((s) => s.ocrMockMode);

  const [imageUri, setImageUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);
  const [scenarioIdx, setScenarioIdx] = useState(0);

  const runOcr = async (uri?: string, nextScenario?: number) => {
    setLoading(true);
    try {
      const result = await extractReceiptFromImage(uri, nextScenario);
      setParsed(result);
    } catch {
      Alert.alert('Lỗi OCR', 'Không thể trích xuất dữ liệu từ hóa đơn.');
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Thiếu quyền truy cập',
        'Cần cấp quyền thư viện ảnh để chọn hóa đơn.'
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!res.canceled && res.assets[0]) {
      const uri = res.assets[0].uri;
      setImageUri(uri);
      await runOcr(uri, scenarioIdx);
    }
  };

  const handleTakePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Thiếu quyền camera',
        'Cần cấp quyền camera để chụp ảnh hóa đơn.'
      );
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!res.canceled && res.assets[0]) {
      const uri = res.assets[0].uri;
      setImageUri(uri);
      await runOcr(uri, scenarioIdx);
    }
  };

  const handleMockDemo = async () => {
    const next = (scenarioIdx + 1) % 3;
    setScenarioIdx(next);
    await runOcr(imageUri, next);
  };

  const handleUseResult = () => {
    if (!parsed) return;
    router.push({
      pathname: '/expense/add',
      params: {
        groupId,
        prefillTitle: parsed.merchant || 'Hóa đơn quét OCR',
        prefillAmount: String(parsed.totalAmount),
        prefillDate: parsed.date,
        receiptUri: imageUri,
      },
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={styles.title}>Quét & trích xuất hóa đơn</Text>
        <Text style={styles.subtitle}>
          {ocrMockMode
            ? 'Đang bật chế độ mô phỏng OCR để demo nhanh trên mọi thiết bị.'
            : 'Đang dùng adapter OCR API (cần cấu hình EXPO_PUBLIC_OCR_API_KEY).'}
        </Text>

        <View style={styles.buttonGrid}>
          <Button
            title="Chụp ảnh"
            onPress={handleTakePhoto}
            icon={<Camera size={16} color="#FFFFFF" />}
            style={styles.flexBtn}
          />
          <Button
            title="Chọn ảnh"
            variant="secondary"
            onPress={handlePickImage}
            icon={<ImageIcon size={16} color={COLORS.primary} />}
            style={styles.flexBtn}
          />
        </View>

        <Button
          title="Chạy hóa đơn mẫu (Demo OCR)"
          variant="outline"
          loading={loading}
          onPress={handleMockDemo}
          icon={<Sparkles size={16} color={COLORS.primary} />}
        />

        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.preview}
            resizeMode="cover"
          />
        ) : null}
      </Card>

      {parsed ? (
        <Card style={styles.card}>
          <View style={styles.resultHeader}>
            <Text style={styles.title}>Kết quả trích xuất</Text>
            <Text style={styles.badge}>
              {parsed.isMock ? 'Mock OCR' : 'Live OCR'}
            </Text>
          </View>

          <Text style={styles.metaLine}>
            Cửa hàng: <Text style={styles.bold}>{parsed.merchant ?? 'Không rõ'}</Text>
          </Text>
          <Text style={styles.metaLine}>
            Ngày: <Text style={styles.bold}>{parsed.date}</Text>
          </Text>
          <Text style={styles.total}>
            Tổng tiền: {formatVND(parsed.totalAmount)}
          </Text>

          {parsed.items.length > 0 ? (
            <View style={styles.itemsBox}>
              <Text style={styles.itemsHeading}>Chi tiết món:</Text>
              {parsed.items.map((item, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <Text style={styles.itemName}>
                    {item.name} (x{item.quantity})
                  </Text>
                  <Text style={styles.itemPrice}>{formatVND(item.price)}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Button
            title="Dùng số liệu này để tạo khoản chi"
            onPress={handleUseResult}
          />
        </Card>
      ) : null}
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
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  buttonGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  metaLine: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  total: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  itemsBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  itemsHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 13,
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
});
