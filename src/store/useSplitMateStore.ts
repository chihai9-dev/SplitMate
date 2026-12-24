import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  AVATAR_COLORS,
  INITIAL_EXPENSES,
  INITIAL_GROUPS,
} from '../data/mockData';
import {
  BankInfo,
  Expense,
  ExpenseCategory,
  ExpenseSplit,
  Group,
  Member,
  SettlementRecord,
  SplitMode,
} from '../types';

export interface AddExpenseInput {
  groupId: string;
  title: string;
  amount: number;
  paidBy: string;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  category: ExpenseCategory;
  date?: string;
  receiptUri?: string;
  note?: string;
}

interface SplitMateState {
  groups: Group[];
  expenses: Expense[];
  settlements: SettlementRecord[];
  ocrMockMode: boolean;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setOcrMockMode: (enabled: boolean) => void;
  createGroup: (
    name: string,
    description: string,
    memberInputs: Array<{ name: string; bankInfo?: BankInfo }>
  ) => Group;
  deleteGroup: (groupId: string) => void;
  addMember: (groupId: string, name: string, bankInfo?: BankInfo) => void;
  updateMemberBank: (
    groupId: string,
    memberId: string,
    bankInfo?: BankInfo
  ) => void;
  removeMember: (groupId: string, memberId: string) => void;
  addExpense: (input: AddExpenseInput) => Expense;
  deleteExpense: (expenseId: string) => void;
  recordSettlement: (
    groupId: string,
    fromMemberId: string,
    toMemberId: string,
    amount: number,
    method?: 'vietqr' | 'manual'
  ) => void;
  resetDemoData: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export const useSplitMateStore = create<SplitMateState>()(
  persist(
    (set) => ({
      groups: INITIAL_GROUPS,
      expenses: INITIAL_EXPENSES,
      settlements: [],
      ocrMockMode: true,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setOcrMockMode: (enabled) => set({ ocrMockMode: enabled }),

      createGroup: (name, description, memberInputs) => {
        const members: Member[] = memberInputs.map((item, idx) => ({
          id: makeId('mem'),
          name: item.name.trim(),
          color: AVATAR_COLORS[idx % AVATAR_COLORS.length],
          bankInfo: item.bankInfo,
        }));

        const newGroup: Group = {
          id: makeId('grp'),
          name: name.trim(),
          description: description.trim() || undefined,
          currency: 'VND',
          createdAt: new Date().toISOString(),
          members,
        };

        set((state) => ({
          groups: [newGroup, ...state.groups],
        }));

        return newGroup;
      },

      deleteGroup: (groupId) =>
        set((state) => ({
          groups: state.groups.filter((g) => g.id !== groupId),
          expenses: state.expenses.filter((e) => e.groupId !== groupId),
          settlements: state.settlements.filter((s) => s.groupId !== groupId),
        })),

      addMember: (groupId, name, bankInfo) =>
        set((state) => ({
          groups: state.groups.map((group) => {
            if (group.id !== groupId) return group;
            const nextColor =
              AVATAR_COLORS[group.members.length % AVATAR_COLORS.length];
            const newMember: Member = {
              id: makeId('mem'),
              name: name.trim(),
              color: nextColor,
              bankInfo,
            };
            return {
              ...group,
              members: [...group.members, newMember],
            };
          }),
        })),

      updateMemberBank: (groupId, memberId, bankInfo) =>
        set((state) => ({
          groups: state.groups.map((group) => {
            if (group.id !== groupId) return group;
            return {
              ...group,
              members: group.members.map((m) =>
                m.id === memberId ? { ...m, bankInfo } : m
              ),
            };
          }),
        })),

      removeMember: (groupId, memberId) =>
        set((state) => ({
          groups: state.groups.map((group) => {
            if (group.id !== groupId) return group;
            return {
              ...group,
              members: group.members.filter((m) => m.id !== memberId),
            };
          }),
        })),

      addExpense: (input) => {
        const newExpense: Expense = {
          id: makeId('exp'),
          groupId: input.groupId,
          title: input.title.trim(),
          amount: Math.round(input.amount),
          paidBy: input.paidBy,
          splitMode: input.splitMode,
          splits: input.splits,
          category: input.category,
          date: input.date ?? new Date().toISOString(),
          receiptUri: input.receiptUri,
          note: input.note?.trim() || undefined,
        };

        set((state) => ({
          expenses: [newExpense, ...state.expenses],
        }));

        return newExpense;
      },

      deleteExpense: (expenseId) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== expenseId),
        })),

      recordSettlement: (
        groupId,
        fromMemberId,
        toMemberId,
        amount,
        method = 'vietqr'
      ) => {
        const record: SettlementRecord = {
          id: makeId('stl'),
          groupId,
          fromMemberId,
          toMemberId,
          amount: Math.round(amount),
          paidAt: new Date().toISOString(),
          method,
        };

        set((state) => ({
          settlements: [record, ...state.settlements],
        }));
      },

      resetDemoData: () =>
        set({
          groups: INITIAL_GROUPS,
          expenses: INITIAL_EXPENSES,
          settlements: [],
        }),
    }),
    {
      name: 'splitmate-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        groups: state.groups,
        expenses: state.expenses,
        settlements: state.settlements,
        ocrMockMode: state.ocrMockMode,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
