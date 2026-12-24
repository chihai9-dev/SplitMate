# SplitMate

Ứng dụng di động quản lý chi tiêu nhóm, chia hóa đơn thông minh bằng quét ảnh (OCR) và thanh toán nhanh qua **VietQR** — xây dựng bằng React Native (Expo Managed Workflow) & TypeScript.

---

## Tính năng chính (MVP)

1. **Quản lý nhóm & thành viên (Offline-first)**
   - Tạo nhóm mới, thêm/xóa thành viên, lưu thông tin ngân hàng (`bankId`, `accountNo`, `accountName`) của từng người.
   - Tự động lưu/tải dữ liệu cục bộ qua `AsyncStorage` kèm 2 nhóm mẫu (`Phòng trọ Q4`, `Đi chơi Vũng Tàu`) để demo ngay.
2. **Ghi nhận chi tiêu linh hoạt**
   - Thêm/xóa khoản chi, chọn người trả tiền trước, phân loại danh mục (`Ăn uống`, `Đi lại`, `Sinh hoạt`, `Khác`).
   - Hỗ trợ **chia đều** hoặc **chia tùy chỉnh** theo số tiền từng người.
3. **Tối ưu công nợ (Min-Cash-Flow) & VietQR**
   - Tự động tính số dư (`+` / `-`) của từng thành viên và chạy thuật toán tham lam (`src/utils/debtOptimizer.ts`) để rút gọn tối đa số lần chuyển khoản.
   - Nút **Trả bằng VietQR** sinh mã QR động chuẩn `img.vietqr.io` đúng số tiền, ngân hàng và nội dung không dấu, kèm nút **Đánh dấu đã trả**.
4. **Quét ảnh hóa đơn (OCR)**
   - Chụp ảnh hoặc chọn ảnh từ thư viện (`expo-image-picker`), trích xuất cửa hàng, ngày, danh sách món và tổng tiền (`src/utils/receiptParser.ts`).
   - Tích hợp sẵn chế độ mô phỏng OCR để demo ổn định trên mọi thiết bị ngay cả khi chưa gắn API key.
5. **Thống kê chi tiêu**
   - Tổng hợp chi tiêu theo từng nhóm và biểu đồ phân bổ theo danh mục.

---

## Luồng demo đề xuất

1. Mở tab **Nhóm** → chọn **Phòng trọ Q4** hoặc **Đi chơi Vũng Tàu** → xem mục **Tối ưu công nợ**.
2. Bấm **Trả bằng VietQR** trên một giao dịch → xem mã QR động → bấm **Đánh dấu đã trả** để thấy công nợ tự động cập nhật.
3. Bấm **Quét hóa đơn** → chọn **Chạy hóa đơn mẫu (Demo OCR)** (hoặc chọn ảnh) → bấm **Dùng số liệu này để tạo khoản chi** → chọn người trả và lưu.
4. Chuyển sang tab **Thống kê** để xem biểu đồ chi tiêu theo danh mục.

---

## Tech Stack

- **Framework:** React Native + Expo (Managed Workflow) + TypeScript
- **Navigation:** Expo Router (`app/`)
- **State Management:** Zustand + `persist` middleware
- **Local Storage:** `@react-native-async-storage/async-storage`
- **Icons:** `lucide-react-native` + `react-native-svg`
- **Media:** `expo-image-picker`
- **VietQR:** Dynamic Image API (`https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-compact2.png`)

---

## Cấu trúc thư mục

```text
SplitMate/
├── app/
│   ├── _layout.tsx            # Root Stack
│   ├── scan.tsx               # Quét hóa đơn (OCR)
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Bottom Tabs
│   │   ├── index.tsx          # Danh sách nhóm
│   │   ├── stats.tsx          # Thống kê chi tiêu
│   │   └── settings.tsx       # Cài đặt OCR & dữ liệu mẫu
│   ├── group/
│   │   ├── create.tsx         # Tạo nhóm mới
│   │   └── [id].tsx           # Chi tiết nhóm, công nợ & VietQR
│   └── expense/
│       └── add.tsx            # Thêm khoản chi (chia đều / tùy chỉnh)
└── src/
    ├── components/            # Button, Card, ExpenseItem, DebtSummaryCard, VietQRModal, CategoryChart
    ├── data/mockData.ts       # Dữ liệu mẫu offline-first
    ├── store/                 # Zustand store + AsyncStorage
    ├── theme/colors.ts        # Bảng màu giao diện
    ├── types/index.ts         # TypeScript interfaces
    └── utils/                 # debtOptimizer, vietqr, receiptParser, format
```

---

## Cài đặt & chạy dự án

```bash
npm install
npx expo start
```

- Nhấn `a` để mở trên Android Emulator, `i` cho iOS Simulator, hoặc quét mã QR bằng ứng dụng **Expo Go** trên điện thoại.
- Kiểm tra TypeScript:

```bash
npx tsc --noEmit
```

---

## Hướng dẫn gắn API OCR thật

Mở `src/utils/receiptParser.ts` tại hàm `extractReceiptFromImage`:

1. Tạo file `.env` (không commit lên Git) với biến `EXPO_PUBLIC_OCR_API_KEY=<YOUR_KEY>`.
2. Gửi `imageUri` lên Google Cloud Vision / OCR.space (hoặc dùng `@react-native-ml-kit/text-recognition` khi build Dev Client).
3. Truyền chuỗi text nhận được vào `parseReceiptText(rawText, false)` để tách tự động `totalAmount`, `date` và `items[]`.
