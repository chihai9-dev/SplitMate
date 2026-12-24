import { ArrowRight, QrCode } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { DebtTransaction } from '../types';
import { formatVND } from '../utils/format';
import { Card } from './Card';
import { MemberAvatar } from './MemberAvatar';

interface DebtSummaryCardProps {
  transaction: DebtTransaction;
  onPayWithVietQR: (tx: DebtTransaction) => void;
}

export function DebtSummaryCard({
  transaction,
  onPayWithVietQR,
}: DebtSummaryCardProps) {
  const { from, to, amount } = transaction;

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.parties}>
          <MemberAvatar name={from.name} color={from.color} size={32} />
          <Text style={styles.name}>{from.name}</Text>
          <ArrowRight size={16} color={COLORS.textMuted} />
          <MemberAvatar name={to.name} color={to.color} size={32} />
          <Text style={styles.name}>{to.name}</Text>
        </View>
        <Text style={styles.amount}>{formatVND(amount)}</Text>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.bankHint}>
          {to.bankInfo
            ? `Nhận qua ${to.bankInfo.bankId} · ${to.bankInfo.accountNo}`
            : 'Người nhận chưa cập nhật tài khoản ngân hàng'}
        </Text>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.qrButton}
          onPress={() => onPayWithVietQR(transaction)}
        >
          <QrCode size={15} color="#FFFFFF" />
          <Text style={styles.qrButtonText}>Trả bằng VietQR</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  parties: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.danger,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bankHint: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  qrButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
