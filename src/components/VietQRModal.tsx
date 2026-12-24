import { CheckCircle2, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { DebtTransaction } from '../types';
import { formatVND, removeVietnameseDiacritics } from '../utils/format';
import { buildVietQRUrl } from '../utils/vietqr';
import { Button } from './Button';

interface VietQRModalProps {
  visible: boolean;
  transaction: DebtTransaction | null;
  groupName: string;
  onClose: () => void;
  onMarkPaid: (tx: DebtTransaction) => void;
}

export function VietQRModal({
  visible,
  transaction,
  groupName,
  onClose,
  onMarkPaid,
}: VietQRModalProps) {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const transferNote = useMemo(() => {
    if (!transaction) return '';
    return removeVietnameseDiacritics(
      `SplitMate ${transaction.from.name} tra tien ${groupName}`
    ).slice(0, 50);
  }, [transaction, groupName]);

  const qrUrl = useMemo(() => {
    if (!transaction?.to.bankInfo) return null;
    return buildVietQRUrl({
      bankId: transaction.to.bankInfo.bankId,
      accountNo: transaction.to.bankInfo.accountNo,
      amount: transaction.amount,
      description: transferNote,
      accountName: transaction.to.bankInfo.accountName,
      template: 'compact2',
    });
  }, [transaction, transferNote]);

  if (!transaction) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Thanh toán VietQR</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.summary}>
            {transaction.from.name} → {transaction.to.name}
          </Text>
          <Text style={styles.amount}>{formatVND(transaction.amount)}</Text>

          {qrUrl ? (
            <View style={styles.qrWrapper}>
              {imageLoading && !imageError ? (
                <ActivityIndicator
                  size="large"
                  color={COLORS.primary}
                  style={styles.loader}
                />
              ) : null}
              {imageError ? (
                <View style={styles.fallbackBox}>
                  <Text style={styles.fallbackTitle}>
                    Không tải được ảnh QR (offline)
                  </Text>
                  <Text style={styles.fallbackText}>
                    Ngân hàng: {transaction.to.bankInfo?.bankId}
                  </Text>
                  <Text style={styles.fallbackText}>
                    STK: {transaction.to.bankInfo?.accountNo}
                  </Text>
                  <Text style={styles.fallbackText}>
                    Chủ TK: {transaction.to.bankInfo?.accountName}
                  </Text>
                </View>
              ) : (
                <Image
                  source={{ uri: qrUrl }}
                  style={styles.qrImage}
                  resizeMode="contain"
                  onLoadStart={() => {
                    setImageLoading(true);
                    setImageError(false);
                  }}
                  onLoadEnd={() => setImageLoading(false)}
                  onError={() => {
                    setImageLoading(false);
                    setImageError(true);
                  }}
                />
              )}
            </View>
          ) : (
            <View style={styles.fallbackBox}>
              <Text style={styles.fallbackTitle}>
                {transaction.to.name} chưa có thông tin ngân hàng
              </Text>
              <Text style={styles.fallbackText}>
                Vào chi tiết nhóm để cập nhật mã ngân hàng và số tài khoản, hoặc
                đánh dấu đã trả tiền mặt bên dưới.
              </Text>
            </View>
          )}

          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>Nội dung chuyển khoản</Text>
            <Text style={styles.noteValue}>{transferNote}</Text>
          </View>

          <View style={styles.actions}>
            <Button
              title="Đánh dấu đã trả"
              onPress={() => onMarkPaid(transaction)}
              icon={<CheckCircle2 size={18} color="#FFFFFF" />}
              style={styles.payBtn}
            />
            <Button title="Đóng" variant="outline" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  summary: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  amount: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  qrWrapper: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  loader: {
    position: 'absolute',
  },
  qrImage: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  fallbackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  fallbackText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  noteBox: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    gap: 2,
  },
  noteLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  noteValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
  payBtn: {
    backgroundColor: COLORS.success,
  },
});
