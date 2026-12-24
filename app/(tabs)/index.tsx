import { useRouter } from 'expo-router';
import { ChevronRight, Plus, ScanLine, Users } from 'lucide-react-native';
import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { MemberAvatar } from '../../src/components/MemberAvatar';
import { useSplitMateStore } from '../../src/store/useSplitMateStore';
import { COLORS } from '../../src/theme/colors';
import {
  calculateMemberBalances,
  optimizeDebts,
} from '../../src/utils/debtOptimizer';
import { formatVND } from '../../src/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const groups = useSplitMateStore((s) => s.groups);
  const expenses = useSplitMateStore((s) => s.expenses);
  const settlements = useSplitMateStore((s) => s.settlements);

  const totalSpentAll = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <View style={styles.container}>
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Card style={styles.heroCard}>
              <Text style={styles.heroLabel}>Tổng chi tiêu đang theo dõi</Text>
              <Text style={styles.heroAmount}>{formatVND(totalSpentAll)}</Text>
              <Text style={styles.heroSub}>
                {groups.length} nhóm · {expenses.length} khoản chi
              </Text>
              <View style={styles.heroActions}>
                <Button
                  title="Tạo nhóm"
                  onPress={() => router.push('/group/create')}
                  icon={<Plus size={16} color="#FFFFFF" />}
                  style={styles.heroBtn}
                />
                <Button
                  title="Quét hóa đơn"
                  variant="secondary"
                  onPress={() => router.push('/scan')}
                  icon={<ScanLine size={16} color={COLORS.primary} />}
                  style={styles.heroBtn}
                />
              </View>
            </Card>
            <Text style={styles.sectionTitle}>Danh sách nhóm</Text>
          </View>
        }
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Users size={36} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Chưa có nhóm nào</Text>
            <Text style={styles.emptySub}>
              Tạo nhóm mới để bắt đầu chia tiền cùng bạn bè.
            </Text>
          </Card>
        }
        renderItem={({ item }) => {
          const groupExpenses = expenses.filter((e) => e.groupId === item.id);
          const groupTotal = groupExpenses.reduce((s, e) => s + e.amount, 0);
          const balances = calculateMemberBalances(
            item,
            groupExpenses,
            settlements
          );
          const pendingTransfers = optimizeDebts(balances);

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(`/group/${item.id}`)}
            >
              <Card style={styles.groupCard}>
                <View style={styles.groupTop}>
                  <View style={styles.groupInfo}>
                    <Text style={styles.groupName}>{item.name}</Text>
                    {item.description ? (
                      <Text style={styles.groupDesc} numberOfLines={1}>
                        {item.description}
                      </Text>
                    ) : null}
                  </View>
                  <ChevronRight size={20} color={COLORS.textMuted} />
                </View>

                <View style={styles.avatarRow}>
                  {item.members.slice(0, 5).map((m) => (
                    <MemberAvatar
                      key={m.id}
                      name={m.name}
                      color={m.color}
                      size={28}
                    />
                  ))}
                  {item.members.length > 5 ? (
                    <Text style={styles.moreMembers}>
                      +{item.members.length - 5}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.groupFooter}>
                  <Text style={styles.groupTotal}>
                    Tổng chi: <Text style={styles.bold}>{formatVND(groupTotal)}</Text>
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      pendingTransfers.length === 0
                        ? styles.settledPill
                        : styles.pendingPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        pendingTransfers.length === 0
                          ? styles.settledText
                          : styles.pendingText,
                      ]}
                    >
                      {pendingTransfers.length === 0
                        ? 'Đã cân bằng'
                        : `${pendingTransfers.length} giao dịch cần trả`}
                    </Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  headerBlock: {
    gap: 16,
    marginBottom: 4,
  },
  heroCard: {
    gap: 6,
  },
  heroLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  heroAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  heroSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  heroBtn: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  groupCard: {
    gap: 12,
  },
  groupTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupInfo: {
    flex: 1,
    gap: 2,
  },
  groupName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  groupDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moreMembers: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  groupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupTotal: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  settledPill: {
    backgroundColor: COLORS.successLight,
  },
  pendingPill: {
    backgroundColor: COLORS.warningLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  settledText: {
    color: '#065F46',
  },
  pendingText: {
    color: '#92400E',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
