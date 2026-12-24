import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { useSplitMateStore } from '../../src/store/useSplitMateStore';
import { COLORS } from '../../src/theme/colors';
import { ExpenseCategory, SplitMode } from '../../src/types';
import { CATEGORY_META, formatVND } from '../../src/utils/format';

const CATEGORIES: ExpenseCategory[] = ['food', 'transport', 'utilities', 'other'];

export default function AddExpenseScreen() {
  const params = useLocalSearchParams<{
    groupId?: string;
    prefillTitle?: string;
    prefillAmount?: string;
    prefillDate?: string;
    receiptUri?: string;
  }>();
  const router = useRouter();

  const groups = useSplitMateStore((s) => s.groups);
  const addExpense = useSplitMateStore((s) => s.addExpense);

  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    params.groupId || groups[0]?.id || ''
  );

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? groups[0],
    [groups, selectedGroupId]
  );

  const [title, setTitle] = useState(params.prefillTitle || '');
  const [amountText, setAmountText] = useState(params.prefillAmount || '');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [paidBy, setPaidBy] = useState<string>(
    activeGroup?.members[0]?.id ?? ''
  );
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!activeGroup) return;
    if (!activeGroup.members.some((m) => m.id === paidBy)) {
      setPaidBy(activeGroup.members[0]?.id ?? '');
    }
    const initial: Record<string, string> = {};
    for (const m of activeGroup.members) {
      initial[m.id] = customSplits[m.id] ?? '';
    }
    setCustomSplits(initial);
  }, [activeGroup?.id]);

  if (!activeGroup) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>Hãy tạo ít nhất một nhóm trước.</Text>
        <Button
          title="Tạo nhóm"
          onPress={() => router.replace('/group/create')}
        />
      </View>
    );
  }

  const parsedAmount = Number.parseInt(amountText.replace(/[^\d]/g, ''), 10) || 0;
  const equalShare =
    activeGroup.members.length > 0
      ? Math.round(parsedAmount / activeGroup.members.length)
      : 0;

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Thiếu tiêu đề', 'Vui lòng nhập tên khoản chi.');
      return;
    }
    if (parsedAmount <= 0) {
      Alert.alert('Số tiền không hợp lệ', 'Vui lòng nhập số tiền lớn hơn 0.');
      return;
    }

    let finalSplits = activeGroup.members.map((m) => ({
      memberId: m.id,
      amount: equalShare,
    }));

    if (splitMode === 'equal' && activeGroup.members.length > 0) {
      const base = Math.floor(parsedAmount / activeGroup.members.length);
      const remainder = parsedAmount - base * activeGroup.members.length;
      finalSplits = activeGroup.members.map((m, idx) => ({
        memberId: m.id,
        amount: idx === 0 ? base + remainder : base,
      }));
    } else if (splitMode === 'custom') {
      finalSplits = activeGroup.members.map((m) => ({
        memberId: m.id,
        amount:
          Number.parseInt((customSplits[m.id] || '0').replace(/[^\d]/g, ''), 10) ||
          0,
      }));
      const customSum = finalSplits.reduce((sum, s) => sum + s.amount, 0);
      if (Math.abs(customSum - parsedAmount) > 100) {
        Alert.alert(
          'Chưa khớp tổng tiền',
          `Tổng chia (${formatVND(customSum)}) phải bằng tổng hóa đơn (${formatVND(parsedAmount)}).`
        );
        return;
      }
    }

    addExpense({
      groupId: activeGroup.id,
      title,
      amount: parsedAmount,
      paidBy,
      splitMode,
      splits: finalSplits,
      category,
      date: params.prefillDate || new Date().toISOString(),
      receiptUri: params.receiptUri,
    });

    router.replace(`/group/${activeGroup.id}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Card style={styles.card}>
        <Text style={styles.label}>Nhóm</Text>
        <View style={styles.chipWrap}>
          {groups.map((g) => (
            <TouchableOpacity
              key={g.id}
              style={[
                styles.chip,
                g.id === activeGroup.id && styles.chipActive,
              ]}
              onPress={() => setSelectedGroupId(g.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  g.id === activeGroup.id && styles.chipTextActive,
                ]}
              >
                {g.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Tên khoản chi *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ví dụ: Cơm trưa văn phòng"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Tổng số tiền (VND) *</Text>
        <TextInput
          style={styles.input}
          placeholder="250000"
          keyboardType="number-pad"
          value={amountText}
          onChangeText={setAmountText}
        />

        <Text style={styles.label}>Danh mục</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.chipText,
                  category === cat && styles.chipTextActive,
                ]}
              >
                {CATEGORY_META[cat].label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.label}>Người trả tiền trước</Text>
        <View style={styles.chipWrap}>
          {activeGroup.members.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.chip, paidBy === m.id && styles.chipActive]}
              onPress={() => setPaidBy(m.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  paidBy === m.id && styles.chipTextActive,
                ]}
              >
                {m.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Cách chia tiền</Text>
        <View style={styles.modeRow}>
          <TouchableOpacity
            style={[
              styles.modeBtn,
              splitMode === 'equal' && styles.modeBtnActive,
            ]}
            onPress={() => setSplitMode('equal')}
          >
            <Text
              style={[
                styles.modeText,
                splitMode === 'equal' && styles.modeTextActive,
              ]}
            >
              Chia đều ({formatVND(equalShare)}/người)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modeBtn,
              splitMode === 'custom' && styles.modeBtnActive,
            ]}
            onPress={() => setSplitMode('custom')}
          >
            <Text
              style={[
                styles.modeText,
                splitMode === 'custom' && styles.modeTextActive,
              ]}
            >
              Chia tùy chỉnh
            </Text>
          </TouchableOpacity>
        </View>

        {splitMode === 'custom' ? (
          <View style={styles.customList}>
            {activeGroup.members.map((m) => (
              <View key={m.id} style={styles.customRow}>
                <Text style={styles.customName}>{m.name}</Text>
                <TextInput
                  style={[styles.input, styles.customInput]}
                  placeholder="0"
                  keyboardType="number-pad"
                  value={customSplits[m.id] ?? ''}
                  onChangeText={(val) =>
                    setCustomSplits((prev) => ({ ...prev, [m.id]: val }))
                  }
                />
              </View>
            ))}
          </View>
        ) : null}
      </Card>

      <Button title="Lưu khoản chi" onPress={handleSubmit} />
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
    paddingBottom: 32,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  card: {
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.primary,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modeTextActive: {
    color: COLORS.primary,
  },
  customList: {
    gap: 8,
    marginTop: 4,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  customName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  customInput: {
    width: 140,
    textAlign: 'right',
  },
});
