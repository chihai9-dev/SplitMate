# AUTOMATION_BACKLOG

Thứ tự ưu tiên: **Sửa bug → Viết test → Refactor → Bảo mật → Hiệu năng → Tài liệu**.
Quy ước: `- [ ]` chưa làm | `- [x]` xong (kèm nhánh/PR).

## 1. Sửa bug
- [x] `app/group/[id].tsx`: Chặn xóa thành viên đang có khoản chi (`paidBy` hoặc `splits`) trong nhóm, hoặc cảnh báo rõ thay vì để `ExpenseItem` rơi về `"Thành viên đã trả"`. (`auto/block-remove-member-with-expenses`)
- [ ] `app/expense/add.tsx`: Reset `customSplits` sạch sẽ khi đổi nhóm (`selectedGroupId`) để tránh giữ giá trị cũ của thành viên nhóm trước.
- [ ] `src/utils/receiptParser.ts`: Loại trừ các dòng chứa `SDT`, `TEL`, `HOTLINE`, `MST` trong `parseReceiptText` để không parse nhầm số điện thoại/mã số thuế thành món hàng.

## 2. Viết test
- [ ] Cài đặt `jest` + `ts-jest` + `@types/jest`, thêm script `"test": "jest"` vào `package.json` và cấu hình `jest.config.js`.
- [ ] Viết unit test cho `src/utils/debtOptimizer.ts` (`calculateMemberBalances`, `optimizeDebts`: chia đều có số dư lẻ, nhiều người nợ chéo, đã thanh toán qua `settlements`, cân bằng về 0).
- [ ] Viết unit test cho `src/utils/vietqr.ts` (`buildVietQRUrl`: bỏ dấu tiếng Việt, giới hạn 50 ký tự `addInfo`, encode `accountName` & `template`).
- [ ] Viết unit test cho `src/utils/receiptParser.ts` (`parseReceiptText`: nhận diện `TONG CONG`/`TOTAL`, tự cộng `items` khi thiếu dòng tổng, parse ngày `dd/mm/yyyy`).

## 3. Refactor
- [ ] Tạo component `src/components/BankInfoForm.tsx` có chọn ngân hàng từ `POPULAR_BANKS` (`src/utils/vietqr.ts`) và tái sử dụng ở `app/group/create.tsx` và `app/group/[id].tsx`.
- [ ] `app/group/[id].tsx`: Thêm modal chỉnh sửa thông tin ngân hàng cho thành viên hiện có, kết nối với `updateMemberBank` trong `src/store/useSplitMateStore.ts`.

## 4. Bảo mật
- [ ] `src/store/useSplitMateStore.ts`: Thêm kiểm tra cấu trúc dữ liệu khi rehydrate từ `AsyncStorage` để tránh crash nếu dữ liệu lưu trữ bị sai định dạng.
- [ ] `src/utils/receiptParser.ts`: Kiểm tra định dạng/kích thước ảnh hợp lệ trước khi gọi OCR API và đảm bảo không log `EXPO_PUBLIC_OCR_API_KEY` ra console khi lỗi.

## 5. Hiệu năng
- [ ] `app/(tabs)/index.tsx`: Tách item danh sách nhóm thành `GroupCard` bọc `React.memo` + `useMemo` cho `calculateMemberBalances` và `optimizeDebts`.
- [ ] `app/(tabs)/stats.tsx`: Gom tổng chi tiêu theo `groupId` trong một lượt duyệt `Map` (`O(G + E)`) thay vì lọc `expenses.filter` bên trong `groups.map`.

## 6. Tài liệu
- [ ] Thêm `.env.example` và cập nhật `README.md` với hướng dẫn chạy unit test (`npm test`) và cấu hình biến môi trường OCR.
