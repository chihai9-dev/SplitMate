import { ParsedReceipt, ParsedReceiptItem } from '../types';

const MOCK_RECEIPTS: Array<{
  merchant: string;
  rawText: string;
}> = [
  {
    merchant: 'Highlands Coffee - Q4',
    rawText: [
      'HIGHLANDS COFFEE',
      'Ngay: 24/12/2026',
      'Phin Sua Da x2 78.000',
      'Tra Sen Vang x2 110.000',
      'Banh Mi Que x3 57.000',
      'TONG CONG: 245.000 đ',
    ].join('\n'),
  },
  {
    merchant: 'Co.opmart Vũng Tàu',
    rawText: [
      'CO.OPMART VUNG TAU',
      'Ngay: 23/12/2026',
      'Nuoc suoi thung x1 96.000',
      'Snack & Do an vat x4 148.000',
      'Nuoc giat OMO x1 186.000',
      'THANH TOAN: 430.000 đ',
    ].join('\n'),
  },
  {
    merchant: 'Hải sản Gành Hào',
    rawText: [
      'NHA HANG HAI SAN GANH HAO',
      'Ngay: 22/12/2026',
      'Lau hai san dac biet x1 580.000',
      'Muc nuong muoi ot x2 360.000',
      'Nuoc ngot & Bia x8 220.000',
      'TOTAL: 1.160.000 VND',
    ].join('\n'),
  },
];

function parseMoneyToken(token: string): number {
  const digits = token.replace(/[^\d]/g, '');
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export function parseReceiptText(rawText: string, isMock = false): ParsedReceipt {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let totalAmount = 0;
  let date = new Date().toISOString().slice(0, 10);
  let merchant: string | undefined = lines[0];
  const items: ParsedReceiptItem[] = [];

  const totalRegex =
    /(?:TONG\s*CONG|TONG\s*TIEN|THANH\s*TOAN|TOTAL|GRAND\s*TOTAL)\s*:?\s*([\d.,]+)\s*(?:đ|d|vnd)?/i;
  const dateRegex = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/;
  const itemRegex = /^(.+?)\s+(?:x(\d+)\s+)?([\d.,]{4,})\s*(?:đ|d|vnd)?$/i;

  for (const line of lines) {
    const dateMatch = line.match(dateRegex);
    if (dateMatch) {
      const [, dd, mm, yyyy] = dateMatch;
      date = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
      continue;
    }

    const totalMatch = line.match(totalRegex);
    if (totalMatch) {
      totalAmount = parseMoneyToken(totalMatch[1]);
      continue;
    }

    const itemMatch = line.match(itemRegex);
    if (itemMatch) {
      const name = itemMatch[1].trim();
      const quantity = itemMatch[2] ? Number.parseInt(itemMatch[2], 10) : 1;
      const price = parseMoneyToken(itemMatch[3]);
      if (price > 0) {
        items.push({ name, quantity, price });
      }
    }
  }

  if (totalAmount === 0 && items.length > 0) {
    totalAmount = items.reduce((sum, item) => sum + item.price, 0);
  }

  return {
    totalAmount,
    date,
    merchant,
    items,
    rawText,
    isMock,
  };
}

/**
 * OCR Adapter:
 * - Production: replace mock branch with Google ML Kit Text Recognition
 *   (`@react-native-ml-kit/text-recognition`) or OCR.space / Cloud Vision API
 *   using `imageUri`, then feed recognized text into `parseReceiptText(text, false)`.
 * - Demo/Offline: returns realistic Vietnamese receipt mock data immediately.
 */
export async function extractReceiptFromImage(
  imageUri?: string,
  scenarioIndex?: number
): Promise<ParsedReceipt> {
  // Simulate OCR processing latency for realistic UX
  await new Promise((resolve) => setTimeout(resolve, 650));

  // OCR_API_ADAPTER: Plug real OCR provider here when EXPO_PUBLIC_OCR_API_KEY is configured.
  const apiKey = process.env.EXPO_PUBLIC_OCR_API_KEY;
  if (apiKey && imageUri) {
    // Future integration point: upload imageUri to OCR endpoint and call parseReceiptText(text, false)
  }

  const index =
    typeof scenarioIndex === 'number'
      ? Math.abs(scenarioIndex) % MOCK_RECEIPTS.length
      : Math.floor(Math.random() * MOCK_RECEIPTS.length);

  const sample = MOCK_RECEIPTS[index];
  const parsed = parseReceiptText(sample.rawText, true);
  return {
    ...parsed,
    merchant: sample.merchant,
  };
}
