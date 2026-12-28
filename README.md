# Dashboard Theo Dõi Tiến Độ Học Tập Cấp Xã/Phường — Kế Hoạch 129-KH/TU

Ứng dụng web theo dõi tiến độ **Chương trình cập nhật kiến thức, kỹ năng về khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số cho cán bộ trong hệ thống chính trị tỉnh Quảng Trị** (theo **Kế hoạch số 129-KH/TU ngày 18/12/2026 của Tỉnh ủy Quảng Trị**).

**Lưu trữ trực tuyến dùng chung miễn phí 100%** bằng **GitHub Pages + Google Sheets & Google Drive** (không cần thẻ thanh toán).

## Đường dẫn truy cập trực tuyến

- **GitHub Pages:** https://thbao84.github.io/theodoitiendohoctap/
- **Mã nguồn:** https://github.com/thbao84/theodoitiendohoctap

## Hướng dẫn kết nối Google Sheets & Google Drive (dùng chung cho 04 khối)

Chỉ cần **01 người quản trị** thiết lập một lần (~2 phút):

1. Tạo **1 bảng tính Google Sheets mới** trên Google Drive của đơn vị.
2. Vào menu **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa mã mặc định, dán toàn bộ nội dung tệp [`GoogleAppsScript.gs`](./GoogleAppsScript.gs) vào rồi nhấn **Lưu (`Ctrl+S`)**.
4. Nhấn **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Loại: **Ứng dụng web (Web app)**
   - Thực thi dưới tư cách: **Tôi (Me)**
   - Ai có quyền truy cập: **Bất kỳ ai (Anyone)**
5. Sao chép **URL ứng dụng web** (`https://script.google.com/macros/s/.../exec`).
6. Mở Dashboard → nhấn **Kết nối Google Sheets** ở góc dưới bên trái → dán URL → nhấn **Kiểm tra & Kết nối**.
7. Nếu bảng tính còn trống, nhấn **Đẩy dữ liệu hiện tại lên Sheet** để khởi tạo tự động trang `CanBo`, trang `DauMoi` và thư mục Google Drive `MinhChung_KH129`.
8. Sao chép **Link chia sẻ dùng chung** (`?api=...`) gửi vào nhóm Zalo cán bộ: 04 đầu mối (**Đảng, HĐND, UBND, UBMTTQVN**) mở lên là đồng bộ chung ngay lập tức.

## Tính năng chính

- **Tổng quan tiến độ:** 4 thẻ KPI, 4 thẻ tiến độ theo khối (Đợt 1, Đợt 2, Đợt 3, Đợt 4c), biểu đồ cột nhóm SVG, biểu đồ tròn SVG và 4 lớp giám sát chất lượng theo KH 129-KH/TU.
- **Phân quyền 01 đầu mối / 01 khối:** Ban Chỉ Đạo quản trị toàn đơn vị & duyệt/yêu cầu bổ sung GCN; từng đầu mối khối chỉ cập nhật minh chứng cho cán bộ thuộc khối mình.
- **Cập nhật & lưu trữ minh chứng thực:** Tải trực tiếp ảnh JPG/PNG/WEBP hoặc PDF lên **Google Drive** (`MinhChung_KH129`), tự động gắn link xem trước ngay trong bảng.
- **Danh bạ đầu mối 04 khối:** Đầy đủ trường theo biểu mẫu KH 129-KH/TU (Họ tên, CCCD, Chức vụ, Cơ quan, SĐT, Phân công nhiệm vụ, Đầu mối kỹ thuật CNTT).
- **Xuất báo cáo CSV (UTF-8 BOM cho Excel tiếng Việt)** và **in báo cáo (`@media print`)**.

## Cấu trúc mã nguồn

- `index.html` — Giao diện chính & các hộp thoại quản lý/kết nối Google Sheets.
- `styles.css` — Hệ thống CSS thuần, responsive trên máy tính và điện thoại.
- `data.js` — Dữ liệu chuẩn theo Kế hoạch 129-KH/TU & dữ liệu mẫu 48 cán bộ xã/phường.
- `app.js` — Logic dashboard, phân quyền đầu mối, đồng bộ Google Sheets & Google Drive.
- `GoogleAppsScript.gs` — Mã backend dán vào Google Sheets Apps Script (miễn phí 100%).
