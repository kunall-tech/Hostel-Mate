(() => {
  "use strict";

  const STORAGE_KEY = "hostelmate_enthusiast_demo_v1";
  const STEPS = ["Reported", "Assigned", "In Progress", "Resolved"];

  const THEME_PALETTES = {
    midnight: { bg: "#080a10", line: "rgba(129, 140, 248, 0.11)", windowOn: "rgba(251, 191, 36, 0.28)", windowCool: "rgba(129, 140, 248, 0.24)", orbA: "rgba(129, 140, 248, 0.18)", orbB: "rgba(52, 211, 153, 0.14)", pulse: "#818cf8", dark: true },
    emerald:  { bg: "#070c0b", line: "rgba(52, 211, 153, 0.11)", windowOn: "rgba(52, 211, 153, 0.26)", windowCool: "rgba(56, 189, 248, 0.22)", orbA: "rgba(52, 211, 153, 0.17)", orbB: "rgba(56, 189, 248, 0.13)", pulse: "#34d399", dark: true },
    gold:     { bg: "#0c0b09", line: "rgba(245, 158, 11, 0.11)", windowOn: "rgba(245, 158, 11, 0.28)", windowCool: "rgba(226, 232, 240, 0.16)", orbA: "rgba(245, 158, 11, 0.17)", orbB: "rgba(56, 189, 248, 0.11)", pulse: "#f59e0b", dark: true },
    porcelain:{ bg: "#f6f8fc", line: "rgba(37, 99, 235, 0.08)",  windowOn: "rgba(37, 99, 235, 0.12)",  windowCool: "rgba(8, 145, 178, 0.10)", orbA: "rgba(37, 99, 235, 0.11)", orbB: "rgba(8, 145, 178, 0.09)", pulse: "#2563eb", dark: false },
    sage:     { bg: "#f6f7f3", line: "rgba(5, 150, 105, 0.08)",  windowOn: "rgba(5, 150, 105, 0.12)",  windowCool: "rgba(15, 118, 110, 0.10)", orbA: "rgba(5, 150, 105, 0.11)", orbB: "rgba(15, 118, 110, 0.09)", pulse: "#059669", dark: false }
  };

  // Fictional demo residents
  const RESIDENTS = {
    aarav: { id: "aarav", name: "Aarav Mehta (Demo)", short: "Aarav", room: "B-304", block: "B" },
    diya:  { id: "diya",  name: "Diya Kapoor (Demo)", short: "Diya",  room: "A-202", block: "A" }
  };

  const FLOORS_BASE = {
    3: [
      { room: "A-301", defaultInfo: "All systems normal • 2 demo residents" },
      { room: "A-302", defaultInfo: "Wi-Fi 6 upgraded • 180 Mbps" },
      { room: "B-303", defaultInfo: "Housekeeping done today" },
      { room: "B-304", defaultInfo: "Demo room • Aarav Mehta" },
      { room: "A-305", defaultInfo: "All systems normal" },
      { room: "A-306", defaultInfo: "Corridor router monitored" },
      { room: "B-307", defaultInfo: "All systems normal" },
      { room: "B-308", defaultInfo: "Study desk lamp replaced" }
    ],
    2: [
      { room: "A-201", defaultInfo: "All systems normal" },
      { room: "A-202", defaultInfo: "Demo room • Diya Kapoor" },
      { room: "B-203", defaultInfo: "All systems normal" },
      { room: "B-204", defaultInfo: "Corridor near Water Cooler #1" },
      { room: "A-205", defaultInfo: "All systems normal" },
      { room: "A-206", defaultInfo: "All systems normal" },
      { room: "B-207", defaultInfo: "All systems normal" },
      { room: "B-208", defaultInfo: "All systems normal" }
    ],
    1: [
      { room: "A-101", defaultInfo: "Warden Office • Open" },
      { room: "A-102", defaultInfo: "Study Lounge & Water Cooler #2" },
      { room: "B-103", defaultInfo: "All systems normal" },
      { room: "B-104", defaultInfo: "Corridor lighting check" },
      { room: "A-105", defaultInfo: "Geyser check completed" },
      { room: "A-106", defaultInfo: "All systems normal" },
      { room: "B-107", defaultInfo: "All systems normal" },
      { room: "B-108", defaultInfo: "Laundry access corridor" }
    ]
  };

  const MEALS = {
    breakfast: "07:30 – 09:30 • Poha, Masala Omelette / Paneer Toast, Fresh Fruit, Filter Coffee & Tea",
    lunch: "12:30 – 14:30 • Rajma Chawal, Jeera Aloo, Phulka, Boondi Raita & Green Salad",
    dinner: "19:30 – 21:30 • Dal Makhani, Mix Veg Kadhai, Butter Naan, Jeera Rice & Gulab Jamun"
  };

  function toLocalInputValue(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function hoursFromNowISO(hoursOffset) {
    return new Date(Date.now() + hoursOffset * 3600 * 1000).toISOString();
  }

  function futureDayAt(daysAhead, hour, minute = 0) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, minute, 0, 0);
    return toLocalInputValue(d);
  }

  function createInitialState() {
    return {
      theme: "midnight",
      activeRole: "resident", // "resident" | "warden"
      activeResidentId: "aarav",
      facilities: [
        {
          id: "COOL-B2",
          type: "cooler",
          name: "Water Cooler #1 — Block B Floor 2",
          location: "Block B • Corridor near B-204",
          block: "B",
          floor: 2,
          status: "Working",
          details: "RO + chilled drinking water",
          note: "Temperature and TDS normal",
          updatedAt: null
        },
        {
          id: "COOL-A1",
          type: "cooler",
          name: "Water Cooler #2 — Block A Floor 1",
          location: "Block A • Near Lobby A-102",
          block: "A",
          floor: 1,
          status: "Working",
          details: "RO + chilled & ambient water",
          note: "Operational",
          updatedAt: null
        },
        {
          id: "COOL-M1",
          type: "cooler",
          name: "Water Cooler #3 — Mess Corridor",
          location: "Mess Block • Ground Entrance",
          block: "Mess",
          floor: 1,
          status: "Unavailable",
          details: "UV lamp check in progress",
          note: "Marked unavailable for UV lamp inspection",
          updatedAt: null
        },
        {
          id: "STUDY-A1",
          type: "space",
          name: "Common Study Lounge (A-102)",
          location: "Block A • Floor 1",
          block: "A",
          floor: 1,
          status: "Working",
          details: "24x7 quiet reading room • AC & power sockets",
          note: "Open for residents",
          updatedAt: null
        },
        {
          id: "WIFI-A3",
          type: "space",
          name: "Block A Floor 3 Wi-Fi AP",
          location: "Block A • Floor 3 Corridor",
          block: "A",
          floor: 3,
          status: "Unavailable",
          details: "Packet loss reported under HM-401",
          note: "IT Desk investigating packet drops",
          updatedAt: null
        },
        { id: "W-01", type: "laundry", name: "Washer #1 (Block A)", location: "Block A Laundry Bay", block: "A", floor: 1, status: "Working", running: true, mins: 14, usedByResidentId: null },
        { id: "W-02", type: "laundry", name: "Washer #2 (Block A)", location: "Block A Laundry Bay", block: "A", floor: 1, status: "Working", running: false, mins: 0, usedByResidentId: null },
        { id: "W-03", type: "laundry", name: "Washer #3 (Block B)", location: "Block B Laundry Bay", block: "B", floor: 1, status: "Working", running: true, mins: 26, usedByResidentId: null },
        { id: "W-04", type: "laundry", name: "Washer #4 (Block B)", location: "Block B Laundry Bay", block: "B", floor: 1, status: "Working", running: false, mins: 0, usedByResidentId: null },
        { id: "D-01", type: "laundry", name: "Dryer #1 (Express)", location: "Block A Laundry Bay", block: "A", floor: 1, status: "Working", running: false, mins: 0, usedByResidentId: null },
        { id: "D-02", type: "laundry", name: "Dryer #2 (Heavy)", location: "Block B Laundry Bay", block: "B", floor: 1, status: "Working", running: true, mins: 9, usedByResidentId: null }
      ],
      tickets: [
        {
          id: "HM-405",
          kind: "private_complaint",
          visibility: "private",
          residentId: "diya",
          residentName: "Diya Kapoor (Demo)",
          room: "A-202",
          category: "Privacy / Conduct",
          title: "Late-night speaker disturbance in adjacent wing",
          priority: "Normal",
          step: 1,
          tech: "Warden Desk",
          votes: 1,
          joinedBy: ["diya"],
          submittedAt: hoursFromNowISO(-2),
          repairUpdates: [
            { at: hoursFromNowISO(-1.5), by: "Warden Desk", status: "Assigned", note: "Logged privately; floor supervisor scheduled check." }
          ]
        },
        {
          id: "HM-404",
          kind: "maintenance",
          visibility: "shared",
          residentId: "aarav",
          residentName: "Aarav Mehta (Demo)",
          room: "B-304",
          category: "Electrical",
          title: "Split AC water drip near study desk",
          priority: "Urgent",
          step: 1,
          tech: "Suresh M.",
          votes: 5,
          joinedBy: ["aarav"],
          submittedAt: hoursFromNowISO(-4),
          repairUpdates: [
            { at: hoursFromNowISO(-3), by: "Warden Desk", status: "Assigned", note: "Assigned to technician Suresh M. for drain line inspection." }
          ]
        },
        {
          id: "HM-402",
          kind: "maintenance",
          visibility: "shared",
          residentId: "diya",
          residentName: "Diya Kapoor (Demo)",
          room: "B-204",
          category: "Plumbing",
          title: "Bathroom tap valve leaking continuously",
          priority: "Urgent",
          step: 2,
          tech: "Ramesh K.",
          votes: 8,
          joinedBy: ["diya", "aarav"],
          submittedAt: hoursFromNowISO(-9),
          repairUpdates: [
            { at: hoursFromNowISO(-6), by: "Warden Desk", status: "In Progress", note: "Replacement spindle procured; plumbing work underway." }
          ]
        },
        {
          id: "HM-401",
          kind: "maintenance",
          visibility: "shared",
          residentId: "diya",
          residentName: "Diya Kapoor (Demo)",
          room: "A-306",
          category: "Wi-Fi",
          title: "Floor 3 access point dropping packets",
          priority: "Urgent",
          step: 1,
          tech: "IT Desk",
          votes: 14,
          joinedBy: ["diya"],
          submittedAt: hoursFromNowISO(-14),
          repairUpdates: [
            { at: hoursFromNowISO(-10), by: "Warden Desk", status: "Assigned", note: "Escalated to campus IT Desk for AP diagnostics." }
          ]
        },
        {
          id: "HM-399",
          kind: "maintenance",
          visibility: "shared",
          residentId: "aarav",
          residentName: "Aarav Mehta (Demo)",
          room: "B-104",
          category: "Electrical",
          title: "Overhead LED tube flickering",
          priority: "Normal",
          step: 2,
          tech: "Suresh M.",
          votes: 2,
          joinedBy: ["aarav"],
          submittedAt: hoursFromNowISO(-22),
          repairUpdates: []
        }
      ],
      gatePasses: [
        {
          id: "GP-881",
          residentId: "diya",
          residentName: "Diya Kapoor (Demo)",
          room: "A-202",
          destination: "Central Tech Library",
          departureISO: futureDayAt(1, 17, 0),
          returnISO: futureDayAt(1, 21, 30),
          reason: "Hackathon team sprint prep",
          status: "Pending",
          decisionNote: "",
          decidedAt: null,
          submittedAt: hoursFromNowISO(-1.2)
        },
        {
          id: "GP-880",
          residentId: "diya",
          residentName: "Diya Kapoor (Demo)",
          room: "A-202",
          destination: "City Railway Junction",
          departureISO: futureDayAt(2, 22, 30),
          returnISO: futureDayAt(3, 6, 0),
          reason: "Late night train pickup",
          status: "Declined",
          decisionNote: "Overnight return after 10:30 PM requires guardian call verification at Warden Desk.",
          decidedAt: hoursFromNowISO(-5),
          submittedAt: hoursFromNowISO(-7)
        }
      ],
      notices: [
        { tag: "Urgent", time: "Today • 18:30", title: "Overhead Tank Cleaning — Block B", body: "Water supply will pause between 2:00 PM and 4:00 PM tomorrow for scheduled sanitization." },
        { tag: "Mess", time: "Today • 16:00", title: "Sunday Special Dinner Poll Open", body: "Cast your vote in the Mess section before 10:00 PM tonight." },
        { tag: "Maintenance", time: "Yesterday", title: "Wi-Fi 6 Upgrade Complete (Floor 1–2)", body: "Reconnect to CampusMesh-5G using your demo hostel ID." },
        { tag: "Urgent", time: "Yesterday", title: "Gate Biometric Firmware Update", body: "Carry approved Demo passes only for interface walkthroughs after 10:30 PM." }
      ],
      pollOptions: [
        { id: "paneer", label: "Paneer Tikka Rice Bowl", votes: 68 },
        { id: "dosa", label: "Crisp Masala Dosa Counter", votes: 49 },
        { id: "noodles", label: "Chilli Garlic Hakka Noodles", votes: 31 }
      ],
      pickedPollId: null,
      assistantTone: "friendly", // "friendly" | "hinglish" | "concise"
      aiConfig: {
        provider: "offline", // "offline" | "ollama" | "server"
        endpoint: "http://localhost:11434/api/chat",
        model: "llama3.2"
      },
      assistantChats: {
        aarav: [
          {
            id: "msg-welcome-aarav",
            sender: "bot",
            modeLabel: "Offline assistant",
            rephraseTopic: { intent: "pulse" },
            variantIdx: 0,
            text: "Hey Aarav! Glad to see you back in Room B-304. I stay synced with HostelMate's live cooler, laundry, ticket, mess, notice, and gate pass records — ask me anything in English or Hinglish, or tap a quick action above.",
            cards: [],
            action: null
          }
        ],
        diya: [
          {
            id: "msg-welcome-diya",
            sender: "bot",
            modeLabel: "Offline assistant",
            rephraseTopic: { intent: "pulse" },
            variantIdx: 0,
            text: "Hi Diya (Room A-202)! I check live hostel records directly — ask about working water coolers, free washers, tonight's dinner, your private complaints, or draft a gate pass in Hinglish or English.",
            cards: [],
            action: null
          }
        ]
      },
      assistantDrafts: {
        aarav: null,
        diya: null
      },
      lastResidentQueries: {
        aarav: "",
        diya: ""
      },
      nextTicketNum: 406,
      nextPassNum: 882
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      return {
        ...base,
        ...parsed,
        assistantChats: { ...base.assistantChats, ...(parsed.assistantChats || {}) },
        assistantDrafts: { ...base.assistantDrafts, ...(parsed.assistantDrafts || {}) },
        lastResidentQueries: { ...base.lastResidentQueries, ...(parsed.lastResidentQueries || {}) }
      };
    } catch {
      return createInitialState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }

  // Utilities
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatExactDateTime(isoOrLocal) {
    if (!isoOrLocal) return "Not set";
    const d = new Date(isoOrLocal);
    if (Number.isNaN(d.getTime())) return String(isoOrLocal);
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(d).replace(/\b(am|pm)\b/g, (m) => m.toUpperCase());
  }

  function getActiveResident() {
    return RESIDENTS[state.activeResidentId] || RESIDENTS.aarav;
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // DOM References
  const rootEl = document.documentElement;
  const siteHeader = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const campusCanvas = document.getElementById("campus-bg");
  const roleBannerText = document.getElementById("role-banner-text");
  const roleBtns = Array.from(document.querySelectorAll(".role-btn"));
  const swatchBtns = Array.from(document.querySelectorAll(".swatch-btn"));
  const appearanceBtn = document.getElementById("appearance-btn");
  const appearanceMenu = document.getElementById("appearance-menu");

  const floorBtns = Array.from(document.querySelectorAll(".floor-btn"));
  const roomMapGrid = document.getElementById("room-map-grid");
  const selRoomTitle = document.getElementById("sel-room-title");
  const selRoomStatus = document.getElementById("sel-room-status");
  const reportRoomBtn = document.getElementById("report-room-btn");

  const featuredCoolerBtn = document.getElementById("featured-cooler-btn");
  const heroTelemetry = document.getElementById("hero-telemetry");
  const assistantModeBadge = document.getElementById("assistant-mode-badge");
  const assistantFeed = document.getElementById("assistant-feed");
  const assistantForm = document.getElementById("assistant-form");
  const assistantInput = document.getElementById("assistant-input");
  const askAgainBtn = document.getElementById("ask-again-btn");
  const assistantClearBtn = document.getElementById("assistant-clear-btn");
  const toneBtns = Array.from(document.querySelectorAll(".tone-btn"));
  const quickActionBtns = Array.from(document.querySelectorAll(".quick-action-btn"));
  const hintChips = Array.from(document.querySelectorAll(".hint-chip"));

  const aiConfigBtn = document.getElementById("ai-config-btn");
  const aiConfigDialog = document.getElementById("ai-config-dialog");
  const closeAiConfigBtn = document.getElementById("close-ai-config-btn");
  const cancelAiConfigBtn = document.getElementById("cancel-ai-config-btn");
  const aiConfigForm = document.getElementById("ai-config-form");
  const aiProviderSelect = document.getElementById("ai-provider-select");
  const aiEndpointWrap = document.getElementById("ai-endpoint-wrap");
  const aiEndpointInput = document.getElementById("ai-endpoint-input");
  const aiModelWrap = document.getElementById("ai-model-wrap");
  const aiModelInput = document.getElementById("ai-model-input");

  const inboxTabs = Array.from(document.querySelectorAll(".inbox-tab"));
  const inboxStats = document.getElementById("inbox-stats");
  const inboxList = document.getElementById("inbox-list");
  const inboxDetail = document.getElementById("inbox-detail");
  const wardenManageFacilitiesBtn = document.getElementById("warden-manage-facilities-btn");
  const wardenFacilitiesDrawer = document.getElementById("warden-facilities-drawer");
  const wardenFacilitiesList = document.getElementById("warden-facilities-list");

  const ticketGrid = document.getElementById("ticket-grid");
  const ticketSearch = document.getElementById("ticket-search");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const facilityGrid = document.getElementById("facility-grid");
  const laundryGrid = document.getElementById("laundry-grid");

  const mealBtns = Array.from(document.querySelectorAll(".meal-btn"));
  const mealMenuText = document.getElementById("meal-menu-text");
  const pollList = document.getElementById("poll-list");
  const pollTotalVotes = document.getElementById("poll-total-votes");

  const gatepassHeading = document.getElementById("gatepass-heading");
  const passScopePill = document.getElementById("pass-scope-pill");
  const passForm = document.getElementById("pass-form");
  const passDestInput = document.getElementById("pass-dest");
  const passReasonInput = document.getElementById("pass-reason");
  const passDepInput = document.getElementById("pass-departure");
  const passRetInput = document.getElementById("pass-return");
  const passFormError = document.getElementById("pass-form-error");
  const passConfirmBox = document.getElementById("pass-confirm-box");
  const passConfirmSummary = document.getElementById("pass-confirm-summary");
  const passConfirmSubmit = document.getElementById("pass-confirm-submit");
  const passConfirmCancel = document.getElementById("pass-confirm-cancel");
  const passInitialActions = document.getElementById("pass-initial-actions");
  const myPassList = document.getElementById("my-pass-list");

  const noticeList = document.getElementById("notice-list");
  const noticeTabs = Array.from(document.querySelectorAll(".notice-tab"));

  const ticketDialog = document.getElementById("ticket-dialog");
  const openTicketBtn = document.getElementById("open-ticket-btn");
  const heroTicketBtn = document.getElementById("hero-ticket-btn");
  const closeTicketBtn = document.getElementById("close-ticket-btn");
  const cancelTicketBtn = document.getElementById("cancel-ticket-btn");
  const ticketForm = document.getElementById("ticket-form");
  const formRoomInput = document.getElementById("form-room");

  const noticeDialog = document.getElementById("notice-dialog");
  const openNoticeBtn = document.getElementById("open-notice-btn");
  const closeNoticeBtn = document.getElementById("close-notice-btn");
  const cancelNoticeBtn = document.getElementById("cancel-notice-btn");
  const noticeForm = document.getElementById("notice-form");
  const resetDemoBtn = document.getElementById("reset-demo-btn");
  const toastEl = document.getElementById("toast");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeFloor = 3;
  let selectedRoom = getActiveResident().room;
  let activeFilter = "all";
  let activeNoticeFilter = "all";
  let activeInboxFilter = "all";
  let selectedInboxItemKey = null; // "ticket:HM-404" | "pass:GP-881"
  let pendingManualPassPreview = null;
  let toastTimer = null;
  let activePage = "home";
  let currentSlideIdx = 0;
  let slideshowAutoEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let slideshowHoverPaused = false;
  let slideshowTimer = null;

  const HASH_TO_PAGE = {
    "": { page: "home" },
    "#home": { page: "home" },
    "#hero": { page: "home" },
    "#section-slideshow": { page: "home", scrollId: "section-slideshow" },
    "#ask": { page: "ask" },
    "#assistant": { page: "ask" },
    "#inbox": { page: "inbox" },
    "#warden-inbox": { page: "inbox" },
    "#requests": { page: "requests" },
    "#complaints": { page: "requests" },
    "#facilities": { page: "facilities" },
    "#laundry": { page: "facilities", scrollId: "laundry" },
    "#passes": { page: "passes" },
    "#passes-page": { page: "passes" },
    "#gatepass": { page: "passes" },
    "#notices": { page: "notices" },
    "#notices-page": { page: "notices" },
    "#mess": { page: "notices", scrollId: "mess" }
  };

  function getOrderedPages() {
    const isWarden = state.activeRole === "warden";
    return [
      { key: "home", label: "Home" },
      isWarden ? { key: "inbox", label: "Inbox" } : { key: "ask", label: "Ask" },
      { key: "requests", label: "Requests" },
      { key: "facilities", label: "Facilities" },
      { key: "passes", label: "Passes" },
      { key: "notices", label: "Notices" }
    ];
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  }

  function revealActivePageElements() {
    const activeSec = document.querySelector(`.page-view[data-page="${activePage}"]`);
    if (!activeSec) return;
    activeSec.querySelectorAll(".scroll-reveal").forEach((el) => el.classList.add("is-inview"));
  }

  function updatePagePager() {
    const pagerPrevBtn = document.getElementById("pager-prev-btn");
    const pagerNextBtn = document.getElementById("pager-next-btn");
    const pagerDots = document.getElementById("pager-dots");
    const pagerLabel = document.getElementById("pager-label");
    if (!pagerLabel || !pagerPrevBtn || !pagerNextBtn || !pagerDots) return;

    const pages = getOrderedPages();
    const idx = Math.max(0, pages.findIndex((p) => p.key === activePage));
    const current = pages[idx] || pages[0];
    const prevPage = pages[(idx - 1 + pages.length) % pages.length];
    const nextPage = pages[(idx + 1) % pages.length];

    pagerLabel.textContent = `Page ${idx + 1} of ${pages.length} • ${current.label}`;
    pagerPrevBtn.textContent = `← ${prevPage.label}`;
    pagerPrevBtn.dataset.targetPage = prevPage.key;
    pagerNextBtn.textContent = `${nextPage.label} →`;
    pagerNextBtn.dataset.targetPage = nextPage.key;

    pagerDots.innerHTML = pages.map((p, i) => `
      <button type="button" class="pager-dot ${p.key === current.key ? "is-active" : ""}" role="tab" aria-selected="${p.key === current.key}" aria-label="Open ${escapeHtml(p.label)} page" data-dot-page="${escapeHtml(p.key)}" title="${escapeHtml(p.label)} (${i + 1}/${pages.length})"></button>
    `).join("");

    pagerDots.querySelectorAll(".pager-dot").forEach((dot) => {
      dot.addEventListener("click", () => navigateToPage(dot.dataset.dotPage));
    });
  }

  function navigateToPage(rawPage, { scrollTarget = null, updateHash = true } = {}) {
    const isWarden = state.activeRole === "warden";
    let page = rawPage || "home";
    if (page === "ask" && isWarden) page = "inbox";
    if (page === "inbox" && !isWarden) page = "ask";

    const known = getOrderedPages().some((p) => p.key === page);
    if (!known) page = "home";
    activePage = page;

    document.querySelectorAll(".page-view[data-page]").forEach((sec) => {
      const isMatch = sec.dataset.page === page;
      sec.classList.toggle("is-active", isMatch);
    });

    document.querySelectorAll("[data-nav]").forEach((link) => {
      const active = link.dataset.nav === page;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (updateHash) {
      const nextHash = `#${page}`;
      if (location.hash !== nextHash) {
        try {
          history.replaceState(null, "", nextHash);
        } catch {
          location.hash = nextHash;
        }
      }
    }

    updatePagePager();
    revealActivePageElements();

    if (scrollTarget) {
      const targetEl = typeof scrollTarget === "string" ? document.getElementById(scrollTarget) : scrollTarget;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    }
    updateScrollMotion();
  }

  function highlightElement(el) {
    if (!el) return;
    const pageSec = el.closest(".page-view[data-page]");
    if (pageSec && pageSec.dataset.page !== activePage) {
      navigateToPage(pageSec.dataset.page, { scrollTarget: el, updateHash: false });
    } else {
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
    }
    el.classList.add("is-highlighted");
    setTimeout(() => el.classList.remove("is-highlighted"), 2000);
  }

  // =========================================================================
  // Moving Architectural Campus Canvas Background
  // =========================================================================
  (function initCampusBg() {
    if (!campusCanvas || prefersReduced) return;
    const ctx = campusCanvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let tiles = [];
    let pulses = [];
    let motes = [];
    const mouse = { x: -999, y: -999 };
    const CELL = 78;

    function buildScene() {
      w = campusCanvas.width = window.innerWidth;
      h = campusCanvas.height = window.innerHeight;
      const cols = Math.ceil(w / CELL) + 2;
      const rows = Math.ceil(h / CELL) + 2;
      tiles = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if ((r + c) % 4 === 0 || Math.random() < 0.18) {
            tiles.push({
              col: c,
              row: r,
              phase: Math.random() * Math.PI * 2,
              speed: 0.45 + Math.random() * 0.95,
              warm: Math.random() < 0.52
            });
          }
        }
      }
      pulses = Array.from({ length: 7 }, (_, idx) => ({
        horizontal: idx % 2 === 0,
        track: Math.floor(Math.random() * (idx % 2 === 0 ? rows : cols)),
        pos: Math.random() * (idx % 2 === 0 ? w : h),
        speed: 48 + Math.random() * 64,
        len: 70 + Math.random() * 80
      }));
      motes = Array.from({ length: 24 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.1,
        vy: 12 + Math.random() * 18,
        drift: Math.random() * Math.PI * 2
      }));
    }

    buildScene();
    window.addEventListener("resize", buildScene);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

    function draw(now) {
      const t = now * 0.001;
      const themeKey = rootEl.getAttribute("data-theme") || "midnight";
      const pal = THEME_PALETTES[themeKey] || THEME_PALETTES.midnight;

      ctx.clearRect(0, 0, w, h);

      // 1. Drifting Aurora Mesh Orbs
      const ax1 = w * (0.24 + 0.14 * Math.sin(t * 0.22));
      const ay1 = h * (0.26 + 0.12 * Math.cos(t * 0.18));
      const g1 = ctx.createRadialGradient(ax1, ay1, 0, ax1, ay1, Math.max(w, h) * 0.42);
      g1.addColorStop(0, pal.orbA);
      g1.addColorStop(1, "transparent");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const ax2 = w * (0.76 + 0.14 * Math.cos(t * 0.19));
      const ay2 = h * (0.68 + 0.14 * Math.sin(t * 0.24));
      const g2 = ctx.createRadialGradient(ax2, ay2, 0, ax2, ay2, Math.max(w, h) * 0.38);
      g2.addColorStop(0, pal.orbB);
      g2.addColorStop(1, "transparent");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // 2. Architectural Blueprint Grid
      const driftY = (t * 14 + window.scrollY * 0.22) % CELL;
      const driftX = (t * 6) % CELL;

      ctx.strokeStyle = pal.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -driftX; x < w + CELL; x += CELL) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = -driftY; y < h + CELL; y += CELL) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // 3. Smart-Hostel Signal Pulses along grid tracks
      ctx.lineWidth = 2;
      pulses.forEach((p) => {
        if (p.horizontal) {
          p.pos = (p.pos + p.speed * 0.016) % (w + p.len * 2);
          const y = ((p.track * CELL - driftY) % (h + CELL) + (h + CELL)) % (h + CELL);
          const grad = ctx.createLinearGradient(p.pos - p.len, y, p.pos, y);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(1, pal.pulse);
          ctx.globalAlpha = 0.45;
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(p.pos - p.len, y);
          ctx.lineTo(p.pos, y);
          ctx.stroke();
        } else {
          p.pos = (p.pos + p.speed * 0.016) % (h + p.len * 2);
          const x = ((p.track * CELL - driftX) % (w + CELL) + (w + CELL)) % (w + CELL);
          const grad = ctx.createLinearGradient(x, p.pos - p.len, x, p.pos);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(1, pal.pulse);
          ctx.globalAlpha = 0.42;
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x, p.pos - p.len);
          ctx.lineTo(x, p.pos);
          ctx.stroke();
        }
      });

      // 4. Breathing Campus Window Tiles + Cursor Proximity Halo
      tiles.forEach((tile) => {
        const x = tile.col * CELL - driftX + 12;
        const y = tile.row * CELL - driftY + 14;
        const wrappedY = ((y % (h + CELL)) + (h + CELL)) % (h + CELL) - CELL;
        const pulse = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * tile.speed + tile.phase));
        const dist = Math.hypot(x + 24 - mouse.x, wrappedY + 20 - mouse.y);
        const near = Math.max(0, 1 - dist / 240);

        ctx.globalAlpha = Math.min(0.95, 0.16 + pulse * 0.28 + near * 0.55);
        ctx.fillStyle = tile.warm ? pal.windowOn : pal.windowCool;
        ctx.beginPath();
        ctx.roundRect(x, wrappedY, CELL - 26, CELL - 30, 9);
        ctx.fill();
      });

      // 5. Floating Ambient Motes
      ctx.fillStyle = pal.pulse;
      motes.forEach((m) => {
        m.y -= m.vy * 0.016;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        const mx = m.x + Math.sin(t * 0.9 + m.drift) * 14;
        ctx.globalAlpha = 0.22 + 0.2 * Math.sin(t * 1.4 + m.drift);
        ctx.beginPath();
        ctx.arc(mx, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // Panel spotlight, magnetic CTA & tap ripples
  function bindSpotlight(el) {
    if (!el || el.dataset.spotlightBound) return;
    el.dataset.spotlightBound = "1";
    el.addEventListener("pointermove", (e) => {
      if (prefersReduced) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }, { passive: true });
  }
  document.querySelectorAll(".panel").forEach(bindSpotlight);

  document.querySelectorAll(".btn-primary").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      if (prefersReduced) return;
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });

  window.addEventListener("pointerdown", (e) => {
    if (prefersReduced) return;
    const ripple = document.createElement("span");
    ripple.className = "touch-ripple";
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 520);
  }, { passive: true });

  // Scroll motion
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const revealEls = Array.from(document.querySelectorAll(".scroll-reveal"));
  let scrollTicking = false;

  function updateScrollMotion() {
    scrollTicking = false;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - vh;
    const pct = maxScroll > 0 ? (sy / maxScroll) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    siteHeader.classList.toggle("is-scrolled", sy > 12);

    if (prefersReduced) return;

    parallaxEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const delta = (rect.top + rect.height / 2) - vh / 2;
      const speed = Number(el.dataset.parallax) || 0;
      el.style.setProperty("--py", `${Math.max(-40, Math.min(40, delta * speed)).toFixed(1)}px`);
    });

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 && rect.width === 0) return;
      if (rect.top < vh * 0.96 && rect.bottom > 0) el.classList.add("is-inview");
    });
  }

  window.addEventListener("scroll", () => {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScrollMotion); }
  }, { passive: true });

  // =========================================================================
  // Theme & Demo Role Switchers
  // =========================================================================
  function applyTheme(themeKey) {
    const valid = THEME_PALETTES[themeKey] ? themeKey : "midnight";
    state.theme = valid;
    rootEl.setAttribute("data-theme", valid);
    swatchBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.theme === valid));
  }

  swatchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.theme);
      saveState();
      if (appearanceMenu && appearanceBtn) {
        appearanceMenu.hidden = true;
        appearanceBtn.setAttribute("aria-expanded", "false");
      }
      showToast(`Theme: ${btn.title}`);
    });
  });

  if (appearanceBtn && appearanceMenu) {
    appearanceBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = appearanceMenu.hidden;
      appearanceMenu.hidden = !willOpen;
      appearanceBtn.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", (e) => {
      if (!appearanceMenu.hidden && !appearanceMenu.contains(e.target) && e.target !== appearanceBtn) {
        appearanceMenu.hidden = true;
        appearanceBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !appearanceMenu.hidden) {
        appearanceMenu.hidden = true;
        appearanceBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Shared single-source-of-truth cooler recommendation helper
  function getCoolerRecommendation({ resident = getActiveResident(), requestedBlock = null } = {}) {
    const coolers = state.facilities.filter((f) => f.type === "cooler");
    const working = coolers.filter((f) => f.status === "Working");
    const unavailable = coolers.filter((f) => f.status !== "Working");
    const requestedFacility = requestedBlock
      ? coolers.find((f) => f.block.toUpperCase() === requestedBlock.toUpperCase()) || null
      : null;

    const workingRanked = [...working].sort((a, b) => {
      const aOwn = resident && a.block.toUpperCase() === resident.block.toUpperCase() ? 0 : 1;
      const bOwn = resident && b.block.toUpperCase() === resident.block.toUpperCase() ? 0 : 1;
      return aOwn - bOwn;
    });

    const recommended = workingRanked[0] || null;
    return {
      requestedBlock,
      requestedFacility,
      workingRanked,
      recommended,
      unavailable,
      allCoolers: coolers
    };
  }

  function applyRoleUI() {
    const isWarden = state.activeRole === "warden";
    const resident = getActiveResident();
    rootEl.setAttribute("data-role", isWarden ? "warden" : "resident");

    const activeSwitchKey = isWarden ? "warden" : `resident:${resident.id}`;
    roleBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.switch === activeSwitchKey));

    roleBannerText.textContent = isWarden
      ? "Demo Warden Desk • Pending Decisions First & Facility Toggles"
      : `Demo Resident: ${resident.name} • Room ${resident.room}`;

    gatepassHeading.textContent = isWarden ? "Resident Gate Passes (Warden Preview)" : "My gate passes";
    passScopePill.textContent = isWarden ? "All Demo Residents" : `${resident.short} • ${resident.room}`;
    passScopePill.className = isWarden ? "pill pill-ready" : "pill pill-warn";

    if (assistantModeBadge) {
      const prov = state.aiConfig?.provider;
      if (isServerAssistantConfigured() || (prov === "server" && state.aiConfig?.endpoint)) {
        assistantModeBadge.textContent = "Server assistant";
      } else if (prov === "ollama") {
        assistantModeBadge.textContent = `Local Ollama (${state.aiConfig.model || "llama3.2"})`;
      } else {
        assistantModeBadge.textContent = "Offline assistant";
      }
    }
    if (askAgainBtn) {
      const lastQ = state.lastResidentQueries?.[resident.id];
      askAgainBtn.hidden = isWarden || !lastQ;
      if (lastQ) askAgainBtn.title = `Repeat: "${lastQ}"`;
    }
    toneBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.tone === (state.assistantTone || "friendly")));
  }

  function renderTelemetry() {
    if (!heroTelemetry) return;
    const resident = getActiveResident();
    const rec = getCoolerRecommendation({ resident });
    const machines = state.facilities.filter((f) => f.type === "laundry");
    const freeMachines = machines.filter((m) => m.status === "Working" && !m.running).length;
    const openTickets = getVisibleTicketsForCurrentView().filter((t) => t.step < 3).length;
    const urgentNotices = state.notices.filter((n) => n.tag === "Urgent").length;
    const coolerSub = rec.recommended
      ? `Working Coolers (${rec.recommended.id})`
      : "Working Coolers (None)";

    heroTelemetry.innerHTML = `
      <a href="#facilities" data-route="facilities" class="telemetry-pill">
        <strong>${rec.workingRanked.length}/${rec.allCoolers.length}</strong>
        <span>${escapeHtml(coolerSub)}</span>
      </a>
      <a href="#laundry" data-route="facilities" class="telemetry-pill">
        <strong>${freeMachines}/${machines.length}</strong>
        <span>Free Laundry</span>
      </a>
      <a href="#requests" data-route="requests" class="telemetry-pill">
        <strong>${openTickets}</strong>
        <span>Open Tickets</span>
      </a>
      <a href="#notices" data-route="notices" class="telemetry-pill">
        <strong>${urgentNotices}</strong>
        <span>Urgent Alerts</span>
      </a>
    `;
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const prevRole = state.activeRole;
      const val = btn.dataset.switch;
      if (val === "warden") {
        state.activeRole = "warden";
      } else if (val && val.startsWith("resident:")) {
        state.activeRole = "resident";
        state.activeResidentId = val.split(":")[1];
        selectedRoom = getActiveResident().room;
      }
      pendingManualPassPreview = null;
      resetManualPassPreviewUI();
      saveState();
      renderAll();

      if (state.activeRole === "warden") {
        navigateToPage("inbox", { updateHash: false });
      } else if (prevRole === "warden") {
        const res = getActiveResident();
        if (state.lastResidentQueries?.[res.id]) {
          navigateToPage("ask", { updateHash: false });
        } else {
          navigateToPage("home", { updateHash: false });
        }
      } else if (activePage === "inbox") {
        navigateToPage("home", { updateHash: false });
      }

      showToast(state.activeRole === "warden"
        ? "Switched to Demo Warden view"
        : `Switched to ${getActiveResident().name}`);
    });
  });

  // =========================================================================
  // Section Slideshow (with Hover Preview & Overview)
  // =========================================================================
  function getSectionSlides() {
    const isWarden = state.activeRole === "warden";
    const resident = getActiveResident();
    const rec = getCoolerRecommendation({ resident });
    const machines = state.facilities.filter((f) => f.type === "laundry");
    const freeMachines = machines.filter((m) => m.status === "Working" && !m.running).length;
    const visibleTickets = getVisibleTicketsForCurrentView();
    const openTickets = visibleTickets.filter((t) => t.step < 3);
    const pendingPasses = state.gatePasses.filter((p) => p.status === "Pending");
    const ownPasses = state.gatePasses.filter((p) => p.residentId === resident.id);
    const urgentNotices = state.notices.filter((n) => n.tag === "Urgent");
    const topTicket = openTickets[0];
    const latestPass = (isWarden ? state.gatePasses : ownPasses)[0];

    const firstSlide = isWarden
      ? {
          id: "inbox",
          page: "inbox",
          num: "01",
          shortTitle: "Warden Inbox",
          metaBadge: `${pendingPasses.length} Pending`,
          badge: "WARDEN DESK • PENDING FIRST",
          pillText: `${pendingPasses.length} pending passes`,
          pillClass: pendingPasses.length ? "pill-warn" : "pill-ready",
          title: "Unified Warden Inbox",
          summary: "Review maintenance tickets, isolated private complaints, pending gate passes, and facility availability toggles from one queue.",
          bullets: [
            "Filter by All requests, Maintenance, Private complaints, or Gate passes",
            "Toggle coolers Working / Unavailable directly via Manage facilities",
            "Approve or decline demo passes with transparent reasons"
          ],
          ctaLabel: "Open Warden Inbox →",
          previewTitle: "LIVE QUEUE SNAPSHOT",
          previewRows: [
            { label: "Open maintenance", value: `${openTickets.length} active`, cls: "pill-warn" },
            { label: "Pending gate passes", value: `${pendingPasses.length} awaiting decision`, cls: pendingPasses.length ? "pill-warn" : "pill-ready" },
            { label: "Facility controls", value: `${rec.workingRanked.length}/${rec.allCoolers.length} coolers ok`, cls: "pill-ready" }
          ]
        }
      : {
          id: "ask",
          page: "ask",
          num: "01",
          shortTitle: "Ask HostelMate",
          metaBadge: isServerAssistantConfigured() || (state.aiConfig?.provider === "server" && state.aiConfig?.endpoint)
            ? "Live AI"
            : state.aiConfig?.provider === "ollama"
              ? "Ollama AI"
              : "Offline AI",
          badge: "RESIDENT AI • HINGLISH & ENGLISH",
          pillText: rec.recommended ? `Recommended: ${rec.recommended.id}` : "Check coolers",
          pillClass: rec.recommended ? "pill-ready" : "pill-bad",
          title: "Ask HostelMate Assistant",
          summary: "Ask about water coolers, laundry, Wi-Fi tickets, or draft a gate pass in natural Hinglish or English with live record grounding.",
          bullets: [
            "Reads directly from live hostel facility, ticket, and gate-pass state",
            "Switches between Friendly, Hinglish, and Crisp tones cleanly",
            "Requires inline confirmation before submitting requests or passes"
          ],
          ctaLabel: "Open Ask Page →",
          previewTitle: "GROUNDED ASSISTANT STATUS",
          previewRows: [
            { label: "Assistant mode", value: getAssistantModeLabel(), cls: "pill-ready" },
            { label: "Cooler status", value: `${rec.workingRanked.length}/${rec.allCoolers.length} working`, cls: rec.workingRanked.length ? "pill-ready" : "pill-bad" },
            { label: "Active resident", value: `${resident.short} (${resident.room})`, cls: "pill-warn" }
          ]
        };

    return [
      firstSlide,
      {
        id: "facilities",
        page: "facilities",
        num: "02",
        shortTitle: "Water Coolers",
        metaBadge: `${rec.workingRanked.length}/${rec.allCoolers.length} Working`,
        badge: "LIVE COOLERS & SPACES",
        pillText: rec.recommended ? `Top match: ${rec.recommended.id}` : "All coolers down",
        pillClass: rec.recommended ? "pill-ready" : "pill-bad",
        title: "Water Coolers & Shared Spaces",
        summary: "Inspect Block A, Block B, Mess cooler health, Study Lounge availability, and saved Warden update timestamps.",
        bullets: [
          "Single source of truth shared identically with Ask HostelMate",
          "Direct deep-link highlight from Assistant 'View facility record'",
          "Tracks saved Last updated timestamps only when modified"
        ],
        ctaLabel: "Open Facilities Page →",
        previewTitle: "LIVE COOLER TELEMETRY",
        previewRows: rec.allCoolers.map((c) => ({
          label: `${c.id} (${c.block})`,
          value: c.status,
          cls: c.status === "Working" ? "pill-ready" : "pill-bad"
        }))
      },
      {
        id: "laundry",
        page: "facilities",
        scrollId: "laundry",
        num: "03",
        shortTitle: "Laundry Drums",
        metaBadge: `${freeMachines}/${machines.length} Free`,
        badge: "LIVE LAUNDRY ROOM",
        pillText: `${freeMachines} machines ready`,
        pillClass: freeMachines ? "pill-ready" : "pill-warn",
        title: "Laundry Room Drum Status",
        summary: "Check real-time washer and express dryer availability across Block A and Block B before walking down with your basket.",
        bullets: [
          "Animated spinning drum indicator for active wash cycles",
          "Displays minutes remaining for occupied machines",
          "Reserve/refresh cycle status synced with Ask HostelMate"
        ],
        ctaLabel: "View Laundry Drums →",
        previewTitle: "MACHINE AVAILABILITY",
        previewRows: machines.slice(0, 3).map((m) => ({
          label: m.name,
          value: m.running ? `${m.mins}m left` : "Available",
          cls: m.running ? "pill-warn" : "pill-ready"
        }))
      },
      {
        id: "requests",
        page: "requests",
        num: "04",
        shortTitle: "Requests",
        metaBadge: `${openTickets.length} Open`,
        badge: "SHARED TICKETS & PRIVATE ISSUES",
        pillText: `${visibleTickets.length} visible tickets`,
        pillClass: "pill-warn",
        title: "Maintenance & Complaints",
        summary: "Track step-by-step repair progress, join roommate maintenance tickets with +1 upvote, or file private complaints.",
        bullets: [
          "4-stage timeline: Reported → Assigned → In Progress → Resolved",
          "Filter by Plumbing, Electrical, Wi-Fi, or search by room/ticket ID",
          "Private complaints stay isolated to resident + Warden Inbox"
        ],
        ctaLabel: "Open Requests Page →",
        previewTitle: "RECENT TICKET SNAPSHOT",
        previewRows: visibleTickets.slice(0, 3).map((t) => ({
          label: `${t.id} • Room ${t.room}`,
          value: STEPS[t.step] || "Reported",
          cls: t.step >= 3 ? "pill-ready" : "pill-warn"
        }))
      },
      {
        id: "passes",
        page: "passes",
        num: "05",
        shortTitle: "Gate Passes",
        metaBadge: latestPass ? latestPass.status : "Demo Pass",
        badge: "OUTING AUTHORIZATION DEMO",
        pillText: `${pendingPasses.length} pending review`,
        pillClass: pendingPasses.length ? "pill-warn" : "pill-ready",
        title: "My Gate Passes",
        summary: "Submit outing requests with strict past-departure & return-time validation, exact date confirmation preview, and Demo pass badges.",
        bullets: [
          "Rejects past departures and return times earlier than departure",
          "Requires explicit Confirm & Submit preview with formatted dates",
          "Shows Warden approval / decline decision & reason clearly"
        ],
        ctaLabel: "Open Gate Passes →",
        previewTitle: "GATE PASS STATUS",
        previewRows: latestPass
          ? [
              { label: `${latestPass.id} • ${latestPass.destination}`, value: latestPass.status, cls: latestPass.status === "Approved" ? "pill-ready" : latestPass.status === "Declined" ? "pill-bad" : "pill-warn" },
              { label: "Departure", value: formatExactDateTime(latestPass.departureISO), cls: "pill-warn" },
              { label: "Authorization", value: latestPass.status === "Approved" ? "Demo pass" : "Warden pending", cls: "pill-ready" }
            ]
          : [{ label: "No passes yet", value: "Ready to request", cls: "pill-ready" }]
      },
      {
        id: "notices",
        page: "notices",
        num: "06",
        shortTitle: "Mess & Notices",
        metaBadge: `${urgentNotices.length} Urgent`,
        badge: "NOTICES & MESS POLL",
        pillText: `${state.notices.length} announcements`,
        pillClass: urgentNotices.length ? "pill-bad" : "pill-ready",
        title: "Notice Board & Tonight's Mess",
        summary: "Read urgent overhead tank cleaning and biometric gate notices alongside today's breakfast/lunch/dinner menu and Sunday poll.",
        bullets: [
          "Filter announcements by Urgent, Maintenance, or Mess",
          "Switch Breakfast, Lunch, and Dinner menus in one tap",
          "Cast and persist live votes in the Sunday Special Dinner Poll"
        ],
        ctaLabel: "Open Notices & Mess →",
        previewTitle: "LATEST ALERTS & DINING",
        previewRows: [
          { label: state.notices[0]?.title || "Hostel Alert", value: state.notices[0]?.tag || "Urgent", cls: "pill-bad" },
          { label: "Tonight's Dinner", value: "Dal Makhani & Naan", cls: "pill-ready" },
          { label: "Sunday Poll", value: `${(state.pollOptions || []).reduce((s, p) => s + p.votes, 0)} total votes`, cls: "pill-warn" }
        ]
      }
    ];
  }

  function renderSlideshow(animate = false) {
    const stageEl = document.getElementById("slideshow-stage");
    const overviewEl = document.getElementById("slideshow-overview");
    const counterEl = document.getElementById("slideshow-counter");
    const toggleBtn = document.getElementById("slideshow-toggle-btn");
    if (!stageEl || !overviewEl) return;

    const slides = getSectionSlides();
    if (currentSlideIdx >= slides.length) currentSlideIdx = 0;
    const s = slides[currentSlideIdx];

    if (counterEl) {
      counterEl.textContent = `${String(currentSlideIdx + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
    if (toggleBtn) {
      const pausedLabel = slideshowAutoEnabled ? (slideshowHoverPaused ? "Paused (Hover)" : "Pause Auto") : "Resume Auto";
      toggleBtn.textContent = pausedLabel;
      toggleBtn.setAttribute("aria-pressed", String(!slideshowAutoEnabled));
    }

    if (animate) {
      stageEl.classList.remove("is-animating");
      void stageEl.offsetWidth;
      stageEl.classList.add("is-animating");
    }

    stageEl.innerHTML = `
      <div class="slide-copy">
        <div class="slide-badges">
          <span class="mono-label">${escapeHtml(s.num)} // ${escapeHtml(s.badge)}</span>
          <span class="pill ${escapeHtml(s.pillClass)}">${escapeHtml(s.pillText)}</span>
        </div>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.summary)}</p>
        <ul class="slide-bullets">
          ${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
        </ul>
        <div class="slide-cta-row">
          <button type="button" class="btn btn-primary btn-sm slide-open-btn" data-open-page="${escapeHtml(s.page)}" data-open-scroll="${escapeHtml(s.scrollId || "")}">${escapeHtml(s.ctaLabel)}</button>
          <span class="mono-tag">Hover overview cards below to preview</span>
        </div>
      </div>
      <div class="slide-live-card">
        <span class="mono-label">${escapeHtml(s.previewTitle)}</span>
        ${s.previewRows.map((row) => `
          <div class="slide-preview-row">
            <span>${escapeHtml(row.label)}</span>
            <span class="pill ${escapeHtml(row.cls)}">${escapeHtml(row.value)}</span>
          </div>
        `).join("")}
      </div>
    `;

    overviewEl.innerHTML = slides.map((item, i) => `
      <button type="button"
        class="overview-card ${i === currentSlideIdx ? "is-active" : ""}"
        role="tab"
        aria-selected="${i === currentSlideIdx}"
        data-slide-idx="${i}">
        <div class="overview-top">
          <span class="mono-label">${escapeHtml(item.num)}</span>
          <span class="mono-tag">${escapeHtml(item.metaBadge)}</span>
        </div>
        <strong>${escapeHtml(item.shortTitle)}</strong>
        <small>${escapeHtml(item.title)}</small>
      </button>
    `).join("");

    const openBtn = stageEl.querySelector(".slide-open-btn");
    if (openBtn) {
      openBtn.addEventListener("click", () => {
        navigateToPage(openBtn.dataset.openPage, { scrollTarget: openBtn.dataset.openScroll || null });
      });
    }

    overviewEl.querySelectorAll(".overview-card").forEach((card) => {
      const idx = Number(card.dataset.slideIdx);
      card.addEventListener("mouseenter", () => {
        slideshowHoverPaused = true;
        if (currentSlideIdx !== idx) {
          currentSlideIdx = idx;
          renderSlideshow(true);
        } else if (toggleBtn && slideshowAutoEnabled) {
          toggleBtn.textContent = "Paused (Hover)";
        }
      });
      card.addEventListener("focus", () => {
        if (currentSlideIdx !== idx) {
          currentSlideIdx = idx;
          renderSlideshow(true);
        }
      });
      card.addEventListener("click", () => {
        const target = slides[idx];
        if (target) navigateToPage(target.page, { scrollTarget: target.scrollId || null });
      });
    });
  }

  function initSlideshowControls() {
    const shell = document.getElementById("slideshow-shell");
    const prevBtn = document.getElementById("slideshow-prev-btn");
    const nextBtn = document.getElementById("slideshow-next-btn");
    const toggleBtn = document.getElementById("slideshow-toggle-btn");
    const sec = document.getElementById("section-slideshow");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        const len = getSectionSlides().length;
        currentSlideIdx = (currentSlideIdx - 1 + len) % len;
        renderSlideshow(true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const len = getSectionSlides().length;
        currentSlideIdx = (currentSlideIdx + 1) % len;
        renderSlideshow(true);
      });
    }
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        slideshowAutoEnabled = !slideshowAutoEnabled;
        renderSlideshow(false);
      });
    }
    if (shell) {
      shell.addEventListener("mouseenter", () => {
        slideshowHoverPaused = true;
        if (toggleBtn && slideshowAutoEnabled) toggleBtn.textContent = "Paused (Hover)";
      });
      shell.addEventListener("mouseleave", () => {
        slideshowHoverPaused = false;
        if (toggleBtn && slideshowAutoEnabled) toggleBtn.textContent = "Pause Auto";
      });
    }
    if (sec) {
      sec.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          const len = getSectionSlides().length;
          currentSlideIdx = (currentSlideIdx - 1 + len) % len;
          renderSlideshow(true);
        } else if (e.key === "ArrowRight") {
          const len = getSectionSlides().length;
          currentSlideIdx = (currentSlideIdx + 1) % len;
          renderSlideshow(true);
        }
      });
    }

    clearInterval(slideshowTimer);
    slideshowTimer = setInterval(() => {
      if (!slideshowAutoEnabled || slideshowHoverPaused || activePage !== "home") return;
      const len = getSectionSlides().length;
      currentSlideIdx = (currentSlideIdx + 1) % len;
      renderSlideshow(true);
    }, 4500);
  }

  // =========================================================================
  // Floor Map
  // =========================================================================
  function getRoomStatusInfo(roomCode, fallbackInfo) {
    const openTickets = state.tickets.filter(
      (t) => t.visibility === "shared" && t.room.toUpperCase() === roomCode.toUpperCase() && t.step < 3
    );
    if (openTickets.length > 0) {
      const top = openTickets[0];
      return {
        status: "issue",
        info: `${top.title} (${STEPS[top.step]}) • ${top.votes} upvoted`
      };
    }
    return { status: "ok", info: fallbackInfo };
  }

  function renderRoomMap() {
    const rooms = FLOORS_BASE[activeFloor] || [];
    roomMapGrid.innerHTML = "";
    rooms.forEach((r) => {
      const live = getRoomStatusInfo(r.room, r.defaultInfo);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `room-tile st-${live.status} ${r.room === selectedRoom ? "is-selected" : ""}`;
      btn.innerHTML = `<strong>${escapeHtml(r.room)}</strong><span>${live.status === "issue" ? "Issue Open" : "Normal"}</span>`;
      btn.addEventListener("click", () => {
        selectedRoom = r.room;
        selRoomTitle.textContent = `Room ${r.room}`;
        selRoomStatus.textContent = live.info;
        renderRoomMap();
      });
      roomMapGrid.appendChild(btn);
    });

    const selectedEntry = rooms.find((r) => r.room === selectedRoom) || rooms[0];
    if (selectedEntry) {
      const liveSel = getRoomStatusInfo(selectedEntry.room, selectedEntry.defaultInfo);
      selRoomTitle.textContent = `Room ${selectedEntry.room}`;
      selRoomStatus.textContent = liveSel.info;
    }
  }

  floorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFloor = Number(btn.dataset.floor);
      selectedRoom = FLOORS_BASE[activeFloor][0].room;
      floorBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderRoomMap();
    });
  });

  reportRoomBtn.addEventListener("click", () => {
    formRoomInput.value = selectedRoom;
    ticketDialog.showModal();
  });

  // =========================================================================
  // Complaints & Shared Updates (Private Complaints Strictly Isolated!)
  // =========================================================================
  function getVisibleTicketsForCurrentView() {
    const isWarden = state.activeRole === "warden";
    const residentId = state.activeResidentId;
    return state.tickets.filter((t) => {
      if (t.visibility === "shared") return true;
      if (isWarden) return true;
      return t.residentId === residentId;
    });
  }

  function renderTickets() {
    const q = ticketSearch.value.trim().toLowerCase();
    const isWarden = state.activeRole === "warden";
    const residentId = state.activeResidentId;

    const list = getVisibleTicketsForCurrentView().filter((t) => {
      const catMatch = activeFilter === "all" || t.category === activeFilter;
      const qMatch = !q || t.room.toLowerCase().includes(q) || t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    ticketGrid.innerHTML = "";
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "panel";
      empty.innerHTML = `<p class="muted-copy">No matching tickets in this view.</p>`;
      ticketGrid.appendChild(empty);
      return;
    }

    list.forEach((t) => {
      const card = document.createElement("article");
      card.className = "panel ticket-card";
      card.id = `ticket-card-${t.id}`;
      const status = STEPS[t.step] || "Reported";
      const pillCls = t.step === 3 ? "pill-ready" : (t.priority === "Urgent" ? "pill-bad" : "pill-warn");
      const bars = STEPS.map((_, idx) => `<span class="step-seg ${idx < t.step ? "is-done" : (idx === t.step ? "is-active" : "")}"></span>`).join("");
      const isJoined = Array.isArray(t.joinedBy) && t.joinedBy.includes(residentId);
      const latestUpdate = t.repairUpdates && t.repairUpdates.length > 0 ? t.repairUpdates[t.repairUpdates.length - 1] : null;

      card.innerHTML = `
        <div class="ticket-top">
          <span class="mono-tag">${escapeHtml(t.id)} • ${escapeHtml(t.room)} • ${escapeHtml(t.category)}</span>
          <div class="controls-inline">
            ${t.visibility === "private" ? `<span class="pill pill-private">Private • Only You &amp; Warden</span>` : ""}
            <span class="pill ${pillCls}">${escapeHtml(status)}</span>
          </div>
        </div>
        <h3>${escapeHtml(t.title)}</h3>
        <div class="stepper" aria-label="Status: ${escapeHtml(status)}">${bars}</div>
        ${latestUpdate ? `<p class="muted-copy"><strong>Latest update:</strong> ${escapeHtml(latestUpdate.note)} <span class="mono-tag">(${escapeHtml(formatExactDateTime(latestUpdate.at))})</span></p>` : ""}
        <div class="ticket-foot">
          ${t.visibility === "shared"
            ? `<button type="button" class="upvote-btn ${isJoined ? "is-voted" : ""}" data-vote="${escapeHtml(t.id)}" ${isWarden ? "disabled title='Switch to Resident to join'" : ""}>
                 <span>▲</span>
                 <span>${t.votes} Me Too</span>
               </button>`
            : `<span class="mono-tag">Filed by ${escapeHtml(t.residentName)}</span>`}
          ${isWarden
            ? `<button type="button" class="btn btn-secondary btn-sm inspect-ticket-btn" data-inspect="ticket:${escapeHtml(t.id)}">Open in Warden Inbox</button>`
            : `<span class="mono-tag">Assignee: ${escapeHtml(t.tech)}</span>`}
        </div>
      `;
      bindSpotlight(card);
      ticketGrid.appendChild(card);
    });

    ticketGrid.querySelectorAll(".upvote-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.activeRole === "warden") return;
        const t = state.tickets.find((x) => x.id === btn.dataset.vote);
        if (!t || t.visibility !== "shared") return;
        const rid = state.activeResidentId;
        if (!Array.isArray(t.joinedBy)) t.joinedBy = [];
        if (t.joinedBy.includes(rid)) {
          t.joinedBy = t.joinedBy.filter((x) => x !== rid);
          t.votes = Math.max(1, t.votes - 1);
          showToast(`Removed Me Too from ${t.id}`);
        } else {
          t.joinedBy.push(rid);
          t.votes += 1;
          showToast(`Joined ${t.id}`);
        }
        saveState();
        renderAll();
      });
    });

    ticketGrid.querySelectorAll(".inspect-ticket-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedInboxItemKey = btn.dataset.inspect;
        renderWardenInbox();
        highlightElement(document.getElementById("warden-inbox"));
      });
    });
  }

  ticketSearch.addEventListener("input", renderTickets);
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderTickets();
    });
  });

  // =========================================================================
  // Facilities (Water Coolers, Spaces & Laundry — Unified Source of Truth)
  // =========================================================================
  function toggleFacilityStatus(fid) {
    const fac = state.facilities.find((x) => x.id === fid);
    if (!fac) return;
    fac.status = fac.status === "Working" ? "Unavailable" : "Working";
    fac.updatedAt = new Date().toISOString();
    fac.note = fac.status === "Working"
      ? "Marked Working by Warden Desk"
      : "Marked Unavailable by Warden Desk";
    saveState();
    renderAll();
    showToast(`${fac.name} marked ${fac.status}`);
  }

  function renderWardenFacilitiesDrawer() {
    if (!wardenFacilitiesList) return;
    const items = state.facilities.filter((f) => f.type !== "laundry");
    wardenFacilitiesList.innerHTML = "";
    items.forEach((f) => {
      const isWorking = f.status === "Working";
      const row = document.createElement("div");
      row.className = "facility-mini-row";
      row.innerHTML = `
        <div class="ticket-top">
          <span class="mono-tag">${escapeHtml(f.id)}</span>
          <span class="pill ${isWorking ? "pill-ready" : "pill-bad"}">${escapeHtml(f.status)}</span>
        </div>
        <strong>${escapeHtml(f.name)}</strong>
        <p>${escapeHtml(f.location)}</p>
        ${f.updatedAt ? `<p class="mono-tag">Last updated: ${escapeHtml(formatExactDateTime(f.updatedAt))}</p>` : ""}
        <div>
          <button type="button" class="btn ${isWorking ? "btn-secondary" : "btn-primary"} btn-sm warden-toggle-fac-btn" data-fid="${escapeHtml(f.id)}">
            ${isWorking ? "Mark Unavailable" : "Mark Working"}
          </button>
        </div>
      `;
      wardenFacilitiesList.appendChild(row);
    });

    wardenFacilitiesList.querySelectorAll(".warden-toggle-fac-btn").forEach((btn) => {
      btn.addEventListener("click", () => toggleFacilityStatus(btn.dataset.fid));
    });
  }

  if (wardenManageFacilitiesBtn && wardenFacilitiesDrawer) {
    wardenManageFacilitiesBtn.addEventListener("click", () => {
      const willOpen = wardenFacilitiesDrawer.hidden;
      wardenFacilitiesDrawer.hidden = !willOpen;
      wardenManageFacilitiesBtn.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) renderWardenFacilitiesDrawer();
    });
  }

  function renderFacilities() {
    const isWarden = state.activeRole === "warden";
    const nonLaundry = state.facilities.filter((f) => f.type !== "laundry");
    const machines = state.facilities.filter((f) => f.type === "laundry");

    facilityGrid.innerHTML = "";
    nonLaundry.forEach((f) => {
      const card = document.createElement("article");
      card.className = "panel facility-card";
      card.id = `facility-card-${f.id}`;
      const isWorking = f.status === "Working";
      card.innerHTML = `
        <div class="ticket-top">
          <span class="mono-tag">${escapeHtml(f.id)} • ${escapeHtml(f.type === "cooler" ? "Water Cooler" : "Facility")}</span>
          <span class="pill ${isWorking ? "pill-ready" : "pill-bad"}">${escapeHtml(f.status)}</span>
        </div>
        <h3>${escapeHtml(f.name)}</h3>
        <p>${escapeHtml(f.location)}</p>
        <p>${escapeHtml(f.note || f.details)}</p>
        ${f.updatedAt ? `<p class="mono-tag">Last updated: ${escapeHtml(formatExactDateTime(f.updatedAt))}</p>` : ""}
        ${isWarden ? `
          <div class="pass-actions">
            <button type="button" class="btn ${isWorking ? "btn-secondary" : "btn-primary"} btn-sm toggle-facility-btn" data-fid="${escapeHtml(f.id)}">
              ${isWorking ? "Mark Unavailable" : "Mark Working"}
            </button>
          </div>
        ` : ""}
      `;
      bindSpotlight(card);
      facilityGrid.appendChild(card);
    });

    facilityGrid.querySelectorAll(".toggle-facility-btn").forEach((btn) => {
      btn.addEventListener("click", () => toggleFacilityStatus(btn.dataset.fid));
    });

    laundryGrid.innerHTML = "";
    machines.forEach((m) => {
      const card = document.createElement("article");
      const isUnavailable = m.status === "Unavailable";
      const isYours = m.running && m.usedByResidentId === state.activeResidentId && state.activeRole === "resident";
      card.className = `panel laundry-card ${m.running && !isUnavailable ? "is-running" : ""}`;
      card.id = `facility-card-${m.id}`;

      let statusText = "Available Now";
      if (isUnavailable) statusText = "Unavailable (Maintenance)";
      else if (m.running) statusText = isYours ? `Running (Yours) • ${m.mins}m left` : `In Cycle • ${m.mins}m left`;

      card.innerHTML = `
        <div class="laundry-meta">
          <span class="mono-tag">${escapeHtml(m.id)}</span>
          <h3>${escapeHtml(m.name)}</h3>
          <p>${escapeHtml(statusText)}</p>
          <div class="pass-actions">
            ${!isUnavailable ? `
              <button type="button" class="btn ${isYours ? "btn-primary" : "btn-secondary"} btn-sm mach-btn" data-mid="${escapeHtml(m.id)}" ${(m.running && !isYours) || isWarden ? "disabled" : ""}>
                ${isYours ? "Stop My Cycle" : (m.running ? "Busy" : "Start Cycle")}
              </button>
            ` : ""}
            ${isWarden ? `
              <button type="button" class="btn btn-ghost btn-sm toggle-laundry-btn" data-mid="${escapeHtml(m.id)}">
                ${isUnavailable ? "Mark Working" : "Mark Unavailable"}
              </button>
            ` : ""}
          </div>
        </div>
        <div class="drum-wrap">
          <svg class="drum-svg" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="19" fill="none" stroke="var(--border-strong)" stroke-width="2.5"/>
            <g class="drum-spin">
              <circle cx="24" cy="24" r="12" fill="none" stroke="${m.running && !isUnavailable ? "var(--accent)" : "var(--text-muted)"}" stroke-width="2.5" stroke-dasharray="14 8"/>
              <circle cx="24" cy="14" r="2.5" fill="var(--accent-2)"/>
            </g>
          </svg>
        </div>
      `;
      bindSpotlight(card);
      laundryGrid.appendChild(card);
    });

    laundryGrid.querySelectorAll(".mach-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.activeRole === "warden") return;
        const m = state.facilities.find((x) => x.id === btn.dataset.mid);
        if (!m || m.status === "Unavailable") return;
        if (m.running && m.usedByResidentId === state.activeResidentId) {
          m.running = false;
          m.mins = 0;
          m.usedByResidentId = null;
          showToast(`${m.id} freed`);
        } else if (!m.running) {
          m.running = true;
          m.mins = 35;
          m.usedByResidentId = state.activeResidentId;
          showToast(`Started 35-min cycle on ${m.id}`);
        }
        saveState();
        renderFacilities();
        renderTelemetry();
      });
    });

    laundryGrid.querySelectorAll(".toggle-laundry-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = state.facilities.find((x) => x.id === btn.dataset.mid);
        if (!m) return;
        m.status = m.status === "Unavailable" ? "Working" : "Unavailable";
        if (m.status === "Unavailable") {
          m.running = false;
          m.mins = 0;
          m.usedByResidentId = null;
        }
        saveState();
        renderFacilities();
        renderTelemetry();
        showToast(`${m.name} marked ${m.status}`);
      });
    });
  }

  // =========================================================================
  // Mess Menu & Live Poll
  // =========================================================================
  mealMenuText.textContent = MEALS.dinner;
  mealBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      mealBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      mealMenuText.textContent = MEALS[btn.dataset.meal];
    });
  });

  function renderPoll() {
    const total = state.pollOptions.reduce((s, o) => s + o.votes, 0);
    pollTotalVotes.textContent = `${total} votes`;
    pollList.innerHTML = "";

    state.pollOptions.forEach((opt) => {
      const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `poll-opt ${state.pickedPollId === opt.id ? "is-picked" : ""}`;
      btn.innerHTML = `
        <div class="label-row">
          <span>${escapeHtml(opt.label)}</span>
          <strong class="mono-tag">${pct}%</strong>
        </div>
        <div class="poll-bar-track"><div class="poll-bar-fill" style="width:${pct}%"></div></div>
      `;
      btn.addEventListener("click", () => {
        if (state.pickedPollId === opt.id) return;
        if (state.pickedPollId) {
          const prev = state.pollOptions.find((x) => x.id === state.pickedPollId);
          if (prev) prev.votes = Math.max(0, prev.votes - 1);
        }
        opt.votes += 1;
        state.pickedPollId = opt.id;
        saveState();
        renderPoll();
        showToast(`Voted for ${opt.label}`);
      });
      pollList.appendChild(btn);
    });
  }

  // =========================================================================
  // Gate Passes Validation & Creation (Shared by Form & Assistant)
  // =========================================================================
  function validateGatePassFields({ destination, departureISO, returnISO, reason }) {
    const dest = String(destination || "").trim();
    const reas = String(reason || "").trim();
    if (!dest) return { ok: false, error: "Please enter a destination." };
    if (!departureISO) return { ok: false, error: "Please enter a departure date and time." };
    if (!returnISO) return { ok: false, error: "Please enter an expected return date and time." };
    if (!reas) return { ok: false, error: "Please enter a short reason for the gate pass." };

    const depDate = new Date(departureISO);
    const retDate = new Date(returnISO);
    const now = new Date();

    if (Number.isNaN(depDate.getTime())) return { ok: false, error: "Departure date/time is invalid." };
    if (Number.isNaN(retDate.getTime())) return { ok: false, error: "Expected return date/time is invalid." };
    if (depDate.getTime() <= now.getTime()) {
      return {
        ok: false,
        error: `Past departure rejected (${formatExactDateTime(departureISO)}). Choose a future departure date and time.`
      };
    }
    if (retDate.getTime() <= depDate.getTime()) {
      return {
        ok: false,
        error: `Expected return (${formatExactDateTime(returnISO)}) must be later than departure (${formatExactDateTime(departureISO)}).`
      };
    }
    return {
      ok: true,
      normalized: {
        destination: dest,
        departureISO: toLocalInputValue(depDate),
        returnISO: toLocalInputValue(retDate),
        reason: reas
      }
    };
  }

  function createGatePassRecord({ residentId, destination, departureISO, returnISO, reason }) {
    const resident = RESIDENTS[residentId] || getActiveResident();
    const id = `GP-${state.nextPassNum++}`;
    const pass = {
      id,
      residentId: resident.id,
      residentName: resident.name,
      room: resident.room,
      destination,
      departureISO,
      returnISO,
      reason,
      status: "Pending",
      decisionNote: "",
      decidedAt: null,
      submittedAt: new Date().toISOString()
    };
    state.gatePasses.unshift(pass);
    saveState();
    return pass;
  }

  function resetManualPassPreviewUI() {
    passFormError.hidden = true;
    passFormError.textContent = "";
    passConfirmBox.hidden = true;
    passConfirmSummary.innerHTML = "";
    passInitialActions.hidden = false;
    passConfirmSubmit.disabled = false;
  }

  function setDefaultGatePassInputs() {
    if (!passDepInput.value) passDepInput.value = futureDayAt(1, 18, 0);
    if (!passRetInput.value) passRetInput.value = futureDayAt(1, 21, 30);
  }

  passForm.addEventListener("submit", (e) => {
    e.preventDefault();
    passFormError.hidden = true;
    const check = validateGatePassFields({
      destination: passDestInput.value,
      departureISO: passDepInput.value,
      returnISO: passRetInput.value,
      reason: passReasonInput.value
    });
    if (!check.ok) {
      passFormError.textContent = check.error;
      passFormError.hidden = false;
      passConfirmBox.hidden = true;
      passInitialActions.hidden = false;
      return;
    }

    const resident = getActiveResident();
    pendingManualPassPreview = {
      token: uid("manualpass"),
      submitted: false,
      residentId: resident.id,
      ...check.normalized
    };

    passConfirmSummary.innerHTML = `
      <div><strong>Resident:</strong> ${escapeHtml(resident.name)} (${escapeHtml(resident.room)})</div>
      <div><strong>Destination:</strong> ${escapeHtml(check.normalized.destination)}</div>
      <div><strong>Departure:</strong> ${escapeHtml(formatExactDateTime(check.normalized.departureISO))}</div>
      <div><strong>Expected Return:</strong> ${escapeHtml(formatExactDateTime(check.normalized.returnISO))}</div>
      <div><strong>Reason:</strong> ${escapeHtml(check.normalized.reason)}</div>
      <div><strong>Initial Status:</strong> Pending (Requires Warden decision)</div>
    `;
    passConfirmSubmit.disabled = false;
    passConfirmBox.hidden = false;
    passInitialActions.hidden = true;
  });

  passConfirmCancel.addEventListener("click", () => {
    pendingManualPassPreview = null;
    resetManualPassPreviewUI();
  });

  passConfirmSubmit.addEventListener("click", () => {
    if (!pendingManualPassPreview || pendingManualPassPreview.submitted) return;
    const recheck = validateGatePassFields(pendingManualPassPreview);
    if (!recheck.ok) {
      passFormError.textContent = recheck.error;
      passFormError.hidden = false;
      return;
    }
    pendingManualPassPreview.submitted = true;
    passConfirmSubmit.disabled = true;

    const pass = createGatePassRecord({
      residentId: pendingManualPassPreview.residentId,
      ...recheck.normalized
    });

    pendingManualPassPreview = null;
    passForm.reset();
    setDefaultGatePassInputs();
    resetManualPassPreviewUI();
    renderAll();
    showToast(`Gate pass ${pass.id} submitted as Pending`);
  });

  function renderMyGatePasses() {
    const isWarden = state.activeRole === "warden";
    const resident = getActiveResident();
    const visiblePasses = isWarden
      ? state.gatePasses
      : state.gatePasses.filter((p) => p.residentId === resident.id);

    myPassList.innerHTML = "";
    if (visiblePasses.length === 0) {
      myPassList.innerHTML = `<p class="muted-copy">No gate passes for ${escapeHtml(resident.name)} yet. Submit one above or ask HostelMate in English or Hinglish.</p>`;
      return;
    }

    visiblePasses.forEach((p) => {
      const item = document.createElement("div");
      item.className = `pass-item st-${p.status}`;
      item.id = `pass-card-${p.id}`;
      const pillCls = p.status === "Approved" ? "pill-ready" : (p.status === "Declined" ? "pill-bad" : "pill-warn");

      item.innerHTML = `
        <div class="pass-item-head">
          <strong>${escapeHtml(p.id)} • ${escapeHtml(p.destination)}</strong>
          <span class="pill ${pillCls}">${escapeHtml(p.status)}</span>
        </div>
        ${isWarden ? `<p><strong>Resident:</strong> ${escapeHtml(p.residentName)} (${escapeHtml(p.room)})</p>` : ""}
        <p><strong>Departure:</strong> ${escapeHtml(formatExactDateTime(p.departureISO))}</p>
        <p><strong>Expected Return:</strong> ${escapeHtml(formatExactDateTime(p.returnISO))}</p>
        <p><strong>Reason:</strong> ${escapeHtml(p.reason)}</p>
        ${p.status === "Approved" ? `
          <div class="pass-item-foot">
            <span class="demo-pass-badge">Demo pass</span>
            <span class="mono-tag">Fictional prototype • Not valid campus authorization</span>
          </div>
        ` : ""}
        ${p.status === "Declined" ? `
          <div class="decline-note">
            <strong>Warden decline reason:</strong> ${escapeHtml(p.decisionNote || "Declined by Warden Desk")}
          </div>
        ` : ""}
        ${p.status === "Approved" && p.decisionNote ? `<p class="muted-copy"><strong>Warden note:</strong> ${escapeHtml(p.decisionNote)}</p>` : ""}
        ${isWarden ? `
          <div class="pass-item-foot">
            <span class="mono-tag">Submitted ${escapeHtml(formatExactDateTime(p.submittedAt))}</span>
            <button type="button" class="btn btn-secondary btn-sm inspect-pass-btn" data-inspect="pass:${escapeHtml(p.id)}">Decide in Warden Inbox</button>
          </div>
        ` : `<span class="mono-tag">Submitted ${escapeHtml(formatExactDateTime(p.submittedAt))} • Demo Resident: ${escapeHtml(p.residentName)}</span>`}
      `;
      myPassList.appendChild(item);
    });

    myPassList.querySelectorAll(".inspect-pass-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedInboxItemKey = btn.dataset.inspect;
        renderWardenInbox();
        highlightElement(document.getElementById("warden-inbox"));
      });
    });
  }

  // =========================================================================
  // Unified Warden Inbox
  // =========================================================================
  function getUnifiedInboxItems() {
    const ticketItems = state.tickets.map((t) => {
      const isPrivate = t.visibility === "private";
      const statusLabel = STEPS[t.step] || "Reported";
      const nextAction = t.step >= 3
        ? "Completed"
        : (t.step === 0 ? "Assign tech & post repair update" : "Post repair update");
      return {
        key: `ticket:${t.id}`,
        kind: isPrivate ? "private" : "maintenance",
        typeLabel: isPrivate ? "Private complaint" : "Maintenance",
        id: t.id,
        title: `${t.title} (${t.room})`,
        residentLabel: `${t.residentName} • ${t.room}`,
        submittedAt: t.submittedAt,
        statusLabel,
        statusClass: t.step === 3 ? "pill-ready" : (t.priority === "Urgent" ? "pill-bad" : "pill-warn"),
        isPendingDecision: t.step < 3,
        nextAction,
        raw: t
      };
    });

    const passItems = state.gatePasses.map((p) => {
      const nextAction = p.status === "Pending" ? "Approve or decline pass" : `Decision sent (${p.status})`;
      return {
        key: `pass:${p.id}`,
        kind: "gatepass",
        typeLabel: "Gate pass",
        id: p.id,
        title: `${p.destination} (${p.residentName})`,
        residentLabel: `${p.residentName} • ${p.room}`,
        submittedAt: p.submittedAt,
        statusLabel: p.status,
        statusClass: p.status === "Approved" ? "pill-ready" : (p.status === "Declined" ? "pill-bad" : "pill-warn"),
        isPendingDecision: p.status === "Pending",
        nextAction,
        raw: p
      };
    });

    // Pending decisions first, then newest submittedAt
    return [...ticketItems, ...passItems].sort((a, b) => {
      if (a.isPendingDecision !== b.isPendingDecision) return a.isPendingDecision ? -1 : 1;
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });
  }

  function renderWardenInbox() {
    const allItems = getUnifiedInboxItems();
    const maintCount = allItems.filter((i) => i.kind === "maintenance" && i.raw.step < 3).length;
    const privCount = allItems.filter((i) => i.kind === "private" && i.raw.step < 3).length;
    const passCount = allItems.filter((i) => i.kind === "gatepass" && i.raw.status === "Pending").length;

    inboxStats.innerHTML = `
      <div class="stat-tile"><span class="mono-label">ALL REQUESTS</span><strong>${allItems.length}</strong></div>
      <div class="stat-tile"><span class="mono-label">OPEN MAINTENANCE</span><strong>${maintCount}</strong></div>
      <div class="stat-tile"><span class="mono-label">OPEN PRIVATE</span><strong>${privCount}</strong></div>
      <div class="stat-tile"><span class="mono-label">PENDING PASSES</span><strong>${passCount}</strong></div>
    `;

    const filtered = activeInboxFilter === "all"
      ? allItems
      : allItems.filter((i) => i.kind === activeInboxFilter);

    if (filtered.length > 0 && !filtered.some((i) => i.key === selectedInboxItemKey)) {
      selectedInboxItemKey = filtered[0].key;
    }

    inboxList.innerHTML = "";
    if (filtered.length === 0) {
      inboxList.innerHTML = `<p class="muted-copy">No requests in this filter.</p>`;
    } else {
      filtered.forEach((item) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = `inbox-row kind-${item.kind} ${item.key === selectedInboxItemKey ? "is-selected" : ""}`;
        row.dataset.inboxKey = item.key;
        const typePillCls = item.kind === "private" ? "pill-private" : (item.kind === "gatepass" ? "pill-warn" : "pill-ready");

        row.innerHTML = `
          <div class="inbox-row-top">
            <div class="controls-inline">
              <span class="pill ${typePillCls}">${escapeHtml(item.typeLabel)}</span>
              <strong>${escapeHtml(item.id)} — ${escapeHtml(item.title)}</strong>
            </div>
            <span class="pill ${item.statusClass}">${escapeHtml(item.statusLabel)}</span>
          </div>
          <div class="inbox-row-meta">
            <span>Submitted: ${escapeHtml(formatExactDateTime(item.submittedAt))}</span>
            <span>Next: <strong>${escapeHtml(item.nextAction)}</strong></span>
          </div>
        `;
        row.addEventListener("click", () => {
          selectedInboxItemKey = item.key;
          renderWardenInbox();
        });
        inboxList.appendChild(row);
      });
    }

    const activeItem = allItems.find((i) => i.key === selectedInboxItemKey) || filtered[0];
    renderWardenInboxDetail(activeItem);
  }

  function renderWardenInboxDetail(item) {
    if (!item) {
      inboxDetail.innerHTML = `
        <p class="mono-label">SELECT A REQUEST ROW</p>
        <h3>Request Inspector</h3>
        <p class="muted-copy">No request selected.</p>
      `;
      return;
    }

    if (item.kind === "gatepass") {
      const p = item.raw;
      const pillCls = p.status === "Approved" ? "pill-ready" : (p.status === "Declined" ? "pill-bad" : "pill-warn");
      inboxDetail.innerHTML = `
        <div class="ticket-top">
          <span class="mono-label">GATE PASS • ${escapeHtml(p.id)}</span>
          <span class="pill ${pillCls}">${escapeHtml(p.status)}</span>
        </div>
        <h3>${escapeHtml(p.destination)}</h3>
        <p class="muted-copy"><strong>Resident:</strong> ${escapeHtml(p.residentName)} (Room ${escapeHtml(p.room)})</p>
        <p class="muted-copy"><strong>Departure:</strong> ${escapeHtml(formatExactDateTime(p.departureISO))}</p>
        <p class="muted-copy"><strong>Expected Return:</strong> ${escapeHtml(formatExactDateTime(p.returnISO))}</p>
        <p class="muted-copy"><strong>Reason:</strong> ${escapeHtml(p.reason)}</p>
        <p class="muted-copy"><strong>Submitted:</strong> ${escapeHtml(formatExactDateTime(p.submittedAt))}</p>
        ${p.status === "Approved" ? `<div class="pass-item-foot"><span class="demo-pass-badge">Demo pass</span><span class="mono-tag">Shown in ${escapeHtml(p.residentName)} view</span></div>` : ""}
        ${p.status === "Declined" ? `<div class="decline-note"><strong>Decline reason sent:</strong> ${escapeHtml(p.decisionNote)}</div>` : ""}

        <form id="warden-pass-decision-form" class="detail-form">
          <label class="field-block">
            <span class="field-label">Decision Note / Decline Reason (required if declining)</span>
            <textarea id="warden-pass-note" rows="2" placeholder="Optional note for approval, or clear reason if declining...">${escapeHtml(p.decisionNote || "")}</textarea>
          </label>
          <p id="warden-pass-error" class="form-error" hidden></p>
          <div class="pass-actions">
            <button type="button" id="warden-approve-pass-btn" class="btn btn-primary btn-sm">Approve Demo Pass</button>
            <button type="button" id="warden-decline-pass-btn" class="btn btn-secondary btn-sm">Decline Pass</button>
          </div>
        </form>
      `;

      const noteEl = document.getElementById("warden-pass-note");
      const errEl = document.getElementById("warden-pass-error");
      document.getElementById("warden-approve-pass-btn").addEventListener("click", () => {
        errEl.hidden = true;
        p.status = "Approved";
        p.decisionNote = noteEl.value.trim();
        p.decidedAt = new Date().toISOString();
        saveState();
        renderAll();
        showToast(`${p.id} approved (Demo pass) for ${p.residentName}`);
      });

      document.getElementById("warden-decline-pass-btn").addEventListener("click", () => {
        const reason = noteEl.value.trim();
        if (!reason) {
          errEl.textContent = "Enter a decline reason so the resident sees why in My gate passes.";
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        p.status = "Declined";
        p.decisionNote = reason;
        p.decidedAt = new Date().toISOString();
        saveState();
        renderAll();
        showToast(`${p.id} declined with reason`);
      });
      return;
    }

    // Maintenance or Private Complaint
    const t = item.raw;
    const status = STEPS[t.step] || "Reported";
    const updatesHtml = (t.repairUpdates && t.repairUpdates.length > 0)
      ? t.repairUpdates.map((u) => `
          <div class="repair-entry">
            <strong>${escapeHtml(u.status)} • ${escapeHtml(formatExactDateTime(u.at))}</strong>
            <span>${escapeHtml(u.note)}</span>
          </div>
        `).join("")
      : `<span class="muted-copy">No repair updates logged yet.</span>`;

    inboxDetail.innerHTML = `
      <div class="ticket-top">
        <span class="mono-label">${escapeHtml(t.visibility === "private" ? "PRIVATE COMPLAINT" : "MAINTENANCE TICKET")} • ${escapeHtml(t.id)}</span>
        <span class="pill ${t.step === 3 ? "pill-ready" : "pill-warn"}">${escapeHtml(status)}</span>
      </div>
      <h3>${escapeHtml(t.title)}</h3>
      <p class="muted-copy"><strong>Room:</strong> ${escapeHtml(t.room)} • <strong>Category:</strong> ${escapeHtml(t.category)} • <strong>Priority:</strong> ${escapeHtml(t.priority)}</p>
      <p class="muted-copy"><strong>Submitted by:</strong> ${escapeHtml(t.residentName)} on ${escapeHtml(formatExactDateTime(t.submittedAt))}</p>
      ${t.visibility === "private" ? `<span class="pill pill-private">Isolated from shared facility feed</span>` : `<p class="muted-copy"><strong>Shared upvotes:</strong> ${t.votes} residents</p>`}

      <div class="repair-log">
        <span class="mono-label">REPAIR &amp; STATUS LOG</span>
        ${updatesHtml}
      </div>

      <form id="warden-repair-form" class="detail-form">
        <div class="two-col">
          <label class="field-block">
            <span class="field-label">Status Stage</span>
            <select id="warden-ticket-step">
              ${STEPS.map((s, idx) => `<option value="${idx}" ${idx === t.step ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}
            </select>
          </label>
          <label class="field-block">
            <span class="field-label">Technician / Desk</span>
            <input type="text" id="warden-ticket-tech" value="${escapeHtml(t.tech)}" required>
          </label>
        </div>
        <label class="field-block">
          <span class="field-label">Repair Update Note</span>
          <textarea id="warden-repair-note" rows="2" placeholder="e.g. Replaced thermostat relay; testing cooling." required></textarea>
        </label>
        <button type="submit" class="btn btn-primary btn-sm">Save Repair Update</button>
      </form>
    `;

    document.getElementById("warden-repair-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nextStep = Number(document.getElementById("warden-ticket-step").value);
      const tech = document.getElementById("warden-ticket-tech").value.trim() || "Warden Desk";
      const note = document.getElementById("warden-repair-note").value.trim();
      if (!note) return;

      t.step = Math.max(0, Math.min(3, nextStep));
      t.tech = tech;
      if (!Array.isArray(t.repairUpdates)) t.repairUpdates = [];
      t.repairUpdates.push({
        at: new Date().toISOString(),
        by: "Warden Desk",
        status: STEPS[t.step],
        note
      });
      saveState();
      renderAll();
      showToast(`${t.id} updated (${STEPS[t.step]})`);
    });
  }

  inboxTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeInboxFilter = btn.dataset.inbox;
      inboxTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderWardenInbox();
    });
  });

  // =========================================================================
  // Ask HostelMate (Friendly Conversational Live-Status Engine + Optional LLM)
  // =========================================================================
  let serverEndpointDetected = null;
  function isServerAssistantConfigured() {
    return Boolean(
      (window.HOSTELMATE_CONFIG && window.HOSTELMATE_CONFIG.assistantEndpoint) ||
      (state.aiConfig && state.aiConfig.provider === "server" && state.aiConfig.endpoint) ||
      serverEndpointDetected
    );
  }

  function getAssistantModeLabel() {
    if (isServerAssistantConfigured()) return serverEndpointDetected ? "Live Gemini AI (Server)" : "Server assistant";
    if (state.aiConfig && state.aiConfig.provider === "ollama") {
      return `Local Ollama (${state.aiConfig.model || "llama3.2"})`;
    }
    return "Offline assistant";
  }

  // Fuzzy typo + Hinglish normalizer (keeps IDs and times intact)
  function normalizeAiInput(raw) {
    const replacements = [
      [/\b(coler|coller|kooler|culer|coolr)\b/gi, "cooler"],
      [/\b(panni|waterr|paanii)\b/gi, "paani"],
      [/\b(laudry|londry|laundri|washr|washng)\b/gi, "laundry"],
      [/\b(tcket|tiket|tikt|tickt)\b/gi, "ticket"],
      [/\b(gatepas|gatpass|gateps)\b/gi, "gate pass"],
      [/\b(diner|dinr|dinnr)\b/gi, "dinner"],
      [/\b(breakfst|brkfst|bfast)\b/gi, "breakfast"],
      [/\b(notic|notce|notis)\b/gi, "notice"],
      [/\b(complnt|complint|complan|complain)\b/gi, "complaint"],
      [/\b(bblock|b\s+blk)\b/gi, "b-block"],
      [/\b(ablock|a\s+blk)\b/gi, "a-block"],
      [/\b(availble|avalable|availabl)\b/gi, "available"],
      [/\b(wrkng|workng|wrking)\b/gi, "working"]
    ];
    let s = String(raw || "");
    replacements.forEach(([re, sub]) => { s = s.replace(re, sub); });
    return s;
  }

  function detectHinglish(text) {
    return /\b(kya|kaun|kaunsa|konsa|hai|hain|abhi|chal|kal|aaj|parso|bhai|yaar|batao|batado|bolo|chahiye|mera|meri|mere|kitna|kitne|kahan|kaha|paani|pani|khana|shukriya|dhanyawad|namaste|kaise|theek|thik|jaana|jana|wapas|vaapas|shikayat|karo|mein|me|se|ke liye)\b/i.test(text);
  }

  function resolveStyle(userText, overrideVariant) {
    const tone = state.assistantTone || "friendly";
    const styles = ["friendly", "hinglish", "concise"];
    if (typeof overrideVariant === "number") {
      return styles[(styles.indexOf(tone) + overrideVariant) % styles.length];
    }
    if (tone === "friendly" && userText && detectHinglish(userText)) return "hinglish";
    return tone;
  }

  function buildLiveStateSnapshot() {
    const resident = getActiveResident();
    return {
      resident: { id: resident.id, name: resident.name, room: resident.room, block: resident.block },
      facilities: state.facilities.map((f) => ({
        id: f.id, type: f.type, name: f.name, location: f.location, status: f.status, running: Boolean(f.running), minsLeft: f.mins || 0, note: f.note || f.details || ""
      })),
      tickets: state.tickets
        .filter((t) => t.visibility === "shared" || t.residentId === resident.id)
        .map((t) => ({ id: t.id, room: t.room, category: t.category, title: t.title, status: STEPS[t.step], tech: t.tech, visibility: t.visibility, latestUpdate: t.repairUpdates?.slice(-1)[0]?.note || null })),
      myGatePasses: state.gatePasses
        .filter((p) => p.residentId === resident.id)
        .map((p) => ({ id: p.id, destination: p.destination, departure: formatExactDateTime(p.departureISO), returnTime: formatExactDateTime(p.returnISO), reason: p.reason, status: p.status, decisionNote: p.decisionNote || null })),
      notices: state.notices.slice(0, 4),
      meals: MEALS
    };
  }

  function addBotMessage({ text, cards = [], action = null, rephraseTopic = null, variantIdx = 0, usedStyle = null, groundingNote = null }) {
    const residentId = state.activeResidentId;
    if (!Array.isArray(state.assistantChats[residentId])) state.assistantChats[residentId] = [];
    const computedGrounding = groundingNote || (cards && cards.length > 0
      ? `Verified live against records: ${cards.map((c) => c.id).join(", ")}`
      : null);
    state.assistantChats[residentId].push({
      id: uid("msg"),
      sender: "bot",
      modeLabel: getAssistantModeLabel(),
      text,
      cards,
      action,
      rephraseTopic,
      variantIdx,
      usedStyle: usedStyle || (state.assistantTone || "friendly"),
      groundingNote: computedGrounding
    });
    saveState();
    renderAssistant();
  }

  function addUserMessage(text) {
    const residentId = state.activeResidentId;
    if (!Array.isArray(state.assistantChats[residentId])) state.assistantChats[residentId] = [];
    state.assistantChats[residentId].push({
      id: uid("msg"),
      sender: "user",
      modeLabel: getActiveResident().short,
      text,
      cards: [],
      action: null
    });
    saveState();
    renderAssistant();
  }

  function buildPulseReply(style = "friendly") {
    const resident = getActiveResident();
    const rec = getCoolerRecommendation({ resident });
    const coolers = rec.allCoolers;
    const workingCoolers = rec.workingRanked;
    const machines = state.facilities.filter((f) => f.type === "laundry");
    const freeMachines = machines.filter((m) => m.status === "Working" && !m.running);
    const myOpenTickets = state.tickets.filter(
      (t) => t.step < 3 && (t.residentId === resident.id || (t.visibility === "shared" && (t.joinedBy || []).includes(resident.id)))
    );
    const myPasses = state.gatePasses.filter((p) => p.residentId === resident.id);
    const pendingPasses = myPasses.filter((p) => p.status === "Pending");
    const urgentNotice = state.notices.find((n) => n.tag === "Urgent");

    const cards = [];
    if (rec.recommended) {
      cards.push(buildFacilityCardData(rec.recommended));
    }
    if (myOpenTickets[0]) {
      cards.push({ kind: "ticket", id: myOpenTickets[0].id, title: `${myOpenTickets[0].id} • ${myOpenTickets[0].title}`, subtitle: `${myOpenTickets[0].room} • ${STEPS[myOpenTickets[0].step]}`, badge: STEPS[myOpenTickets[0].step], pillCls: "pill-warn" });
    }
    if (myPasses[0]) {
      cards.push({ kind: "pass", id: myPasses[0].id, title: `${myPasses[0].id} • ${myPasses[0].destination}`, subtitle: formatExactDateTime(myPasses[0].departureISO), badge: myPasses[0].status, pillCls: myPasses[0].status === "Approved" ? "pill-ready" : (myPasses[0].status === "Declined" ? "pill-bad" : "pill-warn") });
    }

    if (style === "hinglish") {
      return {
        text: `Hey ${resident.short}! Abhi ka live hostel status yeh hai:\n- **Water Coolers:** ${workingCoolers.length}/${coolers.length} chal rahe hain\n- **Laundry:** ${freeMachines.length} machine abhi khali hai\n- **Aapke Requests:** ${myOpenTickets.length} open ticket aur ${pendingPasses.length} pending gate pass\n${urgentNotice ? `- **Urgent Alert:** ${urgentNotice.title}` : "- Koi urgent alert nahi hai"}\nBatao, cooler check karoon, dinner menu bataoon, ya gate pass draft karein?`,
        cards,
        rephraseTopic: { intent: "pulse" }
      };
    }

    if (style === "concise") {
      return {
        text: `Live snapshot for **${resident.short} (${resident.room})**:\n- **Coolers:** ${workingCoolers.length}/${coolers.length} Working\n- **Laundry:** ${freeMachines.length}/${machines.length} Free\n- **Your Requests:** ${myOpenTickets.length} open tickets, ${pendingPasses.length} pending passes\n${urgentNotice ? `- **Top Alert:** ${urgentNotice.title}` : ""}`,
        cards,
        rephraseTopic: { intent: "pulse" }
      };
    }

    return {
      text: `Hey ${resident.short}! Here is what's happening live across the hostel right now: **${workingCoolers.length} of ${coolers.length} water coolers** are working, **${freeMachines.length} laundry machines** are free, and you have **${myOpenTickets.length} open ticket(s)** and **${pendingPasses.length} pending gate pass(es)**.${urgentNotice ? ` Also keep an eye on today's alert: **${urgentNotice.title}**.` : ""} What can I help you check or set up?`,
      cards,
      rephraseTopic: { intent: "pulse" }
    };
  }

  function buildMessReply(query, style = "friendly") {
    const q = query.toLowerCase();
    const total = state.pollOptions.reduce((s, o) => s + o.votes, 0);
    const leader = [...state.pollOptions].sort((a, b) => b.votes - a.votes)[0];
    const leadPct = total > 0 ? Math.round((leader.votes / total) * 100) : 0;

    let mealKey = "dinner";
    if (/\b(breakfast|subah|nashta|morning)\b/i.test(q)) mealKey = "breakfast";
    else if (/\b(lunch|dopahar|afternoon)\b/i.test(q)) mealKey = "lunch";

    const mealMenu = MEALS[mealKey];
    const mealTitle = mealKey.charAt(0).toUpperCase() + mealKey.slice(1);

    if (style === "hinglish") {
      return {
        text: `Aaj ke **${mealTitle}** mein yeh serve ho raha hai: **${mealMenu}**.\nAur Sunday Special poll mein abhi **${leader.label}** ${leadPct}% votes ke saath aage chal raha hai (total ${total} votes).`,
        cards: [],
        rephraseTopic: { intent: "mess", params: { query } }
      };
    }
    if (style === "concise") {
      return {
        text: `- **${mealTitle}:** ${mealMenu}\n- **Sunday Poll Leader:** ${leader.label} (${leadPct}% of ${total} votes)`,
        cards: [],
        rephraseTopic: { intent: "mess", params: { query } }
      };
    }
    return {
      text: `Here's the live **${mealTitle}** menu: **${mealMenu}**.\nOn the Sunday Special poll, **${leader.label}** is currently leading with **${leadPct}%** across **${total} votes** — you can cast or change your vote in the Mess section below.`,
      cards: [],
      rephraseTopic: { intent: "mess", params: { query } }
    };
  }

  function buildNoticeReply(style = "friendly") {
    const urgent = state.notices.filter((n) => n.tag === "Urgent");
    const list = urgent.length > 0 ? urgent : state.notices.slice(0, 3);
    const lines = list.slice(0, 3).map((n) => `- **${n.tag} (${n.time}):** ${n.title} — ${n.body}`).join("\n");

    if (style === "hinglish") {
      return {
        text: `Abhi hostel notice board pe yeh important updates live hain:\n${lines}`,
        cards: [],
        rephraseTopic: { intent: "notices" }
      };
    }
    if (style === "concise") {
      return {
        text: `**Live Notices (${list.length}):**\n${lines}`,
        cards: [],
        rephraseTopic: { intent: "notices" }
      };
    }
    return {
      text: `Here's what's currently pinned on the Warden Notice Board (${urgent.length} urgent):\n${lines}`,
      cards: [],
      rephraseTopic: { intent: "notices" }
    };
  }

  function buildRoomReply(roomCode, style = "friendly") {
    const allRooms = Object.values(FLOORS_BASE).flat();
    const match = allRooms.find((r) => r.room.toUpperCase() === roomCode.toUpperCase());
    if (!match) {
      return {
        text: `I couldn't find room ${roomCode} on Floors 1–3. Try rooms like A-202 or B-304!`,
        cards: []
      };
    }
    const live = getRoomStatusInfo(match.room, match.defaultInfo);
    const roomTickets = state.tickets.filter(
      (t) => t.visibility === "shared" && t.room.toUpperCase() === match.room && t.step < 3
    );
    const cards = roomTickets.map((t) => ({
      kind: "ticket",
      id: t.id,
      title: `${t.id} • ${t.title}`,
      subtitle: `${t.room} • Assignee: ${t.tech}`,
      badge: STEPS[t.step],
      pillCls: "pill-warn"
    }));

    if (style === "hinglish") {
      return {
        text: `Room **${match.room}** ka live status: **${live.info}**.${roomTickets.length === 0 ? " Sab normal chal raha hai!" : " Neeche active ticket card pe click karke details dekh sakte ho."}`,
        cards,
        rephraseTopic: { intent: "room", params: { roomCode: match.room } }
      };
    }
    return {
      text: `Live check for **Room ${match.room}**: ${live.info}.${roomTickets.length > 0 ? " Tap the ticket card below if you want to join or inspect it." : " Everything looks smooth right now."}`,
      cards,
      rephraseTopic: { intent: "room", params: { roomCode: match.room } }
    };
  }

  function buildFacilityCardData(f) {
    const updatedPart = f.updatedAt ? ` • Last updated: ${formatExactDateTime(f.updatedAt)}` : "";
    const infoPart = f.type === "laundry"
      ? (f.status === "Unavailable" ? "Unavailable" : (f.running ? `${f.mins}m left in cycle` : "Available now"))
      : (f.details || f.note || "");
    return {
      kind: "facility",
      id: f.id,
      title: f.name,
      subtitle: `ID: ${f.id} • ${f.location}${infoPart ? ` • ${infoPart}` : ""}${updatedPart}`,
      badge: f.status === "Working" && f.type === "laundry" && !f.running ? "Available" : f.status,
      pillCls: f.status === "Working" ? (f.running ? "pill-warn" : "pill-ready") : "pill-bad"
    };
  }

  function detectRequestedBlock(text) {
    const lower = String(text || "").toLowerCase();
    if (/\bb[\s-]*block\b|\bblock[\s-]*b\b|\bcooler[\s#-]*1\b|\bb[\s-]*204\b/i.test(lower)) return "B";
    if (/\ba[\s-]*block\b|\bblock[\s-]*a\b|\bcooler[\s#-]*2\b|\ba[\s-]*102\b/i.test(lower)) return "A";
    if (/\bmess\b/i.test(lower)) return "Mess";
    return null;
  }

  function buildFacilityReply(facilityCategory, style = "friendly", requestedBlock = null) {
    const resident = getActiveResident();
    if (facilityCategory === "cooler") {
      const rec = getCoolerRecommendation({ resident, requestedBlock });

      // All coolers unavailable
      if (rec.workingRanked.length === 0) {
        const cards = rec.allCoolers.map(buildFacilityCardData);
        const requestedUnavailablePrefix = rec.requestedFacility
          ? `**Block ${rec.requestedFacility.block}’s ${rec.requestedFacility.name} (${rec.requestedFacility.id})** is currently **Unavailable** (${rec.requestedFacility.note}). `
          : "";
        if (style === "hinglish") {
          return {
            text: `${requestedUnavailablePrefix}Abhi koi working cooler confirmed nahi hai — live records mein sabhi water coolers Unavailable hain aur repair ETA recorded nahi hai.`,
            cards,
            rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } }
          };
        }
        return {
          text: `${requestedUnavailablePrefix}No working cooler is currently confirmed in live HostelMate records. Every cooler is marked Unavailable right now, and no repair ETA is recorded.`,
          cards,
          rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } }
        };
      }

      // Block-specific query (e.g., "B-block ka cooler chal raha hai?")
      if (requestedBlock && rec.requestedFacility) {
        const reqFac = rec.requestedFacility;
        if (reqFac.status === "Working") {
          const cards = rec.workingRanked.map(buildFacilityCardData);
          const tankNotice = reqFac.block === "B"
            ? state.notices.find((n) => /tank cleaning/i.test(n.title) && /block b/i.test(n.title))
            : null;
          const noticeTip = tankNotice ? `\nNotice Board heads-up: ${tankNotice.title} (${tankNotice.body})` : "";
          const text = style === "hinglish"
            ? `Haan ${resident.short}! **Block ${reqFac.block}** ka **${reqFac.name} (${reqFac.id})** — ${reqFac.location} — abhi **Working** hai.${noticeTip} Neeche **View facility record** par click karke verify kar sakte ho.`
            : style === "concise"
              ? `- **Block ${reqFac.block} Status:** Working — ${reqFac.name} (${reqFac.id}), ${reqFac.location}${noticeTip ? `\n- **Alert:** ${tankNotice.title}` : ""}`
              : `Yes, ${resident.short} — **Block ${reqFac.block}’s ${reqFac.name} (${reqFac.id})** at **${reqFac.location}** is currently **Working**.${noticeTip} Use **View facility record** below to inspect the live record.`;
          return { text, cards, rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } } };
        }

        // Requested block cooler is UNAVAILABLE -> explicitly say so first, then recommend working alternative
        const alt = rec.recommended;
        const cards = [buildFacilityCardData(alt), buildFacilityCardData(reqFac)];
        const text = style === "hinglish"
          ? `Nahi ${resident.short} — **Block ${reqFac.block}** ka **${reqFac.name} (${reqFac.id})** abhi **Unavailable** hai (${reqFac.note}).\nWorking alternative: **${alt.name} (${alt.id})** at **${alt.location}** abhi **Working** hai. Neeche **View facility record** se exact record kholo.`
          : style === "concise"
            ? `- **Block ${reqFac.block} (${reqFac.id}):** Unavailable (${reqFac.note})\n- **Working Alternative:** ${alt.name} (${alt.id}) at ${alt.location} — Working`
            : `**Block ${reqFac.block}’s ${reqFac.name} (${reqFac.id})** is currently **Unavailable** (${reqFac.note}).\nAs a working alternative, **${alt.name} (${alt.id})** at **${alt.location}** is **Working** right now. Click **View facility record** below to verify the ID.`;
        return { text, cards, rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } } };
      }

      // General water query (e.g., "Paani kahan milega?") -> ranked by current resident's block
      const best = rec.recommended;
      const cards = rec.workingRanked.map(buildFacilityCardData);
      const sameBlockNote = best.block.toUpperCase() === resident.block.toUpperCase()
        ? `in your block (**Block ${resident.block}**)`
        : `in **Block ${best.block}** (currently working)`;

      if (style === "hinglish") {
        return {
          text: `${resident.short}, aapke block (**Block ${resident.block}**) ke hisaab se live working cooler **${best.name} (${best.id})** hai — **${best.location}** (Status: **Working**). Total **${rec.workingRanked.length}** working cooler(s) available hain.`,
          cards,
          rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } }
        };
      }
      if (style === "concise") {
        return {
          text: `- **Recommended (${resident.block} priority):** ${best.name} (${best.id}) — ${best.location} [Working]\n- **Working Coolers Total:** ${rec.workingRanked.length}`,
          cards,
          rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } }
        };
      }
      return {
        text: `Based on live records for your profile (${resident.name}), **${best.name} (${best.id})** ${sameBlockNote} at **${best.location}** is **Working** right now. Use **View facility record** below to check the exact record.`,
        cards,
        rephraseTopic: { intent: "facility", params: { facilityCategory, requestedBlock } }
      };
    }

    if (facilityCategory === "laundry") {
      const machines = state.facilities.filter((f) => f.type === "laundry");
      const available = machines.filter((m) => m.status === "Working" && !m.running);
      if (available.length > 0) {
        const cards = available.map(buildFacilityCardData);
        const text = style === "hinglish"
          ? `Badhiya timing hai! Abhi **${available.length} laundry machine(s)** bilkul free hain (**${available[0].name}**, ID: ${available[0].id}). **View facility record** par tap karke start kar lo!`
          : style === "concise"
            ? `- **Free Machines:** ${available.length} (${available.map((m) => m.id).join(", ")})`
            : `Great timing — **${available.length} laundry machine(s)** are free right now in live records (**${available[0].name}**, ${available[0].id}).`;
        return { text, cards, rephraseTopic: { intent: "facility", params: { facilityCategory } } };
      }

      const busy = machines.filter((m) => m.status === "Working" && m.running).sort((a, b) => a.mins - b.mins);
      if (busy.length > 0) {
        const cards = busy.map(buildFacilityCardData);
        const text = style === "hinglish"
          ? `Abhi saari working machines cycle mein hain, lekin **${busy[0].name} (${busy[0].id})** sirf **${busy[0].mins} min** mein free hone wali hai.`
          : `All working washers and dryers are currently running, and **${busy[0].name} (${busy[0].id})** finishes soonest with **${busy[0].mins} min left**.`;
        return { text, cards, rephraseTopic: { intent: "facility", params: { facilityCategory } } };
      }
      return {
        text: "All laundry machines are currently marked Unavailable in live records.",
        cards: machines.map(buildFacilityCardData),
        rephraseTopic: { intent: "facility", params: { facilityCategory } }
      };
    }

    const spaces = state.facilities.filter((f) => f.type === "space");
    const workingSpaces = spaces.filter((s) => s.status === "Working");
    const cards = spaces.map(buildFacilityCardData);

    // Cross-record reasoning: if Wi-Fi is queried, link open Wi-Fi ticket HM-401 (or matching Wi-Fi ticket)
    const wifiTicket = state.tickets.find((t) => t.visibility === "shared" && t.category === "Wi-Fi" && t.step < 3);
    let action = null;
    let ticketHint = "";
    if (wifiTicket) {
      cards.push({
        kind: "ticket",
        id: wifiTicket.id,
        title: `${wifiTicket.id} • ${wifiTicket.title}`,
        subtitle: `${wifiTicket.room} • ${wifiTicket.votes} residents • ${STEPS[wifiTicket.step]}`,
        badge: STEPS[wifiTicket.step],
        pillCls: "pill-warn"
      });
      ticketHint = style === "hinglish"
        ? ` Active ticket **${wifiTicket.id}** bhi open hai (${wifiTicket.votes} residents joined).`
        : ` Active ticket **${wifiTicket.id}** is open (${wifiTicket.votes} residents joined).`;
      if (!(wifiTicket.joinedBy || []).includes(resident.id)) {
        action = {
          actionId: uid("act"),
          kind: "join_ticket",
          status: "pending",
          payload: { ticketId: wifiTicket.id, residentId: resident.id, title: wifiTicket.title, room: wifiTicket.room }
        };
      }
    }

    if (workingSpaces.length === 0) {
      return {
        text: `No study/common space is marked Working in live records right now.${ticketHint}`,
        cards,
        action,
        rephraseTopic: { intent: "facility", params: { facilityCategory } }
      };
    }
    const text = style === "hinglish"
      ? `**${workingSpaces[0].name} (${workingSpaces[0].id})** abhi open aur **Working** hai (${workingSpaces[0].details}).${ticketHint}`
      : `**${workingSpaces[0].name} (${workingSpaces[0].id})** is currently open and **Working** (${workingSpaces[0].details}).${ticketHint}`;
    return {
      text,
      cards,
      action,
      rephraseTopic: { intent: "facility", params: { facilityCategory } }
    };
  }

  function buildTrackRequestReply(query, style = "friendly") {
    const resident = getActiveResident();
    const q = query.toLowerCase();
    const idMatch = query.match(/\b(HM-\d+|GP-\d+)\b/i);

    const visibleTickets = state.tickets.filter(
      (t) => t.visibility === "shared" || t.residentId === resident.id
    );
    const myPasses = state.gatePasses.filter((p) => p.residentId === resident.id);

    if (idMatch) {
      const targetId = idMatch[1].toUpperCase();
      const ticket = visibleTickets.find((t) => t.id === targetId);
      if (ticket) {
        const latest = ticket.repairUpdates && ticket.repairUpdates.length > 0
          ? ticket.repairUpdates[ticket.repairUpdates.length - 1].note
          : "";
        const text = style === "hinglish"
          ? `**${ticket.id}** (${ticket.room}) abhi **${STEPS[ticket.step]}** stage par hai (Assignee: ${ticket.tech}).${latest ? ` Latest update: "${latest}"` : " Abhi koi naya repair update ya ETA post nahi hua hai."}`
          : style === "concise"
            ? `- **${ticket.id} (${ticket.room}):** ${STEPS[ticket.step]} • ${ticket.tech}${latest ? `\n- **Note:** ${latest}` : ""}`
            : `Here's the latest on **${ticket.id}** (Room ${ticket.room}): it's currently **${STEPS[ticket.step]}** and handled by **${ticket.tech}**.${latest ? ` Latest repair note: "${latest}".` : " No repair ETA has been recorded yet."}`;
        return {
          text,
          cards: [{
            kind: "ticket",
            id: ticket.id,
            title: `${ticket.id} • ${ticket.title}`,
            subtitle: `${ticket.room} • ${ticket.visibility === "private" ? "Private complaint" : "Shared maintenance"} • ${ticket.tech}`,
            badge: STEPS[ticket.step],
            pillCls: ticket.step === 3 ? "pill-ready" : "pill-warn"
          }],
          rephraseTopic: { intent: "track", params: { query } }
        };
      }
      const pass = myPasses.find((p) => p.id === targetId);
      if (pass) {
        const extra = pass.status === "Approved"
          ? "It has been approved and stamped as a **Demo pass**."
          : (pass.status === "Declined" ? `Warden decline reason: "${pass.decisionNote}".` : "It is currently waiting for Warden approval.");
        return {
          text: `Your gate pass **${pass.id}** to **${pass.destination}** (${formatExactDateTime(pass.departureISO)} → ${formatExactDateTime(pass.returnISO)}) is **${pass.status}**. ${extra}`,
          cards: [{
            kind: "pass",
            id: pass.id,
            title: `${pass.id} • ${pass.destination}`,
            subtitle: `${formatExactDateTime(pass.departureISO)} → ${formatExactDateTime(pass.returnISO)}`,
            badge: pass.status === "Approved" ? "Approved • Demo pass" : pass.status,
            pillCls: pass.status === "Approved" ? "pill-ready" : (pass.status === "Declined" ? "pill-bad" : "pill-warn")
          }],
          rephraseTopic: { intent: "track", params: { query } }
        };
      }
      return {
        text: `I couldn't find any ticket or gate pass matching **${targetId}** under ${resident.name}. Could you double-check the ID?`,
        cards: []
      };
    }

    const myTickets = visibleTickets.filter(
      (t) => t.residentId === resident.id || (Array.isArray(t.joinedBy) && t.joinedBy.includes(resident.id))
    );

    const cards = [];
    if (!/\bpass\b|\bouting\b/.test(q)) {
      myTickets.slice(0, 3).forEach((t) => {
        cards.push({
          kind: "ticket",
          id: t.id,
          title: `${t.id} • ${t.title}`,
          subtitle: `${t.room} • ${t.visibility === "private" ? "Private" : "Shared"} • Assignee: ${t.tech}`,
          badge: STEPS[t.step],
          pillCls: t.step === 3 ? "pill-ready" : "pill-warn"
        });
      });
    }
    if (!/\bticket\b|\bcomplaint\b/.test(q)) {
      myPasses.slice(0, 3).forEach((p) => {
        cards.push({
          kind: "pass",
          id: p.id,
          title: `${p.id} • ${p.destination}`,
          subtitle: `${formatExactDateTime(p.departureISO)}${p.status === "Declined" && p.decisionNote ? ` • Reason: ${p.decisionNote}` : ""}`,
          badge: p.status === "Approved" ? "Approved • Demo pass" : p.status,
          pillCls: p.status === "Approved" ? "pill-ready" : (p.status === "Declined" ? "pill-bad" : "pill-warn")
        });
      });
    }

    if (cards.length === 0) {
      return {
        text: `I checked ${resident.name}'s live records and didn't see any submitted tickets or gate passes yet. Want me to look up a shared ticket ID (like HM-404) or help you submit a new request?`,
        cards: []
      };
    }

    const text = style === "hinglish"
      ? `${resident.short}, aapke **${cards.length} live record(s)** mil gaye! Kisi bhi card pe click karke full update dekh sakte ho:`
      : `I pulled up **${cards.length} live record(s)** for ${resident.short}. Tap any card below to jump straight to its full timeline:`;
    return { text, cards, rephraseTopic: { intent: "track", params: { query } } };
  }

  // English + Hinglish Date/Time & Slot Extractor for Gate Passes
  function parseClockToken(token, hintMeridiem) {
    const m = token.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (!m) return null;
    let hr = Number(m[1]);
    const min = Number(m[2] || 0);
    const mer = (m[3] || hintMeridiem || "").toLowerCase();
    if (hr > 23 || min > 59) return null;
    if (mer === "pm" && hr < 12) hr += 12;
    else if (mer === "am" && hr === 12) hr = 0;
    else if (!mer && hr >= 1 && hr <= 11) {
      // Ambiguous bare number without am/pm or context -> leave hint check
      if (hintMeridiem === "pm" && hr < 12) hr += 12;
    }
    return { hour: hr, minute: min };
  }

  function parseDateTimePairFromText(text) {
    const lower = text.toLowerCase();
    const now = new Date();
    let baseDayOffset = null;
    if (/\b(parso|day after tomorrow)\b/i.test(lower)) baseDayOffset = 2;
    else if (/\b(kal|tomorrow|tmrw)\b/i.test(lower)) baseDayOffset = 1;
    else if (/\b(aaj|today)\b/i.test(lower)) baseDayOffset = 0;

    let explicitDate = null;
    const isoMatch = lower.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (isoMatch) {
      const [y, mo, da] = isoMatch[1].split("-").map(Number);
      explicitDate = new Date(y, mo - 1, da);
    }

    function makeDateOnBase(dayOffset, clock) {
      const d = explicitDate ? new Date(explicitDate.getTime()) : new Date(now.getFullYear(), now.getMonth(), now.getDate() + (dayOffset ?? 0));
      d.setHours(clock.hour, clock.minute, 0, 0);
      return d;
    }

    const eveningHint = /\b(shaam|sham|evening|raat|night)\b/i.test(lower) ? "pm" : (/\b(subah|morning)\b/i.test(lower) ? "am" : "");

    // Look for range: "6pm se 10pm", "6:30 pm to 10:30 pm", "18:00 - 21:00", "6 se 9 baje"
    const rangeRegex = /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:baje\s*)?(?:se|to|-|–|till|until)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)(?:\s*baje)?/i;
    const rangeMatch = lower.match(rangeRegex);
    if (rangeMatch) {
      const secondHasPm = /pm/i.test(rangeMatch[2]);
      const c1 = parseClockToken(rangeMatch[1].trim(), eveningHint || (secondHasPm ? "pm" : ""));
      const c2 = parseClockToken(rangeMatch[2].trim(), eveningHint || (/pm/i.test(rangeMatch[1]) ? "pm" : ""));
      if (c1 && c2) {
        const depDate = makeDateOnBase(baseDayOffset !== null ? baseDayOffset : 0, c1);
        let retDate = makeDateOnBase(baseDayOffset !== null ? baseDayOffset : 0, c2);
        // If no day word was given and both times are later today vs passed today:
        if (baseDayOffset === null && !explicitDate && depDate.getTime() <= now.getTime()) {
          // Only mark as past if user said "aaj"/"today", else check if still ambiguous
          return {
            pastWithoutDay: true,
            departureISO: toLocalInputValue(depDate),
            returnISO: toLocalInputValue(retDate)
          };
        }
        // Only auto-bump overnight if explicit "raat ... subah"
        if (retDate.getTime() <= depDate.getTime() && /\braat\b.*\bsubah\b/i.test(lower)) {
          retDate.setDate(retDate.getDate() + 1);
        }
        return {
          departureISO: toLocalInputValue(depDate),
          returnISO: toLocalInputValue(retDate)
        };
      }
    }

    // Look for separate departure and return markers: "wapas 10pm", "return 9:30pm"
    const retMarker = lower.match(/\b(?:return|wapas|vaapas|back(?:\s+by)?|tak)\s+(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)(?:\s*baje)?/i);
    const allTimes = Array.from(lower.matchAll(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm)|\d{1,2}:\d{2}|(\d{1,2})\s*baje)\b/gi));

    let depClock = null;
    let retClock = null;
    if (retMarker) {
      retClock = parseClockToken(retMarker[1].trim(), eveningHint || "pm");
      const firstNonRet = allTimes.find((m) => !retMarker[0].includes(m[1]));
      if (firstNonRet) depClock = parseClockToken(firstNonRet[1].replace(/\s*baje/i, "").trim(), eveningHint);
    } else if (allTimes.length >= 2) {
      depClock = parseClockToken(allTimes[0][1].replace(/\s*baje/i, "").trim(), eveningHint);
      retClock = parseClockToken(allTimes[1][1].replace(/\s*baje/i, "").trim(), eveningHint);
    } else if (allTimes.length === 1) {
      depClock = parseClockToken(allTimes[0][1].replace(/\s*baje/i, "").trim(), eveningHint);
    }

    const dayOff = baseDayOffset !== null ? baseDayOffset : 0;
    const depDate = depClock ? makeDateOnBase(dayOff, depClock) : null;
    const retDate = retClock ? makeDateOnBase(dayOff, retClock) : null;

    if (depDate && baseDayOffset === null && !explicitDate && depDate.getTime() <= now.getTime()) {
      return {
        pastWithoutDay: true,
        departureISO: toLocalInputValue(depDate),
        returnISO: retDate ? toLocalInputValue(retDate) : ""
      };
    }

    return {
      departureISO: depDate ? toLocalInputValue(depDate) : "",
      returnISO: retDate ? toLocalInputValue(retDate) : ""
    };
  }

  function extractGatePassDraft(text, existingDraft = {}) {
    const draft = {
      type: "gatepass",
      destination: existingDraft.destination || "",
      departureISO: existingDraft.departureISO || "",
      returnISO: existingDraft.returnISO || "",
      reason: existingDraft.reason || ""
    };

    const lower = text.toLowerCase();
    const times = parseDateTimePairFromText(text);
    if (times.pastWithoutDay && !draft.departureISO) {
      draft.ambiguousPastTime = times.departureISO;
    } else {
      if (times.departureISO) draft.departureISO = times.departureISO;
      if (times.returnISO) draft.returnISO = times.returnISO;
    }

    // Destination extraction (English + Hinglish)
    if (!draft.destination) {
      const destPatterns = [
        /\b(?:going\s+to|go\s+to|to)\s+([a-z0-9\s/&-]{3,48}?)(?:\s+(?:for|because|reason|ke liye|on|today|kal|aaj|tomorrow|from|at|\d)|[,.]|$)/i,
        /(?:^|\b(?:pm|am|baje|kal|aaj|tomorrow|today|\d{1,2}(?::\d{2})?)\s+)([a-z][a-z0-9\s/&-]{2,40}?)\s+(?:jaana|jana)\s+(?:hai|h)\b/i,
        /\b([a-z][a-z0-9\s/&-]{2,40}?)\s+(?:jaana|jana)\s+(?:hai|h)\b/i,
        /\bdestination[:\s]+([a-z0-9\s/&-]{3,40})/i
      ];
      for (const re of destPatterns) {
        const m = text.match(re);
        if (m && m[1]) {
          let candidate = m[1]
            .replace(/\b(kal|aaj|parso|tomorrow|today|shaam|sham|subah|raat|dopahar|se|ko|mein|me|bahar|gate\s*pass|chahiye|baje|to|from)\b/gi, " ")
            .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi, " ")
            .replace(/\s+/g, " ")
            .trim();
          if (candidate.length >= 3) {
            draft.destination = candidate.replace(/\b\w/g, (c) => c.toUpperCase());
            break;
          }
        }
      }
      if (!draft.destination) {
        const knownPlaces = ["city market", "railway station", "tech hub", "central library", "library", "hospital", "city mall", "coaching", "home", "station", "market"];
        const foundPlace = knownPlaces.find((p) => lower.includes(p));
        if (foundPlace) draft.destination = foundPlace.replace(/\b\w/g, (c) => c.toUpperCase());
      }
    }

    // Reason extraction (English + Hinglish)
    if (!draft.reason) {
      const reasonPatterns = [
        /\b(?:jaana hai|jana hai|going|outing|,)\s+([a-z0-9\s,&-]{3,56}?)\s+ke\s+liye\b/i,
        /\b([a-z0-9\s,&-]{3,48}?)\s+ke\s+liye\b/i,
        /\b(?:for|reason[:\s]*|because|kyunki)\s+([a-z0-9\s,&-]{3,56}?)(?:\s*(?:,|gate\s*pass|chahiye|$))/i
      ];
      for (const re of reasonPatterns) {
        const m = text.match(re);
        if (m && m[1]) {
          let r = m[1]
            .replace(/\b(jaana hai|jana hai|gate pass|chahiye|tomorrow|kal|aaj|today|shaam|subah|raat|baje|se)\b/gi, " ")
            .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi, " ")
            .replace(/\s+/g, " ")
            .trim();
          if (draft.destination) {
            r = r.replace(new RegExp(draft.destination.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), "").trim();
          }
          if (r.length >= 3) {
            draft.reason = r.charAt(0).toUpperCase() + r.slice(1);
            break;
          }
        }
      }
      if (!draft.reason && existingDraft._awaitingField === "reason" && text.trim().length >= 3) {
        draft.reason = text.trim();
      }
    }

    // If follow-up directly gave missing single field
    if (existingDraft._awaitingField === "destination" && !draft.destination && text.trim().length >= 2) {
      draft.destination = text.trim();
    }

    return draft;
  }

  function handleGatePassFlow(text, currentDraft) {
    const draft = extractGatePassDraft(text, currentDraft || {});
    const resident = getActiveResident();

    if (draft.ambiguousPastTime) {
      state.assistantDrafts[resident.id] = { ...draft, ambiguousPastTime: undefined };
      saveState();
      return {
        text: `That time today (${formatExactDateTime(draft.ambiguousPastTime)}) has already passed. Did you mean tomorrow (kal), or another future date/time?`,
        cards: [],
        action: null
      };
    }

    const missing = [];
    if (!draft.destination) missing.push("destination");
    if (!draft.departureISO) missing.push("departure date/time");
    if (!draft.returnISO) missing.push("expected return date/time");
    if (!draft.reason) missing.push("short reason");

    if (missing.length > 0) {
      draft._awaitingField = missing[0] === "destination" ? "destination" : (missing[0] === "short reason" ? "reason" : "times");
      state.assistantDrafts[resident.id] = draft;
      saveState();
      const gotParts = [];
      if (draft.destination) gotParts.push(`Destination: ${draft.destination}`);
      if (draft.departureISO) gotParts.push(`Departure: ${formatExactDateTime(draft.departureISO)}`);
      if (draft.returnISO) gotParts.push(`Return: ${formatExactDateTime(draft.returnISO)}`);
      if (draft.reason) gotParts.push(`Reason: ${draft.reason}`);

      const prefix = gotParts.length > 0 ? `Got ${gotParts.join(" • ")}. ` : "";
      return {
        text: `${prefix}Please share the ${missing.join(", ")} for your gate pass.`,
        cards: [],
        action: null
      };
    }

    const valid = validateGatePassFields(draft);
    if (!valid.ok) {
      // Keep valid parts, clear invalid timestamps so user can supply corrected dates
      state.assistantDrafts[resident.id] = {
        type: "gatepass",
        destination: draft.destination,
        departureISO: "",
        returnISO: "",
        reason: draft.reason
      };
      saveState();
      return {
        text: `${valid.error} Please provide a valid future departure and later return date/time.`,
        cards: [],
        action: null
      };
    }

    state.assistantDrafts[resident.id] = null;
    saveState();

    return {
      text: `Please review your gate pass details below and confirm to submit as Pending (${resident.name}):`,
      cards: [],
      action: {
        actionId: uid("act"),
        kind: "submit_gatepass",
        status: "pending", // "pending" | "confirmed" | "cancelled"
        payload: {
          residentId: resident.id,
          ...valid.normalized
        }
      }
    };
  }

  function handleComplaintFlow(text) {
    const resident = getActiveResident();
    const lower = text.toLowerCase();

    // Check if user wants to join an existing ticket
    const joinIdMatch = text.match(/\b(HM-\d+)\b/i);
    if ((/\b(join|me too|upvote|same issue|mera bhi)\b/i.test(lower)) && joinIdMatch) {
      const target = state.tickets.find((t) => t.id === joinIdMatch[1].toUpperCase() && t.visibility === "shared");
      if (!target) {
        return {
          text: `Shared ticket ${joinIdMatch[1].toUpperCase()} was not found. Which shared ticket ID would you like to join?`,
          cards: [],
          action: null
        };
      }
      if (Array.isArray(target.joinedBy) && target.joinedBy.includes(resident.id)) {
        return {
          text: `You (${resident.name}) have already joined ${target.id} (${target.title}).`,
          cards: [{
            kind: "ticket",
            id: target.id,
            title: `${target.id} • ${target.title}`,
            subtitle: `${target.room} • ${target.votes} residents`,
            badge: STEPS[target.step],
            pillCls: "pill-warn"
          }],
          action: null
        };
      }
      return {
        text: `Confirm joining shared ticket ${target.id}?`,
        cards: [],
        action: {
          actionId: uid("act"),
          kind: "join_ticket",
          status: "pending",
          payload: { ticketId: target.id, residentId: resident.id, title: target.title, room: target.room }
        }
      };
    }

    const roomMatch = text.match(/\b([AB]-\d{3})\b/i);
    const room = roomMatch ? roomMatch[1].toUpperCase() : resident.room;
    const isPrivate = /\b(private|personal|confidential|roommate|alag|shikayat)\b/i.test(lower);

    let category = "Electrical";
    if (/\b(water|pipe|tap|leak|plumb|sink|bathroom|flush|paani)\b/i.test(lower)) category = "Plumbing";
    else if (/\b(wifi|wi-fi|internet|router|network|net)\b/i.test(lower)) category = "Wi-Fi";
    else if (/\b(clean|dust|trash|housekeep|broom|safai)\b/i.test(lower)) category = "Housekeeping";
    else if (isPrivate) category = "Privacy / Conduct";

    const cleanedTitle = text
      .replace(/\b(complaint|daal do|report|file|create|private|please|kar do|lagao)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    if (cleanedTitle.length < 6) {
      state.assistantDrafts[resident.id] = { type: "complaint", room, isPrivate, category };
      saveState();
      return {
        text: `Got it — what exact issue should I log for Room ${room} (and should it be shared maintenance or private)?`,
        cards: [],
        action: null
      };
    }

    const priority = /\b(urgent|emergency|drip|leak|spark|short|no water)\b/i.test(lower) ? "Urgent" : "Normal";

    // Suggest joining if an active shared ticket matches room + keywords
    if (!isPrivate) {
      const similar = state.tickets.find(
        (t) => t.visibility === "shared" && t.step < 3 && t.room === room &&
          t.category === category && !(t.joinedBy || []).includes(resident.id)
      );
      if (similar) {
        return {
          text: `There is already an active shared ticket for ${room} (${similar.id}: "${similar.title}"). Confirm to join it (+1 Me Too) instead of creating a duplicate:`,
          cards: [],
          action: {
            actionId: uid("act"),
            kind: "join_ticket",
            status: "pending",
            payload: { ticketId: similar.id, residentId: resident.id, title: similar.title, room: similar.room }
          }
        };
      }
    }

    return {
      text: `Please confirm creating this ${isPrivate ? "Private Complaint (visible only to you and Warden)" : "Shared Maintenance Ticket"}:`,
      cards: [],
      action: {
        actionId: uid("act"),
        kind: "create_complaint",
        status: "pending",
        payload: {
          residentId: resident.id,
          room,
          category,
          title: cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1),
          priority,
          visibility: isPrivate ? "private" : "shared"
        }
      }
    };
  }

  function rephraseFromTopic(topic, variantIdx, currentStyle) {
    if (!topic) return null;
    const styles = ["friendly", "hinglish", "concise"];
    const baseIdx = currentStyle && styles.includes(currentStyle) ? styles.indexOf(currentStyle) : styles.indexOf(state.assistantTone || "friendly");
    const style = styles[(baseIdx + 1) % styles.length];
    switch (topic.intent) {
      case "facility": return { ...buildFacilityReply(topic.params?.facilityCategory || "cooler", style, topic.params?.requestedBlock || null), variantIdx, usedStyle: style };
      case "track":    return { ...buildTrackRequestReply(topic.params?.query || "track my request", style), variantIdx, usedStyle: style };
      case "mess":     return { ...buildMessReply(topic.params?.query || "dinner", style), variantIdx, usedStyle: style };
      case "notices":  return { ...buildNoticeReply(style), variantIdx, usedStyle: style };
      case "room":     return { ...buildRoomReply(topic.params?.roomCode || getActiveResident().room, style), variantIdx, usedStyle: style };
      case "pulse":    return { ...buildPulseReply(style), variantIdx, usedStyle: style };
      default:         return null;
    }
  }

  async function queryExternalGroundedModel(text, snapshot, style) {
    const endpoint = (window.HOSTELMATE_CONFIG && window.HOSTELMATE_CONFIG.assistantEndpoint) ||
      (state.aiConfig && state.aiConfig.provider === "server" ? state.aiConfig.endpoint : "") ||
      serverEndpointDetected;
    if (!endpoint) return null;

    if (state.aiConfig?.provider === "ollama") {
      const sysPrompt = [
        "You are HostelMate, a warm, friendly campus assistant for hostel residents.",
        `Speak in a ${style === "hinglish" ? "natural friendly Hinglish (Hindi+English)" : (style === "concise" ? "concise crisp" : "warm friendly English")} tone.`,
        "Base EVERY fact strictly on the LIVE JSON SNAPSHOT below. Never invent availability, gate pass permissions, or repair ETAs.",
        `LIVE JSON SNAPSHOT:\n${JSON.stringify(snapshot)}`
      ].join("\n");

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: state.aiConfig.model || "llama3.2",
          stream: false,
          messages: [
            { role: "system", content: sysPrompt },
            { role: "user", content: text }
          ]
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      const reply = data?.message?.content || data?.response;
      return reply ? { text: String(reply).trim(), cards: [] } : null;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: text,
        tone: style,
        residentId: snapshot.resident.id,
        liveSnapshot: snapshot,
        allowedActions: ["find_facility", "track_request", "prepare_gate_pass", "prepare_complaint", "prepare_join_ticket", "answer"]
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.action === "find_facility") return buildFacilityReply(data.facilityCategory || "cooler", style, data.requestedBlock || null);
    if (data && data.action === "track_request") return buildTrackRequestReply(data.targetId || text, style);
    if (data && data.action === "prepare_gate_pass") return handleGatePassFlow(text, null);
    if (data && (data.action === "prepare_complaint" || data.action === "prepare_join_ticket")) return handleComplaintFlow(text);
    if (data && data.reply) return { text: String(data.reply), cards: Array.isArray(data.cards) ? data.cards : [] };
    return null;
  }

  async function processAssistantQuery(rawText) {
    const rawTrimmed = rawText.trim();
    if (!rawTrimmed) return;
    const text = normalizeAiInput(rawTrimmed);

    const resident = getActiveResident();
    const draft = state.assistantDrafts[resident.id];
    const lower = text.toLowerCase();
    const style = resolveStyle(text);
    const msgs = state.assistantChats[resident.id] || [];
    const lastBotWithTopic = [...msgs].reverse().find((m) => m.sender === "bot" && (m.rephraseTopic || (m.cards && m.cards.length > 0)));

    // Rephrase / "talk in another way" intent (works purely from live state!)
    if (/\b(say.*another way|another way|rephrase|alag tarah|alag tarike|hinglish mein|in english|short mein|aur simple|differently)\b/i.test(lower)) {
      const targetTopicMsg = [...msgs].reverse().find((m) => m.sender === "bot" && m.rephraseTopic);
      if (targetTopicMsg) {
        let nextVariant = (targetTopicMsg.variantIdx || 0) + 1;
        let forcedStyle = resolveStyle("", nextVariant);
        if (/hinglish/i.test(lower)) forcedStyle = "hinglish";
        else if (/english/i.test(lower)) forcedStyle = "friendly";
        else if (/short|crisp/i.test(lower)) forcedStyle = "concise";
        const rebuilt = rephraseFromTopic(targetTopicMsg.rephraseTopic, nextVariant, targetTopicMsg.usedStyle);
        if (rebuilt) {
          if (/hinglish|english|short|crisp/i.test(lower)) {
            const t = targetTopicMsg.rephraseTopic;
            if (t.intent === "facility") addBotMessage({ ...buildFacilityReply(t.params?.facilityCategory || "cooler", forcedStyle, t.params?.requestedBlock || null), variantIdx: nextVariant });
            else if (t.intent === "track") addBotMessage({ ...buildTrackRequestReply(t.params?.query || "track", forcedStyle), variantIdx: nextVariant });
            else if (t.intent === "mess") addBotMessage({ ...buildMessReply(t.params?.query || "dinner", forcedStyle), variantIdx: nextVariant });
            else if (t.intent === "notices") addBotMessage({ ...buildNoticeReply(forcedStyle), variantIdx: nextVariant });
            else if (t.intent === "room") addBotMessage({ ...buildRoomReply(t.params?.roomCode || resident.room, forcedStyle), variantIdx: nextVariant });
            else addBotMessage({ ...buildPulseReply(forcedStyle), variantIdx: nextVariant });
            return;
          }
          addBotMessage(rebuilt);
          return;
        }
      }
    }

    // Optional external grounded model (Ollama or Vercel /api/ask Gemini proxy; zero client API keys)
    if (isServerAssistantConfigured() || state.aiConfig?.provider === "ollama") {
      try {
        const snapshot = buildLiveStateSnapshot();
        const ext = await queryExternalGroundedModel(text, snapshot, style);
        if (ext && ext.text) {
          addBotMessage({ ...ext, usedStyle: style });
          return;
        }
      } catch {
        // Transparently fall back to Offline Live-Status Engine
      }
    }

    // Continue active slot-filling draft if user isn't explicitly switching topics
    if (draft && draft.type === "gatepass" && !/\b(cooler|paani|laundry|washer|track|status|dinner|lunch|notice)\b/i.test(lower)) {
      addBotMessage(handleGatePassFlow(rawTrimmed, draft));
      return;
    }
    if (draft && draft.type === "complaint") {
      state.assistantDrafts[resident.id] = null;
      addBotMessage(handleComplaintFlow(`${draft.isPrivate ? "private " : ""}Room ${draft.room} ${rawTrimmed}`));
      return;
    }

    // Pronoun / Block-switch follow-up resolution (context memory)
    const blockOnlyMatch = detectRequestedBlock(text);
    if (blockOnlyMatch && !/\b(cooler|paani|laundry|washer|mess|dinner|lunch|gate\s*pass|complaint|track)\b/i.test(lower) &&
        lastBotWithTopic?.rephraseTopic?.intent === "facility") {
      addBotMessage({
        ...buildFacilityReply(lastBotWithTopic.rephraseTopic.params?.facilityCategory || "cooler", style, blockOnlyMatch),
        usedStyle: style
      });
      return;
    }
    if (/\b(join (it|that|this)|usko join|ise join)\b/i.test(lower) && lastBotWithTopic?.cards) {
      const lastTicketCard = lastBotWithTopic.cards.find((c) => c.kind === "ticket");
      if (lastTicketCard) {
        addBotMessage(handleComplaintFlow(`join ${lastTicketCard.id}`));
        return;
      }
    }

    // Multi-intent compound check (e.g. "B-block cooler status and tonight's dinner" or "cooler and track HM-404")
    const hasCooler = /\b(cooler|water|paani|thanda|peene)\b/i.test(lower);
    const hasLaundry = /\b(laundry|washer|dryer|washing|kapde|dhona|machine)\b/i.test(lower);
    const hasMess = /\b(mess|dinner|lunch|breakfast|khana|menu|poll|sunday special|nashta)\b/i.test(lower);
    const hasNotice = /\b(notice|notices|alert|alerts|announcement|curfew|tank cleaning)\b/i.test(lower);
    const hasExplicitId = /\b(hm-\d+|gp-\d+)\b/i.test(lower);
    const wantsJoin = /\b(join|me too|upvote|same issue|mera bhi)\b/i.test(lower);
    const wantsNewAction = /\b(chahiye|apply|draft|bana|jaana|jana|nikalna|new gate pass|request a gate pass)\b/i.test(lower);
    const hasTrack = (hasExplicitId && !wantsJoin) ||
      (/\b(track|status|kya hua|kahan|kaha|my request|mera ticket|mera pass|meri complaint)\b/i.test(lower) && !hasCooler && !hasLaundry && !/\broom\b/i.test(lower) && !wantsNewAction);

    const compoundParts = [];
    if (hasCooler && !wantsNewAction) compoundParts.push(buildFacilityReply("cooler", style, detectRequestedBlock(text)));
    if (hasLaundry && !wantsNewAction) compoundParts.push(buildFacilityReply("laundry", style));
    if (hasTrack) compoundParts.push(buildTrackRequestReply(text, style));
    if (hasMess && !wantsNewAction) compoundParts.push(buildMessReply(text, style));
    if (hasNotice && !wantsNewAction) compoundParts.push(buildNoticeReply(style));

    if (compoundParts.length >= 2) {
      const mergedText = compoundParts.map((p) => p.text).join("\n\n");
      const mergedCards = [];
      const seenIds = new Set();
      compoundParts.forEach((p) => {
        (p.cards || []).forEach((c) => {
          const key = `${c.kind}:${c.id}`;
          if (!seenIds.has(key)) { seenIds.add(key); mergedCards.push(c); }
        });
      });
      addBotMessage({
        text: mergedText,
        cards: mergedCards,
        rephraseTopic: compoundParts[0].rephraseTopic || null,
        usedStyle: style,
        groundingNote: mergedCards.length > 0
          ? `Multi-intent live check • Grounded in: ${mergedCards.map((c) => c.id).join(", ")}`
          : "Multi-intent live check • HostelMate live records"
      });
      return;
    }

    // 1. Track request intent
    if (hasTrack) {
      addBotMessage({ ...buildTrackRequestReply(text, style), usedStyle: style });
      return;
    }

    // 2. Find a working facility intent (English + Hinglish)
    if (hasCooler) {
      const requestedBlock = detectRequestedBlock(text);
      addBotMessage({ ...buildFacilityReply("cooler", style, requestedBlock), usedStyle: style });
      return;
    }
    if (hasLaundry) {
      addBotMessage({ ...buildFacilityReply("laundry", style), usedStyle: style });
      return;
    }
    if (/\b(study|lounge|reading|padhai|wifi|wi-fi|internet)\b/i.test(lower) && !/\b(complaint|issue|dropping|slow|kharab|nahi)\b/i.test(lower)) {
      addBotMessage({ ...buildFacilityReply("space", style), usedStyle: style });
      return;
    }
    if (/^\s*find a working facility\s*$/i.test(text) || /\b(working facility|konsa facility|facility available)\b/i.test(lower)) {
      addBotMessage({
        text: style === "hinglish"
          ? "Zaroor! Kaunsi working facility check karoon — **water cooler**, **free laundry machine**, ya **study lounge**?"
          : "Sure thing! Which working facility would you like me to check — a **water cooler**, a **free laundry machine**, or the **study lounge**?",
        cards: [],
        action: null,
        usedStyle: style
      });
      return;
    }

    // 3. Gate pass intent (English + Hinglish)
    if (/\b(gate\s*pass|gatepass|outing|bahar|jaana|jana|nikalna|wapas|night\s*out|pass\s*chahiye)\b/i.test(lower)) {
      addBotMessage(handleGatePassFlow(rawTrimmed, null));
      return;
    }

    // 4. Complaint / Join ticket intent
    if (/\b(complaint|shikayat|report|join|me too|kharab|nahi chal|not working|drip|leak|flicker|noise|broken|issue|problem|private)\b/i.test(lower)) {
      addBotMessage(handleComplaintFlow(rawTrimmed));
      return;
    }

    // 5. Mess menu / Poll intent
    if (hasMess) {
      addBotMessage({ ...buildMessReply(text, style), usedStyle: style, groundingNote: "Verified live against Mess menu & Sunday poll" });
      return;
    }

    // 6. Notices & alerts intent
    if (hasNotice) {
      addBotMessage({ ...buildNoticeReply(style), usedStyle: style, groundingNote: `Verified live against ${state.notices.length} Notice Board alerts` });
      return;
    }

    // 7. Room status intent
    const roomQueryMatch = text.match(/\b([AB]-\d{3})\b/i);
    if (roomQueryMatch || /\b(mera room|meri room|my room)\b/i.test(lower)) {
      const rCode = roomQueryMatch ? roomQueryMatch[1].toUpperCase() : resident.room;
      addBotMessage({ ...buildRoomReply(rCode, style), usedStyle: style });
      return;
    }

    // 8. Greeting / Overall hostel update / Thanks
    if (/^(hi|hey|hello|namaste|hii|yo|good morning|good evening|good afternoon)\b|\b(kya update|kya chal raha|how are you|kaise ho|hostel status|overview|what'?s happening|sab theek)\b/i.test(lower)) {
      addBotMessage({ ...buildPulseReply(style), usedStyle: style });
      return;
    }
    if (/\b(thank|thanks|shukriya|dhanyawad|thx|awesome|great|nice)\b/i.test(lower)) {
      addBotMessage({
        text: style === "hinglish"
          ? `Arre welcome ${resident.short}! Koi aur kaam ho — cooler, mess menu, ticket track ya gate pass — toh seedha pooch lena.`
          : `You're very welcome, ${resident.short}! Anytime you want to check live facilities, mess menus, or draft a gate pass, I'm right here.`,
        cards: [],
        action: null
      });
      return;
    }

    // 9. Helpful conversational fallback with live summary trigger
    addBotMessage({
      text: style === "hinglish"
        ? `Main aapki live hostel info mein madad kar sakta hoon, ${resident.short}! Poochein: **"kaunsa cooler chal raha hai"**, **"dinner mein kya hai"**, **"HM-404 track karo"**, ya **"kal shaam 6pm se 10pm market jaana hai"**.`
        : `I check live HostelMate records to answer you, ${resident.short}! Try asking about **working coolers or laundry**, **tonight's mess menu**, **urgent notices**, **tracking HM-404**, or **requesting a gate pass** in English or Hinglish.`,
      cards: [],
      action: null
    });
  }

  function executeConfirmedAssistantAction(msgId) {
    const residentId = state.activeResidentId;
    const msgs = state.assistantChats[residentId] || [];
    const msg = msgs.find((m) => m.id === msgId);
    if (!msg || !msg.action || msg.action.status !== "pending") return;

    // Prevent double submission immediately
    msg.action.status = "confirmed";
    const { kind, payload } = msg.action;

    if (kind === "submit_gatepass") {
      const check = validateGatePassFields(payload);
      if (!check.ok) {
        msg.action.status = "cancelled";
        saveState();
        renderAssistant();
        addBotMessage({ text: check.error, cards: [], action: null });
        return;
      }
      const pass = createGatePassRecord({ residentId: payload.residentId, ...check.normalized });
      saveState();
      renderAll();
      addBotMessage({
        text: `Gate pass ${pass.id} submitted as Pending for Warden approval.`,
        cards: [{
          kind: "pass",
          id: pass.id,
          title: `${pass.id} • ${pass.destination}`,
          subtitle: `${formatExactDateTime(pass.departureISO)} → ${formatExactDateTime(pass.returnISO)}`,
          badge: "Pending",
          pillCls: "pill-warn"
        }],
        action: null
      });
      showToast(`Gate pass ${pass.id} submitted`);
      return;
    }

    if (kind === "create_complaint") {
      const res = RESIDENTS[payload.residentId] || getActiveResident();
      const newId = `HM-${state.nextTicketNum++}`;
      const newTicket = {
        id: newId,
        kind: payload.visibility === "private" ? "private_complaint" : "maintenance",
        visibility: payload.visibility,
        residentId: res.id,
        residentName: res.name,
        room: payload.room,
        category: payload.category,
        title: payload.title,
        priority: payload.priority,
        step: 0,
        tech: payload.visibility === "private" ? "Warden Desk" : "Pending Assignment",
        votes: 1,
        joinedBy: [res.id],
        submittedAt: new Date().toISOString(),
        repairUpdates: []
      };
      state.tickets.unshift(newTicket);
      saveState();
      renderAll();
      addBotMessage({
        text: `${payload.visibility === "private" ? "Private complaint" : "Shared ticket"} ${newId} created. ${payload.visibility === "private" ? "Only you and the Warden can view it." : ""}`,
        cards: [{
          kind: "ticket",
          id: newId,
          title: `${newId} • ${newTicket.title}`,
          subtitle: `${newTicket.room} • ${payload.visibility === "private" ? "Private" : "Shared"}`,
          badge: "Reported",
          pillCls: "pill-warn"
        }],
        action: null
      });
      showToast(`Created ${newId}`);
      return;
    }

    if (kind === "join_ticket") {
      const target = state.tickets.find((t) => t.id === payload.ticketId && t.visibility === "shared");
      if (target) {
        if (!Array.isArray(target.joinedBy)) target.joinedBy = [];
        if (!target.joinedBy.includes(payload.residentId)) {
          target.joinedBy.push(payload.residentId);
          target.votes += 1;
        }
        saveState();
        renderAll();
        addBotMessage({
          text: `Joined ${target.id} (+1 Me Too). Current count: ${target.votes}.`,
          cards: [{
            kind: "ticket",
            id: target.id,
            title: `${target.id} • ${target.title}`,
            subtitle: `${target.room} • ${target.votes} residents`,
            badge: STEPS[target.step],
            pillCls: "pill-warn"
          }],
          action: null
        });
        showToast(`Joined ${target.id}`);
      }
    }
  }

  function renderRichReplyBody(container, text) {
    const lines = String(text || "").split("\n").filter((l) => l.trim() !== "");
    let currentUl = null;

    function appendFormattedText(target, str) {
      const parts = str.split(/(\*\*[^*]+\*\*)/g);
      parts.forEach((part) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          const strong = document.createElement("strong");
          strong.textContent = part.slice(2, -2);
          target.appendChild(strong);
        } else if (part) {
          target.appendChild(document.createTextNode(part));
        }
      });
    }

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("- ")) {
        if (!currentUl) {
          currentUl = document.createElement("ul");
          container.appendChild(currentUl);
        }
        const li = document.createElement("li");
        appendFormattedText(li, trimmed.slice(2));
        currentUl.appendChild(li);
      } else {
        currentUl = null;
        const p = document.createElement("p");
        appendFormattedText(p, trimmed);
        container.appendChild(p);
      }
    });
  }

  function renderAssistant() {
    if (!assistantFeed) return;
    const resident = getActiveResident();
    const msgs = state.assistantChats[resident.id] || [];
    assistantFeed.innerHTML = "";

    msgs.forEach((m) => {
      const wrap = document.createElement("div");
      wrap.className = `chat-msg ${m.sender === "user" ? "user" : "bot"}`;

      let cardsHtml = "";
      if (Array.isArray(m.cards) && m.cards.length > 0) {
        cardsHtml = `<div class="chat-cards-row">${m.cards.map((c) => {
          const btnLabel = c.kind === "facility"
            ? "View facility record"
            : (c.kind === "ticket" ? "View ticket record" : "View gate pass");
          return `
            <div class="entity-card">
              <div class="entity-card-top">
                <strong>${escapeHtml(c.title)}</strong>
                <span class="pill ${escapeHtml(c.pillCls || "pill-warn")}">${escapeHtml(c.badge)}</span>
              </div>
              <span class="meta-line">${escapeHtml(c.subtitle)}</span>
              <button type="button" class="btn btn-ghost btn-sm entity-record-btn" data-jump-kind="${escapeHtml(c.kind)}" data-jump-id="${escapeHtml(c.id)}">${btnLabel}</button>
            </div>
          `;
        }).join("")}</div>`;
      }

      let actionHtml = "";
      if (m.action) {
        const a = m.action;
        const p = a.payload;
        const isPending = a.status === "pending";
        const statusText = a.status === "confirmed" ? "Confirmed & Submitted" : (a.status === "cancelled" ? "Cancelled" : "Awaiting Your Confirmation");
        let fieldsHtml = "";
        if (a.kind === "submit_gatepass") {
          fieldsHtml = `
            <div><span>DESTINATION</span><strong>${escapeHtml(p.destination)}</strong></div>
            <div><span>DEPARTURE</span><strong>${escapeHtml(formatExactDateTime(p.departureISO))}</strong></div>
            <div><span>EXPECTED RETURN</span><strong>${escapeHtml(formatExactDateTime(p.returnISO))}</strong></div>
            <div><span>REASON</span><strong>${escapeHtml(p.reason)}</strong></div>
          `;
        } else if (a.kind === "create_complaint") {
          fieldsHtml = `
            <div><span>ROOM</span><strong>${escapeHtml(p.room)}</strong></div>
            <div><span>VISIBILITY</span><strong>${escapeHtml(p.visibility === "private" ? "Private (You & Warden)" : "Shared Maintenance")}</strong></div>
            <div><span>CATEGORY</span><strong>${escapeHtml(p.category)}</strong></div>
            <div><span>ISSUE</span><strong>${escapeHtml(p.title)}</strong></div>
          `;
        } else if (a.kind === "join_ticket") {
          fieldsHtml = `
            <div><span>TICKET</span><strong>${escapeHtml(p.ticketId)}</strong></div>
            <div><span>ROOM</span><strong>${escapeHtml(p.room)}</strong></div>
            <div><span>ISSUE</span><strong>${escapeHtml(p.title)}</strong></div>
          `;
        }

        actionHtml = `
          <div class="action-preview-card">
            <div class="ticket-top">
              <span class="mono-label">ACTION PREVIEW</span>
              <span class="pill ${a.status === "confirmed" ? "pill-ready" : "pill-warn"}">${escapeHtml(statusText)}</span>
            </div>
            <div class="action-preview-grid">${fieldsHtml}</div>
            <div class="pass-actions">
              <button type="button" class="btn btn-primary btn-sm confirm-action-btn" data-msgid="${escapeHtml(m.id)}" ${!isPending ? "disabled" : ""}>
                ${a.status === "confirmed" ? "Confirmed" : "Confirm & Submit"}
              </button>
              ${isPending ? `<button type="button" class="btn btn-ghost btn-sm cancel-action-btn" data-msgid="${escapeHtml(m.id)}">Cancel</button>` : ""}
            </div>
          </div>
        `;
      }

      const initials = m.sender === "user" ? resident.short.slice(0, 2).toUpperCase() : "HM";
      const rephraseBtnHtml = (m.sender === "bot" && m.rephraseTopic)
        ? `<button type="button" class="rephrase-btn" data-rephrase="${escapeHtml(m.id)}" title="Re-read live status in another style">Say another way</button>`
        : "";

      wrap.innerHTML = `
        <div class="chat-msg-head">
          <span class="chat-sender-pill">
            <span class="chat-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
            <span>${escapeHtml(m.modeLabel || (m.sender === "user" ? resident.short : "Offline assistant"))}</span>
          </span>
          ${rephraseBtnHtml}
        </div>
        <div class="chat-msg-body"></div>
        ${cardsHtml}
        ${actionHtml}
        ${m.groundingNote ? `<div class="grounding-note">${escapeHtml(m.groundingNote)}</div>` : ""}
      `;
      renderRichReplyBody(wrap.querySelector(".chat-msg-body"), m.text);
      assistantFeed.appendChild(wrap);
    });

    assistantFeed.querySelectorAll(".rephrase-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const msgsList = state.assistantChats[state.activeResidentId] || [];
        const targetMsg = msgsList.find((x) => x.id === btn.dataset.rephrase);
        if (!targetMsg || !targetMsg.rephraseTopic) return;
        const nextVariant = (targetMsg.variantIdx || 0) + 1;
        const rebuilt = rephraseFromTopic(targetMsg.rephraseTopic, nextVariant, targetMsg.usedStyle);
        if (rebuilt) addBotMessage(rebuilt);
      });
    });

    assistantFeed.querySelectorAll(".entity-record-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.jumpKind;
        const id = btn.dataset.jumpId;
        if (kind === "facility") highlightElement(document.getElementById(`facility-card-${id}`));
        else if (kind === "ticket") highlightElement(document.getElementById(`ticket-card-${id}`));
        else if (kind === "pass") highlightElement(document.getElementById(`pass-card-${id}`));
      });
    });

    assistantFeed.querySelectorAll(".confirm-action-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        executeConfirmedAssistantAction(btn.dataset.msgid);
      });
    });

    assistantFeed.querySelectorAll(".cancel-action-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const msgsList = state.assistantChats[state.activeResidentId] || [];
        const msg = msgsList.find((x) => x.id === btn.dataset.msgid);
        if (msg && msg.action && msg.action.status === "pending") {
          msg.action.status = "cancelled";
          saveState();
          renderAssistant();
        }
      });
    });

    assistantFeed.scrollTop = assistantFeed.scrollHeight;
  }

  toneBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.assistantTone = btn.dataset.tone || "friendly";
      saveState();
      applyRoleUI();
      showToast(`Assistant tone: ${btn.textContent}`);
    });
  });

  if (aiConfigBtn && aiConfigDialog) {
    function syncAiConfigModalVisibility() {
      const p = aiProviderSelect.value;
      aiEndpointWrap.hidden = p === "offline";
      aiModelWrap.hidden = p !== "ollama";
    }
    aiProviderSelect.addEventListener("change", syncAiConfigModalVisibility);
    aiConfigBtn.addEventListener("click", () => {
      aiProviderSelect.value = state.aiConfig?.provider || "offline";
      aiEndpointInput.value = state.aiConfig?.endpoint || "http://localhost:11434/api/chat";
      aiModelInput.value = state.aiConfig?.model || "llama3.2";
      syncAiConfigModalVisibility();
      aiConfigDialog.showModal();
    });
    closeAiConfigBtn.addEventListener("click", () => aiConfigDialog.close());
    cancelAiConfigBtn.addEventListener("click", () => aiConfigDialog.close());
    aiConfigDialog.addEventListener("click", (e) => { if (e.target === aiConfigDialog) aiConfigDialog.close(); });
    aiConfigForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.aiConfig = {
        provider: aiProviderSelect.value,
        endpoint: aiEndpointInput.value.trim(),
        model: aiModelInput.value.trim() || "llama3.2"
      };
      saveState();
      aiConfigDialog.close();
      applyRoleUI();
      showToast(`Assistant mode: ${getAssistantModeLabel()}`);
    });
  }

  async function submitResidentQuestion(val, { scrollToAnswer = false } = {}) {
    const clean = String(val || "").trim();
    if (!clean) return;
    if (scrollToAnswer && activePage !== "ask") {
      navigateToPage("ask", { scrollTarget: null, updateHash: false });
    }
    const resident = getActiveResident();
    if (!state.lastResidentQueries) state.lastResidentQueries = {};
    state.lastResidentQueries[resident.id] = clean;
    addUserMessage(clean);
    await processAssistantQuery(clean);
    applyRoleUI();
    renderSlideshow(false);
    if (scrollToAnswer && assistantFeed) {
      const lastCard = assistantFeed.lastElementChild;
      if (lastCard) lastCard.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest" });
    }
  }

  let featuredLock = false;
  if (featuredCoolerBtn) {
    featuredCoolerBtn.addEventListener("click", async () => {
      if (featuredLock) return;
      featuredLock = true;
      try {
        await submitResidentQuestion("B-block ka cooler chal raha hai?", { scrollToAnswer: true });
      } finally {
        featuredLock = false;
      }
    });
  }

  if (askAgainBtn) {
    askAgainBtn.addEventListener("click", () => {
      const lastQ = state.lastResidentQueries?.[state.activeResidentId];
      if (!lastQ) return;
      submitResidentQuestion(lastQ, { scrollToAnswer: true });
    });
  }

  assistantForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = assistantInput.value.trim();
    if (!val) return;
    assistantInput.value = "";
    submitResidentQuestion(val);
  });

  quickActionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const qType = btn.dataset.quick;
      if (qType === "facility") {
        submitResidentQuestion("Find a working facility");
      } else if (qType === "track") {
        submitResidentQuestion("Track my request");
      } else if (qType === "gatepass") {
        submitResidentQuestion("Request a gate pass");
      }
    });
  });

  hintChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const sample = chip.dataset.sample || "";
      if (!sample) return;
      submitResidentQuestion(sample);
    });
  });

  assistantClearBtn.addEventListener("click", () => {
    const resident = getActiveResident();
    state.assistantDrafts[resident.id] = null;
    if (state.lastResidentQueries) state.lastResidentQueries[resident.id] = "";
    state.assistantChats[resident.id] = [
      {
        id: uid("msg"),
        sender: "bot",
        modeLabel: getAssistantModeLabel(),
        text: `Cleared chat for ${resident.name}. Ask in English or Hinglish anytime.`,
        cards: [],
        action: null
      }
    ];
    saveState();
    applyRoleUI();
    renderAssistant();
  });

  // =========================================================================
  // Notices & Modals & Reset
  // =========================================================================
  function renderNotices() {
    const list = activeNoticeFilter === "all"
      ? state.notices
      : state.notices.filter((n) => n.tag === activeNoticeFilter);
    noticeList.innerHTML = "";
    list.forEach((n) => {
      const card = document.createElement("article");
      card.className = "panel notice-card";
      const cls = n.tag === "Urgent" ? "pill-bad" : (n.tag === "Mess" ? "pill-warn" : "pill-ready");
      card.innerHTML = `
        <div class="ticket-top">
          <span class="pill ${cls}">${escapeHtml(n.tag)}</span>
          <span class="mono-tag">${escapeHtml(n.time)}</span>
        </div>
        <h3>${escapeHtml(n.title)}</h3>
        <p>${escapeHtml(n.body)}</p>
      `;
      bindSpotlight(card);
      noticeList.appendChild(card);
    });
  }

  noticeTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeNoticeFilter = btn.dataset.notice;
      noticeTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderNotices();
    });
  });

  openTicketBtn.addEventListener("click", () => { formRoomInput.value = selectedRoom; ticketDialog.showModal(); });
  heroTicketBtn.addEventListener("click", () => { formRoomInput.value = selectedRoom; ticketDialog.showModal(); });
  closeTicketBtn.addEventListener("click", () => ticketDialog.close());
  cancelTicketBtn.addEventListener("click", () => ticketDialog.close());
  ticketDialog.addEventListener("click", (e) => { if (e.target === ticketDialog) ticketDialog.close(); });

  ticketForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(ticketForm);
    const resident = getActiveResident();
    const visibility = String(fd.get("visibility") || "shared") === "private" ? "private" : "shared";
    const newId = `HM-${state.nextTicketNum++}`;
    state.tickets.unshift({
      id: newId,
      kind: visibility === "private" ? "private_complaint" : "maintenance",
      visibility,
      residentId: resident.id,
      residentName: resident.name,
      room: String(fd.get("room") || selectedRoom).trim(),
      category: String(fd.get("category") || "Plumbing"),
      title: String(fd.get("title") || "New issue").trim(),
      priority: String(fd.get("priority") || "Normal"),
      step: 0,
      tech: visibility === "private" ? "Warden Desk" : "Pending Assignment",
      votes: 1,
      joinedBy: [resident.id],
      submittedAt: new Date().toISOString(),
      repairUpdates: []
    });
    ticketForm.reset();
    ticketDialog.close();
    saveState();
    renderAll();
    showToast(`Created ${visibility === "private" ? "private complaint" : "ticket"} ${newId}`);
  });

  openNoticeBtn.addEventListener("click", () => noticeDialog.showModal());
  closeNoticeBtn.addEventListener("click", () => noticeDialog.close());
  cancelNoticeBtn.addEventListener("click", () => noticeDialog.close());
  noticeDialog.addEventListener("click", (e) => { if (e.target === noticeDialog) noticeDialog.close(); });

  noticeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(noticeForm);
    state.notices.unshift({
      tag: String(fd.get("tag") || "Urgent"),
      time: "Just now",
      title: String(fd.get("title") || "Notice").trim(),
      body: String(fd.get("body") || "").trim()
    });
    noticeForm.reset();
    noticeDialog.close();
    saveState();
    renderNotices();
    showToast("Notice broadcasted to residents");
  });

  resetDemoBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = createInitialState();
    selectedRoom = getActiveResident().room;
    pendingManualPassPreview = null;
    resetManualPassPreviewUI();
    setDefaultGatePassInputs();
    saveState();
    renderAll();
    showToast("Demo data reset to initial fictional records");
  });

  function renderAll() {
    applyTheme(state.theme);
    applyRoleUI();
    renderTelemetry();
    renderRoomMap();
    renderAssistant();
    renderWardenInbox();
    if (wardenFacilitiesDrawer && !wardenFacilitiesDrawer.hidden) renderWardenFacilitiesDrawer();
    renderTickets();
    renderFacilities();
    renderPoll();
    renderMyGatePasses();
    renderNotices();
    renderSlideshow(false);
    updatePagePager();
  }

  // Intercept internal hash links so navigation cleanly switches pages
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (href === "#main-content") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      return;
    }
    const mapped = HASH_TO_PAGE[href];
    if (mapped) {
      e.preventDefault();
      navigateToPage(mapped.page, { scrollTarget: mapped.scrollId || null });
    }
  });

  const pagerPrevBtn = document.getElementById("pager-prev-btn");
  const pagerNextBtn = document.getElementById("pager-next-btn");
  if (pagerPrevBtn) pagerPrevBtn.addEventListener("click", () => navigateToPage(pagerPrevBtn.dataset.targetPage));
  if (pagerNextBtn) pagerNextBtn.addEventListener("click", () => navigateToPage(pagerNextBtn.dataset.targetPage));

  window.addEventListener("hashchange", () => {
    const mapped = HASH_TO_PAGE[location.hash];
    if (mapped) navigateToPage(mapped.page, { scrollTarget: mapped.scrollId || null, updateHash: false });
  });

  // Init
  setDefaultGatePassInputs();
  renderAll();
  initSlideshowControls();
  const initialRoute = HASH_TO_PAGE[location.hash] || { page: "home" };
  navigateToPage(initialRoute.page, { scrollTarget: initialRoute.scrollId || null, updateHash: false });
  if (location.protocol.startsWith("http")) {
    fetch("/api/ask?health=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.configured) {
          serverEndpointDetected = "/api/ask";
          applyRoleUI();
        }
      })
      .catch(() => {});
  }
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("is-inview"));
  } else {
    updateScrollMotion();
  }
})();
