import { removeVietnameseDiacritics } from './format';

export interface BankOption {
  id: string;
  shortName: string;
  name: string;
}

export const POPULAR_BANKS: BankOption[] = [
  { id: 'VCB', shortName: 'Vietcombank', name: 'Ngân hàng TMCP Ngoại thương Việt Nam' },
  { id: 'TCB', shortName: 'Techcombank', name: 'Ngân hàng TMCP Kỹ thương Việt Nam' },
  { id: 'MB', shortName: 'MB Bank', name: 'Ngân hàng TMCP Quân đội' },
  { id: 'BIDV', shortName: 'BIDV', name: 'Ngân hàng TMCP Đầu tư và Phát triển VN' },
  { id: 'ICB', shortName: 'VietinBank', name: 'Ngân hàng TMCP Công thương Việt Nam' },
  { id: 'ACB', shortName: 'ACB', name: 'Ngân hàng TMCP Á Châu' },
  { id: 'TPB', shortName: 'TPBank', name: 'Ngân hàng TMCP Tiên Phong' },
  { id: 'VPB', shortName: 'VPBank', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng' },
  { id: 'STB', shortName: 'Sacombank', name: 'Ngân hàng TMCP Sài Gòn Thương Tín' },
  { id: 'VIB', shortName: 'VIB', name: 'Ngân hàng TMCP Quốc tế Việt Nam' },
];

export interface VietQRParams {
  bankId: string;
  accountNo: string;
  amount: number;
  description: string;
  accountName?: string;
  template?: 'compact2' | 'compact' | 'qr_only';
}

export function buildVietQRUrl({
  bankId,
  accountNo,
  amount,
  description,
  accountName,
  template = 'compact2',
}: VietQRParams): string {
  const cleanBank = encodeURIComponent(bankId.trim().toUpperCase());
  const cleanAcc = encodeURIComponent(accountNo.trim().replace(/\s+/g, ''));
  const cleanAmount = Math.max(0, Math.round(amount));
  const cleanInfo = removeVietnameseDiacritics(description).slice(0, 50);

  const queryParts = [
    `amount=${cleanAmount}`,
    `addInfo=${encodeURIComponent(cleanInfo)}`,
  ];

  if (accountName && accountName.trim().length > 0) {
    const cleanOwner = removeVietnameseDiacritics(accountName).toUpperCase();
    queryParts.push(`accountName=${encodeURIComponent(cleanOwner)}`);
  }

  return `https://img.vietqr.io/image/${cleanBank}-${cleanAcc}-${template}.png?${queryParts.join('&')}`;
}
