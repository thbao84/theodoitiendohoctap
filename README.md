# Dashboard Theo Dõi Tiến Độ Học Tập Cấp Xã/Phường — Kế Hoạch 129-KH/TU

Ứng dụng web theo dõi tiến độ **Chương trình cập nhật kiến thức, kỹ năng về khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số cho cán bộ trong hệ thống chính trị tỉnh Quảng Trị** (theo **Kế hoạch số 129-KH/TU ngày 18/12/2026 của Tỉnh ủy Quảng Trị**).

## Tính năng chính

1. **Tổng quan tiến độ (`Dashboard`)**
   - 4 thẻ KPI: Tổng số cán bộ & tỷ lệ xác thực VNeID, Hoàn thành & đã duyệt giấy chứng nhận (GCN), Minh chứng chờ duyệt / cần bổ sung, Điểm cuối khóa trung bình (ngưỡng đạt ≥ 80/100).
   - 4 thẻ tiến độ theo từng khối (trục): **Khối Đảng (Đợt 3)**, **Khối HĐND (Đợt 1)**, **Khối UBND (Đợt 4c)**, **Khối UBMTTQVN (Đợt 2)**.
   - Biểu đồ cột nhóm SVG so sánh tỷ lệ đã duyệt GCN / đã gửi GCN / xác thực VNeID và biểu đồ tròn cơ cấu trạng thái học tập.
   - Giám sát chất lượng **04 lớp** theo KH 129-KH/TU: VNeID, tiến độ 26 video (11 chung + 15 riêng), điểm ≥ 80/100, và cảnh báo bất thường.

2. **Phân quyền 01 đầu mối / 01 khối**
   - Bộ chuyển vai trò ngay trên thanh tiêu đề:
     - **Ban Chỉ Đạo / Quản trị chung**: Xem toàn bộ 4 khối, duyệt hoặc yêu cầu bổ sung minh chứng kèm lý do, quản lý danh sách cán bộ và đầu mối.
     - **Đầu mối Khối Đảng / HĐND / UBND / UBMTTQVN**: Mỗi khối có 01 Nhóm trưởng chịu trách nhiệm theo dõi và cập nhật giấy chứng nhận cho riêng cán bộ thuộc khối mình.

3. **Cập nhật & duyệt minh chứng (Giấy chứng nhận)**
   - Hỗ trợ tải tệp **ảnh (PNG/JPG/WEBP)** hoặc **PDF** (kéo thả hoặc chọn tệp, tối đa 2MB).
   - Kiểm tra tự động điểm cuối khóa (≥ 80/100) và nhắc nhở thời lượng học cấp xã (190–230 phút/luồng).
   - Đánh dấu công nhận kết quả **giai đoạn chạy thử (25/11 – 13/12/2026)**.
   - Hộp thoại xem trực tiếp giấy chứng nhận (kèm mẫu GCN điện tử cho dữ liệu demo).

4. **Quản lý danh sách cán bộ & đầu mối 04 khối**
   - Tìm kiếm, lọc đa tiêu chí (khối, trạng thái học, vai trò lãnh đạo/chuyên môn), thêm/sửa/xóa cán bộ.
   - Danh bạ 04 đầu mối chính + 04 đầu mối hỗ trợ kỹ thuật CNTT theo đúng biểu mẫu của KH 129-KH/TU (Họ tên, CCCD, Chức vụ, Cơ quan, SĐT, Phân công nhiệm vụ).
   - **Xuất báo cáo CSV (chuẩn UTF-8 BOM cho Excel tiếng Việt)** và **in báo cáo (`@media print`)**.

## Cấu trúc mã nguồn

- `index.html` — Cấu trúc giao diện ngữ nghĩa & các modal chức năng.
- `styles.css` — Hệ thống thiết kế CSS thuần (Vanilla CSS), responsive cho máy tính, máy tính bảng và điện thoại.
- `data.js` — Dữ liệu chuẩn theo Kế hoạch 129-KH/TU, dữ liệu mẫu 48 cán bộ xã/phường và trình tạo giấy chứng nhận mẫu dạng SVG.
- `app.js` — Toàn bộ logic quản lý trạng thái (`localStorage`), phân quyền đầu mối, tải/duyệt minh chứng, biểu đồ SVG và xuất CSV.

## Cách chạy

Ứng dụng không cần bước build. Mở trực tiếp `index.html` bằng trình duyệt hoặc chạy máy chủ tĩnh:

```bash
python3 -m http.server 8080
```

Sau đó truy cập `http://localhost:8080`.
