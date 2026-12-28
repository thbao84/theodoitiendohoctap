/**
 * ============================================================================
 * BACKEND MIỄN PHÍ 100%: GOOGLE SHEETS + GOOGLE DRIVE
 * Dashboard theo dõi tiến độ học tập cấp xã/phường — Kế hoạch 129-KH/TU
 * ----------------------------------------------------------------------------
 * HƯỚNG DẪN CÀI ĐẶT (chỉ mất ~2 phút, không cần thẻ thanh toán):
 * 1. Tạo 1 file Google Sheet mới trên Google Drive.
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa code mặc định, dán toàn bộ nội dung file này vào rồi nhấn Lưu (Ctrl+S).
 * 4. (Tùy chọn) Chọn hàm `setupSheets` trên thanh công cụ -> nhấn Chạy (Run)
 *    để cấp quyền tạo bảng & thư mục lưu minh chứng trên Google Drive.
 * 5. Nhấn Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment):
 *    - Loại: Ứng dụng web (Web app)
 *    - Thực thi dưới tư cách (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Sao chép "URL ứng dụng web" (dạng https://script.google.com/macros/s/.../exec)
 *    và dán vào mục "Kết nối Google Sheets" trên Dashboard.
 * ============================================================================
 */

const SHEET_OFFICERS = "CanBo";
const SHEET_FOCAL = "DauMoi";
const SHEET_SETTINGS = "CauHinh";
const SHEET_UNMATCHED = "ChoDuyet";
const DRIVE_FOLDER_NAME = "MinhChung_KH129";

const SETTINGS_HEADERS = ["key", "value", "updatedAt"];
const UNMATCHED_HEADERS = [
  "id",
  "fileName",
  "fileType",
  "fileUrl",
  "detectedText",
  "certCode",
  "issueDate",
  "cccdMasked",
  "score",
  "duration",
  "reason",
  "submittedBy",
  "submittedAt",
  "scopeRole",
  "updatedAt",
];

const OFFICER_HEADERS = [
  "id",
  "name",
  "blockId",
  "role",
  "position",
  "phone",
  "vneid",
  "commonVideos",
  "specificVideos",
  "certCode",
  "issueDate",
  "score",
  "duration",
  "pilot",
  "reviewState",
  "submittedBy",
  "submittedAt",
  "note",
  "rejectReason",
  "fileName",
  "fileType",
  "fileUrl",
  "updatedAt",
];

const FOCAL_HEADERS = [
  "blockId",
  "name",
  "cccd",
  "position",
  "org",
  "phone",
  "task",
  "techName",
  "techPhone",
  "updatedAt",
];

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, SHEET_OFFICERS, OFFICER_HEADERS);
  ensureSheet_(ss, SHEET_FOCAL, FOCAL_HEADERS);
  ensureSheet_(ss, SHEET_SETTINGS, SETTINGS_HEADERS);
  ensureSheet_(ss, SHEET_UNMATCHED, UNMATCHED_HEADERS);
  getOrCreateDriveFolder_();
  return "Đã khởi tạo bảng CanBo, DauMoi, CauHinh, ChoDuyet và thư mục Google Drive " + DRIVE_FOLDER_NAME;
}

function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f1f5f9");
    sh.setFrozenRows(1);
  }
  return sh;
}

function getOrCreateDriveFolder_() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  const folder = DriveApp.createFolder(DRIVE_FOLDER_NAME);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return folder;
}

function jsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "getAll";
    if (action === "ping") {
      return jsonOutput_({ ok: true, message: "Kết nối Google Sheets thành công!", serverTime: new Date().toISOString() });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const officers = readOfficers_(ensureSheet_(ss, SHEET_OFFICERS, OFFICER_HEADERS));
    const focalPoints = readFocalPoints_(ensureSheet_(ss, SHEET_FOCAL, FOCAL_HEADERS));
    const siteSettings = readSettings_(ensureSheet_(ss, SHEET_SETTINGS, SETTINGS_HEADERS));
    const unmatchedQueue = readUnmatched_(ensureSheet_(ss, SHEET_UNMATCHED, UNMATCHED_HEADERS));
    return jsonOutput_({
      ok: true,
      officers: officers,
      focalPoints: focalPoints,
      siteSettings: siteSettings,
      unmatchedQueue: unmatchedQueue,
      sheetUrl: ss.getUrl(),
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    return jsonOutput_({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const body = JSON.parse(raw);
    const action = body.action || "";
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const shOff = ensureSheet_(ss, SHEET_OFFICERS, OFFICER_HEADERS);
    const shFoc = ensureSheet_(ss, SHEET_FOCAL, FOCAL_HEADERS);

    if (action === "seed") {
      // Ghi đè khởi tạo danh sách cán bộ & đầu mối
      const officers = Array.isArray(body.officers) ? body.officers : [];
      const focalPoints = body.focalPoints || {};

      if (shOff.getLastRow() > 1) {
        shOff.getRange(2, 1, shOff.getLastRow() - 1, OFFICER_HEADERS.length).clearContent();
      }
      if (officers.length > 0) {
        const rows = officers.map(officerToRow_);
        shOff.getRange(2, 1, rows.length, OFFICER_HEADERS.length).setValues(rows);
      }

      if (shFoc.getLastRow() > 1) {
        shFoc.getRange(2, 1, shFoc.getLastRow() - 1, FOCAL_HEADERS.length).clearContent();
      }
      const fRows = Object.keys(focalPoints).map((k) => focalToRow_(focalPoints[k]));
      if (fRows.length > 0) {
        shFoc.getRange(2, 1, fRows.length, FOCAL_HEADERS.length).setValues(fRows);
      }

      return jsonOutput_({
        ok: true,
        message: "Đã đồng bộ khởi tạo " + officers.length + " cán bộ và " + fRows.length + " đầu mối.",
        sheetUrl: ss.getUrl(),
      });
    }

    if (action === "saveOfficer") {
      const officer = body.officer;
      if (!officer || !officer.id) return jsonOutput_({ ok: false, error: "Thiếu mã cán bộ (id)." });
      upsertRow_(shOff, OFFICER_HEADERS.length, officer.id, officerToRow_(officer));
      return jsonOutput_({ ok: true, officer: officer });
    }

    if (action === "deleteOfficer") {
      const id = body.id;
      if (!id) return jsonOutput_({ ok: false, error: "Thiếu mã cán bộ (id)." });
      deleteRowByKey_(shOff, id);
      return jsonOutput_({ ok: true, id: id });
    }

    if (action === "saveFocal") {
      const fp = body.focalPoint;
      if (!fp || !fp.blockId) return jsonOutput_({ ok: false, error: "Thiếu blockId." });
      upsertRow_(shFoc, FOCAL_HEADERS.length, fp.blockId, focalToRow_(fp));
      return jsonOutput_({ ok: true, focalPoint: fp });
    }

    if (action === "uploadEvidence") {
      const officer = body.officer;
      if (!officer || !officer.id || !officer.evidence) {
        return jsonOutput_({ ok: false, error: "Thiếu thông tin cán bộ hoặc minh chứng." });
      }
      const filePayload = body.filePayload; // optional { name, type, base64 }
      let fileUrl = officer.evidence.fileUrl || "";

      if (filePayload && filePayload.base64) {
        const folder = getOrCreateDriveFolder_();
        const safeName = officer.id + "_" + (officer.evidence.certCode || "GCN").replace(/[^\w\-]/g, "_") + "_" + (filePayload.name || "minhchung");
        const bytes = Utilities.base64Decode(filePayload.base64);
        const blob = Utilities.newBlob(bytes, filePayload.type || "application/octet-stream", safeName);
        const driveFile = folder.createFile(blob);
        driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        // Nếu là ảnh thì trả link xem trực tiếp nhúng <img>, nếu là PDF trả link preview
        if ((filePayload.type || "").indexOf("image/") === 0) {
          fileUrl = "https://drive.google.com/thumbnail?id=" + driveFile.getId() + "&sz=w1600";
        } else {
          fileUrl = "https://drive.google.com/file/d/" + driveFile.getId() + "/preview";
        }
        officer.evidence.fileUrl = fileUrl;
        officer.evidence.fileName = filePayload.name || safeName;
        officer.evidence.fileType = filePayload.type || "";
      }

      upsertRow_(shOff, OFFICER_HEADERS.length, officer.id, officerToRow_(officer));
      return jsonOutput_({ ok: true, officer: officer, fileUrl: fileUrl });
    }

    if (action === "reviewEvidence") {
      const officer = body.officer;
      if (!officer || !officer.id) return jsonOutput_({ ok: false, error: "Thiếu mã cán bộ." });
      upsertRow_(shOff, OFFICER_HEADERS.length, officer.id, officerToRow_(officer));
      return jsonOutput_({ ok: true, officer: officer });
    }

    if (action === "saveSettings") {
      const shCfg = ensureSheet_(ss, SHEET_SETTINGS, SETTINGS_HEADERS);
      const settings = body.siteSettings || {};
      const now = new Date().toISOString();
      Object.keys(settings).forEach((k) => {
        upsertRow_(shCfg, SETTINGS_HEADERS.length, k, [k, String(settings[k] ?? ""), now]);
      });
      return jsonOutput_({ ok: true, siteSettings: settings });
    }

    return jsonOutput_({ ok: false, error: "Hành động không hợp lệ: " + action });
  } catch (err) {
    return jsonOutput_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function officerToRow_(o) {
  const ev = o.evidence || {};
  return [
    o.id || "",
    o.name || "",
    o.blockId || "",
    o.role || "staff",
    o.position || "",
    o.phone ? "'" + String(o.phone).replace(/^'/, "") : "",
    o.vneid ? "TRUE" : "FALSE",
    Number(o.commonVideos) || 0,
    Number(o.specificVideos) || 0,
    ev.certCode || "",
    ev.issueDate || "",
    ev.score !== undefined && ev.score !== null && ev.score !== "" ? Number(ev.score) : "",
    ev.duration !== undefined && ev.duration !== null && ev.duration !== "" ? Number(ev.duration) : "",
    ev.pilot ? "TRUE" : "FALSE",
    ev.reviewState || "",
    ev.submittedBy || "",
    ev.submittedAt || "",
    ev.note || "",
    ev.rejectReason || "",
    ev.fileName || "",
    ev.fileType || "",
    ev.fileUrl || "",
    new Date().toISOString(),
  ];
}

function rowToOfficer_(row) {
  const id = String(row[0] || "").trim();
  if (!id) return null;
  const certCode = String(row[9] || "").trim();
  const reviewState = String(row[14] || "").trim();
  let evidence = null;
  if (certCode || reviewState) {
    evidence = {
      certCode: certCode,
      issueDate: formatSheetDate_(row[10]),
      score: row[11] === "" ? 0 : Number(row[11]),
      duration: row[12] === "" ? 0 : Number(row[12]),
      pilot: String(row[13]).toUpperCase() === "TRUE" || row[13] === true,
      reviewState: reviewState || "pending",
      submittedBy: String(row[15] || ""),
      submittedAt: formatSheetDate_(row[16]),
      note: String(row[17] || ""),
      rejectReason: String(row[18] || ""),
      fileName: String(row[19] || ""),
      fileType: String(row[20] || ""),
      fileUrl: String(row[21] || ""),
      fileData: "",
    };
  }
  return {
    id: id,
    name: String(row[1] || ""),
    blockId: String(row[2] || "ubnd"),
    role: String(row[3] || "staff"),
    position: String(row[4] || ""),
    phone: String(row[5] || "").replace(/^'/, ""),
    vneid: String(row[6]).toUpperCase() === "TRUE" || row[6] === true,
    commonVideos: Number(row[7]) || 0,
    specificVideos: Number(row[8]) || 0,
    evidence: evidence,
  };
}

function focalToRow_(fp) {
  return [
    fp.blockId || "",
    fp.name || "",
    fp.cccd ? "'" + String(fp.cccd).replace(/^'/, "") : "",
    fp.position || "",
    fp.org || "",
    fp.phone ? "'" + String(fp.phone).replace(/^'/, "") : "",
    fp.task || "",
    fp.techName || "",
    fp.techPhone ? "'" + String(fp.techPhone).replace(/^'/, "") : "",
    new Date().toISOString(),
  ];
}

function readOfficers_(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];
  const data = sh.getRange(2, 1, lastRow - 1, OFFICER_HEADERS.length).getValues();
  return data.map(rowToOfficer_).filter(Boolean);
}

function readFocalPoints_(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return {};
  const data = sh.getRange(2, 1, lastRow - 1, FOCAL_HEADERS.length).getValues();
  const map = {};
  data.forEach((row) => {
    const blockId = String(row[0] || "").trim();
    if (!blockId) return;
    map[blockId] = {
      blockId: blockId,
      name: String(row[1] || ""),
      cccd: String(row[2] || "").replace(/^'/, ""),
      position: String(row[3] || ""),
      org: String(row[4] || ""),
      phone: String(row[5] || "").replace(/^'/, ""),
      task: String(row[6] || ""),
      techName: String(row[7] || ""),
      techPhone: String(row[8] || "").replace(/^'/, ""),
    };
  });
  return map;
}

function upsertRow_(sh, numCols, key, rowValues) {
  const lastRow = sh.getLastRow();
  if (lastRow > 1) {
    const keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === String(key).trim()) {
        sh.getRange(i + 2, 1, 1, numCols).setValues([rowValues]);
        return;
      }
    }
  }
  sh.appendRow(rowValues);
}

function deleteRowByKey_(sh, key) {
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return;
  const keys = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = keys.length - 1; i >= 0; i--) {
    if (String(keys[i][0]).trim() === String(key).trim()) {
      sh.deleteRow(i + 2);
    }
  }
}

function formatSheetDate_(val) {
  if (!val) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone() || "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  }
  return String(val);
}

function readSettings_(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return {};
  const data = sh.getRange(2, 1, lastRow - 1, 2).getValues();
  const out = {};
  data.forEach((row) => {
    const k = String(row[0] || "").trim();
    if (!k) return;
    out[k] = String(row[1] ?? "");
  });
  return out;
}

function readUnmatched_(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];
  const data = sh.getRange(2, 1, lastRow - 1, UNMATCHED_HEADERS.length).getValues();
  return data
    .map((row) => {
      const id = String(row[0] || "").trim();
      if (!id) return null;
      return {
        id: id,
        fileName: String(row[1] || ""),
        fileType: String(row[2] || ""),
        fileUrl: String(row[3] || ""),
        fileData: "",
        detectedText: String(row[4] || ""),
        certCode: String(row[5] || ""),
        issueDate: formatSheetDate_(row[6]),
        cccdMasked: String(row[7] || ""),
        score: row[8] === "" ? "" : Number(row[8]),
        duration: row[9] === "" ? "" : Number(row[9]),
        reason: String(row[10] || ""),
        submittedBy: String(row[11] || ""),
        submittedAt: formatSheetDate_(row[12]),
        scopeRole: String(row[13] || "public"),
      };
    })
    .filter(Boolean);
}
