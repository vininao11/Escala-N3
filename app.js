const GESTAO_KEY = "picpay-n3";
const UNLOCK_URL_KEY = "N3-2026";
const PIN_SECRET_SALT = "PICPAY-N3-RELATO-2026";

const SCALE_START_STR = "2026-12-14";
const STORAGE_KEY = "picpay_escala_relato_v6";
const LOCK_KEY = "picpay_escala_lock_v6";
const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEK_NAMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const STATUS_LABELS = { work: "Trabalho", off: "Folga", holiday: "Feriado", optional: "Facultativo", outside: "Fora do ciclo" };
const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const HOLIDAY_NAMES = {
  "2026-12-25": "Natal",
  "2027-01-01": "Confraternização Universal (Ano Novo)",
  "2027-02-08": "Ponto Facultativo (Carnaval)",
  "2027-02-09": "Ponto Facultativo (Carnaval)",
  "2027-03-26": "Sexta-feira Santa",
  "2027-04-21": "Tiradentes",
  "2027-05-01": "Dia do Trabalho",
  "2027-05-27": "Ponto Facultativo (Corpus Christi)",
  "2027-09-07": "Independência do Brasil",
  "2027-10-12": "Nossa Senhora Aparecida",
  "2027-11-02": "Finados",
  "2027-11-15": "Proclamação da República",
  "2027-11-20": "Consciência Negra",
  "2027-12-25": "Natal"
};

const HOLIDAY_DAYS_BY_MONTH = {
  "2026-12": { holiday: [25], optional: [] },
  "2027-01": { holiday: [1], optional: [] },
  "2027-02": { holiday: [], optional: [8, 9] },
  "2027-03": { holiday: [26], optional: [] },
  "2027-04": { holiday: [21], optional: [] },
  "2027-05": { holiday: [1], optional: [27] },
  "2027-06": { holiday: [], optional: [] },
  "2027-07": { holiday: [], optional: [] },
  "2027-08": { holiday: [], optional: [] },
  "2027-09": { holiday: [7], optional: [] },
  "2027-10": { holiday: [12], optional: [] },
  "2027-11": { holiday: [2, 15, 20], optional: [] },
  "2027-12": { holiday: [25], optional: [] }
};

function generateRotatingMonths(firstOffDayOfMonth) {
  const result = {};
  let nextOff = new Date(2026, 11, firstOffDayOfMonth);
  const endCycle = new Date(2027, 11, 31);
  const offSet = new Set();

  while (nextOff <= endCycle) {
    const d1 = new Date(nextOff);
    const d2 = new Date(nextOff);
    d2.setDate(d2.getDate() + 1);
    offSet.add(`${d1.getFullYear()}-${String(d1.getMonth() + 1).padStart(2, "0")}-${String(d1.getDate()).padStart(2, "0")}`);
    if (d2 <= endCycle) {
      offSet.add(`${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(2, "0")}-${String(d2.getDate()).padStart(2, "0")}`);
    }
    nextOff.setDate(nextOff.getDate() + 8);
  }

  Object.keys(HOLIDAY_DAYS_BY_MONTH).forEach(ym => {
    const [y, m] = ym.split("-").map(Number);
    const daysInM = new Date(y, m, 0).getDate();
    const offList = [];
    for (let d = 1; d <= daysInM; d++) {
      const ds = `${ym}-${String(d).padStart(2, "0")}`;
      if (ds >= SCALE_START_STR && offSet.has(ds)) {
        offList.push(d);
      }
    }
    result[ym] = {
      off: offList,
      holiday: HOLIDAY_DAYS_BY_MONTH[ym].holiday,
      optional: HOLIDAY_DAYS_BY_MONTH[ym].optional
    };
  });

  return result;
}

const SCHEDULES_DB = {
  "1": {
    label: "Escala 1",
    months: generateRotatingMonths(19)
  },
  "2": {
    label: "Escala 2",
    months: generateRotatingMonths(20)
  },
  "3": {
    label: "Escala 3",
    months: {
      "2026-12": { off: [18, 19, 25, 26, 27, 28], holiday: [25], optional: [] },
      "2027-01": { off: [3, 8, 9, 16, 17, 18, 24, 29, 30], holiday: [1], optional: [] },
      "2027-02": { off: [6, 7, 8, 14, 19, 20, 27, 28], holiday: [], optional: [8, 9] },
      "2027-03": { off: [1, 7, 12, 13, 20, 21, 22, 28], holiday: [26], optional: [] },
      "2027-04": { off: [2, 3, 10, 11, 12, 18, 23, 24], holiday: [21], optional: [] },
      "2027-05": { off: [1, 2, 3, 9, 14, 15, 22, 23, 24, 30], holiday: [1], optional: [27] },
      "2027-06": { off: [4, 5, 13, 14, 15, 20, 25, 26], holiday: [], optional: [] },
      "2027-07": { off: [3, 4, 5, 11, 16, 17, 24, 25, 26], holiday: [], optional: [] },
      "2027-08": { off: [1, 6, 7, 15, 16, 17, 22, 27, 28], holiday: [], optional: [] },
      "2027-09": { off: [4, 5, 6, 12, 17, 18, 26, 27, 28], holiday: [7], optional: [] },
      "2027-10": { off: [3, 8, 9, 17, 18, 19, 24, 29, 30], holiday: [12], optional: [] },
      "2027-11": { off: [6, 7, 8, 14, 19, 20, 27, 28, 29], holiday: [2, 15, 20], optional: [] },
      "2027-12": { off: [5, 10, 11, 18, 19, 20, 26, 31], holiday: [25], optional: [] }
    }
  }
};

let state = loadState();
let lastCommitted = JSON.stringify(state.overridesByScale);
let undoPrev = null;
let undoFresh = false;
let undoTimer = null;
let wxCtx = null;
let simulatedDateStr = null;
let viewYear = 2026;
let viewMonth = 11;
let gestaoYear = 2026;
let gestaoMonth = 11;
let gestaoSelectedDate = SCALE_START_STR;
let isGestaoMode = false;
let editingDateStr = null;
let draftStatus = "work";
let draftMode = "auto";
let pendingOnboardScale = null;
let currentRequestCode = "";
let hoursFilter = "all";
let batchKind = "Férias";
let preloaderDone = false;
let touchStartX = 0;
let touchStartY = 0;

const CYCLE_START = new Date(2026, 11, 14);
const CYCLE_END = new Date(2027, 11, 31);

function computeReleasePin(requestCode) {
  const input = `${requestCode.trim()}:${PIN_SECRET_SALT}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positive = Math.abs(hash >>> 0);
  return String((positive % 900000) + 100000);
}

function setCookieLock(val) {
  try {
    document.cookie = `${LOCK_KEY}=${encodeURIComponent(val)}; max-age=315360000; path=/; SameSite=Strict`;
  } catch (e) {}
}

function getCookieLock() {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${LOCK_KEY}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch (e) {
    return null;
  }
}

function saveIDBLock(val) {
  try {
    const req = indexedDB.open("EscalaRelatoShieldDB", 1);
    req.onupgradeneeded = e => {
      e.target.result.createObjectStore("lockStore");
    };
    req.onsuccess = e => {
      const db = e.target.result;
      const tx = db.transaction("lockStore", "readwrite");
      tx.objectStore("lockStore").put(val, LOCK_KEY);
    };
  } catch (e) {}
}

function readIDBLock() {
  return new Promise(resolve => {
    try {
      const req = indexedDB.open("EscalaRelatoShieldDB", 1);
      req.onupgradeneeded = e => {
        e.target.result.createObjectStore("lockStore");
      };
      req.onsuccess = e => {
        const db = e.target.result;
        const tx = db.transaction("lockStore", "readonly");
        const getReq = tx.objectStore("lockStore").get(LOCK_KEY);
        getReq.onsuccess = () => resolve(getReq.result || null);
        getReq.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

function persistScaleLock(scaleId) {
  if (!scaleId) return;
  localStorage.setItem(LOCK_KEY, scaleId);
  setCookieLock(scaleId);
  saveIDBLock(scaleId);
}

function clearScaleLock() {
  localStorage.removeItem(LOCK_KEY);
  try {
    document.cookie = `${LOCK_KEY}=; max-age=0; path=/`;
  } catch (e) {}
  saveIDBLock("");
}

async function restoreScaleShield() {
  if (state.selectedScale) {
    persistScaleLock(state.selectedScale);
    return;
  }
  const fromLocal = localStorage.getItem(LOCK_KEY);
  const fromCookie = getCookieLock();
  const fromIDB = await readIDBLock();
  const recovered = fromLocal || fromCookie || fromIDB;
  if (recovered && ["1", "2", "3"].includes(recovered)) {
    state.selectedScale = recovered;
    persistScaleLock(recovered);
    saveState();
    refreshAllViews();
    document.getElementById("onboarding-modal").classList.remove("open");
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.overridesByScale) parsed.overridesByScale = { "1": {}, "2": {}, "3": {} };
      if (!parsed.roster) {
        parsed.roster = {
          "1": { count: 4, names: "" },
          "2": { count: 4, names: "" },
          "3": { count: 4, names: "" }
        };
      }
      return parsed;
    }
  } catch (e) {}
  const shield = localStorage.getItem(LOCK_KEY) || getCookieLock();
  return {
    selectedScale: shield && ["1", "2", "3"].includes(shield) ? shield : null,
    overridesByScale: { "1": {}, "2": {}, "3": {} },
    roster: {
      "1": { count: 4, names: "" },
      "2": { count: 4, names: "" },
      "3": { count: 4, names: "" }
    },
    officeWeekdays: [2, 4],
    theme: "light",
    reminderOn: true
  };
}

function saveState() {
  const cur = JSON.stringify(state.overridesByScale);
  undoFresh = false;
  if (cur !== lastCommitted) {
    undoPrev = lastCommitted;
    lastCommitted = cur;
    undoFresh = true;
    state.changesSinceBackup = (state.changesSinceBackup || 0) + 1;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveScaleId() {
  return state.selectedScale || "1";
}

function getActiveOverrides() {
  const id = getActiveScaleId();
  if (!state.overridesByScale[id]) state.overridesByScale[id] = {};
  return state.overridesByScale[id];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toDateStr(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDateStr(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getActiveToday() {
  if (simulatedDateStr) return parseDateStr(simulatedDateStr);
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function isGlobalHomeOfficeDate(dateStr, dateObj, baseStatus) {
  const dow = dateObj.getDay();
  const month = dateObj.getMonth() + 1;
  const day = dateObj.getDate();

  if (dow === 0 || dow === 6) return true;
  if (baseStatus === "holiday" || Boolean(HOLIDAY_NAMES[dateStr])) return true;
  if ((month === 12 && day >= 25) || (month === 1 && day <= 3)) return true;

  return false;
}

function getBaseDayInfoForScale(scaleId, dateStr) {
  if (dateStr < SCALE_START_STR) {
    return { status: "outside", label: "Escala disponível a partir de 14/12/2026" };
  }
  if (dateStr > "2027-12-31") {
    return { status: "outside", label: "Fora do ciclo" };
  }
  const scaleObj = SCHEDULES_DB[scaleId];
  const ym = dateStr.slice(0, 7);
  const day = Number(dateStr.slice(8, 10));
  const cfg = scaleObj && scaleObj.months ? scaleObj.months[ym] : null;
  if (!cfg) {
    return { status: "outside", label: "Fora do período" };
  }

  if (cfg.holiday.includes(day)) {
    return { status: "holiday", label: HOLIDAY_NAMES[dateStr] || "Feriado Nacional" };
  }
  if (cfg.optional.includes(day)) {
    return { status: "optional", label: HOLIDAY_NAMES[dateStr] || "Ponto Facultativo" };
  }
  if (cfg.off.includes(day)) {
    return { status: "off", label: "Folga na escala" };
  }
  return { status: "work", label: "Dia de trabalho" };
}

function getBaseDayInfo(dateStr) {
  return getBaseDayInfoForScale(getActiveScaleId(), dateStr);
}

function getDayData(dateStr) {
  const base = getBaseDayInfo(dateStr);
  const overrides = getActiveOverrides();
  const ov = overrides[dateStr] || {};
  const status = ov.status || base.status;
  const dateObj = parseDateStr(dateStr);
  const dow = dateObj.getDay();

  const mode = ov.mode || "auto";
  let resolvedMode = "—";
  if (status === "work" || status === "optional") {
    if (mode === "office") {
      resolvedMode = "Presencial • Vila Leopoldina";
    } else if (mode === "home") {
      resolvedMode = "Home Office";
    } else if (isGlobalHomeOfficeDate(dateStr, dateObj, base.status)) {
      resolvedMode = "Home Office";
    } else {
      resolvedMode = state.officeWeekdays.includes(dow) ? "Presencial • Vila Leopoldina" : "Home Office";
    }
  }

  return {
    dateStr,
    base,
    debitMinutes: ov.debitMinutes || 0,
    leave: ov.leave || false,
    status,
    mode,
    resolvedMode,
    extraMinutes: ov.extraMinutes || 0,
    note: ov.note || ""
  };
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2800);
}

function applyTheme() {
  const isDark = state.theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.getElementById("meta-theme-color").setAttribute("content", isDark ? "#0A0D0B" : "#F4F6F5");
}

function updateScaleUI() {
  const scaleId = state.selectedScale;
  const headerLabel = document.getElementById("header-scale-label");
  const footnote = document.getElementById("tech-footnote");
  const lockedDisplay = document.getElementById("locked-scale-display");

  if (isGestaoMode) {
    headerLabel.textContent = "Gestão N3";
    return;
  }

  if (scaleId) {
    headerLabel.textContent = `Escala ${scaleId}`;
    footnote.textContent = `PicPay • Escala Relato • Escala ${scaleId} (2026–2027)`;
    if (lockedDisplay) lockedDisplay.textContent = `Escala ${scaleId} • Time de Relato`;
  } else {
    headerLabel.textContent = "Escala Relato";
    footnote.textContent = "PicPay • Escala Relato (2026–2027)";
    if (lockedDisplay) lockedDisplay.textContent = "Nenhuma escala vinculada";
  }
}

function setAppMode(gestao) {
  isGestaoMode = gestao;
  document.getElementById("analyst-main").style.display = gestao ? "none" : "block";
  document.getElementById("analyst-nav").style.display = gestao ? "none" : "block";
  document.getElementById("gestao-main").style.display = gestao ? "block" : "none";
  document.getElementById("sim-toggle").style.display = gestao ? "none" : "inline-flex";
  updateScaleUI();
  if (gestao) {
    loadGestaoInputs();
    renderGestaoView();
    animateView(document.getElementById("gestao-main"));
  } else {
    refreshAllViews();
    animateView(document.querySelector(".view.active"));
  }
}

function loadGestaoInputs() {
  ["1", "2", "3"].forEach(id => {
    const r = state.roster[id] || { count: 0, names: "" };
    document.getElementById(`roster-count-${id}`).value = r.count;
    document.getElementById(`roster-names-${id}`).value = r.names || "";
  });
  document.getElementById("gestao-date-input").value = gestaoSelectedDate;
}

function getGestaoDaySummary(dateStr) {
  let active = 0;
  let off = 0;
  let total = 0;
  const scales = {};

  ["1", "2", "3"].forEach(id => {
    const info = getBaseDayInfoForScale(id, dateStr);
    const r = state.roster[id] || { count: 0, names: "" };
    const count = Math.max(0, Number(r.count) || 0);
    total += count;
    const isWorking = info.status === "work" || info.status === "optional";
    if (isWorking) active += count;
    else off += count;
    scales[id] = { info, count, names: r.names || "", isWorking };
  });

  return { active, off, total, scales };
}

function renderGestaoView() {
  const summary = getGestaoDaySummary(gestaoSelectedDate);
  const pct = summary.total > 0 ? Math.round((summary.active / summary.total) * 100) : 0;

  document.getElementById("gestao-active-count").textContent = summary.active;
  document.getElementById("gestao-coverage-pct").textContent = `${pct}% da equipe trabalhando`;
  document.getElementById("gestao-off-count").textContent = summary.off;
  document.getElementById("gestao-total-team").textContent = `Total: ${summary.total} analistas`;

  const breakdown = document.getElementById("gestao-scales-breakdown");
  breakdown.innerHTML = "";

  ["1", "2", "3"].forEach(id => {
    const item = summary.scales[id];
    const row = document.createElement("div");
    row.className = "gestao-scale-row";
    const statusClass = item.info.status;
    const namesHtml = item.names ? `<div style="font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">${item.names}</div>` : "";
    row.innerHTML = `
      <div style="min-width: 0; flex: 1;">
        <div style="font-size: 14px; font-weight: 700;">Escala ${id} <span class="mono" style="font-size: 12px; color: var(--text-secondary);">(${item.count} analistas)</span></div>
        ${namesHtml}
      </div>
      <span class="status-tag ${statusClass}">${STATUS_LABELS[statusClass]}</span>
    `;
    breakdown.appendChild(row);
  });

  renderGestaoCalendar();
}

function renderGestaoCalendar() {
  document.getElementById("gestao-cal-title").textContent = `${MONTHS_PT[gestaoMonth]} ${gestaoYear}`;
  const grid = document.getElementById("gestao-days-grid");
  grid.innerHTML = "";

  const firstDay = new Date(gestaoYear, gestaoMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(gestaoYear, gestaoMonth + 1, 0).getDate();

  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${gestaoYear}-${pad(gestaoMonth + 1)}-${pad(d)}`;
    const cell = document.createElement("button");
    cell.type = "button";
    const inRange = dateStr >= SCALE_START_STR && dateStr <= "2027-12-31";
    const sum = inRange ? getGestaoDaySummary(dateStr) : { active: 0, total: 0 };
    const ratio = sum.total > 0 ? sum.active / sum.total : 0;

    let cls = "outside";
    if (inRange) {
      if (ratio >= 0.6) cls = "work";
      else if (ratio > 0) cls = "optional";
      else cls = "off";
    }

    cell.className = `day-cell ${cls}` + (dateStr === gestaoSelectedDate ? " today" : "");
    cell.innerHTML = `
      <span class="mono" style="font-size: 12.5px;">${d}</span>
      <span class="mono" style="font-size: 9.5px; opacity: 0.85; margin-top: 1px;">${inRange ? `${sum.active}p` : "—"}</span>
    `;
    if (inRange) {
      cell.addEventListener("click", () => {
        gestaoSelectedDate = dateStr;
        document.getElementById("gestao-date-input").value = dateStr;
        renderGestaoView();
      });
    }
    grid.appendChild(cell);
  }
}

function getSpecialCelebration(today, todayStr, data) {
  const m = today.getMonth() + 1;
  const d = today.getDate();

  const tmr = new Date(today);
  tmr.setDate(tmr.getDate() + 1);
  const tmrStr = toDateStr(tmr);
  const tmrData = getDayData(tmrStr);

  if (m === 12 && d === 24) {
    return { icon: "🎄", title: "Véspera de Natal!", sub: "Amanhã é feriado nacional. Boas festas e um excelente descanso!", style: "holiday-style" };
  }
  if (m === 12 && d === 25) {
    return { icon: "🎅", title: "Feliz Natal!", sub: "Desejamos um dia iluminado e de muito descanso ao lado de quem você ama.", style: "holiday-style" };
  }
  if (m === 12 && d === 31) {
    return { icon: "🥂", title: "Véspera de Ano Novo!", sub: "Que o novo ciclo chegue repleto de conquistas. Amanhã é feriado!", style: "holiday-style" };
  }
  if (m === 1 && d === 1) {
    return { icon: "🎆", title: "Feliz Ano Novo!", sub: "Um excelente começo de ano! Aproveite o feriado nacional.", style: "holiday-style" };
  }
  if (data.status === "holiday") {
    return { icon: "🎊", title: `Feriado: ${HOLIDAY_NAMES[todayStr] || "Nacional"}`, sub: "Aproveite o feriado para recarregar as energias.", style: "holiday-style" };
  }
  if (tmrData.status === "holiday") {
    return { icon: "🗓️", title: `Amanhã é feriado (${HOLIDAY_NAMES[tmrStr] || "Nacional"})`, sub: "Prepare-se para aproveitar o descanso de amanhã!", style: "holiday-style" };
  }
  if (data.status === "off") {
    return { icon: "🌴", title: "Bom descanso na sua folga!", sub: "Hoje o dia é todo seu. Desconecte-se do trabalho.", style: "off-style" };
  }
  if (data.status === "work" && tmrData.status === "off") {
    return { icon: "✨", title: "Sextou na sua escala!", sub: "Hoje é seu último turno antes da folga de amanhã.", style: "" };
  }
  return null;
}

function renderFestiveBanner(today, todayStr, data) {
  const banner = document.getElementById("festive-banner");
  const info = getSpecialCelebration(today, todayStr, data);
  if (!info) {
    banner.style.display = "none";
    return;
  }
  banner.className = "festive-banner" + (info.style ? ` ${info.style}` : "");
  document.getElementById("festive-icon").textContent = info.icon;
  document.getElementById("festive-title").textContent = info.title;
  document.getElementById("festive-sub").textContent = info.sub;
  banner.style.display = "flex";
}

function renderTodayCore() {
  const today = getActiveToday();
  const todayStr = toDateStr(today);
  const data = getDayData(todayStr);
  const isBeforeStart = todayStr < SCALE_START_STR;

  renderFestiveBanner(today, todayStr, data);

  const weekdayName = WEEKDAYS_SHORT[today.getDay()];
  document.getElementById("today-date-label").textContent = `${weekdayName}, ${today.getDate()} de ${MONTHS_PT[today.getMonth()].toLowerCase()} de ${today.getFullYear()}`;

  const tag = document.getElementById("today-status-tag");
  const headline = document.getElementById("today-headline");
  const sub = document.getElementById("today-sub");

  tag.className = "status-tag";
  if (data.status === "work") {
    tag.classList.add("work");
    tag.textContent = "Expediente";
    headline.textContent = "Você trabalha hoje";
    sub.textContent = data.note ? `Nota: ${data.note}` : `Turno ativo na Escala ${getActiveScaleId()}.`;
  } else if (data.status === "off") {
    tag.classList.add("off");
    tag.textContent = "Folga";
    headline.textContent = "Hoje você folga";
    sub.textContent = data.note ? `Nota: ${data.note}` : "Dia livre programado na sua escala.";
  } else if (data.status === "holiday") {
    tag.classList.add("holiday");
    tag.textContent = "Feriado";
    headline.textContent = "Hoje é feriado";
    sub.textContent = HOLIDAY_NAMES[todayStr] || "Feriado nacional.";
  } else if (data.status === "optional") {
    tag.classList.add("optional");
    tag.textContent = "Facultativo";
    headline.textContent = "Ponto facultativo hoje";
    sub.textContent = HOLIDAY_NAMES[todayStr] || "Consulte o alinhamento da operação.";
  } else if (isBeforeStart) {
    tag.classList.add("pending");
    tag.textContent = "Inicia em 14/12";
    headline.textContent = "Escala disponível a partir do dia 14/12";
    const startObj = parseDateStr(SCALE_START_STR);
    const diffDays = Math.round((startObj - today) / 86400000);
    sub.textContent = diffDays === 1
      ? "Sua escala começa amanhã, 14 de dezembro de 2026."
      : `Faltam ${diffDays} dias para o início da escala (14/12/2026).`;
  } else {
    tag.classList.add("pending");
    tag.textContent = `Escala ${getActiveScaleId()}`;
    headline.textContent = "Fora do período mapeado";
    sub.textContent = "Consulte o calendário para visualizar os meses disponíveis.";
  }

  if (isBeforeStart && data.status === "outside") {
    document.getElementById("today-mode").textContent = "Inicia em 14/12";
    document.getElementById("next-off-label").textContent = "Disponível em 14/12";
  } else {
    document.getElementById("today-mode").textContent = data.resolvedMode;

    const cursor = new Date(today);
    cursor.setDate(cursor.getDate() + 1);
    let nextOffText = "—";
    for (let i = 1; i <= 45; i++) {
      const s = toDateStr(cursor);
      const info = getDayData(s);
      if (info.status === "off" || info.status === "holiday") {
        nextOffText = i === 1 ? "Amanhã" : `Em ${i} dias (${cursor.getDate()}/${pad(cursor.getMonth() + 1)})`;
        break;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    document.getElementById("next-off-label").textContent = nextOffText;
  }

  const tmr = new Date(today);
  tmr.setDate(tmr.getDate() + 1);
  const tmrStr = toDateStr(tmr);
  const tmrData = getDayData(tmrStr);
  const mapLabel = {
    work: "Dia de trabalho",
    off: "Dia de folga",
    holiday: "Feriado nacional",
    optional: "Ponto facultativo",
    outside: "Fora do ciclo"
  };

  if (tmrStr < SCALE_START_STR && tmrData.status === "outside") {
    document.getElementById("tomorrow-summary").textContent = "Disponível a partir do dia 14/12";
    document.getElementById("tomorrow-mode").textContent = "Início da escala em 14 de dezembro";
  } else {
    document.getElementById("tomorrow-summary").textContent = `${mapLabel[tmrData.status]} (${tmr.getDate()}/${pad(tmr.getMonth() + 1)})`;
    document.getElementById("tomorrow-mode").textContent = tmrData.resolvedMode !== "—" ? tmrData.resolvedMode : "Sem expediente previsto";
  }
}

function renderCalendar() {
  document.getElementById("cal-month-title").textContent = `${MONTHS_PT[viewMonth]} ${viewYear}`;
  const grid = document.getElementById("days-grid");
  grid.innerHTML = "";

  const firstDay = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayStr = toDateStr(getActiveToday());

  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`;
    const info = getDayData(dateStr);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = `day-cell ${info.status}`;
    if (dateStr === todayStr) cell.classList.add("today");

    const num = document.createElement("span");
    num.className = "mono";
    num.textContent = d;
    cell.appendChild(num);

    const dots = document.createElement("div");
    dots.className = "day-indicators";
    if (info.debitMinutes > 0) {
      const dot = document.createElement("span");
      dot.className = "ind-dot";
      dot.style.borderRadius = "1px";
      dots.appendChild(dot);
    }
    if (info.extraMinutes > 0) {
      const dot = document.createElement("span");
      dot.className = "ind-dot";
      dots.appendChild(dot);
    }
    if (info.note) {
      const dot = document.createElement("span");
      dot.className = "ind-dot";
      dots.appendChild(dot);
    }
    cell.appendChild(dots);

    cell.addEventListener("click", () => openDayModal(dateStr));
    grid.appendChild(cell);
  }
}

function renderHoursAndStats() {
  const sel = document.getElementById("hours-month");
  if (!sel.options.length) {
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "Todo o ciclo";
    sel.appendChild(all);
    for (let i = 0; i < 13; i++) {
      const d = new Date(2026, 11 + i, 1);
      const opt = document.createElement("option");
      opt.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
      opt.textContent = `${MONTHS_PT[d.getMonth()]} ${d.getFullYear()}`;
      sel.appendChild(opt);
    }
  }
  sel.value = hoursFilter;

  const r = collectHours(hoursFilter);
  const net = r.credit - r.debit;
  const netEl = document.getElementById("net-val");
  netEl.textContent = fmtMin(net);
  netEl.className = "stat-num mono " + (net > 0 ? "net-pos" : net < 0 ? "net-neg" : "");
  document.getElementById("credit-val").textContent = fmtMin(r.credit, true);
  document.getElementById("debit-val").textContent = fmtMin(r.debit, true);
  document.getElementById("total-work-days").textContent = r.work;
  document.getElementById("total-off-days").textContent = r.off;

  const list = document.getElementById("extra-list");
  if (!r.entries.length) {
    list.innerHTML = `<p style="font-size: 13px; color: var(--text-secondary); padding: 8px 0;">Nenhum lançamento neste período. Toque em um dia no calendário para registrar horas extras ou saídas antecipadas.</p>`;
    return;
  }

  list.innerHTML = "";
  r.entries.slice().reverse().forEach(item => {
    const d = parseDateStr(item.dateStr);
    const row = document.createElement("div");
    row.className = "extra-item";
    const credit = item.extraMinutes > 0 ? `<div class="mono net-pos" style="font-size: 13.5px; font-weight: 700;">+${fmtHM(item.extraMinutes)}</div>` : "";
    const debit = item.debitMinutes > 0 ? `<div class="mono net-neg" style="font-size: 13.5px; font-weight: 700;">-${fmtHM(item.debitMinutes)}</div>` : "";
    row.innerHTML = `
      <div style="min-width: 0; flex: 1;">
        <div style="font-size: 14px; font-weight: 600;">${d.getDate()} de ${MONTHS_PT[d.getMonth()]} ${d.getFullYear()}</div>
        <div style="font-size: 12px; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.note || (item.debitMinutes > 0 && !item.extraMinutes ? "Débito registrado" : "Hora extra registrada")}</div>
      </div>
      <div style="text-align: right; flex-shrink: 0;">${credit}${debit}</div>
    `;
    row.addEventListener("click", () => openDayModal(item.dateStr));
    list.appendChild(row);
  });
}

function renderOfficePills() {
  const container = document.getElementById("office-days-pills");
  container.innerHTML = "";
  WEEKDAYS_SHORT.forEach((name, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wk-pill" + (state.officeWeekdays.includes(idx) ? " active" : "");
    btn.textContent = name;
    btn.addEventListener("click", () => {
      if (state.officeWeekdays.includes(idx)) {
        state.officeWeekdays = state.officeWeekdays.filter(d => d !== idx);
      } else {
        state.officeWeekdays.push(idx);
      }
      saveState();
      renderOfficePills();
      renderTodayView();
    });
    container.appendChild(btn);
  });
}

function refreshAllViews() {
  updateScaleUI();
  updateBackupHint();
  renderOfficePills();
  renderTodayView();
  renderCalendar();
  renderHoursAndStats();
}

function openDayModal(dateStr) {
  editingDateStr = dateStr;
  const d = parseDateStr(dateStr);
  const info = getDayData(dateStr);

  document.getElementById("modal-date-title").textContent = `${d.getDate()} de ${MONTHS_PT[d.getMonth()]} de ${d.getFullYear()}`;
  document.getElementById("modal-base-info").textContent = `Escala ${getActiveScaleId()}: ${info.base.label}`;

  draftStatus = info.status === "outside" ? "work" : info.status;
  draftMode = info.mode;

  updateModalButtons();

  const h = Math.floor(info.extraMinutes / 60);
  const m = info.extraMinutes % 60;
  document.getElementById("extra-hours").value = h > 0 ? h : "";
  document.getElementById("extra-mins").value = m > 0 ? m : "";
  document.getElementById("full-day-extra-btn").classList.toggle("active", info.extraMinutes === 480);
  document.getElementById("day-note").value = info.note;
  const dh = Math.floor(info.debitMinutes / 60);
  const dm = info.debitMinutes % 60;
  document.getElementById("debit-hours").value = dh > 0 ? dh : "";
  document.getElementById("debit-mins").value = dm > 0 ? dm : "";
  document.getElementById("swap-panel").classList.remove("open");
  document.getElementById("swap-date").value = "";

  document.getElementById("day-modal").classList.add("open");
}

function updateModalButtons() {
  document.querySelectorAll("#status-options .seg-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.status === draftStatus);
  });
  document.querySelectorAll("#mode-options .seg-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === draftMode);
  });
}

function closeDayModal() {
  document.getElementById("day-modal").classList.remove("open");
  editingDateStr = null;
}

async function fetchWeather() {
  const tempEl = document.getElementById("weather-temp");
  const descEl = document.getElementById("weather-desc");
  const minmaxEl = document.getElementById("weather-minmax");
  const feelsEl = document.getElementById("weather-feels");
  const rainEl = document.getElementById("rain-badge");
  const cityEl = document.getElementById("weather-city");

  const loadCoords = async (lat, lon, label) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FSao_Paulo&forecast_days=1`;
      const res = await fetch(url);
      const json = await res.json();
      const temp = Math.round(json.current.temperature_2m);
      const feels = Math.round(json.current.apparent_temperature);
      const maxT = Math.round(json.daily.temperature_2m_max[0]);
      const minT = Math.round(json.daily.temperature_2m_min[0]);
      const rain = json.daily.precipitation_probability_max[0] ?? 0;
      const code = json.current.weather_code;

      const codeMap = {
        0: "Céu limpo",
        1: "Predomínio de sol",
        2: "Parcialmente nublado",
        3: "Nublado",
        45: "Neblina",
        48: "Neblina densa",
        51: "Garoa leve",
        53: "Garoa moderada",
        61: "Chuva leve",
        63: "Chuva moderada",
        65: "Chuva forte",
        80: "Pancadas rápidas",
        81: "Pancadas de chuva",
        95: "Trovoadas"
      };

      cityEl.textContent = `${label} • Agora`;
      tempEl.textContent = `${temp}°`;
      descEl.textContent = codeMap[code] || "Tempo estável";
      minmaxEl.textContent = `Máx ${maxT}° • Mín ${minT}°`;
      feelsEl.textContent = `Sensação ${feels}°`;
      rainEl.textContent = `Chuva ${rain}%`;
      rainEl.classList.toggle("alert", rain >= 40);
      const isDay = json.current.is_day !== 0;
      setWeatherFx(code, isDay, rain);
      try {
        localStorage.setItem("wx_last", JSON.stringify({
          temp, feels, maxT, minT, rain, code, isDay, desc: descEl.textContent, label, ts: Date.now()
        }));
      } catch (err) {}
    } catch (e) {
      showCachedWeather();
    }
  };

  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      pos => loadCoords(pos.coords.latitude, pos.coords.longitude, "Localização atual"),
      () => loadCoords(-23.5329, -46.7336, "Vila Leopoldina, SP"),
      { timeout: 4000 }
    );
  } else {
    loadCoords(-23.5329, -46.7336, "Vila Leopoldina, SP");
  }
}

function showCachedWeather() {
  const descEl = document.getElementById("weather-desc");
  try {
    const w = JSON.parse(localStorage.getItem("wx_last"));
    if (!w) throw new Error("sem cache");
    const t = new Date(w.ts);
    document.getElementById("weather-city").textContent = `${w.label} • ${pad(t.getHours())}:${pad(t.getMinutes())}`;
    document.getElementById("weather-temp").textContent = `${w.temp}°`;
    descEl.textContent = w.desc;
    if (w.maxT !== undefined) {
      document.getElementById("weather-minmax").textContent = `Máx ${w.maxT}° • Mín ${w.minT}°`;
      document.getElementById("weather-feels").textContent = `Sensação ${w.feels}°`;
    }
    document.getElementById("rain-badge").textContent = `Chuva ${w.rain}%`;
    setWeatherFx(w.code, w.isDay, w.rain);
  } catch (e) {
    descEl.textContent = "Previsão indisponível offline";
  }
}

function exportICS() {
  const scaleId = getActiveScaleId();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PicPay Escala Relato//Escala//PT-BR",
    "CALSCALE:GREGORIAN"
  ];

  const cur = new Date(2026, 11, 14);
  const end = new Date(2027, 11, 31);
  while (cur <= end) {
    const s = toDateStr(cur);
    const info = getDayData(s);
    const ymd = s.replace(/-/g, "");
    const next = new Date(cur);
    next.setDate(next.getDate() + 1);
    const ymdNext = toDateStr(next).replace(/-/g, "");

    const titleMap = {
      work: `Trabalho (${info.resolvedMode})`,
      off: "Folga",
      holiday: `Feriado • ${HOLIDAY_NAMES[s] || ""}`,
      optional: "Ponto Facultativo"
    };

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${ymd}-escala-${scaleId}@picpay`);
    lines.push(`DTSTART;VALUE=DATE:${ymd}`);
    lines.push(`DTEND;VALUE=DATE:${ymdNext}`);
    lines.push(`SUMMARY:${titleMap[info.status] || "Escala"}`);
    if (info.note) {
      lines.push(`DESCRIPTION:${info.note.replace(/\r?\n/g, " ")}`);
    }
    lines.push("END:VEVENT");

    cur.setDate(cur.getDate() + 1);
  }

  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `escala-${scaleId}-picpay-relato.ics`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Arquivo .ics gerado para sua agenda");
}

function shareWhatsApp() {
  const scaleId = getActiveScaleId();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const offDays = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const s = `${viewYear}-${pad(viewMonth + 1)}-${pad(d)}`;
    const info = getDayData(s);
    if (info.status === "off" || info.status === "holiday") {
      offDays.push(`${pad(d)}/${pad(viewMonth + 1)}`);
    }
  }
  const listText = offDays.length ? offDays.join(", ") : "Nenhuma folga mapeada";
  const text = `*PicPay • Escala Relato (Escala ${scaleId})*\nFolgas e feriados em *${MONTHS_PT[viewMonth]} ${viewYear}*:\n${listText}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

function unlockScaleSelection() {
  state.selectedScale = null;
  clearScaleLock();
  saveState();
  pendingOnboardScale = null;
  document.querySelectorAll("[data-onboard-scale]").forEach(c => c.classList.remove("active"));
  const confirmBtn = document.getElementById("confirm-onboard-btn");
  confirmBtn.disabled = true;
  confirmBtn.style.opacity = "0.45";
  document.getElementById("onboarding-modal").classList.add("open");
}

function verifyUnlockToken() {
  const input = document.getElementById("unlock-token-input");
  const code = input.value.trim();
  if (code.length !== 6) {
    showToast("Digite o código de 6 dígitos");
    return;
  }
  const expectedPin = computeReleasePin(currentRequestCode);
  if (code !== expectedPin) {
    showToast("Código de liberação inválido");
    return;
  }

  input.value = "";
  document.getElementById("unlock-modal").classList.remove("open");
  unlockScaleSelection();
  showToast("Autorizado! Selecione sua nova escala.");
}

function fmtHM(mins) {
  return `${pad(Math.floor(mins / 60))}h ${pad(mins % 60)}m`;
}

function fmtMin(mins, plain) {
  const sign = plain ? "" : mins > 0 ? "+" : mins < 0 ? "-" : "";
  return `${sign}${fmtHM(Math.abs(mins))}`;
}

function fmtClock(mins) {
  return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
}

function ddmm(str) {
  return `${str.slice(8, 10)}/${str.slice(5, 7)}`;
}

function inCycle(str) {
  return str >= SCALE_START_STR && str <= "2027-12-31";
}

function hoursRange(key) {
  if (key === "all") return { start: new Date(CYCLE_START), end: new Date(CYCLE_END) };
  const [y, m] = key.split("-").map(Number);
  let start = new Date(y, m - 1, 1);
  let end = new Date(y, m, 0);
  if (start < CYCLE_START) start = new Date(CYCLE_START);
  if (end > CYCLE_END) end = new Date(CYCLE_END);
  return { start, end };
}

function collectHours(key) {
  const range = hoursRange(key);
  const result = { credit: 0, debit: 0, work: 0, off: 0, entries: [] };
  const cur = new Date(range.start);
  while (cur <= range.end) {
    const info = getDayData(toDateStr(cur));
    if (info.status === "work") result.work++;
    if (info.status === "off") result.off++;
    if (info.extraMinutes > 0 || info.debitMinutes > 0) {
      result.credit += info.extraMinutes;
      result.debit += info.debitMinutes;
      result.entries.push(info);
    }
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}

function exportHoursSummary() {
  const key = hoursFilter === "all" ? `${viewYear}-${pad(viewMonth + 1)}` : hoursFilter;
  const [y, m] = key.split("-").map(Number);
  const r = collectHours(key);
  const lines = [
    `PicPay • Escala Relato — Escala ${getActiveScaleId()}`,
    `Conferência de ponto: ${MONTHS_PT[m - 1]} ${y}`,
    "",
    "Data   Dia  Situação     Crédito  Débito   Observação",
    "-----------------------------------------------------"
  ];
  if (!r.entries.length) lines.push("Sem lançamentos no período.");
  r.entries.forEach(e => {
    const d = parseDateStr(e.dateStr);
    lines.push(`${ddmm(e.dateStr)}  ${WEEKDAYS_SHORT[d.getDay()].padEnd(3)}  ${STATUS_LABELS[e.status].padEnd(11)}  ${fmtClock(e.extraMinutes).padEnd(7)}  ${fmtClock(e.debitMinutes).padEnd(7)}  ${e.note}`);
  });
  lines.push("-----------------------------------------------------");
  lines.push(`Créditos: ${fmtClock(r.credit)}`);
  lines.push(`Débitos: ${fmtClock(r.debit)}`);
  lines.push(`Saldo líquido: ${r.credit - r.debit < 0 ? "-" : ""}${fmtClock(Math.abs(r.credit - r.debit))}`);
  lines.push(`Dias trabalhados: ${r.work} | Folgas: ${r.off}`);
  const blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `conferencia-ponto-${key}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Resumo mensal exportado");
}

function renderTodayView() {
  renderTodayCore();
  renderWeekStrip();
  renderStreak();
}

function renderWeekStrip() {
  const strip = document.getElementById("week-strip");
  const today = getActiveToday();
  const todayStr = toDateStr(today);
  const monday = new Date(today);
  monday.setDate(monday.getDate() - ((today.getDay() + 6) % 7));
  strip.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const s = toDateStr(d);
    const info = getDayData(s);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `wk-day ${info.status}` + (s === todayStr ? " today" : "");
    const office = info.resolvedMode.startsWith("Presencial");
    btn.setAttribute("aria-label", `${WEEK_NAMES[i]} ${d.getDate()}: ${STATUS_LABELS[info.status]}${office ? ", presencial" : ""}`);
    btn.innerHTML = `<span class="wd-name">${WEEK_NAMES[i]}</span><span class="wd-num mono">${d.getDate()}</span><span class="wd-pip${office ? " on" : ""}"></span>`;
    btn.addEventListener("click", () => openDayModal(s));
    strip.appendChild(btn);
  }
}

function renderStreak() {
  const today = getActiveToday();
  const todayStr = toDateStr(today);
  const streakEl = document.getElementById("streak-label");
  const officeEl = document.getElementById("next-office-label");
  const cursor = new Date(today);
  let officeText = "Sem previsão";
  for (let i = 0; i <= 90; i++) {
    const info = getDayData(toDateStr(cursor));
    if (info.status === "work" && info.resolvedMode.startsWith("Presencial")) {
      officeText = i === 0 ? "Hoje" : i === 1 ? "Amanhã" : `${WEEKDAYS_SHORT[cursor.getDay()]}, ${pad(cursor.getDate())}/${pad(cursor.getMonth() + 1)}`;
      break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  officeEl.textContent = officeText;

  const data = getDayData(todayStr);
  if (todayStr < SCALE_START_STR) {
    streakEl.textContent = "Inicia em 14/12";
    return;
  }
  if (data.status === "off" || data.status === "holiday") {
    streakEl.textContent = "Hoje é descanso";
    return;
  }
  const c = new Date(today);
  for (let i = 1; i <= 60; i++) {
    c.setDate(c.getDate() + 1);
    const st = getDayData(toDateStr(c)).status;
    if (st === "off" || st === "holiday") {
      streakEl.textContent = i === 1 ? "Folga amanhã" : `Faltam ${i} dias`;
      return;
    }
  }
  streakEl.textContent = "Sem folga prevista";
}

function changeMonth(dir) {
  let ny = viewYear;
  let nm = viewMonth + dir;
  if (nm < 0) { nm = 11; ny--; }
  if (nm > 11) { nm = 0; ny++; }
  if (ny < 2026 || (ny === 2026 && nm < 11)) return;
  if (ny > 2027 || (ny === 2027 && nm > 11)) return;
  viewYear = ny;
  viewMonth = nm;
  const apply = () => renderCalendar();
  const targets = document.querySelectorAll("#cal-month-title, #days-grid");
  if (!window.gsap) {
    apply();
    return;
  }
  gsap.killTweensOf(targets);
  gsap.to(targets, {
    x: -dir * 36,
    opacity: 0,
    duration: 0.14,
    ease: "power1.in",
    onComplete: () => {
      apply();
      gsap.fromTo(targets, { x: dir * 36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.26, ease: "power3.out", clearProps: "transform,opacity" });
    }
  });
}

function animateView(el) {
  if (!window.gsap || !el) return;
  gsap.from(el.querySelectorAll(".card, .stat-box, .festive-banner"), {
    opacity: 0,
    y: 14,
    duration: 0.42,
    stagger: 0.055,
    ease: "power2.out",
    clearProps: "opacity,transform"
  });
}

function performSwap(share) {
  const a = editingDateStr;
  const b = document.getElementById("swap-date").value;
  if (!a || !b) {
    showToast("Escolha a data da troca");
    return;
  }
  if (a === b) {
    showToast("Escolha uma data diferente");
    return;
  }
  if (!inCycle(a) || !inCycle(b)) {
    showToast("As duas datas precisam estar no ciclo");
    return;
  }
  const da = getDayData(a);
  const db = getDayData(b);
  const allowed = ["work", "off"];
  if (!allowed.includes(da.status) || !allowed.includes(db.status) || da.status === db.status) {
    showToast("A troca exige um dia de trabalho e uma folga");
    return;
  }
  const overrides = getActiveOverrides();
  const build = (self, other, from, to) => {
    const ov = overrides[self.dateStr] || {};
    const text = `Troca com ${ddmm(other.dateStr)}: ${STATUS_LABELS[from]} para ${STATUS_LABELS[to]}`;
    overrides[self.dateStr] = {
      status: to,
      mode: "auto",
      extraMinutes: ov.extraMinutes || 0,
      debitMinutes: ov.debitMinutes || 0,
      note: ov.note ? `${ov.note} | ${text}` : text
    };
  };
  build(da, db, da.status, db.status);
  build(db, da, db.status, da.status);
  saveState();
  closeDayModal();
  refreshAllViews();
  showUndo(`Troca registrada: ${ddmm(a)} e ${ddmm(b)}`);
  if (share) {
    const workDay = da.status === "off" ? a : b;
    const offDay = da.status === "off" ? b : a;
    const text = `*PicPay • Escala Relato (Escala ${getActiveScaleId()})*\nTroca de escala: vou trabalhar em ${ddmm(workDay)} e folgar em ${ddmm(offDay)}. Pode confirmar?`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }
}

function batchDays() {
  const s = document.getElementById("batch-start").value;
  const e = document.getElementById("batch-end").value;
  if (!s || !e || e < s) return [];
  const days = [];
  const cur = parseDateStr(s);
  const end = parseDateStr(e);
  while (cur <= end) {
    const str = toDateStr(cur);
    if (inCycle(str)) days.push(str);
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function updateBatchPreview() {
  const box = document.getElementById("batch-preview");
  const days = batchDays();
  if (!days.length) {
    box.textContent = "Escolha data de início e fim para ver o efeito.";
    return;
  }
  const n = days.filter(d => getDayData(d).status === "work").length;
  const t = collectHours("all");
  box.innerHTML = `${days.length} dias no intervalo, ${n} de trabalho viram folga.<br>Dias trabalhados: <b class="mono">${t.work}</b> para <b class="mono">${t.work - n}</b><br>Folgas: <b class="mono">${t.off}</b> para <b class="mono">${t.off + n}</b>`;
}

function openBatchModal() {
  const today = getActiveToday();
  const start = today < CYCLE_START ? CYCLE_START : today;
  document.getElementById("batch-start").value = toDateStr(start);
  document.getElementById("batch-end").value = toDateStr(start);
  updateBatchPreview();
  document.getElementById("batch-modal").classList.add("open");
}

function applyBatch() {
  const days = batchDays();
  const overrides = getActiveOverrides();
  let n = 0;
  days.forEach(d => {
    if (getDayData(d).status === "work") {
      overrides[d] = { status: "off", mode: "auto", extraMinutes: 0, debitMinutes: 0, note: batchKind, leave: true };
      n++;
    }
  });
  saveState();
  document.getElementById("batch-modal").classList.remove("open");
  refreshAllViews();
  if (n) showUndo(`${n} dias marcados como ${batchKind}`);
  else showToast("Nenhum dia de trabalho no intervalo");
}

function clearBatch() {
  const days = batchDays();
  const overrides = getActiveOverrides();
  let n = 0;
  days.forEach(d => {
    if (overrides[d] && overrides[d].leave) {
      delete overrides[d];
      n++;
    }
  });
  saveState();
  document.getElementById("batch-modal").classList.remove("open");
  refreshAllViews();
  if (n) showUndo(`${n} dias restaurados`);
  else showToast("Nenhum período marcado nesse intervalo");
}

function showUndo(msg) {
  if (!undoFresh) {
    showToast(msg);
    return;
  }
  const box = document.getElementById("undo-toast");
  document.getElementById("undo-text").textContent = msg;
  box.classList.add("show");
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => box.classList.remove("show"), 6000);
}

function runUndo() {
  if (undoPrev === null) return;
  state.overridesByScale = JSON.parse(undoPrev);
  saveState();
  refreshAllViews();
  document.getElementById("undo-toast").classList.remove("show");
  showToast("Alteração desfeita");
}

function updateBackupHint() {
  const n = state.changesSinceBackup || 0;
  const base = state.lastBackup ? `Última cópia em ${state.lastBackup}.` : "Nenhuma cópia salva ainda.";
  document.getElementById("backup-hint").textContent = `${base} ${n} ${n === 1 ? "alteração" : "alterações"} desde então.`;
  document.querySelector('.nav-item[data-target="settings"]').classList.toggle("has-alert", n >= 10);
}

function reminderText() {
  const today = getActiveToday();
  const todayStr = toDateStr(today);
  const todayInfo = getDayData(todayStr);
  const special = getSpecialCelebration(today, todayStr, todayInfo);
  if (special) return `${special.title} ${special.sub}`;

  const tmr = new Date(today);
  tmr.setDate(tmr.getDate() + 1);
  const s = toDateStr(tmr);
  const info = getDayData(s);
  if (s < SCALE_START_STR && info.status === "outside") return "Escala disponível a partir do dia 14/12.";
  if (info.status === "work") return `Amanhã você trabalha: ${info.resolvedMode}`;
  return `Amanhã: ${STATUS_LABELS[info.status]}`;
}

function updateReminderUI() {
  const btn = document.getElementById("notify-btn");
  btn.classList.toggle("on", !!state.reminderOn);
  btn.setAttribute("aria-checked", state.reminderOn ? "true" : "false");
}

async function toggleReminder() {
  if (!state.reminderOn) {
    if ("Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (e) {}
    }
    state.reminderOn = true;
    state.reminderLast = "";
    saveState();
    showToast("Notificações ativadas para folgas, feriados e datas festivas");
  } else {
    state.reminderOn = false;
    saveState();
    showToast("Notificações desativadas");
  }
  updateReminderUI();
}

function runReminder() {
  if (isGestaoMode || !state.reminderOn || !state.selectedScale) return;
  const todayStr = toDateStr(getActiveToday());
  if (state.reminderLast === todayStr) return;
  state.reminderLast = todayStr;
  saveState();
  const text = reminderText();
  showToast(text);
  if ("Notification" in window && Notification.permission === "granted") {
    const title = "PicPay • Escala Relato";
    const direct = () => {
      try {
        new Notification(title, { body: text });
      } catch (e) {}
    };
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then(r => (r ? r.showNotification(title, { body: text }) : direct())).catch(direct);
    } else {
      direct();
    }
  }
}

function registerSW() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

const WX_CLOUD = '<svg viewBox="0 0 80 40"><path d="M18 34a11 11 0 0 1-1-21.9A15 15 0 0 1 45 9a13 13 0 0 1 17 12.5A9 9 0 0 1 62 34Z" fill="currentColor"/></svg>';
const WX_MOON = '<svg viewBox="0 0 100 100"><path d="M62 16a36 36 0 1 0 22 60A30 30 0 0 1 62 16Z" fill="#CBD5E1"/></svg>';

function wxSunSvg() {
  let rays = "";
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    rays += `<line x1="${50 + Math.cos(a) * 27}" y1="${50 + Math.sin(a) * 27}" x2="${50 + Math.cos(a) * 38}" y2="${50 + Math.sin(a) * 38}"/>`;
  }
  return `<svg viewBox="0 0 100 100"><g class="wx-rays" stroke="#F59E0B" stroke-width="4" stroke-linecap="round">${rays}</g><circle cx="50" cy="50" r="17" fill="#F59E0B"/></svg>`;
}

function wxKind(code) {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  return "cloudy";
}

function setWeatherFx(code, isDay, rain) {
  const host = document.getElementById("wx-fx");
  if (!host) return;
  if (wxCtx) {
    wxCtx.revert();
    wxCtx = null;
  }
  host.innerHTML = "";
  const kind = wxKind(code);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const w = host.clientWidth || 320;
  const h = host.clientHeight || 120;
  const add = (cls, html, style) => {
    const el = document.createElement("div");
    el.className = "wx-el " + cls;
    if (html) el.innerHTML = html;
    if (style) Object.assign(el.style, style);
    host.appendChild(el);
    return el;
  };

  if (kind === "clear" || kind === "partly") {
    if (isDay) {
      add("wx-sun", wxSunSvg(), { right: "-20px", top: "-24px", width: "96px", height: "96px" });
    } else {
      add("wx-moon", WX_MOON, { right: "18px", top: "12px", width: "40px", height: "40px" });
      for (let i = 0; i < 6; i++) add("wx-star", "", { right: `${rnd(70, 150)}px`, top: `${rnd(8, 56)}px` });
    }
  }

  const cloudCount = { partly: 1, cloudy: 2, rain: 2, storm: 2, snow: 2 }[kind] || 0;
  for (let i = 0; i < cloudCount; i++) {
    add("wx-cloud", WX_CLOUD, { top: `${6 + i * 20}px`, width: `${82 + i * 16}px`, left: `${rnd(0, Math.max(10, w - 90))}px` });
  }

  const dropCount = kind === "rain" ? (rain < 40 ? 8 : rain < 70 ? 15 : 22) : kind === "storm" ? 26 : kind === "snow" ? 15 : 0;
  for (let i = 0; i < dropCount; i++) {
    add(kind === "snow" ? "wx-flake" : "wx-drop", "", { left: `${rnd(0, 100)}%`, top: `${rnd(0, 90)}%` });
  }

  if (kind === "fog") {
    for (let i = 0; i < 3; i++) add("wx-fog", "", { top: `${14 + i * 30}%`, left: "-10%", width: "120%" });
  }
  if (kind === "storm") add("wx-flash", "");

  if (!window.gsap || reduce) return;

  wxCtx = gsap.context(() => {
    if (host.querySelector(".wx-sun")) gsap.to(".wx-rays", { rotation: 360, transformOrigin: "50% 50%", duration: 48, ease: "none", repeat: -1 });
    if (host.querySelector(".wx-sun")) gsap.to(".wx-sun", { scale: 1.05, transformOrigin: "70% 30%", duration: 3.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (host.querySelector(".wx-star")) gsap.to(".wx-star", { opacity: 0.15, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.35, from: "random" } });

    gsap.utils.toArray(".wx-cloud").forEach((el, i) => {
      const dur = 38 + i * 16;
      el.style.left = "0px";
      gsap.fromTo(el, { x: -130 }, { x: w + 20, duration: dur, ease: "none", repeat: -1, delay: -rnd(0, dur) });
    });

    gsap.utils.toArray(".wx-drop").forEach(el => {
      el.style.top = "0px";
      gsap.set(el, { rotation: 12 });
      gsap.fromTo(el, { y: -30 }, { y: h + 30, duration: rnd(0.55, 1), ease: "none", repeat: -1, delay: -rnd(0, 1) });
    });

    gsap.utils.toArray(".wx-flake").forEach(el => {
      el.style.top = "0px";
      gsap.fromTo(el, { y: -10, x: 0 }, { y: h + 10, x: rnd(-22, 22), duration: rnd(4, 7), ease: "none", repeat: -1, delay: -rnd(0, 6) });
    });

    gsap.utils.toArray(".wx-fog").forEach((el, i) => {
      gsap.to(el, { x: i % 2 ? 36 : -36, duration: 7 + i * 2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    if (kind === "storm") {
      gsap.timeline({ repeat: -1, repeatDelay: 4.5 })
        .to(".wx-flash", { opacity: 0.22, duration: 0.05 })
        .to(".wx-flash", { opacity: 0, duration: 0.25 })
        .to(".wx-flash", { opacity: 0.15, duration: 0.05 })
        .to(".wx-flash", { opacity: 0, duration: 0.6 });
    }
  }, host);
}

function upgradeAppleIcon() {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 180;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#082316";
    ctx.fillRect(0, 0, 180, 180);
    ctx.drawImage(img, 0, 0, 180, 180);
    try {
      document.getElementById("apple-icon").href = c.toDataURL("image/png");
    } catch (e) {}
  };
  img.src = document.getElementById("app-icon").href;
}

function playPreloader() {
  if (!window.gsap) return;
  const pre = document.getElementById("preloader");
  const paths = pre.querySelectorAll(".n3-p");
  paths.forEach(p => {
    const len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 100;
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
  });
  gsap.timeline()
    .from(".n3-frame", { scale: 0.84, opacity: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(1.5)" })
    .to(paths, { strokeDashoffset: 0, duration: 0.75, stagger: 0.18, ease: "power2.inOut" }, "-=0.2")
    .from(".n3-title", { y: 10, opacity: 0, duration: 0.5, ease: "power2.out" }, "-=0.3");
}

function hidePreloader() {
  if (preloaderDone) return;
  preloaderDone = true;
  const pre = document.getElementById("preloader");
  const finish = () => {
    pre.classList.add("hidden");
    if (!isGestaoMode && !state.selectedScale) {
      document.getElementById("onboarding-modal").classList.add("open");
    }
    if (isGestaoMode) {
      animateView(document.getElementById("gestao-main"));
    } else {
      animateView(document.querySelector(".view.active"));
      setTimeout(runReminder, 800);
    }
  };
  if (window.gsap) {
    gsap.to(pre, { opacity: 0, duration: 0.5, ease: "power2.inOut", onComplete: finish });
  } else {
    finish();
  }
}

function bindEvents() {
  document.querySelectorAll("[data-onboard-scale]").forEach(card => {
    card.addEventListener("click", () => {
      pendingOnboardScale = card.dataset.onboardScale;
      document.querySelectorAll("[data-onboard-scale]").forEach(c => {
        c.classList.toggle("active", c.dataset.onboardScale === pendingOnboardScale);
      });
      const confirmBtn = document.getElementById("confirm-onboard-btn");
      confirmBtn.disabled = false;
      confirmBtn.style.opacity = "1";
    });
  });

  document.getElementById("confirm-onboard-btn").addEventListener("click", () => {
    if (!pendingOnboardScale) return;
    state.selectedScale = pendingOnboardScale;
    persistScaleLock(pendingOnboardScale);
    saveState();
    document.getElementById("onboarding-modal").classList.remove("open");
    refreshAllViews();
    showToast(`Escala ${pendingOnboardScale} vinculada com sucesso`);
    setTimeout(runReminder, 600);
  });

  document.getElementById("open-unlock-modal-btn").addEventListener("click", () => {
    currentRequestCode = String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById("analyst-request-code").textContent = currentRequestCode;
    document.getElementById("unlock-token-input").value = "";
    document.getElementById("unlock-modal").classList.add("open");
  });

  document.getElementById("copy-request-msg-btn").addEventListener("click", () => {
    const msg = `Solicitação de troca de escala (Escala atual: ${getActiveScaleId()}). Código de validação: ${currentRequestCode}`;
    if (navigator.clipboard) navigator.clipboard.writeText(msg).catch(() => {});
    showToast("Solicitação copiada! Envie para a gestão.");
  });

  document.getElementById("close-unlock-modal").addEventListener("click", () => {
    document.getElementById("unlock-modal").classList.remove("open");
  });

  document.getElementById("unlock-modal").addEventListener("click", e => {
    if (e.target.id === "unlock-modal") document.getElementById("unlock-modal").classList.remove("open");
  });

  document.getElementById("verify-token-btn").addEventListener("click", verifyUnlockToken);

  document.getElementById("gestao-date-input").addEventListener("change", e => {
    if (e.target.value) {
      gestaoSelectedDate = e.target.value;
      const d = parseDateStr(gestaoSelectedDate);
      gestaoYear = d.getFullYear();
      gestaoMonth = d.getMonth();
      renderGestaoView();
    }
  });

  document.getElementById("gestao-today-btn").addEventListener("click", () => {
    const now = new Date();
    const todayStr = toDateStr(now);
    gestaoSelectedDate = todayStr >= SCALE_START_STR && todayStr <= "2027-12-31" ? todayStr : SCALE_START_STR;
    const d = parseDateStr(gestaoSelectedDate);
    gestaoYear = d.getFullYear();
    gestaoMonth = d.getMonth();
    document.getElementById("gestao-date-input").value = gestaoSelectedDate;
    renderGestaoView();
  });

  document.getElementById("gestao-prev-month").addEventListener("click", () => {
    let ny = gestaoYear;
    let nm = gestaoMonth - 1;
    if (nm < 0) { nm = 11; ny--; }
    if (ny < 2026 || (ny === 2026 && nm < 11)) return;
    gestaoYear = ny;
    gestaoMonth = nm;
    renderGestaoCalendar();
  });

  document.getElementById("gestao-next-month").addEventListener("click", () => {
    let ny = gestaoYear;
    let nm = gestaoMonth + 1;
    if (nm > 11) { nm = 0; ny++; }
    if (ny > 2027 || (ny === 2027 && nm > 11)) return;
    gestaoYear = ny;
    gestaoMonth = nm;
    renderGestaoCalendar();
  });

  document.getElementById("save-roster-btn").addEventListener("click", () => {
    ["1", "2", "3"].forEach(id => {
      state.roster[id] = {
        count: Math.max(0, Number(document.getElementById(`roster-count-${id}`).value) || 0),
        names: document.getElementById(`roster-names-${id}`).value.trim()
      };
    });
    saveState();
    renderGestaoView();
    showToast("Efetivo da equipe atualizado");
  });

  document.getElementById("gestao-gen-pin-btn").addEventListener("click", () => {
    const req = document.getElementById("gestao-req-code").value.trim();
    if (req.length !== 6) {
      showToast("Digite os 6 dígitos enviados pelo analista");
      return;
    }
    const pin = computeReleasePin(req);
    document.getElementById("gestao-pin-value").textContent = pin;
    document.getElementById("gestao-pin-result").style.display = "block";
  });

  document.getElementById("copy-pin-btn").addEventListener("click", () => {
    const pin = document.getElementById("gestao-pin-value").textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(pin).catch(() => {});
    showToast("Código de liberação copiado");
  });

  document.getElementById("copy-magic-unlock-btn").addEventListener("click", () => {
    const baseUrl = window.location.origin + window.location.pathname;
    const unlockLink = `${baseUrl}?liberar=${encodeURIComponent(UNLOCK_URL_KEY)}`;
    if (navigator.clipboard) navigator.clipboard.writeText(unlockLink).catch(() => {});
    showToast("Link de desbloqueio copiado!");
  });

  document.getElementById("exit-gestao-btn").addEventListener("click", () => {
    setAppMode(false);
    if (!state.selectedScale) {
      document.getElementById("onboarding-modal").classList.add("open");
    }
  });

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.target;
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.getElementById(`view-${target}`).classList.add("active");
      if (target === "hours") renderHoursAndStats();
      animateView(document.getElementById(`view-${target}`));
    });
  });

  document.getElementById("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("prev-month").addEventListener("click", () => changeMonth(-1));
  document.getElementById("next-month").addEventListener("click", () => changeMonth(1));

  document.querySelectorAll("#status-options .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      draftStatus = btn.dataset.status;
      updateModalButtons();
    });
  });

  document.querySelectorAll("#mode-options .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      draftMode = btn.dataset.mode;
      updateModalButtons();
    });
  });

  document.getElementById("full-day-extra-btn").addEventListener("click", () => {
    const btn = document.getElementById("full-day-extra-btn");
    const active = btn.classList.toggle("active");
    if (active) {
      document.getElementById("extra-hours").value = 8;
      document.getElementById("extra-mins").value = 0;
    } else {
      document.getElementById("extra-hours").value = "";
      document.getElementById("extra-mins").value = "";
    }
  });

  document.getElementById("save-day-btn").addEventListener("click", () => {
    if (!editingDateStr) return;
    const h = Math.max(0, Number(document.getElementById("extra-hours").value) || 0);
    const m = Math.max(0, Number(document.getElementById("extra-mins").value) || 0);
    const extraMinutes = h * 60 + m;
    const debitMinutes = Math.max(0, Number(document.getElementById("debit-hours").value) || 0) * 60 + Math.max(0, Number(document.getElementById("debit-mins").value) || 0);
    const note = document.getElementById("day-note").value.trim();

    const overrides = getActiveOverrides();
    overrides[editingDateStr] = {
      status: draftStatus,
      mode: draftMode,
      extraMinutes,
      debitMinutes,
      note
    };
    saveState();
    closeDayModal();
    refreshAllViews();
    showUndo("Alterações salvas");
  });

  document.getElementById("clear-day-btn").addEventListener("click", () => {
    if (!editingDateStr) return;
    const overrides = getActiveOverrides();
    delete overrides[editingDateStr];
    saveState();
    closeDayModal();
    refreshAllViews();
    showUndo("Data restaurada ao original");
  });

  document.getElementById("close-modal").addEventListener("click", closeDayModal);
  document.getElementById("day-modal").addEventListener("click", e => {
    if (e.target.id === "day-modal") closeDayModal();
  });

  document.getElementById("edit-today-btn").addEventListener("click", () => {
    openDayModal(toDateStr(getActiveToday()));
  });

  document.getElementById("sim-toggle").addEventListener("click", () => {
    document.getElementById("sim-date-input").value = toDateStr(getActiveToday());
    document.getElementById("sim-modal").classList.add("open");
  });

  document.getElementById("sim-apply-btn").addEventListener("click", () => {
    const val = document.getElementById("sim-date-input").value;
    if (val) {
      simulatedDateStr = val;
      const d = parseDateStr(val);
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
      document.getElementById("sim-toggle").classList.add("active");
      document.getElementById("sim-label").textContent = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
      renderTodayView();
      renderCalendar();
      state.reminderLast = "";
      runReminder();
    }
    document.getElementById("sim-modal").classList.remove("open");
  });

  document.getElementById("sim-reset-btn").addEventListener("click", () => {
    simulatedDateStr = null;
    const now = getActiveToday();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    document.getElementById("sim-toggle").classList.remove("active");
    document.getElementById("sim-label").textContent = "Hoje";
    renderTodayView();
    renderCalendar();
    document.getElementById("sim-modal").classList.remove("open");
  });

  document.getElementById("sim-modal").addEventListener("click", e => {
    if (e.target.id === "sim-modal") document.getElementById("sim-modal").classList.remove("open");
  });

  document.getElementById("export-ics-btn").addEventListener("click", exportICS);
  document.getElementById("share-wa-btn").addEventListener("click", shareWhatsApp);

  document.getElementById("export-json-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "backup-escala-relato-picpay.json";
    a.click();
    URL.revokeObjectURL(url);
    state.changesSinceBackup = 0;
    state.lastBackup = ddmm(toDateStr(new Date()));
    saveState();
    updateBackupHint();
    showToast("Backup exportado");
  });

  document.getElementById("import-json-input").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed && (parsed.overridesByScale || parsed.overrides)) {
          const lockedScale = state.selectedScale;
          if (parsed.overrides && !parsed.overridesByScale) {
            parsed.overridesByScale = { "1": {}, "2": {}, "3": parsed.overrides };
            delete parsed.overrides;
          }
          state = parsed;
          if (lockedScale) state.selectedScale = lockedScale;
          saveState();
          applyTheme();
          refreshAllViews();
          showToast("Backup restaurado com sucesso");
        }
      } catch (err) {
        showToast("Arquivo inválido");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    const id = getActiveScaleId();
    state.overridesByScale[id] = {};
    saveState();
    refreshAllViews();
    showUndo(`Edições da Escala ${id} limpas`);
  });

  document.getElementById("hours-month").addEventListener("change", e => {
    hoursFilter = e.target.value;
    renderHoursAndStats();
  });
  document.getElementById("export-hours-btn").addEventListener("click", exportHoursSummary);
  document.getElementById("notify-btn").addEventListener("click", toggleReminder);
  document.getElementById("undo-btn").addEventListener("click", runUndo);
  document.addEventListener("visibilitychange", () => {
    if (window.gsap) gsap.globalTimeline.paused(document.hidden);
  });
  document.getElementById("swap-toggle-btn").addEventListener("click", () => {
    document.getElementById("swap-panel").classList.toggle("open");
  });
  document.getElementById("swap-confirm-btn").addEventListener("click", () => performSwap(false));
  document.getElementById("swap-share-btn").addEventListener("click", () => performSwap(true));
  document.getElementById("open-batch-btn").addEventListener("click", openBatchModal);
  document.getElementById("batch-apply-btn").addEventListener("click", applyBatch);
  document.getElementById("batch-clear-btn").addEventListener("click", clearBatch);
  document.getElementById("batch-close-btn").addEventListener("click", () => {
    document.getElementById("batch-modal").classList.remove("open");
  });
  document.getElementById("batch-modal").addEventListener("click", e => {
    if (e.target.id === "batch-modal") document.getElementById("batch-modal").classList.remove("open");
  });
  document.getElementById("batch-start").addEventListener("change", () => {
    const s = document.getElementById("batch-start").value;
    const eEl = document.getElementById("batch-end");
    if (s && (!eEl.value || eEl.value < s)) eEl.value = s;
    updateBatchPreview();
  });
  document.getElementById("batch-end").addEventListener("change", updateBatchPreview);
  document.querySelectorAll("[data-batch-kind]").forEach(btn => {
    btn.addEventListener("click", () => {
      batchKind = btn.dataset.batchKind;
      document.querySelectorAll("[data-batch-kind]").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  const grid = document.getElementById("days-grid");
  grid.addEventListener("touchstart", e => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });
  grid.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 56 && Math.abs(dy) < 48) changeMonth(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.querySelectorAll(".modal-backdrop").forEach(modal => {
    new MutationObserver(() => {
      if (modal.classList.contains("open") && window.gsap) {
        gsap.fromTo(modal.querySelector(".sheet"), { y: 56, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: "power3.out", clearProps: "transform,opacity" });
      }
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  });
}

async function initApp() {
  applyTheme();
  upgradeAppleIcon();
  registerSW();
  playPreloader();
  bindEvents();
  updateReminderUI();

  const params = new URLSearchParams(window.location.search);
  const gestaoParam = params.get("gestao");
  const liberarParam = params.get("liberar");

  if (liberarParam === UNLOCK_URL_KEY) {
    state.selectedScale = null;
    clearScaleLock();
    saveState();
    window.history.replaceState({}, document.title, window.location.pathname);
    setTimeout(() => showToast("Link de liberação validado! Escolha sua nova escala."), 1800);
  } else {
    await restoreScaleShield();
  }

  const now = getActiveToday();
  const todayStr = toDateStr(now);
  if (now >= new Date(2026, 11, 1) && now <= new Date(2027, 11, 31)) {
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
  }
  if (todayStr >= SCALE_START_STR && todayStr <= "2027-12-31") {
    gestaoSelectedDate = todayStr;
    gestaoYear = now.getFullYear();
    gestaoMonth = now.getMonth();
  }

  if (gestaoParam === GESTAO_KEY) {
    setAppMode(true);
  } else {
    setAppMode(false);
    fetchWeather();
  }

  setTimeout(hidePreloader, 1700);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
setTimeout(hidePreloader, 3200);
