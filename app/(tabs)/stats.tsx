import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import {
  CategoryChart,
  CategoryStatItem,
} from '../../src/components/CategoryChart';
import { useSplitMateStore } from '../../src/store/useSplitMateStore';
import { COLORS } from '../../src/theme/colors';
import { ExpenseCategory } from '../../src/types';
import { formatVND } from '../../src/utils/format';

const CATEGORIES: ExpenseCategory[] = ['food', 'transport', 'utilities', 'other'];

export default function StatsScreen() {
  const groups = useSplitMateStore((s) => s.groups);
  const expenses = useSplitMateStore((s) => s.expenses);

  const grandTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const categoryStats: CategoryStatItem[] = useMemo(() => {
    const totals = new Map<ExpenseCategory, number>();
    for (const cat of CATEGORIES) totals.set(cat, 0);
    for (const exp of expenses) {
      totals.set(exp.category, (totals.get(exp.category) ?? 0) + exp.amount);
    }
    return CATEGORIES.map((category) => ({
      category,
      total: totals.get(category) ?? 0,
    })).sort((a, b) => b.total - a.total);
  }, [expenses]);

  const groupStats = useMemo(() => {
    return groups.map((group) => {
      const groupExpenses = expenses.filter((e) => e.groupId === group.id);
      const total = groupExpenses.reduce((sum, e) => sum + e.amount, 0);
      return {
        id: group.id,
        name: group.name,
        count: groupExpenses.length,
        total,
      };
    });
  }, [groups, expenses]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Card style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Tổng chi tiêu tích lũy</Text>
        <Text style={styles.summaryValue}>{formatVND(grandTotal)}</Text>
        <Text style={styles.summarySub}>
          Trên {groups.length} nhóm và {expenses.length} hóa đơn
        </Text>
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Chi tiêu theo danh mục</Text>
        <CategoryChart items={categoryStats} grandTotal={grandTotal} />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Tổng chi tiêu theo nhóm</Text>
        {groupStats.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có dữ liệu nhóm.</Text>
        ) : (
          groupStats.map((item) => (
            <View key={item.id} style={styles.groupRow}>
              <View>
                <Text style={styles.groupName}>{item.name}</Text>
                <Text style={styles.groupCount}>{item.count} khoản chi</Text>
              </View>
              <Text style={styles.groupTotal}>{formatVND(item.total)}</Text>
            </View>
          ))
        )}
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
  summaryCard: {
    gap: 4,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
  },
  summarySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  sectionCard: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  groupName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  groupCount: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  groupTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
});
