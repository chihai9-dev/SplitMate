import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  Plus,
  ScanLine,
  Trash2,
  UserPlus,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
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
import { DebtSummaryCard } from '../../src/components/DebtSummaryCard';
import { ExpenseItem } from '../../src/components/ExpenseItem';
import { MemberAvatar } from '../../src/components/MemberAvatar';
import { VietQRModal } from '../../src/components/VietQRModal';
import { useSplitMateStore } from '../../src/store/useSplitMateStore';
import { COLORS } from '../../src/theme/colors';
import { DebtTransaction } from '../../src/types';
import {
  calculateMemberBalances,
  optimizeDebts,
} from '../../src/utils/debtOptimizer';
import { formatVND } from '../../src/utils/format';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const group = useSplitMateStore((s) => s.groups.find((g) => g.id === id));
  const expenses = useSplitMateStore((s) => s.expenses);
  const settlements = useSplitMateStore((s) => s.settlements);
  const deleteExpense = useSplitMateStore((s) => s.deleteExpense);
  const addMember = useSplitMateStore((s) => s.addMember);
  const removeMember = useSplitMateStore((s) => s.removeMember);
  const recordSettlement = useSplitMateStore((s) => s.recordSettlement);
  const deleteGroup = useSplitMateStore((s) => s.deleteGroup);

  const [selectedTx, setSelectedTx] = useState<DebtTransaction | null>(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [newBankId, setNewBankId] = useState('VCB');
  const [newAccountNo, setNewAccountNo] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  const groupExpenses = useMemo(
    () => expenses.filter((e) => e.groupId === id),
    [expenses, id]
  );

  const totalSpent = useMemo(
    () => groupExpenses.reduce((sum, e) => sum + e.amount, 0),
    [groupExpenses]
  );

  const balances = useMemo(() => {
    if (!group) return [];
    return calculateMemberBalances(group, groupExpenses, settlements);
  }, [group, groupExpenses, settlements]);

  const optimizedDebts = useMemo(() => optimizeDebts(balances), [balances]);

  if (!group) {
    return (
      <View style={styles.missingContainer}>
        <Text style={styles.missingText}>Không tìm thấy nhóm.</Text>
        <Button title="Quay lại" onPress={() => router.back()} />
      </View>
    );
  }

  const handleAddMember = () => {
    if (!newMemberName.trim()) {
      Alert.alert('Thiếu tên', 'Vui lòng nhập tên thành viên.');
      return;
    }
    const bankInfo =
      newBankId.trim() && newAccountNo.trim()
        ? {
            bankId: newBankId.trim().toUpperCase(),
            accountNo: newAccountNo.trim(),
            accountName: newMemberName.trim().toUpperCase(),
          }
        : undefined;
    addMember(group.id, newMemberName.trim(), bankInfo);
    setNewMemberName('');
    setNewAccountNo('');
    setShowAddMember(false);
  };

  const handleRemoveMember = (memberId: string, memberName: string) => {
    if (group.members.length <= 2) {
      Alert.alert('Không thể xóa', 'Nhóm cần tối thiểu 2 thành viên.');
      return;
    }
    const hasRelatedExpenses = groupExpenses.some(
      (e) =>
        e.paidBy === memberId ||
        e.splits.some((s) => s.memberId === memberId && s.amount > 0)
    );
    const hasRelatedSettlements = settlements.some(
      (s) =>
        s.groupId === group.id &&
        (s.fromMemberId === memberId || s.toMemberId === memberId)
    );
    if (hasRelatedExpenses || hasRelatedSettlements) {
      Alert.alert(
        'Không thể xóa thành viên',
        `${memberName} đang có khoản chi hoặc giao dịch thanh toán trong nhóm. Vui lòng xóa các khoản liên quan trước khi xóa thành viên này.`
      );
      return;
    }
    Alert.alert('Xóa thành viên', `Xóa ${memberName} khỏi nhóm?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => removeMember(group.id, memberId),
      },
    ]);
  };

  const handleDeleteGroup = () => {
    Alert.alert('Xóa nhóm', `Xóa toàn bộ nhóm "${group.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa nhóm',
        style: 'destructive',
        onPress: () => {
          deleteGroup(group.id);
          router.replace('/');
        },
      },
    ]);
  };

  const handleMarkPaid = (tx: DebtTransaction) => {
    recordSettlement(group.id, tx.from.id, tx.to.id, tx.amount, 'vietqr');
    setSelectedTx(null);
    Alert.alert(
      'Đã ghi nhận thanh toán',
      `${tx.from.name} đã trả ${formatVND(tx.amount)} cho ${tx.to.name}.`
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.headerCard}>
        <Text style={styles.groupName}>{group.name}</Text>
        {group.description ? (
          <Text style={styles.groupDesc}>{group.description}</Text>
        ) : null}
        <Text style={styles.totalLabel}>
          Tổng chi tiêu: <Text style={styles.totalValue}>{formatVND(totalSpent)}</Text>
        </Text>

        <View style={styles.actionRow}>
          <Button
            title="Thêm khoản chi"
            onPress={() =>
              router.push({
                pathname: '/expense/add',
                params: { groupId: group.id },
              })
            }
            icon={<Plus size={16} color="#FFFFFF" />}
            style={styles.flexBtn}
          />
          <Button
            title="Quét hóa đơn"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: '/scan',
                params: { groupId: group.id },
              })
            }
            icon={<ScanLine size={16} color={COLORS.primary} />}
            style={styles.flexBtn}
          />
        </View>
      </Card>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Tối ưu công nợ ({optimizedDebts.length} giao dịch)
        </Text>
        {optimizedDebts.length === 0 ? (
          <Card style={styles.settledCard}>
            <CheckCircle2 size={24} color={COLORS.success} />
            <Text style={styles.settledText}>
              Tất cả thành viên đã cân bằng công nợ.
            </Text>
          </Card>
        ) : (
          optimizedDebts.map((tx, idx) => (
            <DebtSummaryCard
              key={`${tx.from.id}-${tx.to.id}-${idx}`}
              transaction={tx}
              onPayWithVietQR={setSelectedTx}
            />
          ))
        )}
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Số dư từng thành viên</Text>
        {balances.map((item) => {
          const isPositive = item.net >= 0;
          return (
            <View key={item.member.id} style={styles.balanceRow}>
              <View style={styles.balanceLeft}>
                <MemberAvatar
                  name={item.member.name}
                  color={item.member.color}
                  size={32}
                />
                <View>
                  <Text style={styles.memberName}>{item.member.name}</Text>
                  <Text style={styles.memberSub}>
                    Đã trả {formatVND(item.paid)} · Phần chi{' '}
                    {formatVND(item.owed)}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.netAmount,
                  isPositive ? styles.netPositive : styles.netNegative,
                ]}
              >
                {isPositive ? '+' : ''}
                {formatVND(item.net)}
              </Text>
            </View>
          );
        })}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>
          Lịch sử chi tiêu ({groupExpenses.length})
        </Text>
        {groupExpenses.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có khoản chi nào trong nhóm.</Text>
        ) : (
          groupExpenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              members={group.members}
              onDelete={(expenseId) =>
                Alert.alert('Xóa khoản chi', `Xóa "${expense.title}"?`, [
                  { text: 'Hủy', style: 'cancel' },
                  {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () => deleteExpense(expenseId),
                  },
                ])
              }
            />
          ))
        )}
      </Card>

      <Card style={styles.section}>
        <View style={styles.memberHeaderRow}>
          <Text style={styles.sectionTitle}>
            Thành viên ({group.members.length})
          </Text>
          <TouchableOpacity
            style={styles.addMemberBtn}
            onPress={() => setShowAddMember((prev) => !prev)}
          >
            <UserPlus size={15} color={COLORS.primary} />
            <Text style={styles.addMemberText}>Thêm thành viên</Text>
          </TouchableOpacity>
        </View>

        {showAddMember ? (
          <View style={styles.addMemberForm}>
            <TextInput
              style={styles.input}
              placeholder="Tên thành viên mới"
              value={newMemberName}
              onChangeText={setNewMemberName}
            />
            <View style={styles.bankRow}>
              <TextInput
                style={[styles.input, styles.bankInput]}
                placeholder="Mã NH (VCB)"
                autoCapitalize="characters"
                value={newBankId}
                onChangeText={setNewBankId}
              />
              <TextInput
                style={[styles.input, styles.accInput]}
                placeholder="Số tài khoản nhận tiền"
                keyboardType="number-pad"
                value={newAccountNo}
                onChangeText={setNewAccountNo}
              />
            </View>
            <Button title="Lưu thành viên" onPress={handleAddMember} />
          </View>
        ) : null}

        {group.members.map((member) => (
          <View key={member.id} style={styles.memberRow}>
            <View style={styles.balanceLeft}>
              <MemberAvatar name={member.name} color={member.color} size={32} />
              <View>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberSub}>
                  {member.bankInfo
                    ? `${member.bankInfo.bankId} · ${member.bankInfo.accountNo}`
                    : 'Chưa có tài khoản VietQR'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => handleRemoveMember(member.id, member.name)}
              hitSlop={8}
            >
              <Trash2 size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
      </Card>

      <Button
        title="Xóa nhóm này"
        variant="outline"
        onPress={handleDeleteGroup}
      />

      <VietQRModal
        visible={selectedTx !== null}
        transaction={selectedTx}
        groupName={group.name}
        onClose={() => setSelectedTx(null)}
        onMarkPaid={handleMarkPaid}
      />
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
  missingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  missingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  headerCard: {
    gap: 8,
  },
  groupName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  groupDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  totalValue: {
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  flexBtn: {
    flex: 1,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  settledCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  settledText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  memberSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  netAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  netPositive: {
    color: COLORS.success,
  },
  netNegative: {
    color: COLORS.danger,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  memberHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addMemberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addMemberText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  addMemberForm: {
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  bankRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bankInput: {
    width: 100,
  },
  accInput: {
    flex: 1,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
});
