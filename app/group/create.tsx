import { useRouter } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { BankInfo } from '../../src/types';

interface DraftMember {
  key: string;
  name: string;
  bankId: string;
  accountNo: string;
  accountName: string;
}

export default function CreateGroupScreen() {
  const router = useRouter();
  const createGroup = useSplitMateStore((s) => s.createGroup);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState<DraftMember[]>([
    { key: '1', name: 'Minh', bankId: 'VCB', accountNo: '', accountName: '' },
    { key: '2', name: 'Lan', bankId: 'MB', accountNo: '', accountName: '' },
  ]);

  const addDraftMember = () => {
    setMembers((prev) => [
      ...prev,
      {
        key: String(Date.now() + prev.length),
        name: '',
        bankId: 'VCB',
        accountNo: '',
        accountName: '',
      },
    ]);
  };

  const updateDraft = (
    key: string,
    field: keyof DraftMember,
    value: string
  ) => {
    setMembers((prev) =>
      prev.map((m) => (m.key === key ? { ...m, [field]: value } : m))
    );
  };

  const removeDraft = (key: string) => {
    if (members.length <= 2) {
      Alert.alert('Lưu ý', 'Nhóm cần tối thiểu 2 thành viên.');
      return;
    }
    setMembers((prev) => prev.filter((m) => m.key !== key));
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên nhóm.');
      return;
    }
    const validMembers = members.filter((m) => m.name.trim().length > 0);
    if (validMembers.length < 2) {
      Alert.alert('Thiếu thành viên', 'Cần ít nhất 2 thành viên có tên.');
      return;
    }

    const mapped = validMembers.map((m) => {
      const bankInfo: BankInfo | undefined =
        m.bankId.trim() && m.accountNo.trim()
          ? {
              bankId: m.bankId.trim().toUpperCase(),
              accountNo: m.accountNo.trim(),
              accountName: (m.accountName.trim() || m.name.trim()).toUpperCase(),
            }
          : undefined;
      return { name: m.name.trim(), bankInfo };
    });

    const created = createGroup(name, description, mapped);
    router.replace(`/group/${created.id}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Card style={styles.card}>
        <Text style={styles.label}>Tên nhóm *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ví dụ: Đi Đà Lạt 3N2Đ"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Mô tả</Text>
        <TextInput
          style={styles.input}
          placeholder="Ghi chú ngắn cho nhóm..."
          value={description}
          onChangeText={setDescription}
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Thành viên ({members.length})</Text>
          <TouchableOpacity style={styles.addChip} onPress={addDraftMember}>
            <Plus size={15} color={COLORS.primary} />
            <Text style={styles.addChipText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        {members.map((member, index) => (
          <View key={member.key} style={styles.memberBox}>
            <View style={styles.memberHeader}>
              <Text style={styles.memberIndex}>Thành viên #{index + 1}</Text>
              <TouchableOpacity onPress={() => removeDraft(member.key)}>
                <Trash2 size={16} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Tên thành viên *"
              value={member.name}
              onChangeText={(v) => updateDraft(member.key, 'name', v)}
            />
            <View style={styles.bankRow}>
              <TextInput
                style={[styles.input, styles.bankCodeInput]}
                placeholder="Mã NH (VCB)"
                autoCapitalize="characters"
                value={member.bankId}
                onChangeText={(v) => updateDraft(member.key, 'bankId', v)}
              />
              <TextInput
                style={[styles.input, styles.accountInput]}
                placeholder="Số tài khoản (tuỳ chọn)"
                keyboardType="number-pad"
                value={member.accountNo}
                onChangeText={(v) => updateDraft(member.key, 'accountNo', v)}
              />
            </View>
          </View>
        ))}
      </Card>

      <Button title="Tạo nhóm" onPress={handleSave} />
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  memberBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    gap: 8,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  memberIndex: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  bankRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bankCodeInput: {
    width: 110,
  },
  accountInput: {
    flex: 1,
  },
});
