import { Trash2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { Expense, Member } from '../types';
import {
  CATEGORY_META,
  formatShortDate,
  formatVND,
} from '../utils/format';

interface ExpenseItemProps {
  expense: Expense;
  members: Member[];
  onDelete?: (expenseId: string) => void;
}

export function ExpenseItem({ expense, members, onDelete }: ExpenseItemProps) {
  const payer = members.find((m) => m.id === expense.paidBy);
  const meta = CATEGORY_META[expense.category] ?? CATEGORY_META.other;

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={[styles.badge, { backgroundColor: meta.bgColor }]}>
          <Text style={[styles.badgeText, { color: meta.color }]}>
            {meta.label}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.subtitle}>
          {payer ? payer.name : 'Thành viên'} đã trả · {formatShortDate(expense.date)}
          {expense.splitMode === 'custom' ? ' · Chia tùy chỉnh' : ''}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{formatVND(expense.amount)}</Text>
        {onDelete ? (
          <TouchableOpacity
            onPress={() => onDelete(expense.id)}
            hitSlop={8}
            style={styles.deleteBtn}
          >
            <Trash2 size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    gap: 6,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  deleteBtn: {
    padding: 4,
  },
});
