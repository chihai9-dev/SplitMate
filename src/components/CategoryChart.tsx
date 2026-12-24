import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { ExpenseCategory } from '../types';
import { CATEGORY_META, formatVND } from '../utils/format';

export interface CategoryStatItem {
  category: ExpenseCategory;
  total: number;
}

interface CategoryChartProps {
  items: CategoryStatItem[];
  grandTotal: number;
}

export function CategoryChart({ items, grandTotal }: CategoryChartProps) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const meta = CATEGORY_META[item.category];
        const percent =
          grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0;

        return (
          <View key={item.category} style={styles.row}>
            <View style={styles.labelRow}>
              <View style={styles.leftLabel}>
                <View style={[styles.dot, { backgroundColor: meta.color }]} />
                <Text style={styles.label}>{meta.label}</Text>
              </View>
              <Text style={styles.value}>
                {formatVND(item.total)} ({percent}%)
              </Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${Math.max(percent, item.total > 0 ? 4 : 0)}%`,
                    backgroundColor: meta.color,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  row: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
