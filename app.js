/* ==========================================================================
   Logic ứng dụng Dashboard theo dõi tiến độ học tập — KH 129-KH/TU
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "kh129_dashboard_state_v3";
  const AUTH_SESSION_KEY = "kh129_auth_role_v3";
  const UNMATCHED_KEY = "kh129_unmatched_queue_v1";
  const SETTINGS_KEY = "kh129_site_settings_v1";

  const DEFAULT_SITE_SETTINGS = {
    brandTitle: "Bình dân học vụ số",
    brandSubtitle: "Cấp xã/phường • KH 129-KH/TU",
    unitLabel: "Đơn vị triển khai",
    unitName: "Hệ thống chính trị phường",
    unitMeta: "Tỉnh Quảng Trị • 04 khối trục",
    pageTitle: "Tổng quan tiến độ học tập",
    pageSubtitle: "Theo dõi thực hiện Kế hoạch số 129-KH/TU ngày 18/12/2026 của Tỉnh ủy Quảng Trị",
    dashboardSectionTitle: "Tiến độ theo 04 khối (trục) cấp xã/phường",
    dashboardSectionDesc: "So sánh tỷ lệ hoàn thành Chương trình cập nhật kiến thức, kỹ năng về KH, CN, ĐMST và CĐS",
  };
  const SYNC_URL_KEY = "kh129_gsheet_api_url";
  const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbw1XBk8mm_S9s0L91L7V4_E5KoOuhqsfDGn-pkMEMsxlckLAs5sq4YfHvmxHGz5bRyk4Q/exec";

  const state = {
    officers: [],
    focalPoints: {},
    currentRole: sessionStorage.getItem(AUTH_SESSION_KEY) || null, // null | 'admin' | 'dang' | 'mttq' | 'nhanuoc'
    currentView: "dashboard",
    uploadedFile: null, // { name, type, dataUrl }
    apiUrl: "",
    lastSyncedAt: "",
    syncState: "offline", // 'offline' | 'syncing' | 'online'
    unmatchedQueue: [],
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
  };

  function loadSiteSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        state.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(raw) };
        return;
      }
    } catch {}
    state.siteSettings = { ...DEFAULT_SITE_SETTINGS };
  }

  function saveSiteSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.siteSettings));
    } catch {}
  }

  function applySiteSettings() {
    const s = state.siteSettings || DEFAULT_SITE_SETTINGS;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || ""; };
    setTxt("brandTitleText", s.brandTitle);
    setTxt("brandSubtitleText", s.brandSubtitle);
    setTxt("sidebarUnitLabel", s.unitLabel);
    setTxt("sidebarUnitName", s.unitName);
    setTxt("sidebarUnitMeta", s.unitMeta);
    setTxt("dashboardSectionTitle", s.dashboardSectionTitle);
    setTxt("dashboardSectionDesc", s.dashboardSectionDesc);
    if (state.currentView === "dashboard") {
      setTxt("pageTitle", s.pageTitle);
      setTxt("pageSubtitle", s.pageSubtitle);
    }
  }

  function openSettingsModal() {
    if (state.currentRole !== "admin") {
      showToast("Chỉ Admin cao nhất mới có quyền tùy chỉnh thông tin trang chủ.", "error");
      return;
    }
    const s = state.siteSettings || DEFAULT_SITE_SETTINGS;
    document.getElementById("setBrandTitle").value = s.brandTitle;
    document.getElementById("setBrandSubtitle").value = s.brandSubtitle;
    document.getElementById("setUnitLabel").value = s.unitLabel;
    document.getElementById("setUnitName").value = s.unitName;
    document.getElementById("setUnitMeta").value = s.unitMeta;
    document.getElementById("setPageTitle").value = s.pageTitle;
    document.getElementById("setPageSubtitle").value = s.pageSubtitle;
    document.getElementById("setDashTitle").value = s.dashboardSectionTitle;
    document.getElementById("setDashDesc").value = s.dashboardSectionDesc;
    openModal("settingsModal");
  }

  function initApiUrl() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("api");
    if (fromQuery && fromQuery.startsWith("https://script.google.com/")) {
      state.apiUrl = fromQuery.trim();
      localStorage.setItem(SYNC_URL_KEY, state.apiUrl);
    } else {
      state.apiUrl = localStorage.getItem(SYNC_URL_KEY) || DEFAULT_API_URL;
    }
  }

  function updateSyncUI(mode = state.syncState, note = "") {
    state.syncState = mode;
    const dot = document.getElementById("syncDot");
    const label = document.getElementById("syncLabel");
    const meta = document.getElementById("syncMeta");
    const quickBtn = document.getElementById("btnQuickSync");
    const disconnectBtn = document.getElementById("btnDisconnectSync");
    const shareBox = document.getElementById("shareLinkBox");
    const shareInput = document.getElementById("shareLinkInput");

    if (!dot || !label || !meta) return;
    dot.className = `sync-dot ${mode}`;

    if (!state.apiUrl) {
      label.textContent = "Lưu trữ cục bộ";
      meta.textContent = "Chưa kết nối Google Sheets";
      if (quickBtn) quickBtn.hidden = true;
      if (disconnectBtn) disconnectBtn.hidden = true;
      if (shareBox) shareBox.hidden = true;
      return;
    }

    if (quickBtn) quickBtn.hidden = false;
    if (disconnectBtn) disconnectBtn.hidden = false;
    if (shareBox && shareInput) {
      const base = window.location.origin + window.location.pathname;
      shareInput.value = `${base}?api=${encodeURIComponent(state.apiUrl)}`;
      shareBox.hidden = false;
    }

    if (mode === "syncing") {
      label.textContent = "Đang đồng bộ...";
      meta.textContent = note || "Đang trao đổi dữ liệu với Google Sheets";
    } else if (mode === "online") {
      label.textContent = "Đã đồng bộ Sheets";
      meta.textContent = note || (state.lastSyncedAt ? `Cập nhật lúc ${state.lastSyncedAt}` : "Dùng chung thời gian thực");
    } else {
      label.textContent = "Lỗi kết nối";
      meta.textContent = note || "Không thể kết nối Google Sheets";
    }
  }

  function explainSyncError(err) {
    const raw = String((err && err.message) || err || "");
    if (/failed to fetch|networkerror|load failed/i.test(raw)) {
      return "Trình duyệt bị chặn CORS/mạng. Hãy kiểm tra: (1) URL phải kết thúc bằng /exec (không phải /dev); (2) Khi Triển khai Apps Script phải chọn Thực thi: Tôi và Ai có quyền truy cập: Bất kỳ ai (Anyone); (3) Mở thử URL trong tab ẩn danh xem có trả về dữ liệu JSON không.";
    }
    return raw;
  }

  async function apiGet(action = "getAll") {
    if (!state.apiUrl) throw new Error("Chưa cấu hình URL Google Apps Script.");
    const sep = state.apiUrl.includes("?") ? "&" : "?";
    const res = await fetch(`${state.apiUrl}${sep}action=${encodeURIComponent(action)}`, {
      method: "GET",
      redirect: "follow",
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("URL không trả về JSON. Có thể bạn chưa chọn quyền truy cập 'Bất kỳ ai (Anyone)' hoặc dán nhầm link /dev.");
    }
    if (!data.ok) throw new Error(data.error || "Lỗi phản hồi từ Google Sheets.");
    return data;
  }

  async function apiPost(payload) {
    if (!state.apiUrl) return null;
    updateSyncUI("syncing", "Đang lưu lên Google Sheets...");
    try {
      const res = await fetch(state.apiUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Google Apps Script chưa trả về JSON. Kiểm tra quyền triển khai 'Bất kỳ ai (Anyone)'.");
      }
      if (!data.ok) throw new Error(data.error || "Lỗi lưu lên Google Sheets.");
      state.lastSyncedAt = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      updateSyncUI("online");
      return data;
    } catch (err) {
      updateSyncUI("offline", "Lỗi đồng bộ — dữ liệu vẫn lưu cục bộ");
      showToast(`Chưa đồng bộ được lên Sheets: ${explainSyncError(err)}`, "error");
      return null;
    }
  }

  async function pullFromSheet(notify = true) {
    if (!state.apiUrl) return;
    updateSyncUI("syncing", "Đang tải dữ liệu dùng chung...");
    try {
      const data = await apiGet("getAll");
      const missingOnSheet = [];
      if (Array.isArray(data.officers) && data.officers.length > 0) {
        const localMap = new Map(state.officers.map((o) => [o.id, o]));
        state.officers = data.officers.map((remote) => {
          const local = localMap.get(remote.id);
          // Nếu trình duyệt này đang có minh chứng mà trên Google Sheets chưa có,
          // giữ lại và tự động đẩy bù lên Google Sheets để không bị mất dữ liệu!
          if (!remote.evidence && local && local.evidence) {
            missingOnSheet.push(local);
            return local;
          }
          return remote;
        });
      }
      if (data.focalPoints && Object.keys(data.focalPoints).length > 0) {
        const merged = { ...state.focalPoints };
        Object.keys(data.focalPoints).forEach((k) => {
          const incoming = data.focalPoints[k] || {};
          const prev = state.focalPoints[k] || INITIAL_FOCAL_POINTS[k] || {};
          merged[k] = { ...prev, ...incoming, pin: incoming.pin || prev.pin || (ROLE_SCOPES[k] && ROLE_SCOPES[k].defaultPin) || "" };
        });
        state.focalPoints = merged;
      }
      if (data.siteSettings && Object.keys(data.siteSettings).length > 0) {
        state.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...data.siteSettings };
        saveSiteSettings();
      }
      const missingUnmatched = [];
      if (Array.isArray(data.unmatchedQueue)) {
        const remoteIds = new Set(data.unmatchedQueue.map((u) => u.id));
        state.unmatchedQueue.forEach((localItem) => {
          if (localItem && localItem.id && !remoteIds.has(localItem.id)) {
            missingUnmatched.push(localItem);
          }
        });
        state.unmatchedQueue = [...missingUnmatched, ...data.unmatchedQueue];
        saveUnmatchedQueue();
      }
      saveState();
      state.lastSyncedAt = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      updateSyncUI("online");
      renderAll();

      // Tự động đẩy bù các minh chứng cục bộ chưa có trên Google Sheets (cả đã khớp và chưa khớp)
      let syncedCount = 0;
      if (missingOnSheet.length > 0) {
        for (const o of missingOnSheet) {
          const filePayload = o.evidence && o.evidence.fileData && o.evidence.fileData.includes(",")
            ? { name: o.evidence.fileName || `${o.id}.png`, type: o.evidence.fileType || "image/png", base64: o.evidence.fileData.split(",")[1] }
            : null;
          const resp = await apiPost({ action: "uploadEvidence", officer: o, filePayload });
          if (resp && resp.ok) {
            if (resp.fileUrl) o.evidence.fileUrl = resp.fileUrl;
            syncedCount++;
          }
        }
        saveState();
      }

      let syncedUmCount = 0;
      if (missingUnmatched.length > 0) {
        for (const item of missingUnmatched) {
          const filePayload = item.fileData && item.fileData.includes(",")
            ? { name: item.fileName || `${item.id}.png`, type: item.fileType || "image/png", base64: item.fileData.split(",")[1] }
            : null;
          const resp = await apiPost({ action: "addUnmatched", item, filePayload });
          if (resp && resp.ok) {
            if (resp.fileUrl) item.fileUrl = resp.fileUrl;
            syncedUmCount++;
          }
        }
        saveUnmatchedQueue();
      }

      if (syncedCount > 0 || syncedUmCount > 0) {
        renderAll();
        showToast(`Đã tự động đồng bộ bù ${syncedCount} minh chứng đã khớp và ${syncedUmCount} hồ sơ chờ duyệt lên Google Sheets!`, "success");
      } else if (notify) {
        const msg = data.officers && data.officers.length === 0
          ? "Kết nối thành công! Sheet đang trống — hãy nhấn 'Đẩy dữ liệu hiện tại lên Sheet' để khởi tạo."
          : `Đã đồng bộ ${state.officers.length} cán bộ từ Google Sheets.`;
        showToast(msg, "success");
      }
    } catch (err) {
      updateSyncUI("offline", "Không thể đọc Google Sheets");
      if (notify) showToast(`Lỗi kết nối Google Sheets: ${explainSyncError(err)}`, "error");
    }
  }

  async function seedToSheet() {
    if (!state.apiUrl) {
      showToast("Vui lòng nhập URL Google Apps Script trước.", "error");
      return;
    }
    if (!confirm(`Đẩy toàn bộ ${state.officers.length} cán bộ và 04 đầu mối hiện tại lên Google Sheets?`)) return;
    const data = await apiPost({
      action: "seed",
      officers: state.officers,
      focalPoints: state.focalPoints,
    });
    if (data && data.ok) {
      showToast(data.message || "Đã khởi tạo dữ liệu lên Google Sheets!", "success");
    }
  }

  // ---------- Storage ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.officers) && parsed.focalPoints) {
          state.officers = parsed.officers;
          state.focalPoints = parsed.focalPoints;
          try { state.unmatchedQueue = JSON.parse(localStorage.getItem(UNMATCHED_KEY) || "[]"); } catch { state.unmatchedQueue = []; }
          return;
        }
      }
    } catch (e) {
      console.warn("Không thể đọc dữ liệu localStorage, dùng dữ liệu mẫu:", e);
    }
    resetToDemoData(false);
  }

  function saveUnmatchedQueue() {
    try {
      localStorage.setItem(UNMATCHED_KEY, JSON.stringify(state.unmatchedQueue));
    } catch {
      // If quota exceeded, strip heavy fileData previews and keep metadata
      const light = state.unmatchedQueue.map((item) => ({ ...item, fileData: "" }));
      try { localStorage.setItem(UNMATCHED_KEY, JSON.stringify(light)); } catch {}
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          officers: state.officers,
          focalPoints: state.focalPoints,
        })
      );
    } catch (e) {
      showToast("Bộ nhớ trình duyệt đầy khi lưu tệp lớn. Hãy dùng ảnh nhẹ hơn (< 1MB).", "error");
    }
  }

  function resetToDemoData(notify = true) {
    state.officers = generateInitialOfficers();
    state.focalPoints = JSON.parse(JSON.stringify(INITIAL_FOCAL_POINTS));
    saveState();
    if (notify) {
      renderAll();
      showToast("Đã khôi phục dữ liệu mẫu (48 cán bộ, 04 khối).", "success");
    }
  }

  // ---------- Derived Status Helpers ----------
  function getOfficerStatus(o) {
    if (o.evidence) {
      if (o.evidence.reviewState === "approved") return "approved";
      if (o.evidence.reviewState === "pending") return "pending";
      if (o.evidence.reviewState === "rejected") return "rejected";
    }
    const totalVideos = (Number(o.commonVideos) || 0) + (Number(o.specificVideos) || 0);
    if (totalVideos > 0 || o.vneid) {
      return totalVideos > 0 ? "learning" : "not_started";
    }
    return "not_started";
  }

  function getStatusMeta(status) {
    switch (status) {
      case "approved":
        return { label: "Đã duyệt GCN", badge: "badge-success", color: "#047857" };
      case "pending":
        return { label: "Chờ duyệt GCN", badge: "badge-warning", color: "#f59e0b" };
      case "rejected":
        return { label: "Cần bổ sung", badge: "badge-danger", color: "#be123c" };
      case "learning":
        return { label: "Đang học", badge: "badge-info", color: "#2563eb" };
      default:
        return { label: "Chưa bắt đầu", badge: "badge-neutral", color: "#94a3b8" };
    }
  }

  function getVideoPct(o) {
    const done = (Number(o.commonVideos) || 0) + (Number(o.specificVideos) || 0);
    return Math.min(100, Math.round((done / 26) * 100));
  }

  function formatScoreText(ev) {
    if (!ev) return "—";
    if (ev.score === "" || ev.score === null || ev.score === undefined || (Number(ev.score) === 0 && ev.autoApproved)) {
      return "Đạt (GCN)";
    }
    return `${ev.score}/100 điểm`;
  }

  function formatDurationText(ev) {
    if (!ev) return "";
    if (ev.duration === "" || ev.duration === null || ev.duration === undefined || Number(ev.duration) === 0) {
      return ev.pilot ? "Chạy thử" : (ev.cccdMasked ? `CCCD: ${ev.cccdMasked}` : "Đã nộp GCN");
    }
    return `${ev.duration} phút${ev.pilot ? " • Chạy thử" : ""}`;
  }

  function extractDriveFileId(url) {
    const s = String(url || "");
    let m = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
    if (m) return m[1];
    m = s.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
    if (m) return m[1];
    m = s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
    if (m) return m[1];
    return "";
  }

  function toDirectDriveImageUrl(url) {
    const id = extractDriveFileId(url);
    if (id) return `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
    return url;
  }

  function toDrivePreviewIframeUrl(url) {
    const id = extractDriveFileId(url);
    if (id) return `https://drive.google.com/file/d/${id}/preview`;
    return url;
  }

  function getDaysUntilDeadline(ddmmyyyy) {
    const parts = String(ddmmyyyy || "").split("/");
    if (parts.length !== 3) return null;
    const target = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 23, 59, 59);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.round((targetStart - todayStart) / (1000 * 60 * 60 * 24));
  }

  function renderDeadlinePill(ddmmyyyy) {
    const days = getDaysUntilDeadline(ddmmyyyy);
    if (days === null) return "";
    if (days > 14) {
      return `<span class="badge badge-success" style="font-size:10.5px;">Còn ${days} ngày</span>`;
    } else if (days > 0) {
      return `<span class="badge badge-warning" style="font-size:10.5px;">Còn ${days} ngày</span>`;
    } else if (days === 0) {
      return `<span class="badge badge-danger" style="font-size:10.5px;">Hôm nay hết hạn!</span>`;
    } else {
      return `<span class="badge badge-danger" style="font-size:10.5px;">Quá hạn ${Math.abs(days)} ngày</span>`;
    }
  }

  function formatDateVN(iso) {
    if (!iso) return "—";
    const parts = String(iso).split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------- Toast ----------
  function showToast(msg, type = "info") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 250);
    }, 3200);
  }

  // ---------- Navigation & Role ----------
  const VIEW_TITLES = {
    dashboard: ["Tổng quan tiến độ học tập", "Theo dõi thực hiện Kế hoạch số 129-KH/TU ngày 18/12/2026 của Tỉnh ủy Quảng Trị"],
    officers: ["Danh sách cán bộ xã/phường", "Quản lý tiến độ video, xác thực VNeID và hồ sơ minh chứng theo 04 khối"],
    evidence: ["Cập nhật & duyệt minh chứng", "Mỗi khối (Đảng, HĐND, UBND, UBMTTQVN) có 01 đầu mối chịu trách nhiệm tải giấy chứng nhận"],
    focal: ["Danh sách đầu mối 04 khối", "Thông tin cán bộ đầu mối triển khai (Nhóm trưởng) và hỗ trợ kỹ thuật CNTT"],
    plan: ["Lộ trình Kế hoạch 129-KH/TU", "Thời gian phân luồng triển khai cấp xã và 04 lớp giám sát chất lượng"],
  };

  function switchView(viewId) {
    state.currentView = viewId;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });

    const [title, sub] = viewId === "dashboard" ? [state.siteSettings.pageTitle, state.siteSettings.pageSubtitle] : (VIEW_TITLES[viewId] || VIEW_TITLES.dashboard);
    document.getElementById("pageTitle").textContent = title;
    document.getElementById("pageSubtitle").textContent = sub;

    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- Role & Access Control ----------
  function getRoleScope(roleId = state.currentRole) {
    return roleId && ROLE_SCOPES[roleId] ? ROLE_SCOPES[roleId] : null;
  }

  function getVisibleBlockIds() {
    const scope = getRoleScope();
    return scope ? scope.blocks : [];
  }

  function getVisibleOfficers() {
    const blocks = getVisibleBlockIds();
    if (!blocks.length) return [];
    return state.officers.filter((o) => blocks.includes(o.blockId));
  }

  function canManageOfficer(o) {
    if (!o) return false;
    return getVisibleBlockIds().includes(o.blockId);
  }

  function getRolePin(roleId) {
    const fp = state.focalPoints[roleId];
    return (fp && fp.pin) || (ROLE_SCOPES[roleId] && ROLE_SCOPES[roleId].defaultPin) || "";
  }

  function getFocalForBlock(blockId) {
    const roleId = (blockId === "hdnd" || blockId === "ubnd") ? "nhanuoc" : blockId;
    return state.focalPoints[roleId] || state.focalPoints[blockId] || INITIAL_FOCAL_POINTS[roleId] || { name: "Chưa phân công", position: "" };
  }

  function openAuthModal(defaultRole = "dang") {
    const sel = document.getElementById("authRoleSelect");
    const inp = document.getElementById("authPinInput");
    const err = document.getElementById("authErrorMsg");
    if (sel && ROLE_SCOPES[defaultRole]) sel.value = defaultRole;
    if (inp) inp.value = "";
    if (err) { err.hidden = true; err.textContent = ""; }
    openModal("authModal");
    setTimeout(() => inp && inp.focus(), 120);
  }

  function logoutRole() {
    state.currentRole = null;
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    renderAll();
    showToast("Đã đăng xuất khỏi quyền đầu mối / Admin.");
  }

  function ensureLockedPanel(container, title, desc, defaultRole = "dang") {
    container.innerHTML = `
      <div class="locked-panel">
        <div class="locked-panel-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h3>${esc(title)}</h3>
        <p>${esc(desc)}</p>
        <button class="btn btn-primary btn-sm" type="button" data-open-auth="${esc(defaultRole)}">Đăng nhập bằng mã PIN</button>
      </div>
    `;
  }

  function applyRoleBanner() {
    const banner = document.getElementById("roleBanner");
    const dot = document.getElementById("roleBannerDot");
    const text = document.getElementById("roleBannerText");
    const scopeTag = document.getElementById("uploadScopeTag");
    const userLabel = document.getElementById("authUserLabel");
    const btnOpen = document.getElementById("btnOpenAuthModal");
    const btnOut = document.getElementById("btnLogout");

    const navOfficers = document.getElementById("nav-officers");
    const navFocal = document.getElementById("nav-focal");
    const syncCard = document.getElementById("syncStatusCard");
    const btnSettings = document.getElementById("btnOpenSettingsModal");
    const btnExport = document.getElementById("btnExportReport");

    const scope = getRoleScope();
    const isLoggedIn = !!scope;
    const isAdmin = state.currentRole === "admin";

    // Sidebar & topbar visibility rules:
    // - Public: hide Danh sách cán bộ, Đầu mối 04 khối, Lưu trữ cục bộ / Google Sheets, Tùy chỉnh trang chủ, Xuất CSV
    // - Block focal point (admin khối): show Danh sách cán bộ (scoped), Đầu mối 04 khối, Xuất CSV; HIDE Lưu trữ cục bộ / Google Sheets & Tùy chỉnh trang chủ
    // - Top Admin (Trần Hoài Bảo): show ALL
    if (navOfficers) navOfficers.hidden = !isLoggedIn;
    if (navFocal) navFocal.hidden = !isLoggedIn;
    if (syncCard) syncCard.hidden = !isAdmin;
    if (btnSettings) btnSettings.hidden = !isAdmin;
    if (btnExport) btnExport.hidden = !isLoggedIn;
    const dashBottomRow = document.getElementById("dashboardBottomRow");
    if (dashBottomRow) dashBottomRow.hidden = !isLoggedIn;

    if (!isLoggedIn) {
      banner.hidden = false;
      banner.style.background = "#eff6ff";
      banner.style.borderBottomColor = "#bfdbfe";
      dot.style.background = "#1d4ed8";
      text.innerHTML = "Chào mừng! Mọi cán bộ đều có thể <strong>tải ảnh / PDF giấy chứng nhận</strong> để hệ thống tự nhận diện và ghi nhận hoàn thành <strong>không cần đăng nhập</strong>.";
      if (scopeTag) scopeTag.textContent = "Tự cập nhật (Công khai)";
      if (userLabel) userLabel.textContent = "Khách";
      if (btnOpen) { btnOpen.textContent = "Đăng nhập Admin"; btnOpen.hidden = false; }
      if (btnOut) btnOut.hidden = true;
      // Redirect away from restricted views if logged out
      if (state.currentView === "officers" || state.currentView === "focal") {
        state.currentView = "dashboard";
        document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
        const dash = document.getElementById("view-dashboard");
        if (dash) dash.classList.add("active");
        document.querySelectorAll(".nav-item").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === "dashboard"));
      }
      return;
    }

    const fp = state.focalPoints[state.currentRole] || {};
    if (userLabel) userLabel.textContent = `${fp.name || scope.shortLabel} (${scope.shortLabel})`;
    if (btnOpen) { btnOpen.textContent = "Đổi vai trò"; btnOpen.hidden = false; }
    if (btnOut) btnOut.hidden = false;

    if (isAdmin) {
      banner.hidden = false;
      banner.style.background = "#f1f5f9";
      banner.style.borderBottomColor = "#cbd5e1";
      dot.style.background = "#0f172a";
      text.innerHTML = `Đang đăng nhập với quyền <strong>Admin cao nhất — Đ/c ${esc(fp.name || "Trần Hoài Bảo")}</strong>. Toàn quyền theo dõi 04 khối, duyệt minh chứng, quản lý đầu mối & lưu trữ.`;
      if (scopeTag) scopeTag.textContent = "Admin chung (Toàn đơn vị)";
    } else {
      banner.hidden = false;
      banner.style.background = scope.soft;
      banner.style.borderBottomColor = scope.color + "33";
      dot.style.background = scope.color;
      text.innerHTML = `Đang đăng nhập: <strong>${esc(scope.label)} — Đ/c ${esc(fp.name)}</strong>. Chỉ hiển thị danh sách cán bộ và minh chứng thuộc phạm vi được giao.`;
      if (scopeTag) scopeTag.textContent = `Phạm vi: ${scope.shortLabel}`;
    }
  }

  // ---------- Render All ----------
  function renderAll() {
    applySiteSettings();
    updateSidebarBadges();
    applyRoleBanner();
    renderCurrentView();
  }

  function renderCurrentView() {
    switch (state.currentView) {
      case "dashboard":
        renderDashboard();
        break;
      case "officers":
        renderOfficersTable();
        break;
      case "evidence":
        renderEvidenceView();
        break;
      case "focal":
        renderFocalPoints();
        break;
      case "plan":
        renderPlanTimeline();
        break;
    }
  }

  function updateSidebarBadges() {
    const total = state.officers.length;
    const pending = state.officers.filter((o) => getOfficerStatus(o) === "pending").length;
    document.getElementById("badgeTotalOfficers").textContent = total;
    const pBadge = document.getElementById("badgePendingEvidence");
    pBadge.textContent = pending;
    pBadge.style.display = pending > 0 ? "inline-block" : "none";
  }

  // ---------- VIEW 1: DASHBOARD ----------
  function renderDashboard() {
    const list = state.officers;
    const total = list.length;
    const approved = list.filter((o) => getOfficerStatus(o) === "approved").length;
    const pending = list.filter((o) => getOfficerStatus(o) === "pending").length;
    const rejected = list.filter((o) => getOfficerStatus(o) === "rejected").length;
    const learning = list.filter((o) => getOfficerStatus(o) === "learning").length;
    const notStarted = list.filter((o) => getOfficerStatus(o) === "not_started").length;
    const vneidCount = list.filter((o) => o.vneid).length;

    const scored = list.filter((o) => o.evidence && o.evidence.score !== "" && o.evidence.score !== null && Number(o.evidence.score) > 0);
    const avgScore = scored.length
      ? (scored.reduce((s, o) => s + Number(o.evidence.score), 0) / scored.length).toFixed(1)
      : "—";
    const approvedPct = total ? Math.round((approved / total) * 100) : 0;
    const vneidPct = total ? Math.round((vneidCount / total) * 100) : 0;

    // KPI Cards
    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Tổng số cán bộ xã/phường</span>
          <span class="kpi-icon" style="background:#eff6ff;color:#1d4ed8;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
        </div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">
          <span class="kpi-pill" style="background:#eff6ff;color:#1d4ed8;">${vneidPct}%</span>
          đã xác thực VNeID (${vneidCount}/${total})
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Hoàn thành &amp; đã duyệt GCN</span>
          <span class="kpi-icon" style="background:#ecfdf5;color:#047857;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </span>
        </div>
        <div class="kpi-value">${approved}<span style="font-size:16px;font-weight:600;color:#64748b;">/${total}</span></div>
        <div class="kpi-sub">
          <span class="kpi-pill" style="background:#ecfdf5;color:#047857;">${approvedPct}%</span>
          đạt yêu cầu KH 129-KH/TU
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Minh chứng chờ duyệt</span>
          <span class="kpi-icon" style="background:#fffbeb;color:#b45309;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </span>
        </div>
        <div class="kpi-value">${pending}</div>
        <div class="kpi-sub">
          ${rejected > 0
            ? `<span class="kpi-pill" style="background:#fff1f2;color:#be123c;">${rejected} cần bổ sung</span> cần đầu mối cập nhật lại`
            : "Tất cả hồ sơ gửi lên đều đạt chuẩn"}
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Điểm cuối khóa trung bình</span>
          <span class="kpi-icon" style="background:#fef2f2;color:#b91c1c;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          </span>
        </div>
        <div class="kpi-value">${avgScore}<span style="font-size:16px;font-weight:600;color:#64748b;">/100</span></div>
        <div class="kpi-sub">
          Ngưỡng đạt theo kế hoạch: <strong>≥ 80 điểm</strong>
        </div>
      </div>
    `;

    // 4 Block Cards
    const blocksGrid = document.getElementById("blocksGrid");
    blocksGrid.innerHTML = BLOCKS.map((blk) => {
      const members = list.filter((o) => o.blockId === blk.id);
      const bTotal = members.length;
      const bApproved = members.filter((o) => getOfficerStatus(o) === "approved").length;
      const bPending = members.filter((o) => getOfficerStatus(o) === "pending").length;
      const bPct = bTotal ? Math.round((bApproved / bTotal) * 100) : 0;
      const fp = getFocalForBlock(blk.id);

      return `
        <div class="block-card" style="--block-color:${blk.color};--block-soft:${blk.soft};" data-jump-block="${blk.id}" title="Nhấn để xem danh sách cán bộ ${esc(blk.name)}">
          <div class="block-head">
            <div>
              <h3 class="block-name">${esc(blk.name)}</h3>
              <span class="block-batch">${esc(blk.batch)} • ${esc(blk.durationText)}</span>
            </div>
            <div class="block-pct">${bPct}%</div>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${bPct}%;"></div>
          </div>
          <div class="block-stats">
            <span>Đã duyệt: <strong>${bApproved}/${bTotal}</strong></span>
            <span>Chờ duyệt: <strong>${bPending}</strong></span>
          </div>
          <div class="block-focal">
            ${state.currentRole ? `<span>Đầu mối: <strong>${esc(fp.name)}</strong></span>` : ""}
            <span class="block-deadline" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;"><span>Hạn: <strong>${esc(blk.deadline)}</strong></span>${renderDeadlinePill(blk.deadline)}</span>
          </div>
        </div>
      `;
    }).join("");

    blocksGrid.querySelectorAll(".block-card").forEach((card) => {
      card.addEventListener("click", () => {
        const bId = card.dataset.jumpBlock;
        if (!state.currentRole) {
          const targetRole = bId === "hdnd" || bId === "ubnd" ? "nhanuoc" : bId;
          openAuthModal(targetRole);
          return;
        }
        if (!getVisibleBlockIds().includes(bId)) {
          showToast("Bạn chỉ có quyền xem danh sách cán bộ thuộc khối mình phụ trách.", "error");
          return;
        }
        document.getElementById("filterBlock").value = bId;
        document.getElementById("filterStatus").value = "all";
        switchView("officers");
      });
    });

    // Horizontal Bar Comparison Chart
    renderHorizontalBarChart(list);

    // Bar Chart (SVG)
    renderBarChart(list);

    // Donut Chart (SVG)
    renderDonutChart({ approved, pending, rejected, learning, notStarted, total });

    // Recent Evidence Table (chỉ hiển thị cho đầu mối / Admin)
    const tbody = document.getElementById("recentEvidenceBody");
    if (!state.currentRole) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px;">Vui lòng <button class="link-btn" type="button" data-open-auth="dang">đăng nhập đầu mối / Admin</button> để xem danh sách minh chứng chi tiết theo khối.</td></tr>`;
    } else {
    const evOfficers = getVisibleOfficers()
      .filter((o) => o.evidence)
      .sort((a, b) => (b.evidence.submittedAt || "").localeCompare(a.evidence.submittedAt || ""))
      .slice(0, 6);

    if (!evOfficers.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px;">Chưa có minh chứng nào được gửi.</td></tr>`;
    } else {
      tbody.innerHTML = evOfficers.map((o) => {
        const blk = BLOCK_MAP[o.blockId];
        const st = getStatusMeta(getOfficerStatus(o));
        return `
          <tr>
            <td class="col-officer">
              <div class="cell-primary">${esc(o.name)}</div>
              <div class="cell-secondary">${esc(o.position)}</div>
            </td>
            <td><span class="badge badge-${blk.id}">${esc(blk.name)}</span></td>
            <td class="col-cert">
              <div class="mono cell-primary" style="font-size:11.5px;">${esc(o.evidence.certCode || "—")}</div>
              <div class="cell-secondary">${formatDateVN(o.evidence.issueDate)}</div>
            </td>
            <td><span class="badge ${st.badge}">${st.label}</span></td>
            <td class="mono">${formatDateVN(o.evidence.submittedAt)}</td>
            <td>
              <button class="btn btn-outline btn-xs" data-preview-id="${o.id}">Xem GCN</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    }

    // Quality Layers
    const passedScore = list.filter((o) => o.evidence && (Number(o.evidence.score) >= 80 || o.evidence.reviewState === "approved")).length;
    const withEv = list.filter((o) => o.evidence).length;
    const fullVideo = list.filter((o) => getVideoPct(o) === 100).length;
    const anomalyCount = list.filter((o) => o.evidence && ((o.evidence.score !== "" && o.evidence.score !== null && Number(o.evidence.score) > 0 && Number(o.evidence.score) < 80) || o.evidence.reviewState === "rejected")).length;

    document.getElementById("qualityLayersContainer").innerHTML = `
      <div class="quality-list">
        <div class="quality-item">
          <div class="quality-top">
            <span>Lớp 1: Xác thực danh tính VNeID</span>
            <span>${vneidCount}/${total} (${vneidPct}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${vneidPct}%;background:#1d4ed8;"></div></div>
          <div class="quality-sub">Đảm bảo đúng người học, chống học hộ.</div>
        </div>

        <div class="quality-item">
          <div class="quality-top">
            <span>Lớp 2: Hoàn thành đủ 26 video</span>
            <span>${fullVideo}/${total} (${total ? Math.round((fullVideo / total) * 100) : 0}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${total ? Math.round((fullVideo / total) * 100) : 0}%;background:#047857;"></div></div>
          <div class="quality-sub">11 video phần chung + 15 video đặc thù luồng.</div>
        </div>

        <div class="quality-item">
          <div class="quality-top">
            <span>Lớp 3: Đạt điểm cuối khóa (≥ 80/100)</span>
            <span>${passedScore}/${withEv || 0} hồ sơ nộp</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${withEv ? Math.round((passedScore / withEv) * 100) : 0}%;background:#b91c1c;"></div></div>
          <div class="quality-sub">Yêu cầu bắt buộc để công nhận hoàn thành.</div>
        </div>

        <div class="quality-item">
          <div class="quality-top">
            <span>Lớp 4: Cảnh báo bất thường / cần rà soát</span>
            <span style="color:${anomalyCount ? "#be123c" : "#047857"};">${anomalyCount} trường hợp</span>
          </div>
          <div class="quality-sub">${anomalyCount ? "Có hồ sơ điểm < 80, thời lượng < 190 phút hoặc ảnh minh chứng cần bổ sung." : "Chưa ghi nhận cảnh báo bất thường nào."}</div>
        </div>
      </div>
    `;
  }

  function renderHorizontalBarChart(list) {
    const container = document.getElementById("horizontalBarChartContainer");
    if (!container) return;

    const rows = BLOCKS.map((blk) => {
      const members = list.filter((o) => o.blockId === blk.id);
      const t = members.length;
      const approved = members.filter((o) => getOfficerStatus(o) === "approved").length;
      const pending = members.filter((o) => getOfficerStatus(o) === "pending").length;
      const pct = t ? Math.round((approved / t) * 100) : 0;
      return `
        <div class="hbar-row">
          <div class="hbar-header">
            <div class="hbar-title">
              <span style="width:10px;height:10px;border-radius:3px;background:${blk.color};display:inline-block;"></span>
              <span>${esc(blk.name)}</span>
              <span class="block-batch" style="--block-color:${blk.color};--block-soft:${blk.soft};margin-top:0;">${esc(blk.batch)}</span> ${renderDeadlinePill(blk.deadline)}
            </div>
            <div class="hbar-values">
              <span>${approved}/${t} đã duyệt${pending ? ` • ${pending} chờ` : ""}</span>
              <span class="hbar-pct" style="color:${blk.color};">${pct}%</span>
            </div>
          </div>
          <div class="hbar-track">
            <div class="hbar-fill" style="width:${pct}%;background:${blk.color};">
              ${pct >= 12 ? `${pct}%` : ""}
            </div>
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="hbar-list">${rows}</div>
      <div class="hbar-scale">
        <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100% (Mục tiêu)</span>
      </div>
    `;
  }

  function renderBarChart(list) {
    const W = 520, H = 240, padL = 42, padR = 16, padT = 18, padB = 46;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const slotW = innerW / BLOCKS.length;

    const bars = BLOCKS.map((blk, i) => {
      const members = list.filter((o) => o.blockId === blk.id);
      const t = members.length || 1;
      const appPct = Math.round((members.filter((o) => getOfficerStatus(o) === "approved").length / t) * 100);
      const subPct = Math.round((members.filter((o) => o.evidence).length / t) * 100);
      const vneidPct = Math.round((members.filter((o) => o.vneid).length / t) * 100);

      const cx = padL + i * slotW + slotW / 2;
      const bw = 20;
      const h1 = (appPct / 100) * innerH;
      const h2 = (subPct / 100) * innerH;
      const h3 = (vneidPct / 100) * innerH;

      return `
        <g>
          <rect x="${cx - bw * 1.5 - 3}" y="${padT + innerH - h1}" width="${bw}" height="${h1}" rx="3" fill="${blk.color}">
            <title>${blk.name} — Đã duyệt GCN: ${appPct}%</title>
          </rect>
          <rect x="${cx - bw * 0.5}" y="${padT + innerH - h2}" width="${bw}" height="${h2}" rx="3" fill="${blk.color}" fill-opacity="0.45">
            <title>${blk.name} — Đã gửi GCN: ${subPct}%</title>
          </rect>
          <rect x="${cx + bw * 0.5 + 3}" y="${padT + innerH - h3}" width="${bw}" height="${h3}" rx="3" fill="#cbd5e1">
            <title>${blk.name} — Xác thực VNeID: ${vneidPct}%</title>
          </rect>
          <text x="${cx}" y="${padT + innerH - Math.max(h1, h2, h3) - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${blk.color}">${appPct}%</text>
          <text x="${cx}" y="${H - 22}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${blk.name}</text>
          <text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#64748b">${blk.batch}</text>
        </g>
      `;
    }).join("");

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = padT + innerH - (v / 100) * innerH;
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="${v === 0 ? "0" : "3 3"}"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b">${v}%</text>
      `;
    }).join("");

    document.getElementById("barChartContainer").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:250px;display:block;">
        ${gridLines}
        ${bars}
      </svg>
      <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-top:8px;font-size:12px;color:#475569;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:10px;height:10px;border-radius:2px;background:#334155;display:inline-block;"></i>Đã duyệt GCN</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:10px;height:10px;border-radius:2px;background:#94a3b8;display:inline-block;"></i>Đã gửi minh chứng</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><i style="width:10px;height:10px;border-radius:2px;background:#cbd5e1;display:inline-block;"></i>Đã xác thực VNeID</span>
      </div>
    `;
  }

  function renderDonutChart({ approved, pending, rejected, learning, notStarted, total }) {
    const items = [
      { label: "Đã duyệt GCN", val: approved, color: "#047857" },
      { label: "Chờ duyệt GCN", val: pending, color: "#f59e0b" },
      { label: "Cần bổ sung", val: rejected, color: "#be123c" },
      { label: "Đang học", val: learning, color: "#2563eb" },
      { label: "Chưa bắt đầu", val: notStarted, color: "#cbd5e1" },
    ];
    const r = 68;
    const c = 2 * Math.PI * r;
    let offset = 0;

    const slices = items.map((it) => {
      if (!it.val || !total) return "";
      const len = (it.val / total) * c;
      const svg = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${it.color}" stroke-width="24" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)"/>`;
      offset += len;
      return svg;
    }).join("");

    const legend = items.map((it) => `
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-dot" style="background:${it.color};"></span>
          <span>${it.label}</span>
        </div>
        <span class="legend-val">${it.val} <span class="text-muted" style="font-weight:500;">(${total ? Math.round((it.val / total) * 100) : 0}%)</span></span>
      </div>
    `).join("");

    document.getElementById("donutChartContainer").innerHTML = `
      <svg viewBox="0 0 180 180" width="172" height="172" aria-label="Biểu đồ cơ cấu trạng thái">
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="#f1f5f9" stroke-width="24"/>
        ${slices}
        <text x="90" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#0f172a">${total ? Math.round((approved / total) * 100) : 0}%</text>
        <text x="90" y="106" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">Hoàn thành</text>
      </svg>
      <div class="chart-legend">${legend}</div>
    `;
  }

  // ---------- VIEW 2: OFFICERS ----------
  function renderOfficersTable() {
    const tbody = document.getElementById("officersTableBody");
    const empty = document.getElementById("officersEmptyState");
    const addBtn = document.getElementById("btnAddOfficer");
    const filterBlockEl = document.getElementById("filterBlock");
    const summaryEl = document.getElementById("officerFilterSummary");

    if (!state.currentRole) {
      if (addBtn) addBtn.hidden = true;
      summaryEl.textContent = "Đã khóa — chỉ đầu mối hoặc Admin mới xem được danh sách cán bộ.";
      tbody.innerHTML = "";
      empty.hidden = false;
      empty.innerHTML = `
        <div class="locked-panel" style="border:none;margin:0;padding:28px 16px;">
          <div class="locked-panel-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <h3>Danh sách cán bộ được bảo mật theo khối</h3>
          <p>Chỉ cán bộ đầu mối (<strong>Đ/c Nguyễn Mai Linh</strong> — Khối Đảng, <strong>Đ/c Dư Quang Tài</strong> — Khối Mặt trận, <strong>Đ/c Hoàng Đình Thắng</strong> — Khối Nhà nước) hoặc Admin chung (<strong>Đ/c Trần Hoài Bảo</strong>) mới xem được danh sách cán bộ.</p>
          <button class="btn btn-primary btn-sm" type="button" data-open-auth="dang">Đăng nhập bằng mã PIN</button>
        </div>
      `;
      return;
    }

    if (addBtn) addBtn.hidden = state.currentRole !== "admin";
    const allowedBlocks = getVisibleBlockIds();
    const scope = getRoleScope();

    // Update block filter dropdown options strictly to allowed blocks
    const prevBlk = filterBlockEl.value;
    if (allowedBlocks.length === 1) {
      const b = BLOCK_MAP[allowedBlocks[0]];
      filterBlockEl.innerHTML = `<option value="${b.id}">${esc(b.name)} (${esc(b.batch)})</option>`;
      filterBlockEl.value = b.id;
    } else {
      filterBlockEl.innerHTML = `<option value="all">${state.currentRole === "admin" ? "Tất cả 04 khối" : "Toàn bộ Khối Nhà nước (HĐND & UBND)"}</option>` +
        allowedBlocks.map((bid) => `<option value="${bid}">${esc(BLOCK_MAP[bid].name)} (${esc(BLOCK_MAP[bid].batch)})</option>`).join("");
      filterBlockEl.value = (prevBlk === "all" || allowedBlocks.includes(prevBlk)) ? prevBlk : "all";
    }

    const q = (document.getElementById("officerSearch").value || "").trim().toLowerCase();
    const blkFilter = filterBlockEl.value;
    const stFilter = document.getElementById("filterStatus").value;
    const roleFilter = document.getElementById("filterRole").value;

    const visibleOfficers = getVisibleOfficers();
    const filtered = visibleOfficers.filter((o) => {
      if (blkFilter !== "all" && o.blockId !== blkFilter) return false;
      if (roleFilter !== "all" && o.role !== roleFilter) return false;
      if (stFilter !== "all" && getOfficerStatus(o) !== stFilter) return false;
      if (q) {
        const hay = `${o.name} ${o.position} ${o.id} ${o.phone || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    summaryEl.textContent =
      `Hiển thị ${filtered.length} / ${visibleOfficers.length} cán bộ thuộc phạm vi: ${scope.shortLabel}`;

    if (!filtered.length) {
      tbody.innerHTML = "";
      empty.hidden = false;
      empty.textContent = "Không tìm thấy cán bộ phù hợp với bộ lọc hiện tại.";
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = filtered.map((o, idx) => {
      const blk = BLOCK_MAP[o.blockId];
      const stKey = getOfficerStatus(o);
      const st = getStatusMeta(stKey);
      const vPct = getVideoPct(o);
      const canEditEv = canManageOfficer(o);

      return `
        <tr>
          <td class="mono text-muted">${idx + 1}</td>
          <td class="col-officer">
            <div class="cell-primary">${esc(o.name)}</div>
            <div class="cell-secondary">${esc(o.position)} ${o.phone ? `• <span class="mono">${esc(o.phone)}</span>` : ""}</div>
          </td>
          <td>
            <span class="badge badge-${blk.id}">${esc(blk.name)}</span>
            <div class="cell-secondary">${o.role === "leader" ? "Lãnh đạo, quản lý" : "Tham mưu, chuyên môn"}</div>
          </td>
          <td>
            ${o.vneid
              ? `<span class="badge badge-success">Đã xác thực</span>`
              : `<span class="badge badge-neutral">Chưa xác thực</span>`}
          </td>
          <td>
            <div class="mini-progress">
              <div class="progress-track"><div class="progress-fill" style="width:${vPct}%;background:${blk.color};"></div></div>
              <span>${o.commonVideos + o.specificVideos}/26</span>
            </div>
            <div class="cell-secondary">Chung: ${o.commonVideos}/11 • Riêng: ${o.specificVideos}/15</div>
          </td>
          <td>
            ${o.evidence
              ? `<div class="mono cell-primary">${formatDateVN(o.evidence.issueDate)}</div>
                 <div class="cell-secondary">${o.evidence.cccdMasked ? `CCCD: ${esc(o.evidence.cccdMasked)}` : (o.evidence.pilot ? "Chạy thử" : "Đã nộp GCN")}</div>`
              : `<span class="text-muted">Chưa có</span>`}
          </td>
          <td class="col-cert">
            ${o.evidence
              ? `<button class="link-btn mono" data-preview-id="${o.id}" style="word-break:break-all;text-align:left;">${esc(o.evidence.certCode)}</button>`
              : `<span class="text-muted">Chưa nộp</span>`}
          </td>
          <td><span class="badge ${st.badge}">${st.label}</span></td>
          <td class="text-right">
            <div class="actions-group">
              ${canEditEv
                ? `<button class="btn btn-outline btn-xs" data-upload-for="${o.id}" title="Cập nhật minh chứng">GCN</button>`
                : ""}
              ${state.currentRole === "admin"
                ? `<button class="btn btn-outline btn-xs" data-edit-officer="${o.id}" title="Sửa thông tin">Sửa</button>
                   <button class="btn btn-outline btn-xs" data-transfer-officer="${o.id}" title="Chuyển đơn vị / khối">Chuyển</button>
                   <button class="btn btn-danger-outline btn-xs" data-delete-officer="${o.id}" title="Xóa">Xóa</button>`
                : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  // ---------- SMART CERTIFICATE RECOGNITION (PDF.js + Tesseract.js OCR) ----------
  const loadedScripts = {};
  function loadScriptOnce(url) {
    if (loadedScripts[url]) return loadedScripts[url];
    loadedScripts[url] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Không tải được thư viện nhận diện: " + url));
      document.head.appendChild(s);
    });
    return loadedScripts[url];
  }

  function removeVietnameseDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeExactVi(str) {
    return String(str || "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseCertMetadata(text) {
    const raw = String(text || "");
    const flat = raw.replace(/\s+/g, " ");
    // Extract hex cert code (e.g. b1e8aa7a9970470c8a4b9d91edb91cb5)
    let certCode = "";
    const hexMatch = flat.match(/\b([a-f0-9]{16,40})\b/i);
    const codeLabelMatch = flat.match(/m[aã]\s*ch[uứ]ng\s*nh[aậ]n[:\s]*([a-z0-9\-_]{6,40})/i);
    if (hexMatch) certCode = hexMatch[1];
    else if (codeLabelMatch) certCode = codeLabelMatch[1];

    // Extract issue date dd/mm/yyyy
    let issueDate = "";
    const dateMatch = flat.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2})/);
    if (dateMatch) {
      const dd = dateMatch[1].padStart(2, "0");
      const mm = dateMatch[2].padStart(2, "0");
      issueDate = `${dateMatch[3]}-${mm}-${dd}`;
    }

    // Extract masked CCCD (e.g. 04419100****)
    let cccdMasked = "";
    const cccdMatch = flat.match(/(0\d{5,11}[\*\d]{2,6})/);
    if (cccdMatch) cccdMasked = cccdMatch[1];

    // Extract score if present
    let score = "";
    const scoreMatch = flat.match(/(\d{2,3}(?:[.,]\d)?)\s*\/\s*100/);
    if (scoreMatch) score = Number(scoreMatch[1].replace(",", "."));

    // Extract duration if present
    let duration = "";
    const durMatch = flat.match(/(\d{2,3})\s*ph[uú]t/i);
    if (durMatch) duration = Number(durMatch[1]);

    return { certCode, issueDate, cccdMasked, score, duration };
  }

  function matchOfficerByCertText(text, candidateOfficers) {
    const exactHay = " " + normalizeExactVi(text) + " ";
    const asciiHay = " " + removeVietnameseDiacritics(text) + " ";

    // 1. Exact diacritic match (prefer longest name first to avoid partial overlaps)
    const exactMatches = candidateOfficers
      .filter((o) => {
        const needle = " " + normalizeExactVi(o.name) + " ";
        return needle.trim().length > 4 && exactHay.includes(needle);
      });
    if (exactMatches.length === 1) return { match: exactMatches[0], method: "exact", candidates: exactMatches };
    if (exactMatches.length > 1) return { match: null, method: "ambiguous", candidates: exactMatches };

    // 2. Accent-insensitive match (handles minor OCR accent misses)
    const asciiMatches = candidateOfficers
      .filter((o) => {
        const needle = " " + removeVietnameseDiacritics(o.name) + " ";
        return needle.trim().length > 4 && asciiHay.includes(needle);
      });
    if (asciiMatches.length === 1) return { match: asciiMatches[0], method: "fuzzy", candidates: asciiMatches };
    if (asciiMatches.length > 1) return { match: null, method: "ambiguous", candidates: asciiMatches };

    return { match: null, method: "none", candidates: [] };
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  function renderCroppedCanvas(source, rx, ry, rw, rh, scale = 2) {
    const sw = source.naturalWidth || source.width;
    const sh = source.naturalHeight || source.height;
    const cx = Math.floor(sw * rx);
    const cy = Math.floor(sh * ry);
    const cw = Math.max(1, Math.floor(sw * rw));
    const ch = Math.max(1, Math.floor(sh * rh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(2400, Math.floor(cw * scale));
    canvas.height = Math.min(1800, Math.floor(ch * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.filter = "grayscale(100%) contrast(165%)";
    ctx.drawImage(source, cx, cy, cw, ch, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  async function extractTextFromCertificate(file, onProgress) {
    let fullText = "";
    let sourceCanvas = null;

    if (file.type === "application/pdf") {
      onProgress("Đang đọc nội dung PDF...", 20);
      await loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const buf = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      let pdfText = "";
      for (let i = 1; i <= Math.min(pdf.numPages, 2); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pdfText += content.items.map((it) => it.str).join(" ") + " ";
      }
      if (pdfText.trim().length >= 30) {
        return { text: pdfText, nameBandText: pdfText };
      }
      // Scanned PDF: render page 1 to canvas for OCR
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      sourceCanvas = document.createElement("canvas");
      sourceCanvas.width = viewport.width;
      sourceCanvas.height = viewport.height;
      await page.render({ canvasContext: sourceCanvas.getContext("2d"), viewport }).promise;
    } else {
      sourceCanvas = await loadImageFromFile(file);
    }

    onProgress("Đang tải bộ nhận diện tiếng Việt (lần đầu ~5s)...", 35);
    await loadScriptOnce("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");

    // Pass 1: Center name band tailored to Bình dân học vụ số certificate layout
    onProgress("Đang nhận diện họ tên trên giấy chứng nhận...", 55);
    const nameCanvas = renderCroppedCanvas(sourceCanvas, 0.12, 0.34, 0.76, 0.19, 2);
    const nameRes = await window.Tesseract.recognize(nameCanvas, "vie", {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          onProgress("Đang nhận diện họ tên trên giấy chứng nhận...", Math.round(50 + m.progress * 25));
        }
      },
    });
    const nameBandText = (nameRes && nameRes.data && nameRes.data.text) || "";

    // Pass 2: Bottom-left QR metadata band (Mã chứng nhận & Ngày cấp)
    onProgress("Đang đọc mã chứng nhận & ngày cấp...", 80);
    const metaCanvas = renderCroppedCanvas(sourceCanvas, 0.03, 0.80, 0.30, 0.18, 2.5);
    const metaRes = await window.Tesseract.recognize(metaCanvas, "eng+vie");
    const metaText = (metaRes && metaRes.data && metaRes.data.text) || "";

    // Check if CCCD band is needed / combine
    const cccdCanvas = renderCroppedCanvas(sourceCanvas, 0.25, 0.48, 0.50, 0.08, 2);
    const cccdRes = await window.Tesseract.recognize(cccdCanvas, "eng+vie");
    const cccdText = (cccdRes && cccdRes.data && cccdRes.data.text) || "";

    fullText = `${nameBandText} ${cccdText} ${metaText}`;
    return { text: fullText, nameBandText, sourceCanvas };
  }

  async function runSmartUploadBatch(fileList) {

    const files = Array.from(fileList || []).filter((f) =>
      ["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(f.type)
    );
    if (!files.length) {
      showToast("Vui lòng chọn tệp ảnh (JPG, PNG, WEBP) hoặc PDF.", "error");
      return;
    }

    const progWrap = document.getElementById("smartProgress");
    const progLabel = document.getElementById("smartProgressLabel");
    const progPct = document.getElementById("smartProgressPct");
    const progBar = document.getElementById("smartProgressBar");
    const resWrap = document.getElementById("smartResultsWrap");
    const resBody = document.getElementById("smartResultsBody");

    progWrap.hidden = false;
    resWrap.hidden = false;
    resBody.innerHTML = "";

    const candidates = state.currentRole ? getVisibleOfficers() : state.officers;
    const submitterName = !state.currentRole
      ? "Cá nhân tự cập nhật"
      : state.currentRole === "admin"
        ? (state.focalPoints.admin && state.focalPoints.admin.name) || "Admin chung"
        : (state.focalPoints[state.currentRole] && state.focalPoints[state.currentRole].name) || "Đầu mối khối";

    let approvedCount = 0;
    let queuedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const setProg = (msg, pct) => {
        progLabel.textContent = `[${i + 1}/${files.length}] ${file.name} — ${msg}`;
        progPct.textContent = `${pct}%`;
        progBar.style.width = `${pct}%`;
      };

      try {
        const extracted = await extractTextFromCertificate(file, setProg);
        let result = matchOfficerByCertText(extracted.nameBandText || extracted.text, candidates);

        // Fallback full-image OCR if cropped center band didn't match
        if (!result.match && extracted.sourceCanvas) {
          setProg("Đang quét toàn bộ ảnh để tìm họ tên...", 88);
          const fullCanvas = renderCroppedCanvas(extracted.sourceCanvas, 0, 0, 1, 1, 1.2);
          const fullRes = await window.Tesseract.recognize(fullCanvas, "vie");
          const fullOcr = (fullRes && fullRes.data && fullRes.data.text) || "";
          extracted.text = `${extracted.text} ${fullOcr}`;
          result = matchOfficerByCertText(extracted.text, candidates);
        }

        const meta = parseCertMetadata(extracted.text);
        const dataUrl = await fileToDataUrl(file);
        const todayIso = new Date().toISOString().slice(0, 10);

        if (result.match) {
          const o = result.match;
          const certCode = meta.certCode || `GCN-${o.id}-${todayIso.replace(/-/g, "")}`;
          const issueDate = meta.issueDate || todayIso;

          o.vneid = true;
          o.commonVideos = 11;
          o.specificVideos = 15;
          o.evidence = {
            certCode,
            issueDate,
            score: meta.score,
            duration: meta.duration,
            pilot: false,
            cccdMasked: meta.cccdMasked || "",
            autoApproved: true,
            reviewState: "approved",
            submittedBy: submitterName,
            submittedAt: todayIso,
            note: `Hệ thống tự động nhận diện (${result.method === "exact" ? "khớp chính xác" : "khớp không dấu"}) từ tệp ${file.name} và tự động phê duyệt hoàn thành.`,
            rejectReason: "",
            fileName: file.name,
            fileType: file.type,
            fileData: !state.apiUrl && file.size <= 700 * 1024 ? dataUrl : "",
            fileUrl: "",
          };

          if (state.apiUrl) {
            setProg("Đang lưu tệp lên Google Drive & Sheets...", 94);
            const resp = await apiPost({
              action: "uploadEvidence",
              officer: o,
              filePayload: {
                name: file.name,
                type: file.type,
                base64: dataUrl.includes(",") ? dataUrl.split(",")[1] : "",
              },
            });
            if (resp && resp.fileUrl) {
              o.evidence.fileUrl = resp.fileUrl;
            }
          }

          approvedCount++;
          const blk = BLOCK_MAP[o.blockId];
          resBody.innerHTML += `
            <tr>
              <td><div class="cell-primary">${esc(file.name)}</div></td>
              <td>
                <div class="cell-primary">${esc(o.name)} <span class="badge badge-${blk.id}">${esc(blk.name)}</span></div>
                <div class="cell-secondary mono">${esc(certCode)} • ${formatDateVN(issueDate)}${meta.cccdMasked ? ` • CCCD: ${esc(meta.cccdMasked)}` : ""}</div>
              </td>
              <td><span class="badge badge-success">Tự động phê duyệt hoàn thành</span></td>
            </tr>
          `;
        } else {
          // Not matched -> push to Admin approval queue
          const reason = result.method === "ambiguous"
            ? `Trùng tên ${result.candidates.length} cán bộ (${result.candidates.map((c) => c.name).join(", ")})`
            : "Không tìm thấy họ tên khớp trong danh sách khối";
          const snippet = (extracted.nameBandText || extracted.text || "").replace(/\s+/g, " ").trim().slice(0, 140);
          const umItem = {
            id: `UM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            fileName: file.name,
            fileType: file.type,
            fileUrl: "",
            fileData: !state.apiUrl && file.size <= 450 * 1024 ? dataUrl : "",
            detectedText: snippet || "(Không đọc được chữ rõ ràng)",
            certCode: meta.certCode || "",
            issueDate: meta.issueDate || todayIso,
            cccdMasked: meta.cccdMasked || "",
            score: meta.score,
            duration: meta.duration,
            reason,
            submittedBy: submitterName,
            submittedAt: todayIso,
            scopeRole: state.currentRole || "public",
          };
          state.unmatchedQueue.unshift(umItem);
          if (state.apiUrl) {
            setProg("Đang chuyển hồ sơ chưa khớp lên Google Sheets & Drive cho Admin...", 94);
            const resp = await apiPost({
              action: "addUnmatched",
              item: umItem,
              filePayload: {
                name: file.name,
                type: file.type,
                base64: dataUrl.includes(",") ? dataUrl.split(",")[1] : "",
              },
            });
            if (resp && resp.fileUrl) {
              umItem.fileUrl = resp.fileUrl;
            }
          }
          queuedCount++;
          resBody.innerHTML += `
            <tr>
              <td><div class="cell-primary">${esc(file.name)}</div></td>
              <td><div class="cell-secondary">${esc(snippet || "Không đọc được chữ rõ ràng")}</div></td>
              <td><span class="badge badge-warning">Chờ Admin phê duyệt</span><div class="cell-secondary">${esc(reason)}</div></td>
            </tr>
          `;
        }
      } catch (err) {
        resBody.innerHTML += `
          <tr>
            <td><div class="cell-primary">${esc(file.name)}</div></td>
            <td><div class="cell-secondary" style="color:#be123c;">${esc(err.message || err)}</div></td>
            <td><span class="badge badge-danger">Lỗi đọc tệp</span></td>
          </tr>
        `;
      }
    }

    saveState();
    saveUnmatchedQueue();
    renderAll();
    progLabel.textContent = `Hoàn tất: ${approvedCount} tự động phê duyệt • ${queuedCount} chờ Admin phê duyệt.`;
    progPct.textContent = "100%";
    progBar.style.width = "100%";
    if (!state.apiUrl) {
      showToast("Lưu ý: Máy này chưa kết nối link Google Sheets dùng chung (?api=...) nên dữ liệu chỉ lưu tạm trên máy này, máy khác sẽ không thấy.", "error");
    } else {
      showToast(`Đã xử lý ${files.length} tệp: ${approvedCount} tự động duyệt, ${queuedCount} chuyển Admin duyệt (đã đồng bộ Google Sheets).`, approvedCount > 0 ? "success" : "info");
    }
  }

  function renderUnmatchedQueue() {
    const card = document.getElementById("unmatchedQueueCard");
    const badge = document.getElementById("unmatchedCountBadge");
    const tbody = document.getElementById("unmatchedQueueBody");
    if (!card || !badge || !tbody) return;

    const visibleQueue = state.currentRole === "admin"
      ? state.unmatchedQueue
      : state.unmatchedQueue.filter((it) => it.scopeRole === state.currentRole);

    if (!state.currentRole || !visibleQueue.length) {
      card.hidden = true;
      return;
    }

    card.hidden = false;
    badge.textContent = visibleQueue.length;
    const isAdmin = state.currentRole === "admin";
    const officerOptions = isAdmin
      ? state.officers.map((o) => `<option value="${o.id}">${esc(o.name)} — ${esc(BLOCK_MAP[o.blockId].name)}</option>`).join("")
      : "";

    tbody.innerHTML = visibleQueue.map((it) => `
      <tr>
        <td>
          <div class="cell-primary">${esc(it.fileName)}</div>
          <div class="cell-secondary mono">${formatDateVN(it.submittedAt)}</div>
        </td>
        <td>
          <div class="cell-secondary" style="max-width:260px;">${esc(it.detectedText)}</div>
          ${it.certCode ? `<div class="mono" style="font-size:11px;color:#334155;">Mã: ${esc(it.certCode)}</div>` : ""}
        </td>
        <td><span class="badge badge-warning">${esc(it.reason)}</span></td>
        <td>${esc(it.submittedBy)}</td>
        <td class="text-right">
          ${isAdmin ? `
            <div class="actions-group" style="flex-wrap:wrap;">
              <select class="filter-select" data-assign-select="${it.id}" style="max-width:200px;padding:4px 6px;font-size:11.5px;">
                <option value="">-- Chọn cán bộ --</option>
                ${officerOptions}
              </select>
              <button class="btn btn-success btn-xs" data-approve-unmatched="${it.id}">Phê duyệt</button>
              ${(it.fileUrl || it.fileData) ? `<button class="btn btn-outline btn-xs" data-preview-unmatched="${it.id}">Xem</button>` : ""}
              <button class="btn btn-danger-outline btn-xs" data-delete-unmatched="${it.id}">Xóa</button>
            </div>
          ` : `<span class="badge badge-neutral">Chờ Đ/c Trần Hoài Bảo duyệt</span>`}
        </td>
      </tr>
    `).join("");
  }

  // ---------- VIEW 3: EVIDENCE ----------
  function renderEvidenceView() {
    const select = document.getElementById("evOfficer");
    const evFilterBlock = document.getElementById("evFilterBlock");
    const allowedOfficers = getVisibleOfficers();
    const allowedBlocks = getVisibleBlockIds();
    const evForm = document.getElementById("evidenceForm");
    const manualDetails = document.getElementById("manualEvidenceDetails");
    if (!state.currentRole) {
      // Public self-service mode: smart dropzone works WITHOUT login, hide manual list & officer table
      if (manualDetails) manualDetails.hidden = true;
      const totApproved = state.officers.filter((o) => getOfficerStatus(o) === "approved").length;
      const totPending = state.officers.filter((o) => getOfficerStatus(o) === "pending").length;
      const totMissing = state.officers.filter((o) => !o.evidence).length;
      document.getElementById("evidenceQueueStats").innerHTML = `
        <div class="queue-stat-list">
          <div class="queue-stat-item">
            <span>Đã hoàn thành (toàn đơn vị)</span>
            <strong style="color:#047857;">${totApproved}/${state.officers.length}</strong>
          </div>
          <div class="queue-stat-item">
            <span>Chờ Admin xác nhận</span>
            <strong style="color:#b45309;">${totPending + state.unmatchedQueue.length}</strong>
          </div>
          <div class="queue-stat-item">
            <span>Chưa nộp giấy chứng nhận</span>
            <strong style="color:#475569;">${totMissing}</strong>
          </div>
        </div>
        <div class="info-callout">
          <strong>Hướng dẫn tự cập nhật:</strong><br/>
          • Tải trực tiếp ảnh/PDF giấy chứng nhận của bạn lên khung bên trái.<br/>
          • Hệ thống tự nhận diện họ tên và <strong>tự động phê duyệt hoàn thành</strong> nếu trùng khớp danh sách.<br/>
          • Nếu không đọc được tên, hồ sơ tự chuyển cho <strong>Admin chung</strong> xác nhận giúp bạn.
        </div>
      `;
      document.getElementById("evidenceListBody").innerHTML = "";
      document.getElementById("evidenceEmptyState").hidden = false;
      document.getElementById("evidenceEmptyState").textContent = "Danh sách chi tiết chỉ hiển thị cho cán bộ đầu mối và Admin sau khi đăng nhập.";
      const um = document.getElementById("unmatchedQueueCard"); if (um) um.hidden = true;
      return;
    }
    if (manualDetails) manualDetails.hidden = false;
    evForm.querySelectorAll("input, select, textarea, button[type='submit']").forEach((el) => { el.disabled = false; });

    if (allowedBlocks.length === 1) {
      const b = BLOCK_MAP[allowedBlocks[0]];
      evFilterBlock.innerHTML = `<option value="${b.id}">${esc(b.name)}</option>`;
      evFilterBlock.value = b.id;
    } else {
      const prevB = evFilterBlock.value;
      evFilterBlock.innerHTML = `<option value="all">${state.currentRole === "admin" ? "Tất cả khối" : "Khối Nhà nước (HĐND & UBND)"}</option>` +
        allowedBlocks.map((bid) => `<option value="${bid}">${esc(BLOCK_MAP[bid].name)}</option>`).join("");
      evFilterBlock.value = (prevB === "all" || allowedBlocks.includes(prevB)) ? prevB : "all";
    }

    const prevVal = select.value;
    select.innerHTML = `<option value="">-- Chọn cán bộ cần cập nhật minh chứng --</option>` +
      allowedOfficers.map((o) => {
        const blk = BLOCK_MAP[o.blockId];
        const st = getStatusMeta(getOfficerStatus(o));
        return `<option value="${o.id}">${esc(o.name)} — ${esc(blk.name)} (${st.label})</option>`;
      }).join("");
    if (allowedOfficers.some((o) => o.id === prevVal)) {
      select.value = prevVal;
    }

    renderUnmatchedQueue();
    // Default date
    const dateInput = document.getElementById("evIssueDate");
    if (!dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    // Queue Stats
    const pendingCount = allowedOfficers.filter((o) => getOfficerStatus(o) === "pending").length;
    const approvedCount = allowedOfficers.filter((o) => getOfficerStatus(o) === "approved").length;
    const rejectedCount = allowedOfficers.filter((o) => getOfficerStatus(o) === "rejected").length;
    const missingCount = allowedOfficers.filter((o) => !o.evidence).length;

    document.getElementById("evidenceQueueStats").innerHTML = `
      <div class="queue-stat-list">
        <div class="queue-stat-item">
          <span>Đã duyệt minh chứng</span>
          <strong style="color:#047857;">${approvedCount}</strong>
        </div>
        <div class="queue-stat-item">
          <span>Chờ Ban Chỉ Đạo duyệt</span>
          <strong style="color:#b45309;">${pendingCount}</strong>
        </div>
        <div class="queue-stat-item">
          <span>Cần bổ sung / gửi lại</span>
          <strong style="color:#be123c;">${rejectedCount}</strong>
        </div>
        <div class="queue-stat-item">
          <span>Chưa nộp giấy chứng nhận</span>
          <strong style="color:#475569;">${missingCount}</strong>
        </div>
      </div>
      <div class="info-callout">
        <strong>Lưu ý theo Kế hoạch 129-KH/TU:</strong><br/>
        • Điểm tổng cuối khóa phải đạt <strong>≥ 80/100 điểm</strong>.<br/>
        • Tổng thời lượng cấp xã: <strong>190 – 230 phút/luồng</strong>.<br/>
        • Cán bộ đã hoàn thành trong giai đoạn chạy thử (<strong>25/11 – 13/12/2026</strong>) được công nhận kết quả, không phải học lại.
      </div>
    `;

    // Evidence List Table
    const blkFilter = document.getElementById("evFilterBlock").value;
    const stFilter = document.getElementById("evFilterState").value;

    const list = allowedOfficers
      .filter((o) => o.evidence)
      .filter((o) => blkFilter === "all" || o.blockId === blkFilter)
      .filter((o) => stFilter === "all" || o.evidence.reviewState === stFilter)
      .sort((a, b) => (b.evidence.submittedAt || "").localeCompare(a.evidence.submittedAt || ""));

    const tbody = document.getElementById("evidenceListBody");
    const empty = document.getElementById("evidenceEmptyState");

    if (!list.length) {
      tbody.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = list.map((o) => {
      const blk = BLOCK_MAP[o.blockId];
      const st = getStatusMeta(o.evidence.reviewState);
      const canReview = state.currentRole === "admin";
      return `
        <tr>
          <td class="col-officer">
            <div class="cell-primary">${esc(o.name)}</div>
            <div class="cell-secondary">${esc(o.position)}</div>
          </td>
          <td><span class="badge badge-${blk.id}">${esc(blk.name)}</span></td>
          <td class="col-cert">
            <div class="mono cell-primary">${esc(o.evidence.certCode)}</div>
            <div class="cell-secondary">${formatDateVN(o.evidence.issueDate)} ${o.evidence.pilot ? "• Chạy thử" : ""}</div>
          </td>
          <td>
            <div class="mono cell-primary">${formatDateVN(o.evidence.issueDate)}</div>
            <div class="cell-secondary">${o.evidence.pilot ? "Đợt chạy thử" : (o.evidence.cccdMasked ? `CCCD: ${esc(o.evidence.cccdMasked)}` : "Đã nộp GCN")}</div>
          </td>
          <td>
            <div>${esc(o.evidence.submittedBy || "—")}</div>
            <div class="cell-secondary mono">${formatDateVN(o.evidence.submittedAt)}</div>
          </td>
          <td>
            <span class="badge ${st.badge}">${st.label}</span>
            ${o.evidence.reviewState === "rejected" && o.evidence.rejectReason
              ? `<div class="cell-secondary" style="color:#be123c;max-width:200px;">${esc(o.evidence.rejectReason)}</div>`
              : ""}
          </td>
          <td class="text-right">
            <div class="actions-group">
              <button class="btn btn-outline btn-xs" data-preview-id="${o.id}">Xem GCN</button>
              ${(canReview || canManageOfficer(o))
                ? `<button class="btn btn-outline btn-xs" data-upload-for="${o.id}" title="Cập nhật lại">Sửa</button>
                   <button class="btn btn-danger-outline btn-xs" data-delete-evidence="${o.id}" title="Xóa minh chứng">Xóa</button>`
                : ""}
              ${canReview && o.evidence.reviewState === "pending"
                ? `<button class="btn btn-success btn-xs" data-quick-approve="${o.id}">Duyệt</button>`
                : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function populateEvidenceFormForOfficer(officerId) {
    const o = state.officers.find((x) => x.id === officerId);
    if (!o) return;
    document.getElementById("evOfficer").value = o.id;
    document.getElementById("evVneid").checked = !!o.vneid;
    document.getElementById("evCommonVideos").value = o.evidence ? 11 : o.commonVideos;
    document.getElementById("evSpecificVideos").value = o.evidence ? 15 : o.specificVideos;

    if (o.evidence) {
      document.getElementById("evCertCode").value = o.evidence.certCode || "";
      document.getElementById("evIssueDate").value = o.evidence.issueDate || new Date().toISOString().slice(0, 10);
      document.getElementById("evScore").value = o.evidence.score ?? "";
      document.getElementById("evDuration").value = o.evidence.duration ?? "";
      document.getElementById("evPilot").checked = !!o.evidence.pilot;
      document.getElementById("evNote").value = o.evidence.note || "";
    } else {
      document.getElementById("evCertCode").value = `BDHVS-QT-2026-${o.id.replace(/\D/g, "").padStart(4, "0")}`;
      document.getElementById("evIssueDate").value = new Date().toISOString().slice(0, 10);
      document.getElementById("evScore").value = "";
      document.getElementById("evDuration").value = 205;
      document.getElementById("evPilot").checked = false;
      document.getElementById("evNote").value = "";
    }
    updateScoreHint();
  }

  function updateScoreHint() {
    const val = Number(document.getElementById("evScore").value);
    const hint = document.getElementById("evScoreHint");
    if (!document.getElementById("evScore").value) {
      hint.textContent = "Theo KH 129-KH/TU: đạt tối thiểu 80/100 điểm.";
      hint.classList.remove("error");
    } else if (val < 80) {
      hint.textContent = "Cảnh báo: Điểm chưa đạt ngưỡng ≥ 80/100 theo quy định.";
      hint.classList.add("error");
    } else {
      hint.textContent = "Đạt điều kiện điểm cuối khóa (≥ 80/100).";
      hint.classList.remove("error");
    }
  }

  // ---------- VIEW 4: FOCAL POINTS ----------
  function renderFocalPoints() {
    const grid = document.getElementById("focalGrid");
    const roleOrder = ["admin", "dang", "mttq", "nhanuoc"];
    grid.innerHTML = roleOrder.map((roleId) => {
      const scope = ROLE_SCOPES[roleId];
      const fp = state.focalPoints[roleId] || INITIAL_FOCAL_POINTS[roleId];
      const members = state.officers.filter((o) => scope.blocks.includes(o.blockId));
      const approved = members.filter((o) => getOfficerStatus(o) === "approved").length;
      const pending = members.filter((o) => getOfficerStatus(o) === "pending").length;
      const canEdit = state.currentRole === "admin";

      return `
        <div class="focal-card" style="--block-color:${scope.color};--block-soft:${scope.soft};">
          <div class="focal-card-header">
            <div>
              <h3>${esc(scope.label)}</h3>
              <div style="font-size:12px;color:#475569;">Phạm vi: ${scope.blocks.map((b) => BLOCK_MAP[b].name).join(" + ")} (${members.length} cán bộ)</div>
            </div>
            <span class="badge" style="background:${scope.soft};color:${scope.color};border:1px solid ${scope.color}33;">${approved}/${members.length} đạt</span>
          </div>
          <div class="focal-card-body">
            <div class="focal-person">
              <div class="avatar">${esc(getInitials(fp.name))}</div>
              <div>
                <div style="font-weight:700;font-size:15px;">${esc(fp.name)}</div>
                <div style="font-size:12.5px;color:#475569;">${esc(fp.position)} • ${esc(fp.org)}</div>
              </div>
            </div>
            <div class="focal-details">
              <div><span class="k">Số CCCD</span><span class="v mono">${esc(fp.cccd || "Chưa cập nhật")}</span></div>
              <div><span class="k">Điện thoại liên hệ</span><span class="v mono">${esc(fp.phone || "Chưa cập nhật")}</span></div>
              <div style="grid-column:span 2;"><span class="k">Phân công nhiệm vụ</span><span class="v">${esc(fp.task || "")}</span></div>
            </div>
            <div class="focal-tech">
              <span><strong>Hỗ trợ kỹ thuật CNTT:</strong> ${esc(fp.techName || "Chưa cập nhật")}</span>
              <span class="mono">${esc(fp.techPhone || "")}</span>
            </div>
          </div>
          <div class="focal-card-footer">
            <span style="font-size:12px;color:#64748b;">Hồ sơ chờ duyệt: <strong>${pending}</strong></span>
            <div class="actions-group">
              ${canEdit ? `<button class="btn btn-outline btn-xs" data-edit-focal="${roleId}">Chỉnh sửa / Đổi PIN</button>` : ""}
              <button class="btn btn-primary btn-xs" data-open-auth="${roleId}">Đăng nhập vai trò này</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  // ---------- VIEW 5: PLAN TIMELINE ----------
  function renderPlanTimeline() {
    document.getElementById("planTimeline").innerHTML = PLAN_TIMELINE.map((item) => `
      <div class="timeline-item" style="--dot-color:${item.color};">
        <div class="tl-date">${esc(item.date)}</div>
        <div>
          <div class="tl-title">${esc(item.title)}</div>
          <div class="tl-desc">${esc(item.desc)}</div>
        </div>
        <span class="badge ${item.badge}">${esc(item.status)}</span>
      </div>
    `).join("");
  }

  // ---------- Modals ----------
  function openModal(id) {
    const m = document.getElementById(id);
    if (m) {
      m.classList.add("open");
      m.setAttribute("aria-hidden", "false");
    }
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    }
  }

  function openTransferModal(officerId) {
    if (state.currentRole !== "admin") {
      showToast("Chỉ Admin chung mới có quyền chuyển đơn vị cán bộ.", "error");
      return;
    }
    const o = state.officers.find((x) => x.id === officerId);
    if (!o) return;
    const curBlk = BLOCK_MAP[o.blockId];
    document.getElementById("trOfficerId").value = o.id;
    document.getElementById("trOfficerName").textContent = o.name;
    document.getElementById("trCurrentInfo").textContent = `Hiện tại: ${curBlk ? curBlk.name : o.blockId} — ${o.position}`;
    document.getElementById("trTargetBlock").value = o.blockId;
    document.getElementById("trNewPosition").value = o.position;
    document.getElementById("trNewRole").value = o.role;
    openModal("transferModal");
  }

  function openOfficerModal(officerId = null) {
    if (state.currentRole !== "admin") {
      showToast("Chỉ Admin chung mới có quyền thêm hoặc chỉnh sửa danh sách cán bộ.", "error");
      return;
    }
    const form = document.getElementById("officerForm");
    form.reset();
    if (officerId) {
      const o = state.officers.find((x) => x.id === officerId);
      if (!o) return;
      document.getElementById("officerModalTitle").textContent = "Chỉnh sửa thông tin cán bộ";
      document.getElementById("offId").value = o.id;
      document.getElementById("offName").value = o.name;
      document.getElementById("offBlock").value = o.blockId;
      document.getElementById("offRole").value = o.role;
      document.getElementById("offPosition").value = o.position;
      document.getElementById("offPhone").value = o.phone || "";
      document.getElementById("offCommonVideos").value = o.commonVideos || 0;
      document.getElementById("offSpecificVideos").value = o.specificVideos || 0;
      document.getElementById("offVneid").checked = !!o.vneid;
    } else {
      document.getElementById("officerModalTitle").textContent = "Thêm cán bộ mới";
      document.getElementById("offId").value = "";
      const allowed = getVisibleBlockIds();
      if (allowed.length) document.getElementById("offBlock").value = allowed[0];
    }
    openModal("officerModal");
  }

  function openFocalModal(blockId) {
    const fp = state.focalPoints[blockId];
    if (!fp) return;
    const scope = ROLE_SCOPES[blockId];
    document.getElementById("focalModalTitle").textContent = `Cập nhật thông tin — ${scope ? scope.label : blockId}`;
    document.getElementById("focBlockId").value = blockId;
    document.getElementById("focName").value = fp.name;
    document.getElementById("focCccd").value = fp.cccd;
    document.getElementById("focPhone").value = fp.phone;
    document.getElementById("focPosition").value = fp.position;
    document.getElementById("focOrg").value = fp.org;
    document.getElementById("focTask").value = fp.task || "";
    document.getElementById("focTechName").value = fp.techName || "";
    document.getElementById("focTechPhone").value = fp.techPhone || "";
    document.getElementById("focPin").value = fp.pin || (scope && scope.defaultPin) || "";
    openModal("focalModal");
  }

  function openPreviewModal(officerId) {
    const o = state.officers.find((x) => x.id === officerId);
    if (!o || !o.evidence) return;
    const ev = o.evidence;
    const blk = BLOCK_MAP[o.blockId];
    const st = getStatusMeta(ev.reviewState);

    let mediaHtml = "";
    const rawUrl = ev.fileUrl || "";
    const driveId = extractDriveFileId(rawUrl);
    if (ev.fileData && ev.fileType === "application/pdf") {
      mediaHtml = `<iframe src="${ev.fileData}" title="PDF Giấy chứng nhận"></iframe>`;
    } else if (ev.fileData) {
      mediaHtml = `<img src="${ev.fileData}" alt="Giấy chứng nhận của ${esc(o.name)}" />`;
    } else if (rawUrl && ev.fileType === "application/pdf") {
      mediaHtml = `<iframe src="${esc(toDrivePreviewIframeUrl(rawUrl))}" title="PDF Giấy chứng nhận" allow="autoplay"></iframe>`;
    } else if (rawUrl && driveId) {
      const thumbUrl = toDirectDriveImageUrl(rawUrl);
      const iframeUrl = toDrivePreviewIframeUrl(rawUrl);
      mediaHtml = `<img id="previewDriveImg" src="${esc(thumbUrl)}" alt="Giấy chứng nhận của ${esc(o.name)}" referrerpolicy="no-referrer" />
                   <iframe id="previewDriveFallback" src="${esc(iframeUrl)}" title="Giấy chứng nhận" allow="autoplay" hidden></iframe>`;
    } else if (rawUrl) {
      mediaHtml = `<img src="${esc(rawUrl)}" alt="Giấy chứng nhận của ${esc(o.name)}" referrerpolicy="no-referrer" />`;
    } else {
      mediaHtml = `<img src="${generateSampleCertSvg(o)}" alt="Giấy chứng nhận của ${esc(o.name)}" />`;
    }

    const isAdmin = state.currentRole === "admin";
    const canManage = isAdmin || canManageOfficer(o);
    const reviewHtml = canManage
      ? `
        <div class="review-box">
          ${isAdmin ? `
            <label for="reviewReasonInput" style="font-size:12.5px;font-weight:600;">Ý kiến xử lý / lý do yêu cầu bổ sung:</label>
            <textarea id="reviewReasonInput" rows="2" placeholder="VD: Ảnh mờ, thiếu mã chứng nhận, nhầm người...">${esc(ev.rejectReason || "")}</textarea>
          ` : (ev.reviewState === "rejected" && ev.rejectReason
            ? `<div class="info-callout" style="background:#fff1f2;border-color:#fecdd3;color:#9f1239;margin-top:0;">
                 <strong>Lý do yêu cầu bổ sung:</strong> ${esc(ev.rejectReason)}
               </div>`
            : "")}
          <div class="review-actions" style="justify-content:space-between;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" id="btnModalEditEv" data-id="${o.id}">Cập nhật minh chứng</button>
              <button class="btn btn-danger-outline btn-sm" id="btnModalDeleteEv" data-id="${o.id}">Xóa minh chứng</button>
            </div>
            ${isAdmin ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-danger-outline btn-sm" id="btnModalReject" data-id="${o.id}">Yêu cầu bổ sung</button>
                <button class="btn btn-success btn-sm" id="btnModalApprove" data-id="${o.id}">Duyệt minh chứng</button>
              </div>
            ` : ""}
          </div>
        </div>
      `
      : ev.reviewState === "rejected" && ev.rejectReason
        ? `<div class="info-callout" style="background:#fff1f2;border-color:#fecdd3;color:#9f1239;">
             <strong>Lý do yêu cầu bổ sung:</strong> ${esc(ev.rejectReason)}
           </div>`
        : "";

    document.getElementById("previewModalTitle").textContent = `Giấy chứng nhận — ${o.name}`;
    document.getElementById("previewModalBody").innerHTML = `
      <div class="preview-cert-box">${mediaHtml}</div>
      <div class="preview-meta-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
        <div class="preview-meta-item"><span>Khối / Trục</span><strong>${esc(blk.name)} (${esc(blk.batch)})</strong></div>
        <div class="preview-meta-item"><span>Số hiệu / Mã GCN</span><strong class="mono">${esc(ev.certCode || "—")}</strong></div>
        <div class="preview-meta-item"><span>Trạng thái duyệt</span><strong><span class="badge ${st.badge}">${st.label}</span></strong></div>
        <div class="preview-meta-item"><span>Đầu mối cập nhật</span><strong>${esc(ev.submittedBy || "—")} (${formatDateVN(ev.submittedAt)})</strong></div>
      </div>
      ${ev.note ? `<p style="font-size:12.5px;color:#475569;margin:0 0 14px;"><strong>Ghi chú:</strong> ${esc(ev.note)}</p>` : ""}
      ${reviewHtml}
    `;

    openModal("previewModal");

    // Fallback to embedded Drive preview iframe if thumbnail image fails to load
    const driveImg = document.getElementById("previewDriveImg");
    const driveIframe = document.getElementById("previewDriveFallback");
    if (driveImg && driveIframe) {
      driveImg.addEventListener("error", () => {
        driveImg.hidden = true;
        driveIframe.hidden = false;
      });
    }

    const btnEditEv = document.getElementById("btnModalEditEv");
    const btnDeleteEv = document.getElementById("btnModalDeleteEv");
    const btnApprove = document.getElementById("btnModalApprove");
    const btnReject = document.getElementById("btnModalReject");

    if (btnEditEv) {
      btnEditEv.addEventListener("click", () => {
        closeModal("previewModal");
        switchView("evidence");
        const details = document.getElementById("manualEvidenceDetails");
        if (details) details.open = true;
        populateEvidenceFormForOfficer(o.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    if (btnDeleteEv) {
      btnDeleteEv.addEventListener("click", () => {
        if (confirm(`Xóa minh chứng (giấy chứng nhận) của "${o.name}"?`)) {
          deleteEvidence(o.id);
          closeModal("previewModal");
        }
      });
    }
    if (btnApprove) {
      btnApprove.addEventListener("click", () => {
        approveEvidence(o.id);
        closeModal("previewModal");
      });
    }
    if (btnReject) {
      btnReject.addEventListener("click", () => {
        const reason = document.getElementById("reviewReasonInput").value.trim();
        if (!reason) {
          showToast("Vui lòng nhập lý do yêu cầu bổ sung.", "error");
          return;
        }
        rejectEvidence(o.id, reason);
        closeModal("previewModal");
      });
    }
  }

  function deleteEvidence(officerId) {
    const o = state.officers.find((x) => x.id === officerId);
    if (!o) return;
    o.evidence = null;
    o.vneid = false;
    o.commonVideos = 0;
    o.specificVideos = 0;
    saveState();
    renderAll();
    showToast(`Đã xóa minh chứng của ${o.name}.`, "success");
    if (state.apiUrl) {
      apiPost({ action: "saveOfficer", officer: o });
    }
  }

  function approveEvidence(officerId) {
    const o = state.officers.find((x) => x.id === officerId);
    if (!o || !o.evidence) return;
    o.evidence.reviewState = "approved";
    o.evidence.rejectReason = "";
    saveState();
    renderAll();
    showToast(`Đã duyệt minh chứng cho ${o.name}.`, "success");
    if (state.apiUrl) {
      apiPost({ action: "reviewEvidence", officer: o });
    }
  }

  function rejectEvidence(officerId, reason) {
    const o = state.officers.find((x) => x.id === officerId);
    if (!o || !o.evidence) return;
    o.evidence.reviewState = "rejected";
    o.evidence.rejectReason = reason;
    saveState();
    renderAll();
    showToast(`Đã gửi yêu cầu bổ sung cho ${o.name}.`, "info");
    if (state.apiUrl) {
      apiPost({ action: "reviewEvidence", officer: o });
    }
  }

  // ---------- CSV Export (UTF-8 BOM for Excel Vietnam) ----------
  function downloadCsv(filename, rows) {
    const csvContent = "\uFEFF" + rows.map((r) =>
      r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportProgressCsv() {
    if (!state.currentRole) {
      showToast("Vui lòng đăng nhập đầu mối / Admin để xuất danh sách cán bộ.", "error");
      openAuthModal("dang");
      return;
    }
    const headers = [
      "Mã CB", "Họ và tên", "Khối", "Đợt", "Vai trò", "Chức vụ", "SĐT",
      "Xác thực VNeID", "Video chung (/11)", "Video riêng (/15)",
      "Số hiệu GCN", "Ngày cấp", "Điểm (/100)", "Thời lượng (phút)",
      "Công nhận chạy thử", "Trạng thái", "Đầu mối gửi", "Ghi chú / Lý do"
    ];
    const rows = [headers];
    getVisibleOfficers().forEach((o) => {
      const blk = BLOCK_MAP[o.blockId];
      const st = getStatusMeta(getOfficerStatus(o));
      const ev = o.evidence;
      rows.push([
        o.id, o.name, blk.name, blk.batch,
        o.role === "leader" ? "Lãnh đạo, quản lý" : "Tham mưu, chuyên môn",
        o.position, o.phone || "",
        o.vneid ? "Có" : "Chưa",
        o.commonVideos, o.specificVideos,
        ev ? ev.certCode : "", ev ? formatDateVN(ev.issueDate) : "",
        ev ? ev.score : "", ev ? ev.duration : "",
        ev && ev.pilot ? "Có" : "Không",
        st.label,
        ev ? ev.submittedBy : "",
        ev ? (ev.rejectReason || ev.note || "") : "",
      ]);
    });
    downloadCsv(`Bao_cao_tien_do_KH129_${new Date().toISOString().slice(0, 10)}.csv`, rows);
    showToast("Đã xuất báo cáo tiến độ học tập (CSV).", "success");
  }

  function exportFocalCsv() {
    const headers = ["Khối", "Đợt", "Họ và tên đầu mối", "Số CCCD", "Chức vụ", "Cơ quan công tác", "SĐT liên hệ", "Phân công nhiệm vụ", "Đầu mối kỹ thuật CNTT", "SĐT kỹ thuật"];
    const rows = [headers];
    ["admin", "dang", "mttq", "nhanuoc"].forEach((roleId) => {
      const scope = ROLE_SCOPES[roleId];
      const fp = state.focalPoints[roleId] || INITIAL_FOCAL_POINTS[roleId];
      rows.push([scope.label, scope.blocks.map((b) => BLOCK_MAP[b].name).join(" + "), fp.name, `'${fp.cccd}`, fp.position, fp.org, `'${fp.phone}`, fp.task, fp.techName, `'${fp.techPhone}`]);
    });
    downloadCsv(`Danh_sach_dau_moi_KH129_${new Date().toISOString().slice(0, 10)}.csv`, rows);
    showToast("Đã xuất danh sách cán bộ đầu mối 04 khối (CSV).", "success");
  }

  // ---------- File Dropzone ----------
  function handleFileSelected(file) {
    if (!file) return;
    const valid = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
    if (!valid.includes(file.type)) {
      showToast("Chỉ hỗ trợ tệp ảnh PNG, JPG, WEBP hoặc PDF.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("Dung lượng tệp vượt quá 2MB. Vui lòng nén nhẹ hơn.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      state.uploadedFile = { name: file.name, type: file.type, dataUrl: reader.result };
      const preview = document.getElementById("dropzonePreview");
      const text = document.getElementById("dropzoneText");
      text.hidden = true;
      preview.hidden = false;
      preview.innerHTML = file.type === "application/pdf"
        ? `<div class="badge badge-info">PDF: ${esc(file.name)} (${Math.round(file.size / 1024)} KB)</div>`
        : `<img src="${reader.result}" alt="Xem trước minh chứng" /><div style="font-size:12px;"><strong>${esc(file.name)}</strong><br/>${Math.round(file.size / 1024)} KB</div>`;
    };
    reader.readAsDataURL(file);
  }

  function clearUploadedFile() {
    state.uploadedFile = null;
    document.getElementById("evFile").value = "";
    document.getElementById("dropzoneText").hidden = false;
    document.getElementById("dropzonePreview").hidden = true;
    document.getElementById("dropzonePreview").innerHTML = "";
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // Mobile sidebar toggle
    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarBackdrop").classList.add("open");
    });
    const closeSidebar = () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("open");
    };
    document.getElementById("sidebarClose").addEventListener("click", closeSidebar);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeSidebar);

    // Site Settings Modal (Admin only)
    const btnSettingsOpen = document.getElementById("btnOpenSettingsModal");
    if (btnSettingsOpen) btnSettingsOpen.addEventListener("click", openSettingsModal);
    const settingsForm = document.getElementById("settingsForm");
    if (settingsForm) {
      settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (state.currentRole !== "admin") return;
        state.siteSettings = {
          brandTitle: document.getElementById("setBrandTitle").value.trim(),
          brandSubtitle: document.getElementById("setBrandSubtitle").value.trim(),
          unitLabel: document.getElementById("setUnitLabel").value.trim(),
          unitName: document.getElementById("setUnitName").value.trim(),
          unitMeta: document.getElementById("setUnitMeta").value.trim(),
          pageTitle: document.getElementById("setPageTitle").value.trim(),
          pageSubtitle: document.getElementById("setPageSubtitle").value.trim(),
          dashboardSectionTitle: document.getElementById("setDashTitle").value.trim(),
          dashboardSectionDesc: document.getElementById("setDashDesc").value.trim(),
        };
        saveSiteSettings();
        applySiteSettings();
        closeModal("settingsModal");
        showToast("Đã cập nhật thông tin đơn vị & trang chủ!", "success");
        if (state.apiUrl) {
          apiPost({ action: "saveSettings", siteSettings: state.siteSettings });
        }
      });
    }
    const btnResetSettings = document.getElementById("btnResetSettings");
    if (btnResetSettings) {
      btnResetSettings.addEventListener("click", () => {
        state.siteSettings = { ...DEFAULT_SITE_SETTINGS };
        saveSiteSettings();
        applySiteSettings();
        openSettingsModal();
        showToast("Đã khôi phục nội dung mặc định.");
        if (state.apiUrl) {
          apiPost({ action: "saveSettings", siteSettings: state.siteSettings });
        }
      });
    }

    // Auth Modal & Logout
    document.getElementById("btnOpenAuthModal").addEventListener("click", () => openAuthModal(state.currentRole || "dang"));
    document.getElementById("btnLogout").addEventListener("click", logoutRole);
    document.getElementById("authForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const roleId = document.getElementById("authRoleSelect").value;
      const pin = document.getElementById("authPinInput").value.trim();
      const err = document.getElementById("authErrorMsg");
      const expected = getRolePin(roleId);
      if (pin !== expected) {
        err.textContent = "Mã PIN không chính xác. Vui lòng kiểm tra lại.";
        err.hidden = false;
        return;
      }
      state.currentRole = roleId;
      sessionStorage.setItem(AUTH_SESSION_KEY, roleId);
      closeModal("authModal");
      renderAll();
      const fp = state.focalPoints[roleId] || {};
      showToast(`Xin chào ${fp.name || ROLE_SCOPES[roleId].shortLabel} — đã mở quyền ${ROLE_SCOPES[roleId].label}.`, "success");
    });

    document.getElementById("btnQuickUploadBanner").addEventListener("click", () => {
      switchView("evidence");
    });
    document.getElementById("btnExportReport").addEventListener("click", exportProgressCsv);
    document.getElementById("btnExportFocal").addEventListener("click", exportFocalCsv);
    document.getElementById("btnPrint").addEventListener("click", () => window.print());
    document.getElementById("btnResetDemoData").addEventListener("click", () => {
      if (confirm("Khôi phục lại dữ liệu mẫu ban đầu? Các thay đổi cục bộ sẽ được thay thế.")) {
        resetToDemoData(true);
      }
    });

    // Filters
    ["officerSearch", "filterBlock", "filterStatus", "filterRole"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderOfficersTable);
      document.getElementById(id).addEventListener("change", renderOfficersTable);
    });
    ["evFilterBlock", "evFilterState"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderEvidenceView);
    });

    // Add Officer
    document.getElementById("btnAddOfficer").addEventListener("click", () => openOfficerModal(null));

    // Transfer form submit (Admin only)
    document.getElementById("transferForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.currentRole !== "admin") {
        showToast("Chỉ Admin chung mới có quyền chuyển đơn vị cán bộ.", "error");
        return;
      }
      const id = document.getElementById("trOfficerId").value;
      const o = state.officers.find((x) => x.id === id);
      if (!o) return;
      const oldBlkName = BLOCK_MAP[o.blockId] ? BLOCK_MAP[o.blockId].name : o.blockId;
      const newBlkId = document.getElementById("trTargetBlock").value;
      const newBlkName = BLOCK_MAP[newBlkId] ? BLOCK_MAP[newBlkId].name : newBlkId;
      const newPos = document.getElementById("trNewPosition").value.trim() || o.position;
      const newRole = document.getElementById("trNewRole").value || o.role;

      o.blockId = newBlkId;
      o.position = newPos;
      o.role = newRole;
      saveState();
      closeModal("transferModal");
      renderAll();
      showToast(`Đã chuyển ${o.name} từ ${oldBlkName} sang ${newBlkName}.`, "success");
      if (state.apiUrl) {
        apiPost({ action: "saveOfficer", officer: o });
      }
    });

    // Officer form submit
    document.getElementById("officerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.currentRole !== "admin") {
        showToast("Chỉ Admin chung mới có quyền thêm hoặc chỉnh sửa danh sách cán bộ.", "error");
        return;
      }
      const id = document.getElementById("offId").value;
      const payload = {
        name: document.getElementById("offName").value.trim(),
        blockId: document.getElementById("offBlock").value,
        role: document.getElementById("offRole").value,
        position: document.getElementById("offPosition").value.trim(),
        phone: document.getElementById("offPhone").value.trim(),
        commonVideos: Math.min(11, Math.max(0, Number(document.getElementById("offCommonVideos").value) || 0)),
        specificVideos: Math.min(15, Math.max(0, Number(document.getElementById("offSpecificVideos").value) || 0)),
        vneid: document.getElementById("offVneid").checked,
      };
      let savedOfficer = null;
      if (id) {
        const idx = state.officers.findIndex((x) => x.id === id);
        if (idx >= 0) {
          state.officers[idx] = { ...state.officers[idx], ...payload };
          savedOfficer = state.officers[idx];
        }
        showToast(`Đã cập nhật cán bộ ${payload.name}.`, "success");
      } else {
        const nextNum = state.officers.reduce((m, o) => Math.max(m, Number(String(o.id).replace(/\D/g, "")) || 0), 0) + 1;
        savedOfficer = { id: `CB${String(nextNum).padStart(2, "0")}`, ...payload, evidence: null };
        state.officers.push(savedOfficer);
        showToast(`Đã thêm cán bộ ${payload.name}.`, "success");
      }
      saveState();
      closeModal("officerModal");
      renderAll();
      if (state.apiUrl && savedOfficer) {
        apiPost({ action: "saveOfficer", officer: savedOfficer });
      }
    });

    // Focal form submit
    document.getElementById("focalForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const blockId = document.getElementById("focBlockId").value;
      state.focalPoints[blockId] = {
        blockId,
        name: document.getElementById("focName").value.trim(),
        cccd: document.getElementById("focCccd").value.trim(),
        phone: document.getElementById("focPhone").value.trim(),
        position: document.getElementById("focPosition").value.trim(),
        org: document.getElementById("focOrg").value.trim(),
        task: document.getElementById("focTask").value.trim(),
        techName: document.getElementById("focTechName").value.trim(),
        techPhone: document.getElementById("focTechPhone").value.trim(),
        pin: document.getElementById("focPin").value.trim() || getRolePin(blockId),
      };
      saveState();
      closeModal("focalModal");
      renderAll();
      showToast(`Đã cập nhật thông tin ${ROLE_SCOPES[blockId].label}.`, "success");
      if (state.apiUrl) {
        apiPost({ action: "saveFocal", focalPoint: state.focalPoints[blockId] });
      }
    });

    // Evidence officer select & score hint
    document.getElementById("evOfficer").addEventListener("change", (e) => {
      if (e.target.value) populateEvidenceFormForOfficer(e.target.value);
    });
    document.getElementById("evScore").addEventListener("input", updateScoreHint);

    // Smart auto-recognition multi-file upload
    const smartInput = document.getElementById("smartEvFiles");
    const smartDrop = document.getElementById("smartDropzone");
    if (smartInput && smartDrop) {
      smartInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files.length) {
          runSmartUploadBatch(e.target.files);
          e.target.value = "";
        }
      });
      smartDrop.addEventListener("dragover", (e) => { e.preventDefault(); smartDrop.classList.add("dragover"); });
      smartDrop.addEventListener("dragleave", () => smartDrop.classList.remove("dragover"));
      smartDrop.addEventListener("drop", (e) => {
        e.preventDefault();
        smartDrop.classList.remove("dragover");
        if (e.dataTransfer.files && e.dataTransfer.files.length) {
          runSmartUploadBatch(e.dataTransfer.files);
        }
      });
    }

    // Dropzone events
    const evFile = document.getElementById("evFile");
    const dropzone = document.getElementById("evDropzone");
    evFile.addEventListener("change", (e) => handleFileSelected(e.target.files[0]));
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelected(e.dataTransfer.files[0]);
      }
    });
    document.getElementById("btnResetEvForm").addEventListener("click", () => {
      clearUploadedFile();
      setTimeout(updateScoreHint, 0);
    });

    // Evidence form submit
    document.getElementById("evidenceForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const officerId = document.getElementById("evOfficer").value;
      const o = state.officers.find((x) => x.id === officerId);
      if (!o) {
        showToast("Vui lòng chọn cán bộ.", "error");
        return;
      }
      if (!canManageOfficer(o)) {
        showToast("Bạn chỉ có quyền cập nhật minh chứng cho cán bộ thuộc khối mình phụ trách.", "error");
        return;
      }

      const certCode = document.getElementById("evCertCode").value.trim();
      const issueDate = document.getElementById("evIssueDate").value;
      const rawScoreVal = document.getElementById("evScore").value.trim();
      const score = rawScoreVal === "" ? "" : Number(rawScoreVal);
      const rawDurVal = document.getElementById("evDuration").value.trim();
      const duration = rawDurVal === "" ? "" : Number(rawDurVal);
      const commonVideos = Math.min(11, Math.max(0, Number(document.getElementById("evCommonVideos").value) || 0));
      const specificVideos = Math.min(15, Math.max(0, Number(document.getElementById("evSpecificVideos").value) || 0));
      const vneid = document.getElementById("evVneid").checked;
      const pilot = document.getElementById("evPilot").checked;
      const note = document.getElementById("evNote").value.trim();

      const submitterName = state.currentRole === "admin"
        ? "Ban Chỉ Đạo xã/phường"
        : (state.focalPoints[state.currentRole] && state.focalPoints[state.currentRole].name) || (ROLE_SCOPES[state.currentRole] && ROLE_SCOPES[state.currentRole].shortLabel) || "Đầu mối";

      const prevFile = o.evidence ? { name: o.evidence.fileName, type: o.evidence.fileType, dataUrl: o.evidence.fileData, fileUrl: o.evidence.fileUrl || "" } : null;
      const chosenFile = state.uploadedFile || prevFile;
      const newlyUploaded = state.uploadedFile ? { ...state.uploadedFile } : null;

      o.vneid = vneid;
      o.commonVideos = commonVideos;
      o.specificVideos = specificVideos;
      o.evidence = {
        certCode,
        issueDate,
        score,
        duration,
        pilot,
        note,
        reviewState: state.currentRole === "admin" && (score === "" || Number(score) >= 80) ? "approved" : "pending",
        submittedBy: submitterName,
        submittedAt: new Date().toISOString().slice(0, 10),
        rejectReason: "",
        fileName: chosenFile ? chosenFile.name : `${certCode}.svg`,
        fileType: chosenFile ? chosenFile.type : "image/svg+xml",
        fileData: chosenFile && !state.apiUrl ? (chosenFile.dataUrl || "") : "",
        fileUrl: chosenFile ? (chosenFile.fileUrl || "") : "",
      };

      saveState();
      clearUploadedFile();
      document.getElementById("evidenceForm").reset();
      document.getElementById("evIssueDate").value = new Date().toISOString().slice(0, 10);
      renderAll();

      if (state.apiUrl) {
        let filePayload = null;
        if (newlyUploaded && newlyUploaded.dataUrl && newlyUploaded.dataUrl.includes(",")) {
          filePayload = {
            name: newlyUploaded.name,
            type: newlyUploaded.type,
            base64: newlyUploaded.dataUrl.split(",")[1],
          };
        }
        const resp = await apiPost({ action: "uploadEvidence", officer: o, filePayload });
        if (resp && resp.fileUrl) {
          o.evidence.fileUrl = resp.fileUrl;
          saveState();
          renderAll();
        }
      }

      if (score !== "" && Number(score) < 80) {
        showToast(`Đã lưu minh chứng cho ${o.name} (Lưu ý: điểm ${score}/100 chưa đạt ngưỡng ≥ 80).`, "info");
      } else {
        showToast(`Đã cập nhật minh chứng cho ${o.name} (${o.evidence.reviewState === "approved" ? "Đã duyệt" : "Chờ Ban Chỉ Đạo duyệt"}).`, "success");
      }
    });

    // Sync Modal Controls
    document.getElementById("btnOpenSyncModal").addEventListener("click", () => {
      document.getElementById("syncApiUrl").value = state.apiUrl;
      updateSyncUI();
      openModal("syncModal");
    });

    document.getElementById("btnQuickSync").addEventListener("click", () => pullFromSheet(true));

    document.getElementById("btnConnectSync").addEventListener("click", async () => {
      const url = document.getElementById("syncApiUrl").value.trim();
      if (!url || !url.startsWith("https://script.google.com/")) {
        showToast("URL không hợp lệ. URL phải bắt đầu bằng https://script.google.com/", "error");
        return;
      }
      state.apiUrl = url;
      localStorage.setItem(SYNC_URL_KEY, url);
      await pullFromSheet(true);
    });

    document.getElementById("btnPullFromSheet").addEventListener("click", () => pullFromSheet(true));
    document.getElementById("btnSeedToSheet").addEventListener("click", seedToSheet);

    document.getElementById("btnDisconnectSync").addEventListener("click", () => {
      if (!confirm("Ngắt kết nối Google Sheets? Dữ liệu hiện tại vẫn giữ cục bộ trên trình duyệt.")) return;
      state.apiUrl = "";
      state.lastSyncedAt = "";
      localStorage.removeItem(SYNC_URL_KEY);
      document.getElementById("syncApiUrl").value = "";
      updateSyncUI("offline");
      showToast("Đã ngắt kết nối Google Sheets.");
    });

    document.getElementById("btnCopyShareLink").addEventListener("click", async () => {
      const inp = document.getElementById("shareLinkInput");
      try {
        await navigator.clipboard.writeText(inp.value);
        showToast("Đã sao chép link chia sẻ tự động kết nối!", "success");
      } catch {
        inp.select();
        document.execCommand("copy");
        showToast("Đã sao chép link chia sẻ!", "success");
      }
    });

    document.getElementById("btnCopyGasCode").addEventListener("click", async () => {
      try {
        const res = await fetch("GoogleAppsScript.gs");
        if (!res.ok) throw new Error("Không tải được tệp GoogleAppsScript.gs");
        const code = await res.text();
        await navigator.clipboard.writeText(code);
        showToast("Đã sao chép toàn bộ mã GoogleAppsScript.gs vào clipboard!", "success");
      } catch (err) {
        showToast(`Không sao chép tự động được: ${err.message}`, "error");
      }
    });

    // Global delegated clicks
    document.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        switchView(gotoBtn.dataset.goto);
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }

      const approveUmBtn = e.target.closest("[data-approve-unmatched]");
      if (approveUmBtn) {
        if (state.currentRole !== "admin") {
          showToast("Chỉ Admin chung mới có quyền phê duyệt hồ sơ chưa khớp.", "error");
          return;
        }
        const umId = approveUmBtn.dataset.approveUnmatched;
        const item = state.unmatchedQueue.find((x) => x.id === umId);
        const sel = document.querySelector(`[data-assign-select="${umId}"]`);
        const officerId = sel ? sel.value : "";
        if (!item || !officerId) {
          showToast("Vui lòng chọn cán bộ cần gán minh chứng trước khi phê duyệt.", "error");
          return;
        }
        const o = state.officers.find((x) => x.id === officerId);
        if (!o) return;
        const todayIso = new Date().toISOString().slice(0, 10);
        o.vneid = true;
        o.commonVideos = 11;
        o.specificVideos = 15;
        o.evidence = {
          certCode: item.certCode || `GCN-${o.id}-${todayIso.replace(/-/g, "")}`,
          issueDate: item.issueDate || todayIso,
          score: item.score !== undefined ? item.score : "",
          duration: item.duration !== undefined ? item.duration : "",
          pilot: false,
          cccdMasked: item.cccdMasked || "",
          autoApproved: true,
          reviewState: "approved",
          submittedBy: item.submittedBy || "Đầu mối",
          submittedAt: item.submittedAt || todayIso,
          note: `Admin chung (Đ/c Trần Hoài Bảo) phê duyệt từ hàng đợi chưa khớp (${item.fileName}).`,
          rejectReason: "",
          fileName: item.fileName,
          fileType: item.fileType,
          fileData: !state.apiUrl ? (item.fileData || "") : "",
          fileUrl: item.fileUrl || "",
        };
        if (state.apiUrl) {
          apiPost({
            action: "uploadEvidence",
            officer: o,
            filePayload: item.fileData && item.fileData.includes(",")
              ? { name: item.fileName, type: item.fileType, base64: item.fileData.split(",")[1] }
              : null,
          });
        }
        if (state.apiUrl) { apiPost({ action: "deleteUnmatched", id: umId }); }
        state.unmatchedQueue = state.unmatchedQueue.filter((x) => x.id !== umId);
        saveState();
        saveUnmatchedQueue();
        renderAll();
        showToast(`Đã phê duyệt hoàn thành cho ${o.name}.`, "success");
        return;
      }

      const previewUmBtn = e.target.closest("[data-preview-unmatched]");
      if (previewUmBtn) {
        const item = state.unmatchedQueue.find((x) => x.id === previewUmBtn.dataset.previewUnmatched);
        const umRaw = item.fileUrl || item.fileData;
        if (!item || !umRaw) return;
        const umSrc = item.fileData ? item.fileData : (item.fileType === "application/pdf" ? toDrivePreviewIframeUrl(umRaw) : toDirectDriveImageUrl(umRaw));
        document.getElementById("previewModalTitle").textContent = `Minh chứng chưa khớp — ${item.fileName}`;
        document.getElementById("previewModalBody").innerHTML = item.fileType === "application/pdf"
          ? `<div class="preview-cert-box"><iframe src="${esc(umSrc)}" title="${esc(item.fileName)}" allow="autoplay"></iframe></div>`
          : `<div class="preview-cert-box"><img src="${esc(umSrc)}" alt="${esc(item.fileName)}" referrerpolicy="no-referrer" /></div>`;
        openModal("previewModal");
        return;
      }

      const deleteUmBtn = e.target.closest("[data-delete-unmatched]");
      if (deleteUmBtn) {
        if (state.currentRole !== "admin") return;
        const umId = deleteUmBtn.dataset.deleteUnmatched;
        if (state.apiUrl) { apiPost({ action: "deleteUnmatched", id: umId }); }
        state.unmatchedQueue = state.unmatchedQueue.filter((x) => x.id !== umId);
        saveUnmatchedQueue();
        renderUnmatchedQueue();
        showToast("Đã xóa tệp khỏi hàng đợi chờ duyệt.");
        return;
      }

      const previewBtn = e.target.closest("[data-preview-id]");
      if (previewBtn) {
        openPreviewModal(previewBtn.dataset.previewId);
        return;
      }

      const approveBtn = e.target.closest("[data-quick-approve]");
      if (approveBtn) {
        approveEvidence(approveBtn.dataset.quickApprove);
        return;
      }

      const delEvBtn = e.target.closest("[data-delete-evidence]");
      if (delEvBtn) {
        const o = state.officers.find((x) => x.id === delEvBtn.dataset.deleteEvidence);
        if (o && confirm(`Xóa minh chứng (giấy chứng nhận) của "${o.name}"?`)) {
          deleteEvidence(o.id);
        }
        return;
      }

      const uploadForBtn = e.target.closest("[data-upload-for]");
      if (uploadForBtn) {
        switchView("evidence");
        const det = document.getElementById("manualEvidenceDetails"); if (det) det.open = true;
        populateEvidenceFormForOfficer(uploadForBtn.dataset.uploadFor);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const editOffBtn = e.target.closest("[data-edit-officer]");
      if (editOffBtn) {
        openOfficerModal(editOffBtn.dataset.editOfficer);
        return;
      }

      const transferOffBtn = e.target.closest("[data-transfer-officer]");
      if (transferOffBtn) {
        openTransferModal(transferOffBtn.dataset.transferOfficer);
        return;
      }

      const delOffBtn = e.target.closest("[data-delete-officer]");
      if (delOffBtn) {
        if (state.currentRole !== "admin") {
          showToast("Chỉ Admin chung mới có quyền xóa cán bộ.", "error");
          return;
        }
        const o = state.officers.find((x) => x.id === delOffBtn.dataset.deleteOfficer);
        if (o && confirm(`Xóa cán bộ "${o.name}" khỏi danh sách?`)) {
          state.officers = state.officers.filter((x) => x.id !== o.id);
          saveState();
          renderAll();
          showToast(`Đã xóa cán bộ ${o.name}.`);
          if (state.apiUrl) {
            apiPost({ action: "deleteOfficer", id: o.id });
          }
        }
        return;
      }

      const editFocBtn = e.target.closest("[data-edit-focal]");
      if (editFocBtn) {
        openFocalModal(editFocBtn.dataset.editFocal);
        return;
      }

      const openAuthBtn = e.target.closest("[data-open-auth]");
      if (openAuthBtn) {
        openAuthModal(openAuthBtn.dataset.openAuth);
        return;
      }
    });

    // Escape closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal.open").forEach((m) => closeModal(m.id));
      }
    });
  }

  // ---------- Init ----------
  initApiUrl();
  loadSiteSettings();
  loadState();
  bindEvents();
  updateSyncUI();
  renderAll();
  if (state.apiUrl) {
    pullFromSheet(false);
  }
})();
