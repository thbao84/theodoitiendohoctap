/* ==========================================================================
   Dữ liệu chuẩn & danh sách cán bộ thực tế theo Kế hoạch số 129-KH/TU
   Tỉnh ủy Quảng Trị — Tổng số: 114 cán bộ (04 khối)
   Trạng thái hiện tại: Chưa có cán bộ nào tải lên minh chứng (GCN)
   ========================================================================== */

const BLOCKS = [
  {
    id: "dang",
    name: "Khối Đảng",
    fullName: "Các cơ quan Đảng cấp xã/phường",
    batch: "Đợt 3",
    startDate: "14/12/2026",
    deadline: "10/01/2027",
    durationText: "04 tuần",
    color: "#b91c1c",
    soft: "#fef2f2",
  },
  {
    id: "hdnd",
    name: "Khối HĐND",
    fullName: "Hội đồng nhân dân cấp xã/phường",
    batch: "Đợt 1",
    startDate: "14/12/2026",
    deadline: "10/01/2027",
    durationText: "04 tuần",
    color: "#1d4ed8",
    soft: "#eff6ff",
  },
  {
    id: "ubnd",
    name: "Khối UBND",
    fullName: "Ủy ban nhân dân cấp xã/phường",
    batch: "Đợt 4c",
    startDate: "15/03/2027",
    deadline: "18/04/2027",
    durationText: "05 tuần",
    color: "#047857",
    soft: "#ecfdf5",
  },
  {
    id: "mttq",
    name: "Khối UBMTTQVN",
    fullName: "MTTQ Việt Nam & các tổ chức CT-XH",
    batch: "Đợt 2",
    startDate: "14/12/2026",
    deadline: "10/01/2027",
    durationText: "04 tuần",
    color: "#b45309",
    soft: "#fffbeb",
  },
];

const BLOCK_MAP = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));

const PLAN_TIMELINE = [
  {
    date: "25/11 – 13/12/2026",
    title: "Giai đoạn chạy thử",
    desc: "Cán bộ hoàn thành trong giai đoạn này được công nhận kết quả, không phải học lại.",
    status: "Đã kết thúc",
    badge: "badge-success",
    color: "#047857",
  },
  {
    date: "14/12/2026 – 10/01/2027",
    title: "Đợt 1 (HĐND), Đợt 2 (MTTQ), Đợt 3 (Đảng) — Cấp xã",
    desc: "Mở khóa học từ 14/12/2026; cấp xã hoàn thành trước 10/01/2027 (04 tuần).",
    status: "Đang triển khai",
    badge: "badge-warning",
    color: "#b91c1c",
  },
  {
    date: "11/01 – 15/01/2027",
    title: "Mốc sơ kết, đối soát dữ liệu Đợt 1 – 3",
    desc: "Rà soát danh sách hoàn thành, đối chiếu giấy chứng nhận và cảnh báo bất thường.",
    status: "Sắp tới",
    badge: "badge-info",
    color: "#1d4ed8",
  },
  {
    date: "15/03 – 18/04/2027",
    title: "Đợt 4c (Khối UBND) — Cấp xã",
    desc: "Quảng Trị thuộc cụm Bắc Trung Bộ, duyên hải miền Trung và Tây Nguyên (05 tuần).",
    status: "Kế hoạch",
    badge: "badge-neutral",
    color: "#047857",
  },
  {
    date: "17/05 – 24/05/2027",
    title: "Thời gian đệm (rà soát & chốt dữ liệu 4 đợt)",
    desc: "Tổng hợp báo cáo Ban Thường vụ Tỉnh ủy và Ban Tổ chức Trung ương (01 tuần).",
    status: "Kế hoạch",
    badge: "badge-neutral",
    color: "#64748b",
  },
  {
    date: "25/05 – 31/05/2027",
    title: "Đợt dự phòng (học bù & trường hợp đặc thù)",
    desc: "Tổ chức học bù và xử lý các trường hợp công tác đột xuất, nghỉ chế độ (01 tuần).",
    status: "Kế hoạch",
    badge: "badge-neutral",
    color: "#64748b",
  },
];

const ROLE_SCOPES = {
  admin: {
    id: "admin",
    label: "Admin chung (Ban Chỉ Đạo)",
    shortLabel: "Admin chung",
    blocks: ["dang", "hdnd", "ubnd", "mttq"],
    color: "#0f172a",
    soft: "#f1f5f9",
    defaultPin: "9999",
  },
  dang: {
    id: "dang",
    label: "Đầu mối Khối Đảng",
    shortLabel: "Khối Đảng",
    blocks: ["dang"],
    color: "#b91c1c",
    soft: "#fef2f2",
    defaultPin: "1111",
  },
  mttq: {
    id: "mttq",
    label: "Đầu mối Khối Mặt trận (UBMTTQVN)",
    shortLabel: "Khối Mặt trận",
    blocks: ["mttq"],
    color: "#b45309",
    soft: "#fffbeb",
    defaultPin: "2222",
  },
  nhanuoc: {
    id: "nhanuoc",
    label: "Đầu mối Khối Nhà nước (HĐND & UBND)",
    shortLabel: "Khối Nhà nước",
    blocks: ["hdnd", "ubnd"],
    color: "#047857",
    soft: "#ecfdf5",
    defaultPin: "3333",
  },
};

const INITIAL_FOCAL_POINTS = {
  admin: {
    blockId: "admin",
    name: "Trần Hoài Bảo",
    cccd: "Chưa cập nhật",
    position: "Chuyên viên Văn hóa - Xã hội (Admin chung)",
    org: "Ban Chỉ Đạo phường",
    phone: "Chưa cập nhật",
    task: "Quản trị chung toàn hệ thống — theo dõi 04 khối, duyệt minh chứng & quản lý đầu mối",
    techName: "Trần Hoài Bảo",
    techPhone: "",
    pin: "9999",
  },
  dang: {
    blockId: "dang",
    name: "Nguyễn Mai Linh",
    cccd: "Chưa cập nhật",
    position: "Phó Chánh Văn phòng Đảng ủy",
    org: "Đảng ủy phường",
    phone: "Chưa cập nhật",
    task: "Đầu mối Khối Đảng (Đợt 3) — chỉ theo dõi & cập nhật minh chứng GCN cho cán bộ Khối Đảng",
    techName: "Chưa cập nhật",
    techPhone: "",
    pin: "1111",
  },
  mttq: {
    blockId: "mttq",
    name: "Dư Quang Tài",
    cccd: "Chưa cập nhật",
    position: "ĐUV, Phó Chủ tịch Ủy ban MTTQ Việt Nam, Bí thư Đoàn TNCS HCM phường",
    org: "UBMTTQVN phường",
    phone: "Chưa cập nhật",
    task: "Đầu mối Khối Mặt trận (Đợt 2) — chỉ theo dõi & cập nhật minh chứng GCN cho cán bộ Khối UBMTTQVN",
    techName: "Chưa cập nhật",
    techPhone: "",
    pin: "2222",
  },
  nhanuoc: {
    blockId: "nhanuoc",
    name: "Hoàng Đình Thắng",
    cccd: "Chưa cập nhật",
    position: "Chuyên viên Văn phòng",
    org: "HĐND & UBND phường",
    phone: "Chưa cập nhật",
    task: "Đầu mối Khối Nhà nước (HĐND Đợt 1 & UBND Đợt 4c) — chỉ theo dõi & cập nhật minh chứng GCN cho Khối HĐND và UBND",
    techName: "Chưa cập nhật",
    techPhone: "",
    pin: "3333",
  },
};

function makeOfficer(id, name, blockId, role, position, phone, vneid, commonVideos, specificVideos, evidence = null) {
  return { id, name, blockId, role, position, phone, vneid, commonVideos, specificVideos, evidence };
}

function generateInitialOfficers() {
  return [
    makeOfficer("CB001", "Lê Quang Chiến", "dang", "leader", "Ủy viên BTV tỉnh ủy, Bí thư đảng ủy, Chủ tịch HĐND phường", "", false, 0, 0, null),
    makeOfficer("CB002", "Lê Quang Việt Sơn", "dang", "leader", "Phó bí thư thường trực đảng ủy phường", "", false, 0, 0, null),
    makeOfficer("CB003", "Đặng Thị Thủy", "dang", "leader", "Ủy viên BTV, Trưởng ban xây dựng đảng phường", "", false, 0, 0, null),
    makeOfficer("CB004", "Hoàng Mạnh Tuấn", "dang", "leader", "Đảng ủy viên, Phó trưởng ban xây dựng đảng", "", false, 0, 0, null),
    makeOfficer("CB005", "Lê Thị Điệp", "dang", "staff", "Chuyên viên ban xây dựng đảng", "", false, 0, 0, null),
    makeOfficer("CB006", "Lê Như Trang", "dang", "staff", "Chuyên viên ban xây dựng đảng", "", false, 0, 0, null),
    makeOfficer("CB007", "Nguyễn Thị Hải Yến", "dang", "staff", "Chuyên viên ban xây dựng đảng", "", false, 0, 0, null),
    makeOfficer("CB008", "Hoàng Thị Thúy Kiều", "dang", "staff", "Chuyên viên ban xây dựng đảng", "", false, 0, 0, null),
    makeOfficer("CB009", "Nguyễn Chí Sơn", "dang", "leader", "Ủy viên BTV, Chủ nhiệm UBKT đảng ủy phường", "", false, 0, 0, null),
    makeOfficer("CB010", "Võ Thị Hoài Thương", "dang", "leader", "Đảng ủy viên, Phó chủ nhiệm UBKT phường", "", false, 0, 0, null),
    makeOfficer("CB011", "Nguyễn Thị Ái Vân", "dang", "leader", "Phó chủ nhiệm UBKT đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB012", "Nguyễn Hữu Vân", "dang", "staff", "Ủy viên UBKT đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB013", "Nguyễn Khoa Hải", "dang", "staff", "Ủy viên UBKT đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB014", "Phạm Thị Thúy Hằng", "dang", "leader", "Đảng ủy viên, Chánh văn phòng đảng ủy phường", "", false, 0, 0, null),
    makeOfficer("CB015", "Lê Thị Nhật Linh", "dang", "leader", "Đảng ủy viên, Phó chánh văn phòng đảng ủy phường", "", false, 0, 0, null),
    makeOfficer("CB016", "Nguyễn Mai Linh", "dang", "leader", "Phó chánh văn phòng đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB017", "Nguyễn Thị Hải Quỳnh", "dang", "staff", "Chuyên viên văn phòng đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB018", "Vũ Trung Kiên", "dang", "staff", "Chuyên viên văn phòng đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB019", "Nguyễn Thị Lan", "dang", "staff", "Chuyên viên văn phòng đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB020", "Đào Thị Kiều Linh", "dang", "staff", "Chuyên viên văn phòng đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB021", "Lê Thị Giang Phương", "dang", "staff", "Kế toán cơ quan đảng ủy", "", false, 0, 0, null),
    makeOfficer("CB022", "Trần Tiến Dũng", "hdnd", "leader", "Phó Chủ tịch HĐND", "", false, 0, 0, null),
    makeOfficer("CB023", "Lê Hiếu Hoàng", "hdnd", "leader", "Phó Ban Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB024", "Ngô Hữu Bảy", "hdnd", "leader", "Phó Ban Kinh tế - Ngân sách", "", false, 0, 0, null),
    makeOfficer("CB025", "Phạm Văn Dũng", "ubnd", "leader", "Chủ tịch UBND", "", false, 0, 0, null),
    makeOfficer("CB026", "Nguyễn Sỹ Trong", "ubnd", "leader", "Phó Chủ tịch UBND", "", false, 0, 0, null),
    makeOfficer("CB027", "Nguyễn Văn Kiệt", "ubnd", "leader", "Phó Chủ tịch UBND", "", false, 0, 0, null),
    makeOfficer("CB028", "Nguyễn Văn Hùng", "ubnd", "leader", "Trưởng phòng Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB029", "Đoàn Diệu Hiền", "ubnd", "leader", "Phó Trưởng phòng Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB030", "Nguyễn Văn Gia", "ubnd", "leader", "Phó Trưởng phòng Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB031", "Ngô Thị Thúy", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB032", "Nguyễn Thị Thu Thủy", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB033", "Lê Thị Thùy An", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB034", "Trần Thị Minh Nguyệt", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB035", "Phạm Thị Thúy Hằng", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB036", "Nguyễn Thúy Ngân", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB037", "Nguyễn Thị Hải Thùy", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB038", "Nguyễn Đức Lâm Tiến", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB039", "Nguyễn Thị Tuyết", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB040", "Phan Thị Ngọc Trâm", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB041", "Nguyễn Thị Bích Hồng", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB042", "Trần Hoài Bảo", "ubnd", "staff", "Chuyên viên Văn hóa - Xã hội", "", false, 0, 0, null),
    makeOfficer("CB043", "Nguyễn Tài Hoàng Na", "ubnd", "leader", "Giám đốc Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB044", "Trần Thị Phương", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB045", "Nguyễn Thị Lan Phương", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB046", "Nguyễn Thị Trang", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB047", "Dương Uyên Thi", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB048", "Trương Thị Xinh", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB049", "Phạm Thị Đức Minh", "ubnd", "staff", "Chuyên viên Trung tâm PVHCC", "", false, 0, 0, null),
    makeOfficer("CB050", "Lê Thị Ngọc Hà", "ubnd", "leader", "Trưởng Phòng Kinh tế, hạ tầng và Đô thị", "", false, 0, 0, null),
    makeOfficer("CB051", "Trần Mạnh Thường", "ubnd", "leader", "Phó Trưởng phòng KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB052", "Thái Thị Hương Ly", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB053", "Nguyễn Thế Anh", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB054", "Phan Văn Tường", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB055", "Trần Đăng Hồng", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB056", "Trần Anh Tuấn", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB057", "Nguyễn Thị Mỹ Dung", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB058", "Phạm Thị Thuý Ly", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB059", "Nguyễn Thị Hiếu", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB060", "Nguyễn Văn Quốc Cường", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB061", "Nguyễn Thị Thu Yến", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB062", "Phan Đăng Khuê", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB063", "Lê Thị Mỹ Nhi", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB064", "Trần Thị Vân", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB065", "Vũ Thị Hải Yến", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB066", "Lê Thị Hà", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB067", "Nguyễn Thị Hồng", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB068", "Phan Thị Tường Vi", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB069", "Nhan Thị Kiều Ngân", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB070", "Phạm Thị Hồng Oanh", "ubnd", "leader", "Chánh Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB071", "Lê Minh Thiện", "ubnd", "leader", "Phó Chánh Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB072", "Nguyễn Thị Lê Na", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB073", "Hoàng Thị Quỳnh Trang", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB074", "Ngô Hữu Hoàng", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB075", "Nguyễn Như Phong", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB076", "Mai Hoài Phong", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB077", "Trần Thị Thu Phương", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB078", "Võ Thị Trúc Mai", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB079", "Trần Cảnh Trang", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB080", "Hoàng Duy", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB081", "Trần Thị Lanh", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB082", "Hoàng Đình Thắng", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB083", "Hoàng Đức Anh", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB084", "Dương Thị Hồng Nhung", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB085", "Trần Thị Phương Thảo", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB086", "Lê Trần Phương Uyên", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB087", "Nguyễn Thị Hiền", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB088", "Nguyễn Thị Băng Tâm", "ubnd", "staff", "Chuyên viên Văn phòng", "", false, 0, 0, null),
    makeOfficer("CB089", "Sử Thị Nhung", "ubnd", "staff", "Trợ lý nhân dân", "", false, 0, 0, null),
    makeOfficer("CB090", "Nguyễn Lan Phương", "ubnd", "staff", "HCC-Bổ sung", "", false, 0, 0, null),
    makeOfficer("CB091", "Trần Thị Thu Hường", "ubnd", "staff", "HCC-Bổ sung", "", false, 0, 0, null),
    makeOfficer("CB092", "Hoàng Thị Hương", "ubnd", "staff", "HCC-Bổ sung", "", false, 0, 0, null),
    makeOfficer("CB093", "Hoàng Thị Xuân Trang", "ubnd", "staff", "Chuyên viên KT, HT và ĐT", "", false, 0, 0, null),
    makeOfficer("CB094", "Nguyễn Hồng Hải", "mttq", "leader", "Ủy viên Ban Thường vụ Đảng ủy, Chủ tịch Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB095", "Nguyễn Đức Nhuận", "mttq", "leader", "ĐUV, Phó Chủ tịch Thường trực Ủy ban MTTQ Việt Nam, Chủ tịch Hội Cựu Chiến binh phường", "", false, 0, 0, null),
    makeOfficer("CB096", "Nguyễn Thị Mỹ Vinh", "mttq", "leader", "ĐUV, Phó Chủ tịch Ủy ban MTTQ Việt Nam, Chủ tịch Hội LHPN phường", "", false, 0, 0, null),
    makeOfficer("CB097", "Nguyễn Thị Minh Hằng", "mttq", "leader", "ĐUV, Phó Chủ tịch Ủy ban MTTQ Việt Nam, Chủ tịch Công Đoàn phường", "", false, 0, 0, null),
    makeOfficer("CB098", "Dư Quang Tài", "mttq", "leader", "ĐUV, Phó Chủ tịch Ủy ban MTTQ Việt Nam, Bí thư Đoàn TNCS HCM phường", "", false, 0, 0, null),
    makeOfficer("CB099", "Phạm Ngọc Quyền", "mttq", "leader", "Phó Chủ tịch Ủy ban MTTQ Việt Nam, Chủ tịch Hội Nông dân phường", "", false, 0, 0, null),
    makeOfficer("CB100", "Hoàng Thị Na", "mttq", "leader", "Phó Chủ tịch Hội LHPN phường", "", false, 0, 0, null),
    makeOfficer("CB101", "Nguyễn Nữ Mai Linh", "mttq", "leader", "Phó Bí thư Đoàn TNCS HCM phường", "", false, 0, 0, null),
    makeOfficer("CB102", "Hồ Sỹ Trọng", "mttq", "leader", "Phó Chủ tịch Hội Cựu Chiến binh phường", "", false, 0, 0, null),
    makeOfficer("CB103", "Mai Chiếm Trung", "mttq", "leader", "Phó Chủ tịch Hội Nông dân phường", "", false, 0, 0, null),
    makeOfficer("CB104", "Võ Thị Thương", "mttq", "leader", "Phó Chủ tịch Công đoàn phường", "", false, 0, 0, null),
    makeOfficer("CB105", "Hồ Xuân Huy", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB106", "Mai Thị Kiều Trang", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB107", "Lê Hoài Linh", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB108", "Hồ Sỹ Phương", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB109", "Hoàng Thị Giang", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB110", "Nguyễn Đức Giao", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB111", "Nguyễn Thị Thu Trang", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam phường", "", false, 0, 0, null),
    makeOfficer("CB112", "Thái Thuỳ Trinh", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam", "", false, 0, 0, null),
    makeOfficer("CB113", "Hồ Thị Thương Huyền", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam", "", false, 0, 0, null),
    makeOfficer("CB114", "Trương Thị Thuý Vân", "mttq", "staff", "Chuyên viên Cơ quan Ủy ban MTTQ Việt Nam", "", false, 0, 0, null),
  ];
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function generateSampleCertSvg(officer) {
  const block = BLOCK_MAP[officer.blockId];
  const ev = officer.evidence || {};
  const certCode = escapeXml(ev.certCode || "BDHVS-QT-2026-XXXX");
  const fullName = escapeXml(officer.name);
  const position = escapeXml(officer.position);
  const blockName = escapeXml(block ? block.fullName : "");
  const score = ev.score ?? "--";
  const duration = ev.duration ?? "--";
  const dateStr = ev.issueDate ? ev.issueDate.split("-").reverse().join("/") : "--/--/----";
  const pilotTag = ev.pilot ? " (Công nhận giai đoạn chạy thử 25/11 - 13/12/2026)" : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="540" viewBox="0 0 840 540">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fffdf8"/>
        <stop offset="100%" stop-color="#f8fafc"/>
      </linearGradient>
    </defs>
    <rect width="840" height="540" fill="url(#bg)"/>
    <rect x="20" y="20" width="800" height="500" rx="8" fill="none" stroke="#b91c1c" stroke-width="4"/>
    <rect x="30" y="30" width="780" height="480" rx="4" fill="none" stroke="#d4a017" stroke-width="1.5"/>
    <text x="420" y="76" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="14" font-weight="700" fill="#1e293b">NỀN TẢNG “BÌNH DÂN HỌC VỤ SỐ” DÀNH CHO CÁN BỘ</text>
    <text x="420" y="98" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12" fill="#64748b">Kế hoạch số 129-KH/TU ngày 18/12/2026 của Tỉnh ủy Quảng Trị</text>
    <line x1="280" y1="114" x2="560" y2="114" stroke="#b91c1c" stroke-width="1.5"/>
    <text x="420" y="162" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="32" font-weight="800" fill="#b91c1c">GIẤY CHỨNG NHẬN</text>
    <text x="420" y="190" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="15" font-weight="600" fill="#334155">HOÀN THÀNH CHƯƠNG TRÌNH CẬP NHẬT KIẾN THỨC, KỸ NĂNG</text>
    <text x="420" y="212" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="14" fill="#475569">về khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số${escapeXml(pilotTag)}</text>
    <text x="420" y="264" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="13" fill="#64748b">Chứng nhận Ông/Bà:</text>
    <text x="420" y="302" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="28" font-weight="800" fill="#0f172a">${fullName}</text>
    <text x="420" y="330" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="15" font-weight="500" fill="#334155">${position} — ${blockName}</text>
    <rect x="135" y="358" width="570" height="66" rx="8" fill="#fef2f2" stroke="#fecaca" stroke-width="1"/>
    <text x="230" y="385" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12" fill="#64748b">ĐIỂM CUỐI KHÓA</text>
    <text x="230" y="409" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="20" font-weight="800" fill="#b91c1c">${score}/100</text>
    <line x1="325" y1="370" x2="325" y2="412" stroke="#fecaca"/>
    <text x="420" y="385" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12" fill="#64748b">THỜI LƯỢNG HỌC</text>
    <text x="420" y="409" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="20" font-weight="800" fill="#0f172a">${duration} phút</text>
    <line x1="515" y1="370" x2="515" y2="412" stroke="#fecaca"/>
    <text x="610" y="385" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12" fill="#64748b">XÁC THỰC VNeID</text>
    <text x="610" y="409" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="17" font-weight="700" fill="#047857">${officer.vneid ? "ĐÃ XÁC THỰC" : "CHƯA XÁC THỰC"}</text>
    <text x="72" y="468" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="#334155">Số hiệu: ${certCode}</text>
    <text x="72" y="489" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="12" fill="#64748b">Ngày cấp: ${dateStr} • cbcc.binhdanhocvuso.gov.vn</text>
    <circle cx="670" cy="466" r="30" fill="#fef2f2" stroke="#b91c1c" stroke-width="2" stroke-dasharray="4 2"/>
    <text x="670" y="463" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="9" font-weight="700" fill="#b91c1c">XÁC NHẬN</text>
    <text x="670" y="476" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="9" font-weight="700" fill="#b91c1c">ĐIỆN TỬ</text>
    <text x="670" y="508" text-anchor="middle" font-family="Be Vietnam Pro, Arial, sans-serif" font-size="10" fill="#64748b">(Bản minh chứng mẫu)</text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
