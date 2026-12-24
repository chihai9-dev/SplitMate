import { Expense, Group } from '../types';

export const AVATAR_COLORS = [
  '#2563EB',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
];

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'grp_q4',
    name: 'Phòng trọ Q4',
    description: 'Tiền nhà, điện nước và đồ dùng chung tháng 12',
    currency: 'VND',
    createdAt: '2026-12-01T08:00:00.000Z',
    members: [
      {
        id: 'mem_minh',
        name: 'Minh',
        color: '#2563EB',
        bankInfo: {
          bankId: 'VCB',
          bankName: 'Vietcombank',
          accountNo: '1012345678',
          accountName: 'NGUYEN VAN MINH',
        },
      },
      {
        id: 'mem_hung',
        name: 'Hùng',
        color: '#10B981',
        bankInfo: {
          bankId: 'MB',
          bankName: 'MB Bank',
          accountNo: '0909123456',
          accountName: 'TRAN QUOC HUNG',
        },
      },
      {
        id: 'mem_lan',
        name: 'Lan',
        color: '#F59E0B',
        bankInfo: {
          bankId: 'TCB',
          bankName: 'Techcombank',
          accountNo: '19034567890123',
          accountName: 'LE THI LAN',
        },
      },
    ],
  },
  {
    id: 'grp_vt',
    name: 'Đi chơi Vũng Tàu',
    description: 'Team 4 người cuối tuần 2N1Đ',
    currency: 'VND',
    createdAt: '2026-12-18T09:00:00.000Z',
    members: [
      {
        id: 'mem_vt_minh',
        name: 'Minh',
        color: '#2563EB',
        bankInfo: {
          bankId: 'VCB',
          bankName: 'Vietcombank',
          accountNo: '1012345678',
          accountName: 'NGUYEN VAN MINH',
        },
      },
      {
        id: 'mem_vt_lan',
        name: 'Lan',
        color: '#F59E0B',
        bankInfo: {
          bankId: 'TCB',
          bankName: 'Techcombank',
          accountNo: '19034567890123',
          accountName: 'LE THI LAN',
        },
      },
      {
        id: 'mem_vt_tuan',
        name: 'Tuấn',
        color: '#8B5CF6',
        bankInfo: {
          bankId: 'ACB',
          bankName: 'ACB',
          accountNo: '88997766',
          accountName: 'PHAM ANH TUAN',
        },
      },
      {
        id: 'mem_vt_vy',
        name: 'Vy',
        color: '#EC4899',
      },
    ],
  },
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    groupId: 'grp_q4',
    title: 'Tiền điện & nước tháng 12',
    amount: 900000,
    paidBy: 'mem_minh',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_minh', amount: 300000 },
      { memberId: 'mem_hung', amount: 300000 },
      { memberId: 'mem_lan', amount: 300000 },
    ],
    category: 'utilities',
    date: '2026-12-20T10:30:00.000Z',
  },
  {
    id: 'exp_2',
    groupId: 'grp_q4',
    title: 'Lẩu nướng cuối tuần',
    amount: 450000,
    paidBy: 'mem_hung',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_minh', amount: 150000 },
      { memberId: 'mem_hung', amount: 150000 },
      { memberId: 'mem_lan', amount: 150000 },
    ],
    category: 'food',
    date: '2026-12-21T20:00:00.000Z',
  },
  {
    id: 'exp_3',
    groupId: 'grp_q4',
    title: 'Internet FPT + Rác',
    amount: 300000,
    paidBy: 'mem_minh',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_minh', amount: 100000 },
      { memberId: 'mem_hung', amount: 100000 },
      { memberId: 'mem_lan', amount: 100000 },
    ],
    category: 'utilities',
    date: '2026-12-22T09:15:00.000Z',
  },
  {
    id: 'exp_4',
    groupId: 'grp_vt',
    title: 'Thuê homestay Bãi Sau',
    amount: 1600000,
    paidBy: 'mem_vt_minh',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_vt_minh', amount: 400000 },
      { memberId: 'mem_vt_lan', amount: 400000 },
      { memberId: 'mem_vt_tuan', amount: 400000 },
      { memberId: 'mem_vt_vy', amount: 400000 },
    ],
    category: 'other',
    date: '2026-12-19T14:00:00.000Z',
  },
  {
    id: 'exp_5',
    groupId: 'grp_vt',
    title: 'Hải sản Gành Hào',
    amount: 1160000,
    paidBy: 'mem_vt_tuan',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_vt_minh', amount: 290000 },
      { memberId: 'mem_vt_lan', amount: 290000 },
      { memberId: 'mem_vt_tuan', amount: 290000 },
      { memberId: 'mem_vt_vy', amount: 290000 },
    ],
    category: 'food',
    date: '2026-12-19T19:30:00.000Z',
  },
  {
    id: 'exp_6',
    groupId: 'grp_vt',
    title: 'Đổ xăng & vé cao tốc',
    amount: 440000,
    paidBy: 'mem_vt_lan',
    splitMode: 'equal',
    splits: [
      { memberId: 'mem_vt_minh', amount: 110000 },
      { memberId: 'mem_vt_lan', amount: 110000 },
      { memberId: 'mem_vt_tuan', amount: 110000 },
      { memberId: 'mem_vt_vy', amount: 110000 },
    ],
    category: 'transport',
    date: '2026-12-20T08:45:00.000Z',
  },
];
