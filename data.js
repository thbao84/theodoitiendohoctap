/* ==========================================================================
   Dữ liệu chuẩn & mẫu theo Kế hoạch số 129-KH/TU (18/12/2026) — Tỉnh ủy Quảng Trị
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

const INITIAL_FOCAL_POINTS = {
  dang: {
    blockId: "dang",
    name: "Nguyễn Thị Hồng Nhung",
    cccd: "045188002314",
    position: "Phó Chánh Văn phòng Đảng ủy",
    org: "Đảng ủy Phường Đông Lương",
    phone: "0914228391",
    task: "Nhóm trưởng Khối Đảng — theo dõi, đôn đốc & cập nhật minh chứng GCN",
    techName: "Trần Quốc Bảo",
    techPhone: "0983114502",
  },
  hdnd: {
    blockId: "hdnd",
    name: "Lê Văn Đức",
    cccd: "045085004721",
    position: "Phó Chủ tịch HĐND phường",
    org: "HĐND Phường Đông Lương",
    phone: "0913457210",
    task: "Nhóm trưởng Khối HĐND — đôn đốc đại biểu & cập nhật minh chứng GCN",
    techName: "Phạm Minh Tuấn",
    techPhone: "0975201448",
  },
  ubnd: {
    blockId: "ubnd",
    name: "Hoàng Thị Thanh Mai",
    cccd: "045190006812",
    position: "Công chức Văn phòng – Thống kê",
    org: "UBND Phường Đông Lương",
    phone: "0945612098",
    task: "Nhóm trưởng Khối UBND — tổng hợp tiến độ Đợt 4c & cập nhật GCN",
    techName: "Đặng Hữu Nghị",
    techPhone: "0905334819",
  },
  mttq: {
    blockId: "mttq",
    name: "Võ Văn Kiệt",
    cccd: "045089003549",
    position: "Phó Chủ tịch UBMTTQVN phường",
    org: "UBMTTQVN Phường Đông Lương",
    phone: "0918776342",
    task: "Nhóm trưởng Khối UBMTTQVN — theo dõi các đoàn thể & cập nhật GCN",
    techName: "Nguyễn Thị Lan",
    techPhone: "0962441890",
  },
};

function makeOfficer(id, name, blockId, role, position, phone, vneid, commonVideos, specificVideos, evidence = null) {
  return { id, name, blockId, role, position, phone, vneid, commonVideos, specificVideos, evidence };
}

function makeEvidence(certCode, issueDate, score, duration, reviewState, submittedBy, note = "", pilot = false, rejectReason = "") {
  return {
    certCode,
    issueDate,
    score,
    duration,
    reviewState, // 'approved' | 'pending' | 'rejected'
    submittedBy,
    submittedAt: issueDate,
    note,
    pilot,
    rejectReason,
    fileName: `${certCode}.svg`,
    fileType: "image/svg+xml",
    fileData: "", // generated on demand by generateSampleCertSvg()
  };
}

function generateInitialOfficers() {
  return [
    // === KHỐI ĐẢNG (12 cán bộ) ===
    makeOfficer("CB01", "Trần Đình Quang", "dang", "leader", "Bí thư Đảng ủy", "0912101001", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0011", "2026-12-10", 96, 215, "approved", "Nguyễn Thị Hồng Nhung", "Hoàn thành trong giai đoạn chạy thử.", true)),
    makeOfficer("CB02", "Nguyễn Văn Hùng", "dang", "leader", "Phó Bí thư Thường trực", "0912101002", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0018", "2026-12-18", 92, 208, "approved", "Nguyễn Thị Hồng Nhung", "Đã đối chiếu VNeID và hệ thống trung ương.")),
    makeOfficer("CB03", "Nguyễn Thị Hồng Nhung", "dang", "leader", "Phó Chánh VP Đảng ủy", "0914228391", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0024", "2026-12-19", 94, 224, "approved", "Nguyễn Thị Hồng Nhung", "Đầu mối Khối Đảng hoàn thành gương mẫu.")),
    makeOfficer("CB04", "Lê Thị Thu Hà", "dang", "leader", "Chủ nhiệm UBKT Đảng ủy", "0912101004", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0035", "2026-12-22", 88, 201, "approved", "Nguyễn Thị Hồng Nhung", "Đạt yêu cầu theo KH 129-KH/TU.")),
    makeOfficer("CB05", "Phạm Văn Sơn", "dang", "leader", "Trưởng Ban Tuyên giáo Đảng ủy", "0912101005", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0041", "2026-12-24", 90, 210, "approved", "Nguyễn Thị Hồng Nhung", "")),
    makeOfficer("CB06", "Đỗ Minh Châu", "dang", "staff", "Chuyên viên Tổ chức Đảng", "0912101006", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0052", "2026-12-26", 86, 198, "pending", "Nguyễn Thị Hồng Nhung", "Chờ Ban Chỉ Đạo xác nhận GCN.")),
    makeOfficer("CB07", "Bùi Quốc Việt", "dang", "staff", "Chuyên viên Văn phòng Đảng ủy", "0912101007", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0058", "2026-12-26", 84, 196, "pending", "Nguyễn Thị Hồng Nhung", "Đã nộp bản chụp từ điện thoại.")),
    makeOfficer("CB08", "Trần Quốc Bảo", "dang", "staff", "Cán bộ CNTT / Kỹ thuật", "0983114502", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0061", "2026-12-20", 98, 228, "approved", "Nguyễn Thị Hồng Nhung", "")),
    makeOfficer("CB09", "Hồ Thị Kim Oanh", "dang", "staff", "Bí thư Chi bộ Khu phố 1", "0912101009", true, 11, 11, null),
    makeOfficer("CB10", "Ngô Thanh Bình", "dang", "staff", "Bí thư Chi bộ Khu phố 2", "0912101010", true, 10, 8, null),
    makeOfficer("CB11", "Vũ Đình Trọng", "dang", "staff", "Bí thư Chi bộ Khu phố 3", "0912101011", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0063", "2026-12-23", 76, 182, "rejected", "Nguyễn Thị Hồng Nhung", "Nộp nhầm ảnh chưa có dấu xác nhận", false, "Điểm cuối khóa 76/100 chưa đạt ngưỡng ≥ 80 và thời lượng 182 phút (< 190 phút). Đề nghị học bổ sung và thi lại.")),
    makeOfficer("CB12", "Lương Văn Hải", "dang", "staff", "Bí thư Chi bộ Khu phố 4", "0912101012", false, 0, 0, null),

    // === KHỐI HĐND (8 cán bộ) ===
    makeOfficer("CB13", "Phan Văn Thành", "hdnd", "leader", "Chủ tịch HĐND phường", "0913102001", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0101", "2026-12-11", 95, 220, "approved", "Lê Văn Đức", "Công nhận kết quả chạy thử.", true)),
    makeOfficer("CB14", "Lê Văn Đức", "hdnd", "leader", "Phó Chủ tịch HĐND phường", "0913457210", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0105", "2026-12-17", 93, 212, "approved", "Lê Văn Đức", "Đầu mối Khối HĐND hoàn thành.")),
    makeOfficer("CB15", "Nguyễn Thị Bích Ngọc", "hdnd", "leader", "Trưởng ban Pháp chế HĐND", "0913102003", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0112", "2026-12-21", 89, 205, "approved", "Lê Văn Đức", "")),
    makeOfficer("CB16", "Trương Công Minh", "hdnd", "leader", "Trưởng ban KT-XH HĐND", "0913102004", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0119", "2026-12-25", 87, 199, "pending", "Lê Văn Đức", "Vừa hoàn thành sáng 25/12.")),
    makeOfficer("CB17", "Phạm Minh Tuấn", "hdnd", "staff", "Chuyên viên giúp việc HĐND", "0975201448", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0122", "2026-12-19", 91, 218, "approved", "Lê Văn Đức", "")),
    makeOfficer("CB18", "Đoàn Thị Mỹ Linh", "hdnd", "staff", "Đại biểu HĐND chuyên trách", "0913102006", true, 11, 12, null),
    makeOfficer("CB19", "Mai Xuân Trường", "hdnd", "staff", "Ủy viên Ban Pháp chế", "0913102007", true, 8, 5, null),
    makeOfficer("CB20", "Nguyễn Duy Khang", "hdnd", "staff", "Ủy viên Ban KT-XH", "0913102008", true, 11, 9, null),

    // === KHỐI UBND (20 cán bộ — Đợt 4c: 15/03 - 18/04/2027) ===
    makeOfficer("CB21", "Lê Quang Vinh", "ubnd", "leader", "Chủ tịch UBND phường", "0945103001", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0201", "2026-12-12", 94, 214, "approved", "Hoàng Thị Thanh Mai", "Hoàn thành sớm trong đợt chạy thử.", true)),
    makeOfficer("CB22", "Trần Thị Ngọc Ánh", "ubnd", "leader", "Phó Chủ tịch UBND (KT-ĐT)", "0945103002", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0204", "2026-12-13", 90, 204, "approved", "Hoàng Thị Thanh Mai", "Đợt chạy thử.", true)),
    makeOfficer("CB23", "Nguyễn Hữu Phước", "ubnd", "leader", "Phó Chủ tịch UBND (VH-XH)", "0945103003", true, 11, 10, null),
    makeOfficer("CB24", "Hoàng Thị Thanh Mai", "ubnd", "staff", "CC Văn phòng – Thống kê", "0945612098", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0209", "2026-12-19", 95, 226, "approved", "Hoàng Thị Thanh Mai", "Đầu mối Khối UBND.")),
    makeOfficer("CB25", "Đặng Hữu Nghị", "ubnd", "staff", "CC Văn phòng (phụ trách CNTT)", "0905334819", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0211", "2026-12-20", 97, 229, "approved", "Hoàng Thị Thanh Mai", "")),
    makeOfficer("CB26", "Võ Thị Cẩm Tú", "ubnd", "staff", "CC Tài chính – Kế toán", "0945103006", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0215", "2026-12-27", 88, 202, "pending", "Hoàng Thị Thanh Mai", "Đã học trước đợt 4c.")),
    makeOfficer("CB27", "Nguyễn Văn Tài", "ubnd", "staff", "CC Địa chính – Xây dựng", "0945103007", true, 9, 6, null),
    makeOfficer("CB28", "Lê Thị Kim Liên", "ubnd", "staff", "CC Tư pháp – Hộ tịch", "0945103008", true, 11, 12, null),
    makeOfficer("CB29", "Phạm Quang Huy", "ubnd", "staff", "CC Tư pháp – Hộ tịch", "0945103009", true, 6, 4, null),
    makeOfficer("CB30", "Trần Thị Minh Phương", "ubnd", "staff", "CC Văn hóa – Xã hội", "0945103010", true, 10, 7, null),
    makeOfficer("CB31", "Hồ Sỹ Nam", "ubnd", "staff", "CC Văn hóa – Xã hội", "0945103011", true, 5, 2, null),
    makeOfficer("CB32", "Bùi Thị Thanh Thủy", "ubnd", "staff", "CC Địa chính – Môi trường", "0945103012", true, 4, 0, null),
    makeOfficer("CB33", "Ngô Đức Thắng", "ubnd", "staff", "Chỉ huy trưởng QS phường", "0945103013", false, 0, 0, null),
    makeOfficer("CB34", "Dương Văn Long", "ubnd", "staff", "Chuyên viên Bộ phận Một cửa", "0945103014", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0220", "2026-12-26", 85, 195, "pending", "Hoàng Thị Thanh Mai", "Hoàn thành sớm để phục vụ CĐS Một cửa.")),
    makeOfficer("CB35", "Lê Thị Hoàng Yến", "ubnd", "staff", "Chuyên viên Bộ phận Một cửa", "0945103015", true, 8, 5, null),
    makeOfficer("CB36", "Nguyễn Minh Đạt", "ubnd", "staff", "Thủ quỹ – Văn thư", "0945103016", true, 3, 0, null),
    makeOfficer("CB37", "Trịnh Văn Khoa", "ubnd", "staff", "Cán bộ thú y – khuyến nông", "0945103017", false, 0, 0, null),
    makeOfficer("CB38", "Tô Thị Lan Anh", "ubnd", "staff", "Cán bộ LĐ-TB&XH", "0945103018", false, 0, 0, null),
    makeOfficer("CB39", "Phan Đức Toàn", "ubnd", "staff", "Cán bộ đô thị – trật tự", "0945103019", true, 2, 0, null),
    makeOfficer("CB40", "Đinh Thị Thu Trang", "ubnd", "staff", "Chuyên viên tổng hợp", "0945103020", false, 0, 0, null),

    // === KHỐI UBMTTQVN & CÁC ĐOÀN THỂ (8 cán bộ — Đợt 2) ===
    makeOfficer("CB41", "Nguyễn Xuân Hòa", "mttq", "leader", "Chủ tịch UBMTTQVN phường", "0918104001", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0301", "2026-12-16", 91, 211, "approved", "Võ Văn Kiệt", "")),
    makeOfficer("CB42", "Võ Văn Kiệt", "mttq", "leader", "Phó Chủ tịch UBMTTQVN", "0918776342", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0304", "2026-12-18", 93, 219, "approved", "Võ Văn Kiệt", "Đầu mối Khối UBMTTQVN.")),
    makeOfficer("CB43", "Nguyễn Thị Lan", "mttq", "leader", "Chủ tịch Hội LH Phụ nữ", "0962441890", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0308", "2026-12-21", 89, 206, "approved", "Võ Văn Kiệt", "")),
    makeOfficer("CB44", "Trần Văn Hùng", "mttq", "leader", "Chủ tịch Hội Nông dân", "0918104004", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0312", "2026-12-24", 82, 194, "approved", "Võ Văn Kiệt", "")),
    makeOfficer("CB45", "Lê Hoàng Nam", "mttq", "leader", "Bí thư Đoàn Thanh niên", "0918104005", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0316", "2026-12-26", 96, 222, "pending", "Võ Văn Kiệt", "Đã cập nhật giấy chứng nhận.")),
    makeOfficer("CB46", "Phạm Văn Dũng", "mttq", "leader", "Chủ tịch Hội Cựu chiến binh", "0918104006", true, 11, 10, null),
    makeOfficer("CB47", "Đặng Thị Hồng", "mttq", "staff", "Phó Chủ tịch Hội LH Phụ nữ", "0918104007", true, 9, 8, null),
    makeOfficer("CB48", "Lý Minh Khôi", "mttq", "staff", "Phó Bí thư Đoàn Thanh niên", "0918104008", true, 11, 15,
      makeEvidence("BDHVS-QT-2026-0321", "2026-12-25", 81, 191, "rejected", "Võ Văn Kiệt", "Tệp minh chứng bị mờ", false, "Ảnh giấy chứng nhận bị cắt mất số hiệu góc trên. Đầu mối vui lòng tải lại bản rõ nét.")),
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
