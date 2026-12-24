import { ExpenseCategory } from '../types';

export function formatVND(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${formatted} đ`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function removeVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9\s\-_.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const CATEGORY_META: Record<
  ExpenseCategory,
  { label: string; color: string; bgColor: string }
> = {
  food: { label: 'Ăn uống', color: '#F97316', bgColor: '#FFEDD5' },
  transport: { label: 'Đi lại', color: '#3B82F6', bgColor: '#DBEAFE' },
  utilities: { label: 'Sinh hoạt', color: '#10B981', bgColor: '#D1FAE5' },
  other: { label: 'Khác', color: '#8B5CF6', bgColor: '#EDE9FE' },
};

export function getCategoryLabel(category: ExpenseCategory): string {
  return CATEGORY_META[category]?.label ?? 'Khác';
}

export function getCategoryColor(category: ExpenseCategory): string {
  return CATEGORY_META[category]?.color ?? '#8B5CF6';
}
