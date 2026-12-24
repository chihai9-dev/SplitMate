export type ExpenseCategory = 'food' | 'transport' | 'utilities' | 'other';

export type SplitMode = 'equal' | 'custom';

export interface BankInfo {
  bankId: string;
  bankName?: string;
  accountNo: string;
  accountName: string;
}

export interface Member {
  id: string;
  name: string;
  color: string;
  bankInfo?: BankInfo;
}

export interface ExpenseSplit {
  memberId: string;
  amount: number;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  paidBy: string;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  category: ExpenseCategory;
  date: string;
  receiptUri?: string;
  note?: string;
}

export interface SettlementRecord {
  id: string;
  groupId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  paidAt: string;
  method: 'vietqr' | 'manual';
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  currency: 'VND';
  createdAt: string;
  members: Member[];
}

export interface MemberBalance {
  member: Member;
  paid: number;
  owed: number;
  net: number;
}

export interface DebtTransaction {
  from: Member;
  to: Member;
  amount: number;
}

export interface ParsedReceiptItem {
  name: string;
  quantity: number;
  price: number;
}

export interface ParsedReceipt {
  totalAmount: number;
  date: string;
  merchant?: string;
  items: ParsedReceiptItem[];
  rawText: string;
  isMock: boolean;
}
