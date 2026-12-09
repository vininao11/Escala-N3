/**
 * Escala N3 - PicPay (Equipe de Relato)
 * Escalas Oficiais a partir de 14/12/2026 + Central de Notificações (13h) + Segurança
 */

const STORAGE_KEYS = {
  LOCKED_SCALE: 'escala_n3_locked_scale_v3',
  SCALE_SIG: 'escala_n3_scale_sig_v3',
  NICKNAME: 'escala_n3_analyst_nickname_v3',
  THEME: 'escala_n3_theme_v3',
  RECORDS: 'escala_n3_records_v3',
  NOTIF_CENTER: 'escala_n3_notif_center_v3',
  PIN_HASH: 'escala_n3_pin_hash_v3',
  WEATHER_CACHE: 'escala_n3_weather_cache_v3'
};

// Início oficial de todas as escalas: 14 de Dezembro de 2026
const START_DATE = new Date(2026, 11, 14, 0, 0, 0);

// Horário interno silencioso de disparo (13:00)
const SILENT_NOTIF_HOUR = 13;
const SILENT_NOTIF_MINUTE = 0;

// Tabela exata de transição da Escala 3 (14/12/2026 a 04/01/2027) conforme sistema oficial
const SCALE_3_TRANSITION = {
  '2026-12-14': 'work',
  '2026-12-15': 'work',
  '2026-12-16': 'work',
  '2026-12-17': 'work',
  '2026-12-18': 'off',
  '2026-12-19': 'off',
  '2026-12-20': 'work',
  '2026-12-21': 'work',
  '2026-12-22': 'work',
  '2026-12-23': 'work',
  '2026-12-24': 'work',
  '2026-12-25': 'work',
  '2026-12-26': 'off',
  '2026-12-27': 'off',
  '2026-12-28': 'off',
  '2026-12-29': 'work',
  '2026-12-30': 'work',
  '2026-12-31': 'work',
  '2027-01-01': 'work',
  '2027-01-02': 'work',
  '2027-01-03': 'off',
  '2027-01-04': 'off'
};

// Feriados Nacionais (2026-2027)
const HOLIDAYS = {
  '2026-12-25': 'Natal 🎄',
  '2027-01-01': 'Ano Novo 🎆',
  '2027-02-09': 'Carnaval 🎭',
  '2027-03-26': 'Sexta-feira Santa',
  '2027-04-21': 'Tiradentes',
  '2027-05-01': 'Dia do Trabalho',
  '2027-05-27': 'Corpus Christi',
  '2027-09-07': 'Independência do Brasil',
  '2027-10-12': 'Nossa Sra. Aparecida',
  '2027-11-02': 'Finados',
  '2027-11-15': 'Proclamação da República',
  '2027-11-20': 'Consciência Negra',
  '2027-12-25': 'Natal 🎄'
};

// Datas Especiais da Equipe & Comemorativas (MM-DD)
const SPECIAL_EVENTS = {
  '12-11': {
    emoji: '🎉',
    title: 'Dia da Confraternização!',
    message: 'Hoje é dia de celebrar com a Equipe de Relato! Bora curtir a confra! 🥂🥳'
  },
  '12-24': {
    emoji: '🎅',
    title: 'Véspera de Natal!',
    message: 'Clima natalino no ar! Boas festas para você e sua família! 🎄✨'
  },
  '12-25': {
    emoji: '🎄',
    title: 'Feliz Natal!',
    message: 'Que seu Natal seja repleto de paz, alegria e muita comida boa! 🎁🎅'
  },
  '12-31': {
    emoji: '🥂',
    title: 'Véspera de Ano Novo!',
    message: 'Contagem regressiva para o novo ano! Tudo de melhor na virada! ✨🎆'
  },
  '01-01': {
    emoji: '🎆',
    title: 'Feliz Ano Novo!',
    message: 'Um ciclo incrível começando para a Equipe N3! Sucesso total! 🚀🥂'
  }
};

const state = {
  lockedScale: null,
  nickname: '',
  theme: 'dark',
  currentViewDate: new Date(),
  records: {},
  notifCenter: {
    hoEnabled: true,
    offEnabled: true,
    specialEnabled: true
  },
  pinHash: null,
  isUnlocked: true
};

/* ================= SEGURANÇA & SANITIZAÇÃO ================= */
function sanitizeText(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"'`]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '`': '&#96;'
  }[ch]));
}

function computeScaleSignature(scaleNum) {
  const secret = `PICPAY_N3_RELATO_2026_${scaleNum}_LOCKED`;
  let hash = 0;
  for (let i = 0; i < secret.length; i++) {
    hash = ((hash << 5) - hash) + secret.charCodeAt(i);
    hash |= 0;
  }
  return `SIG_${Math.abs(hash).toString(16).toUpperCase()}`;
}

function hashPin(pin) {
  let h = 2166136261;
  const s = `N3_PIN_${pin}_PICPAY`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16);
}

/* ================= INICIALIZAÇÃO ================= */
document.addEventListener('DOMContentLoaded', () => {
  loadLocalState();
  applyTheme(state.theme);
  registerServiceWorker();
  runPreloader();
  bindEvents();
  setupTouchGestures();
  updateConnectionStatus();
});

function loadLocalState() {
  const savedScale = localStorage.getItem(STORAGE_KEYS.LOCKED_SCALE);
  const savedSig = localStorage.getItem(STORAGE_KEYS.SCALE_SIG);

  if (savedScale && ['1', '2', '3'].includes(savedScale)) {
    const num = Number(savedScale);
    if (!savedSig || savedSig === computeScaleSignature(num)) {
      state.lockedScale = num;
      localStorage.setItem(STORAGE_KEYS.SCALE_SIG, computeScaleSignature(num));
    }
  }

  state.nickname = localStorage.getItem(STORAGE_KEYS.NICKNAME) || '';
  state.theme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  state.pinHash = localStorage.getItem(STORAGE_KEYS.PIN_HASH) || null;
  if (state.pinHash) state.isUnlocked = false;

  try {
    const rawRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECORDS));
    if (rawRecords && typeof rawRecords === 'object') state.records = rawRecords;
  } catch {
    state.records = {};
  }

  try {
    const savedNotif = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIF_CENTER));
    if (savedNotif && typeof savedNotif === 'object') {
      state.notifCenter = {
        hoEnabled: savedNotif.hoEnabled !== false,
        offEnabled: savedNotif.offEnabled !== false,
        specialEnabled: savedNotif.specialEnabled !== false
      };
    }
  } catch {}
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

/* ================= TEMA CLARO / ESCURO ================= */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0A0F0D' : '#F2F6F4');
  }

  const iconSvg = document.getElementById('theme-icon-svg');
  if (iconSvg) {
    if (theme === 'dark') {
      iconSvg.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
    } else {
      iconSvg.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
    }
  }
}

/* ================= PRELOADER GSAP ================= */
function runPreloader() {
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.to('#preloader', {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => {
          document.getElementById('preloader').classList.add('hidden');
          bootAppAfterPreloader();
        }
      });
    }
  });

  tl.from('.preloader-logo', { scale: 0.5, opacity: 0, duration: 0.55, ease: 'back.out(1.7)' })
    .from('.preloader-title', { y: 15, opacity: 0, duration: 0.35 }, '-=0.25')
    .from('.preloader-subtitle', { y: 10, opacity: 0, duration: 0.3 }, '-=0.2')
    .to('.preloader-bar-fill', { width: '100%', duration: 0.85, ease: 'power2.inOut' }, '-=0.2');
}

function bootAppAfterPreloader() {
  if (state.pinHash && !state.isUnlocked) {
    openPinOverlay('unlock');
    return;
  }

  if (!state.lockedScale) {
    const onboarding = document.getElementById('onboarding-screen');
    onboarding.classList.remove('hidden');
    gsap.from('.onboarding-card', { y: 30, opacity: 0, duration: 0.5, ease: 'power3.out' });
  } else {
    launchMainApp();
  }
}

function launchMainApp() {
  document.getElementById('onboarding-screen').classList.add('hidden');
  document.getElementById('pin-lock-overlay').classList.add('hidden');
  const shell = document.getElementById('app-shell');
  shell.classList.remove('hidden');

  document.getElementById('active-scale-pill').textContent = `Escala 0${state.lockedScale}`;
  document.getElementById('settings-locked-scale').textContent = `Escala 0${state.lockedScale} · Fixada`;
  document.getElementById('settings-nickname-input').value = state.nickname;
  document.getElementById('toggle-pin-lock').checked = Boolean(state.pinHash);

  document.getElementById('toggle-notif-ho').checked = state.notifCenter.hoEnabled;
  document.getElementById('toggle-notif-off').checked = state.notifCenter.offEnabled;
  document.getElementById('toggle-notif-special').checked = state.notifCenter.specialEnabled;
  updateNotifBadge();

  renderSpecialBanner();
  renderHomeDashboard();
  renderCalendar();
  renderRecordsList();
  initWeatherModule();
  scheduleSilentNotificationChecker();

  gsap.from('.hero-status-card, .weather-card, .metric-box', {
    y: 16,
    opacity: 0,
    duration: 0.42,
    stagger: 0.05,
    ease: 'power2.out'
  });
}

/* ================= MOTOR MATEMÁTICO EXATO DAS 3 ESCALAS (A PARTIR DE 14/12/2026) ================= */
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getBaseShiftStatus(dateObj, scaleNum) {
  const target = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 0, 0, 0);
  const diffMs = target.getTime() - START_DATE.getTime();
  const diffDays = Math.round(diffMs / 86400000);

  // Antes de 14/12/2026 ainda não há escala ativa
  if (diffDays < 0) {
    return 'pre_scale';
  }

  // Escala 1: 14-18/12 Trabalho (5 dias), 19-20/12 Folga, depois ciclo 6x2 contínuo
  if (scaleNum === 1) {
    const cyclePos = (diffDays + 1) % 8;
    return cyclePos < 6 ? 'work' : 'off';
  }

  // Escala 2: 14-17/12 Trabalho (4 dias), 18-19/12 Folga, depois ciclo 6x2 contínuo
  if (scaleNum === 2) {
    const cyclePos = (diffDays + 2) % 8;
    return cyclePos < 6 ? 'work' : 'off';
  }

  // Escala 3: Transição oficial de Dezembro/Janeiro + ciclo 6x2 contínuo a partir de 03/01/2027
  if (scaleNum === 3) {
    const iso = toISODate(target);
    if (SCALE_3_TRANSITION[iso]) {
      return SCALE_3_TRANSITION[iso];
    }
    // A partir de 03/01/2027 (diffDays === 20): 03 e 04/01 Folga (pos 6 e 7), 05-10/01 Trabalho (pos 0..5)
    const daysSinceJan3 = diffDays - 20;
    const cyclePos = (((daysSinceJan3 + 6) % 8) + 8) % 8;
    return cyclePos < 6 ? 'work' : 'off';
  }

  return 'work';
}

function getEffectiveDayInfo(dateObj) {
  const iso = toISODate(dateObj);
  const baseStatus = getBaseShiftStatus(dateObj, state.lockedScale);
  const record = state.records[iso] || null;
  const holiday = HOLIDAYS[iso] || null;
  const dayOfWeek = dateObj.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  let effectiveStatus = baseStatus;
  if (record) {
    if (record.impact === 'to_off') effectiveStatus = 'off';
    if (record.impact === 'to_work') effectiveStatus = 'work';
  }

  // Regra oficial: Todo dia de trabalho em Final de Semana ou Feriado é Home Office
  const isHomeOffice = effectiveStatus === 'work' && (isWeekend || Boolean(holiday));

  // Elegível automaticamente a 100% se for Feriado ou Folga original convertida em trabalho
  const isDoubleRateEligible = Boolean(holiday) || baseStatus === 'off';

  return {
    iso,
    baseStatus,
    effectiveStatus,
    isHomeOffice,
    isWeekend,
    isDoubleRateEligible,
    record,
    holiday
  };
}

function getGreetingName() {
  return state.nickname ? `, ${state.nickname}` : '';
}

/* ================= BANNER DE DATAS ESPECIAIS ================= */
function renderSpecialBanner() {
  if (!state.notifCenter.specialEnabled) {
    document.getElementById('special-event-banner').classList.add('hidden');
    return;
  }

  const today = new Date();
  const mmdd = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const banner = document.getElementById('special-event-banner');

  if (SPECIAL_EVENTS[mmdd]) {
    const ev = SPECIAL_EVENTS[mmdd];
    banner.innerHTML = `<span style="font-size:1.5rem;">${ev.emoji}</span><div><strong>${ev.title}</strong><br/><span>${ev.message}</span></div>`;
    banner.classList.remove('hidden');
  } else if (mmdd === '12-10') {
    banner.innerHTML = `<span style="font-size:1.5rem;">🥳</span><div><strong>Amanhã tem Confraternização!</strong><br/><span>Prepare o look! Amanhã (11/12) é a confra da Equipe de Relato! 🎉</span></div>`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

/* ================= DASHBOARD HOJE ================= */
function renderHomeDashboard() {
  const today = new Date();
  const info = getEffectiveDayInfo(today);
  const nameSuffix = getGreetingName();

  const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  document.getElementById('today-full-date').textContent = dateFormatter.format(today);

  const card = document.getElementById('today-status-card');
  const tag = document.getElementById('today-shift-tag');
  const hoBadge = document.getElementById('today-ho-badge');
  const headline = document.getElementById('today-headline');
  const subtext = document.getElementById('today-subtext');

  card.classList.remove('is-off', 'is-pre');

  if (info.effectiveStatus === 'pre_scale') {
    card.classList.add('is-pre');
    hoBadge.classList.add('hidden');
    tag.textContent = 'PRÉ-ESCALA';
    headline.textContent = `Olá${nameSuffix}!`;
    subtext.textContent = `Sua Escala ${state.lockedScale} inicia oficialmente em 14/12/2026.`;
  } else if (info.effectiveStatus === 'off') {
    card.classList.add('is-off');
    hoBadge.classList.add('hidden');
    tag.textContent = 'FOLGA';
    headline.textContent = `Dia de folga${nameSuffix}`;
    subtext.textContent = info.holiday
      ? `Feriado (${info.holiday}) · Dia de descanso.`
      : 'Turno livre conforme escala vigente.';
  } else {
    tag.textContent = 'TRABALHO';
    if (info.isHomeOffice) {
      hoBadge.classList.remove('hidden');
      headline.textContent = `Turno remoto${nameSuffix}`;
      subtext.textContent = info.holiday
        ? `Feriado (${info.holiday}) · Operação em Home Office`
        : 'Fim de semana · Operação em Home Office';
    } else {
      hoBadge.classList.add('hidden');
      headline.textContent = `Turno presencial${nameSuffix}`;
      subtext.textContent = 'PicPay · Equipe de Relato (N3)';
    }
  }

  // 1. Contagem regressiva para a próxima folga
  let daysUntilOff = 0;
  let nextOffDate = null;
  for (let i = 1; i <= 20; i++) {
    const probe = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (getEffectiveDayInfo(probe).effectiveStatus === 'off') {
      daysUntilOff = i;
      nextOffDate = probe;
      break;
    }
  }

  if (info.effectiveStatus === 'off') {
    document.getElementById('next-off-countdown').textContent = 'Hoje';
  } else if (nextOffDate) {
    const shortDate = nextOffDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    document.getElementById('next-off-countdown').textContent =
      daysUntilOff === 1 ? `Amanhã (${shortDate})` : `Em ${daysUntilOff} dias (${shortDate})`;
  }

  // 2. Contagem regressiva para o próximo Fim de Semana Completo Livre (Sáb + Dom de folga)
  let nextFullWeekendText = 'Calculando...';
  for (let i = 0; i <= 75; i++) {
    const probeSat = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (probeSat.getDay() === 6) {
      const probeSun = new Date(probeSat.getFullYear(), probeSat.getMonth(), probeSat.getDate() + 1);
      if (
        getEffectiveDayInfo(probeSat).effectiveStatus === 'off' &&
        getEffectiveDayInfo(probeSun).effectiveStatus === 'off'
      ) {
        const satStr = probeSat.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        const sunStr = probeSun.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        nextFullWeekendText = i === 0 ? `Este FDS (${satStr} e ${sunStr})` : `${satStr} e ${sunStr}`;
        break;
      }
    }
  }
  document.getElementById('next-weekend-countdown').textContent = nextFullWeekendText;

  updateMonthlyMetrics(today.getFullYear(), today.getMonth());
}

function updateMonthlyMetrics(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let workCount = 0;
  let offCount = 0;
  let convertedBalance = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const info = getEffectiveDayInfo(date);
    if (info.effectiveStatus === 'work') workCount++;
    else if (info.effectiveStatus === 'off') offCount++;

    if (info.record && (info.record.type === 'HE' || info.record.type === 'BH')) {
      const hrs = Number(info.record.hours || 0);
      convertedBalance += info.record.is100 ? hrs * 2 : hrs;
    }
  }

  document.getElementById('metric-work-days').textContent = workCount;
  document.getElementById('metric-off-days').textContent = offCount;
  document.getElementById('metric-extra-balance').textContent = `${convertedBalance}h`;
}

/* ================= CALENDÁRIO ================= */
function renderCalendar() {
  const year = state.currentViewDate.getFullYear();
  const month = state.currentViewDate.getMonth();

  const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(state.currentViewDate);
  document.getElementById('calendar-month-label').textContent =
    monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const grid = document.getElementById('calendar-days-grid');
  grid.innerHTML = '';

  const firstWeekday = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const todayIso = toISODate(new Date());

  for (let i = 0; i < firstWeekday; i++) {
    const empty = document.createElement('div');
    empty.className = 'day-cell empty';
    grid.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(year, month, day);
    const info = getEffectiveDayInfo(dateObj);

    const cell = document.createElement('div');
    cell.className = `day-cell ${info.effectiveStatus}`;
    if (info.iso === todayIso) cell.classList.add('today');
    if (info.holiday) cell.classList.add('holiday');

    const numSpan = document.createElement('span');
    numSpan.textContent = day;
    cell.appendChild(numSpan);

    if (info.isHomeOffice && !info.record) {
      const hoSpan = document.createElement('span');
      hoSpan.className = 'day-ho-icon';
      hoSpan.textContent = '🏠';
      cell.appendChild(hoSpan);
    }

    if (info.record) {
      const badge = document.createElement('span');
      badge.className = 'day-note-badge';
      badge.textContent = info.record.is100 ? `${info.record.type} 100%` : info.record.type;
      cell.appendChild(badge);
    }

    cell.addEventListener('click', () => openDayModal(dateObj, info));
    grid.appendChild(cell);
  }

  gsap.fromTo('.day-cell:not(.empty)',
    { scale: 0.88, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.25, stagger: 0.01, ease: 'power2.out' }
  );
}

/* ================= GESTOS TOUCH NATIVOS (SWIPE) ================= */
function setupTouchGestures() {
  const swipeArea = document.getElementById('calendar-swipe-area');
  let touchStartX = 0;
  let touchStartY = 0;

  swipeArea.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  swipeArea.addEventListener('touchend', (e) => {
    const diffX = e.changedTouches[0].screenX - touchStartX;
    const diffY = e.changedTouches[0].screenY - touchStartY;

    if (Math.abs(diffX) > 48 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < 0) {
        state.currentViewDate = new Date(state.currentViewDate.getFullYear(), state.currentViewDate.getMonth() + 1, 1);
      } else {
        state.currentViewDate = new Date(state.currentViewDate.getFullYear(), state.currentViewDate.getMonth() - 1, 1);
      }
      renderCalendar();
    }
  }, { passive: true });
}

/* ================= CENTRAL DE NOTIFICAÇÕES (DISPARO SILENCIOSO ÀS 13H) ================= */
function updateNotifBadge() {
  const dot = document.getElementById('notif-badge-dot');
  const anyActive = state.notifCenter.hoEnabled || state.notifCenter.offEnabled || state.notifCenter.specialEnabled;
  if (anyActive) dot.classList.remove('hidden');
  else dot.classList.add('hidden');
}

function openNotifCenterModal() {
  renderNotifCenterFeed();
  const modal = document.getElementById('notif-center-modal');
  modal.classList.remove('hidden');
  gsap.fromTo('#notif-center-sheet', { y: '100%' }, { y: '0%', duration: 0.32, ease: 'power3.out' });
}

function closeNotifCenterModal() {
  gsap.to('#notif-center-sheet', {
    y: '100%',
    duration: 0.22,
    ease: 'power2.in',
    onComplete: () => document.getElementById('notif-center-modal').classList.add('hidden')
  });
}

function renderNotifCenterFeed() {
  const feed = document.getElementById('notif-center-feed');
  const today = new Date();
  const items = [];

  for (let i = 0; i <= 14; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const info = getEffectiveDayInfo(d);
    const mmdd = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dateStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    if (state.notifCenter.specialEnabled && SPECIAL_EVENTS[mmdd]) {
      items.push({
        title: `${SPECIAL_EVENTS[mmdd].emoji} ${dateStr} • ${SPECIAL_EVENTS[mmdd].title}`,
        body: SPECIAL_EVENTS[mmdd].message
      });
    } else if (state.notifCenter.offEnabled && info.effectiveStatus === 'off') {
      items.push({
        title: `🌴 ${dateStr} • Dia de Folga`,
        body: 'Dia livre programado na sua escala para descansar!'
      });
    } else if (state.notifCenter.hoEnabled && info.isHomeOffice) {
      items.push({
        title: `🏠 ${dateStr} • Turno em Home Office`,
        body: info.holiday ? `Operação remota (${info.holiday})` : 'Operação remota de fim de semana'
      });
    }
  }

  if (items.length === 0) {
    feed.innerHTML = `<p class="settings-desc" style="text-align:center;padding:14px 0;">Ative ao menos uma categoria acima para acompanhar seus avisos.</p>`;
    return;
  }

  feed.innerHTML = items.slice(0, 6).map((item) => `
    <div class="notif-feed-item">
      <strong>${sanitizeText(item.title)}</strong>
      <span>${sanitizeText(item.body)}</span>
    </div>
  `).join('');
}

async function requestBrowserNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}

function buildTargetedNotification(tomorrowDate) {
  const name = state.nickname || 'Analista';
  const mmdd = `${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;
  const info = getEffectiveDayInfo(tomorrowDate);

  // Datas especiais (Confraternização 11/12, Natal, Ano Novo)
  if (state.notifCenter.specialEnabled && SPECIAL_EVENTS[mmdd]) {
    const ev = SPECIAL_EVENTS[mmdd];
    return {
      title: `${ev.emoji} Amanhã: ${ev.title}`,
      body: `E aí, ${name}! ${ev.message}`
    };
  }

  // Apenas dia de Folga
  if (state.notifCenter.offEnabled && info.effectiveStatus === 'off') {
    return {
      title: '🌴 Amanhã é sua FOLGA!',
      body: `Boa tarde, ${name}! Amanhã você está de folga na Equipe de Relato. Aproveite para descansar! 😎🎉`
    };
  }

  // Apenas dia de Home Office
  if (state.notifCenter.hoEnabled && info.isHomeOffice) {
    return {
      title: '🏠 Amanhã tem Home Office!',
      body: `Fala, ${name}! Amanhã seu turno será em Home Office (${info.holiday || 'Fim de semana'}). Bom trabalho de casa! 💻☕`
    };
  }

  // Dias presenciais comuns não geram notificação
  return null;
}

function scheduleSilentNotificationChecker() {
  setInterval(() => {
    if (!state.lockedScale) return;
    const anyEnabled = state.notifCenter.hoEnabled || state.notifCenter.offEnabled || state.notifCenter.specialEnabled;
    if (!anyEnabled) return;

    const now = new Date();
    if (now.getHours() === SILENT_NOTIF_HOUR && now.getMinutes() === SILENT_NOTIF_MINUTE) {
      const todayKey = `notif_13h_sent_${toISODate(now)}`;
      if (!sessionStorage.getItem(todayKey)) {
        sessionStorage.setItem(todayKey, '1');
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const payload = buildTargetedNotification(tomorrow);

        if (payload) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(payload.title, { body: payload.body });
          } else {
            showToast(`${payload.title} ${payload.body}`);
          }
        }
      }
    }
  }, 30000);
}

/* ================= COMPARTILHAR NO WHATSAPP ================= */
function openWhatsAppModal() {
  const modal = document.getElementById('whatsapp-modal');
  modal.classList.remove('hidden');
  gsap.fromTo('#whatsapp-modal .modal-sheet', { y: '100%' }, { y: '0%', duration: 0.32, ease: 'power3.out' });
}

function closeWhatsAppModal() {
  gsap.to('#whatsapp-modal .modal-sheet', {
    y: '100%',
    duration: 0.22,
    ease: 'power2.in',
    onComplete: () => document.getElementById('whatsapp-modal').classList.add('hidden')
  });
}

function executeWhatsAppShare(mode) {
  closeWhatsAppModal();
  const analystLabel = state.nickname ? `${state.nickname} (Escala ${state.lockedScale})` : `Escala ${state.lockedScale}`;
  let lines = [];

  if (mode === 'week_schedule') {
    const today = new Date();
    lines = [
      `📅 *Minha Semana | PicPay - Equipe de Relato*`,
      `👤 *Analista:* ${analystLabel}`,
      ``
    ];

    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const info = getEffectiveDayInfo(d);
      const dayStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      const weekStr = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');

      let statusLabel = '🏢 Presencial';
      if (info.effectiveStatus === 'pre_scale') statusLabel = '⏳ Pré-escala';
      else if (info.effectiveStatus === 'off') statusLabel = '🌴 Folga';
      else if (info.isHomeOffice) statusLabel = '🏠 Home Office';

      lines.push(`• *${dayStr}* (${weekStr}): ${statusLabel}`);
    }
  } else {
    const year = state.currentViewDate.getFullYear();
    const month = state.currentViewDate.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(state.currentViewDate);

    const offDaysList = [];
    const hoDaysList = [];
    let monthExtraConverted = 0;

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      const info = getEffectiveDayInfo(date);
      const weekDay = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      const dayStr = String(d).padStart(2, '0');
      const monthStr = String(month + 1).padStart(2, '0');

      if (info.effectiveStatus === 'off') {
        offDaysList.push(`• *${dayStr}/${monthStr}* (${weekDay})`);
      } else if (info.isHomeOffice) {
        hoDaysList.push(`• *${dayStr}/${monthStr}* (${weekDay})${info.holiday ? ' - Feriado' : ''}`);
      }

      if (info.record && (info.record.type === 'HE' || info.record.type === 'BH')) {
        const h = Number(info.record.hours || 0);
        monthExtraConverted += info.record.is100 ? h * 2 : h;
      }
    }

    lines = [
      `📅 *Escala N3 | PicPay - Equipe de Relato*`,
      `👤 *Analista:* ${analystLabel} — ${monthLabel.toUpperCase()}`,
      ``,
      `🌴 *Minhas Folgas (${offDaysList.length} dias):*`,
      ...offDaysList
    ];

    if (mode === 'full_month') {
      lines.push(
        ``,
        `🏠 *Dias de Home Office (${hoDaysList.length} dias):*`,
        ...(hoDaysList.length ? hoDaysList : ['• Nenhum dia de HO neste mês']),
        ``,
        `⏱️ *Saldo de Extras Convertido:* ${monthExtraConverted}h`
      );
    }
  }

  lines.push(``, `_Enviado pelo App Escala N3_`);
  const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank');
}

/* ================= APONTAMENTOS & CALCULADORA 50% / 100% ================= */
function openDayModal(dateObj, info) {
  const modal = document.getElementById('day-modal');
  const formatted = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  document.getElementById('modal-date-title').textContent = formatted;
  document.getElementById('record-date-iso').value = info.iso;

  const badge = document.getElementById('modal-shift-badge');
  if (info.effectiveStatus === 'pre_scale') {
    badge.textContent = 'Pré-escala';
    badge.style.color = '#94A3B8';
  } else {
    badge.textContent = info.effectiveStatus === 'off' ? 'Folga' : 'Trabalho';
    badge.style.color = info.effectiveStatus === 'off' ? '#FF4D8D' : '#21E682';
  }

  const hoBadge = document.getElementById('modal-ho-badge');
  if (info.isHomeOffice) hoBadge.classList.remove('hidden');
  else hoBadge.classList.add('hidden');

  const delBtn = document.getElementById('delete-record-btn');
  const is100Checkbox = document.getElementById('record-is-100');

  if (info.record) {
    const radio = document.querySelector(`input[name="recordType"][value="${info.record.type}"]`);
    if (radio) radio.checked = true;
    document.getElementById('record-hours').value = info.record.hours || '';
    document.getElementById('record-impact').value = info.record.impact || 'none';
    document.getElementById('record-note').value = info.record.note || '';
    is100Checkbox.checked = Boolean(info.record.is100);
    delBtn.classList.remove('hidden');
  } else {
    document.querySelector('input[name="recordType"][value="HE"]').checked = true;
    document.getElementById('record-hours').value = '';
    document.getElementById('record-impact').value = 'none';
    document.getElementById('record-note').value = '';
    is100Checkbox.checked = info.isDoubleRateEligible;
    delBtn.classList.add('hidden');
  }

  modal.classList.remove('hidden');
  gsap.fromTo('#day-modal-sheet', { y: '100%' }, { y: '0%', duration: 0.32, ease: 'power3.out' });
}

function closeDayModal() {
  gsap.to('#day-modal-sheet', {
    y: '100%',
    duration: 0.22,
    ease: 'power2.in',
    onComplete: () => document.getElementById('day-modal').classList.add('hidden')
  });
}

function saveDayRecord(e) {
  e.preventDefault();
  const iso = document.getElementById('record-date-iso').value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;

  const type = document.querySelector('input[name="recordType"]:checked').value;
  const hours = Math.min(24, Math.max(0, parseFloat(document.getElementById('record-hours').value) || 0));
  const impact = document.getElementById('record-impact').value;
  const is100 = document.getElementById('record-is-100').checked;
  const note = document.getElementById('record-note').value.trim().slice(0, 80);

  state.records[iso] = { type, hours, impact, is100, note };
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(state.records));

  closeDayModal();
  renderCalendar();
  renderHomeDashboard();
  renderRecordsList();
  showToast('Registro salvo com sucesso!');
}

function deleteDayRecord() {
  const iso = document.getElementById('record-date-iso').value;
  delete state.records[iso];
  localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(state.records));

  closeDayModal();
  renderCalendar();
  renderHomeDashboard();
  renderRecordsList();
  showToast('Registro removido.');
}

function renderRecordsList() {
  const container = document.getElementById('records-list-container');
  const entries = Object.entries(state.records).sort((a, b) => b[0].localeCompare(a[0]));

  let heTotal = 0;
  let bhTotal = 0;
  let compTotal = 0;
  let medTotal = 0;
  let hours50 = 0;
  let hours100 = 0;

  entries.forEach(([, rec]) => {
    const h = Number(rec.hours || 0);
    if (rec.type === 'HE') heTotal += h;
    if (rec.type === 'BH') bhTotal += h;
    if (rec.type === 'COMP') compTotal++;
    if (rec.type === 'ATESTADO') medTotal++;

    if (rec.type === 'HE' || rec.type === 'BH') {
      if (rec.is100) hours100 += h;
      else hours50 += h;
    }
  });

  const convertedTotal = hours50 + hours100 * 2;

  document.getElementById('total-converted-hours').textContent = `${convertedTotal}h`;
  document.getElementById('breakdown-50').textContent = `50%: ${hours50}h`;
  document.getElementById('breakdown-100').textContent = `100%: ${hours100}h (=${hours100 * 2}h)`;

  document.getElementById('total-he-count').textContent = `${heTotal}h`;
  document.getElementById('total-bh-count').textContent = `${bhTotal}h`;
  document.getElementById('total-comp-count').textContent = compTotal;
  document.getElementById('total-med-count').textContent = medTotal;

  if (entries.length === 0) {
    container.innerHTML = `<p class="settings-desc" style="text-align:center;padding:24px 0;">Nenhum apontamento registrado ainda. Toque em qualquer dia no calendário para anotar.</p>`;
    return;
  }

  const typeNames = {
    HE: 'Hora Extra',
    BH: 'Banco de Horas',
    COMP: 'Compensação',
    ATESTADO: 'Atestado Médico',
    TROCA: 'Troca / Ajuste'
  };

  container.innerHTML = entries.map(([iso, rec]) => {
    const [y, m, d] = iso.split('-');
    const hrsLabel = rec.hours ? ` • ${rec.hours}h` : '';
    const badge100 = rec.is100 && (rec.type === 'HE' || rec.type === 'BH')
      ? `<span class="badge-100">100%</span>`
      : '';
    const safeNote = sanitizeText(rec.note || 'Sem observação');
    return `
      <div class="record-item-card" onclick="openModalByIso('${sanitizeText(iso)}')">
        <div>
          <span class="record-item-type">${typeNames[rec.type] || sanitizeText(rec.type)}${hrsLabel}${badge100}</span>
          <div class="record-item-date">${d}/${m}/${y}</div>
          <div class="record-item-note">${safeNote}</div>
        </div>
        <span style="color:var(--text-muted);font-size:1.2rem;">›</span>
      </div>
    `;
  }).join('');
}

window.openModalByIso = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
  const [y, m, d] = iso.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  openDayModal(dateObj, getEffectiveDayInfo(dateObj));
};

/* ================= PIN LOCK (CAMADA DE SEGURANÇA) ================= */
let pinMode = 'unlock';

function openPinOverlay(mode) {
  pinMode = mode;
  const overlay = document.getElementById('pin-lock-overlay');
  const title = document.getElementById('pin-modal-title');
  const desc = document.getElementById('pin-modal-desc');
  const input = document.getElementById('pin-code-input');

  input.value = '';
  if (mode === 'setup') {
    title.textContent = 'Criar PIN de Segurança';
    desc.textContent = 'Escolha uma senha numérica de 4 dígitos para proteger seus registros.';
  } else {
    title.textContent = 'App Bloqueado';
    desc.textContent = 'Digite seu PIN de 4 dígitos para liberar o Escala N3.';
  }
  overlay.classList.remove('hidden');
}

/* ================= CLIMA EM TEMPO REAL + GEOLOCALIZAÇÃO EXATA ================= */
const STATE_UF_MAP = {
  'Acre': 'AC', 'Alagoas': 'AL', 'Amapá': 'AP', 'Amazonas': 'AM', 'Bahia': 'BA',
  'Ceará': 'CE', 'Distrito Federal': 'DF', 'Espírito Santo': 'ES', 'Goiás': 'GO',
  'Maranhão': 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG',
  'Pará': 'PA', 'Paraíba': 'PB', 'Paraná': 'PR', 'Pernambuco': 'PE', 'Piauí': 'PI',
  'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS',
  'Rondônia': 'RO', 'Roraima': 'RR', 'Santa Catarina': 'SC', 'São Paulo': 'SP',
  'Sergipe': 'SE', 'Tocantins': 'TO'
};

async function resolveCityName(lat, lon) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`
    );
    if (!res.ok) throw new Error('Reverse geocode error');
    const geo = await res.json();
    const city = geo.city || geo.locality || geo.principalSubdivision;
    const rawState = geo.principalSubdivision || '';
    const uf = STATE_UF_MAP[rawState] || (geo.principalSubdivisionCode ? geo.principalSubdivisionCode.split('-').pop() : '');
    const neighborhood = geo.locality && geo.city && geo.locality !== geo.city ? geo.locality : '';

    if (city && uf) {
      return neighborhood ? `${neighborhood} • ${city}, ${uf}` : `${city}, ${uf}`;
    }
    if (city) return city;
  } catch {
    // Fallback silencioso caso a API de nome de cidade falhe
  }
  return 'Localização GPS Atual';
}

function initWeatherModule() {
  const cityBtn = document.getElementById('weather-city');
  if (cityBtn && !cityBtn.dataset.bound) {
    cityBtn.dataset.bound = 'true';
    cityBtn.addEventListener('click', () => requestExactLocationWeather(true));
  }
  requestExactLocationWeather(false);
}

function requestExactLocationWeather(isManualRefresh = false) {
  const fallbackLat = -23.5269;
  const fallbackLon = -46.7289;
  const fallbackCity = 'São Paulo, SP (Padrão)';
  const cityEl = document.getElementById('weather-city');

  if (cityEl) {
    cityEl.textContent = isManualRefresh ? 'Atualizando GPS...' : 'Localizando...';
  }

  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolvedName = await resolveCityName(latitude, longitude);
        fetchWeather(latitude, longitude, `${resolvedName}`);
      },
      () => {
        // Caso o usuário negue permissão ou o GPS falhe, usa o último cache válido ou fallback
        const cached = JSON.parse(localStorage.getItem(STORAGE_KEYS.WEATHER_CACHE) || 'null');
        if (cached && cached.lat && cached.lon) {
          fetchWeather(cached.lat, cached.lon, cached.cityLabel);
        } else {
          fetchWeather(fallbackLat, fallbackLon, fallbackCity);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: isManualRefresh ? 0 : 300000
      }
    );
  } else {
    fetchWeather(fallbackLat, fallbackLon, fallbackCity);
  }
}

async function fetchWeather(lat, lon, cityLabel) {
  const cityEl = document.getElementById('weather-city');
  if (cityEl) cityEl.textContent = cityLabel;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=America%2FSao_Paulo&forecast_days=2`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    localStorage.setItem(STORAGE_KEYS.WEATHER_CACHE, JSON.stringify({ data, cityLabel, lat, lon }));
    applyWeatherUI(data);
  } catch {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEYS.WEATHER_CACHE) || 'null');
    if (cached) {
      if (cityEl) cityEl.textContent = `${cached.cityLabel} (Offline)`;
      applyWeatherUI(cached.data);
    }
  }
}

function interpretWeatherCode(code) {
  if (code === 0) return { label: 'Céu Limpo', type: 'sun' };
  if ([1, 2, 3].includes(code)) return { label: 'Parcialmente Nublado', type: 'partly' };
  if ([45, 48].includes(code)) return { label: 'Neblina', type: 'cloud' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: 'Chuva', type: 'rain' };
  if ([95, 96, 99].includes(code)) return { label: 'Tempestade', type: 'storm' };
  return { label: 'Nublado', type: 'cloud' };
}

function applyWeatherUI(data) {
  const todayInfo = interpretWeatherCode(data.current.weather_code);
  document.getElementById('weather-temp-today').textContent = `${Math.round(data.current.temperature_2m)}°`;
  document.getElementById('weather-desc-today').textContent = todayInfo.label;
  document.getElementById('weather-minmax-today').textContent =
    `Mín ${Math.round(data.daily.temperature_2m_min[0])}° · Máx ${Math.round(data.daily.temperature_2m_max[0])}°`;
  renderAnimatedWeatherSVG('weather-anim-today', todayInfo.type);

  const tomorrowInfo = interpretWeatherCode(data.daily.weather_code[1]);
  const avgTomorrow = Math.round((data.daily.temperature_2m_max[1] + data.daily.temperature_2m_min[1]) / 2);
  document.getElementById('weather-temp-tomorrow').textContent = `${avgTomorrow}°`;
  document.getElementById('weather-desc-tomorrow').textContent = tomorrowInfo.label;
  document.getElementById('weather-minmax-tomorrow').textContent =
    `Mín ${Math.round(data.daily.temperature_2m_min[1])}° · Máx ${Math.round(data.daily.temperature_2m_max[1])}°`;
  renderAnimatedWeatherSVG('weather-anim-tomorrow', tomorrowInfo.type);
}

function renderAnimatedWeatherSVG(containerId, type) {
  const el = document.getElementById(containerId);
  if (!el) return;

  if (type === 'sun') {
    el.innerHTML = `
      <svg width="54" height="54" viewBox="0 0 64 64">
        <g class="gsap-sun-rays" style="transform-origin:32px 32px;">
          <circle cx="32" cy="32" r="14" fill="#FFB800"/>
          <path d="M32 6v6M32 52v6M6 32h6M52 32h6M13.6 13.6l4.2 4.2M46.2 46.2l4.2 4.2M13.6 50.4l4.2-4.2M46.2 17.8l4.2-4.2" stroke="#FFB800" stroke-width="3.5" stroke-linecap="round"/>
        </g>
      </svg>`;
    gsap.to(`#${containerId} .gsap-sun-rays`, { rotation: 360, duration: 14, repeat: -1, ease: 'none' });
  } else if (type === 'partly') {
    el.innerHTML = `
      <svg width="54" height="54" viewBox="0 0 64 64">
        <circle class="gsap-sun-pulse" cx="24" cy="24" r="11" fill="#FFB800"/>
        <path class="gsap-cloud-float" d="M22 46h24a10 10 0 0 0 1-19.9A13 13 0 0 0 22 28a9 9 0 0 0 0 18z" fill="#C7DCD2"/>
      </svg>`;
    gsap.to(`#${containerId} .gsap-cloud-float`, { x: 4, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(`#${containerId} .gsap-sun-pulse`, { scale: 1.08, transformOrigin: '24px 24px', duration: 1.8, yoyo: true, repeat: -1 });
  } else if (type === 'rain' || type === 'storm') {
    el.innerHTML = `
      <svg width="54" height="54" viewBox="0 0 64 64">
        <path d="M18 38h28a10 10 0 0 0 1-19.9A13 13 0 0 0 22 20a9 9 0 0 0-4 18z" fill="#8EA69B"/>
        <line class="gsap-drop" x1="24" y1="42" x2="21" y2="52" stroke="#00B8D4" stroke-width="3" stroke-linecap="round"/>
        <line class="gsap-drop" x1="34" y1="42" x2="31" y2="52" stroke="#00B8D4" stroke-width="3" stroke-linecap="round"/>
        <line class="gsap-drop" x1="44" y1="42" x2="41" y2="52" stroke="#00B8D4" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    gsap.fromTo(`#${containerId} .gsap-drop`,
      { y: -3, opacity: 0 },
      { y: 6, opacity: 1, duration: 0.75, stagger: 0.18, repeat: -1, ease: 'power1.in' }
    );
  } else {
    el.innerHTML = `
      <svg width="54" height="54" viewBox="0 0 64 64">
        <path class="gsap-cloud-float" d="M18 42h28a10 10 0 0 0 1-19.9A13 13 0 0 0 22 24a9 9 0 0 0-4 18z" fill="#A5BDB2"/>
      </svg>`;
    gsap.to(`#${containerId} .gsap-cloud-float`, { x: 5, duration: 2.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
}

/* ================= EVENTOS & NAVEGAÇÃO ================= */
function bindEvents() {
  // Tema Claro / Escuro
  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(nextTheme === 'dark' ? 'Tema escuro ativado' : 'Tema claro ativado');
  });

  // Central de Notificações
  document.getElementById('open-notif-center-btn').addEventListener('click', openNotifCenterModal);
  document.getElementById('close-notif-center-btn').addEventListener('click', closeNotifCenterModal);

  const saveNotifPrefs = () => {
    state.notifCenter.hoEnabled = document.getElementById('toggle-notif-ho').checked;
    state.notifCenter.offEnabled = document.getElementById('toggle-notif-off').checked;
    state.notifCenter.specialEnabled = document.getElementById('toggle-notif-special').checked;
    localStorage.setItem(STORAGE_KEYS.NOTIF_CENTER, JSON.stringify(state.notifCenter));
    updateNotifBadge();
    renderSpecialBanner();
    renderNotifCenterFeed();
    requestBrowserNotificationPermission();
    showToast('Preferências de notificação salvas!');
  };

  document.getElementById('toggle-notif-ho').addEventListener('change', saveNotifPrefs);
  document.getElementById('toggle-notif-off').addEventListener('change', saveNotifPrefs);
  document.getElementById('toggle-notif-special').addEventListener('change', saveNotifPrefs);

  // PIN Security
  document.getElementById('toggle-pin-lock').addEventListener('change', (e) => {
    if (e.target.checked) {
      openPinOverlay('setup');
    } else {
      state.pinHash = null;
      localStorage.removeItem(STORAGE_KEYS.PIN_HASH);
      showToast('Bloqueio por PIN desativado.');
    }
  });

  document.getElementById('submit-pin-btn').addEventListener('click', () => {
    const val = document.getElementById('pin-code-input').value.trim();
    if (!/^\d{4}$/.test(val)) {
      showToast('Digite exatamente 4 números.');
      return;
    }

    if (pinMode === 'setup') {
      state.pinHash = hashPin(val);
      localStorage.setItem(STORAGE_KEYS.PIN_HASH, state.pinHash);
      document.getElementById('pin-lock-overlay').classList.add('hidden');
      showToast('PIN de segurança ativado');
    } else {
      if (hashPin(val) === state.pinHash) {
        state.isUnlocked = true;
        document.getElementById('pin-lock-overlay').classList.add('hidden');
        bootAppAfterPreloader();
      } else {
        showToast('PIN incorreto. Tente novamente.');
      }
    }
  });

  // Seleção de Escala no Onboarding
  let tempSelectedScale = null;
  const confirmBtn = document.getElementById('confirm-scale-btn');

  document.querySelectorAll('.scale-option-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.scale-option-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      tempSelectedScale = Number(card.dataset.scale);
      confirmBtn.disabled = false;
    });
  });

  confirmBtn.addEventListener('click', () => {
    if (!tempSelectedScale) return;
    const nick = document.getElementById('onboarding-nickname').value.trim().slice(0, 25);
    if (nick) {
      state.nickname = nick;
      localStorage.setItem(STORAGE_KEYS.NICKNAME, nick);
    }
    state.lockedScale = tempSelectedScale;
    localStorage.setItem(STORAGE_KEYS.LOCKED_SCALE, String(tempSelectedScale));
    localStorage.setItem(STORAGE_KEYS.SCALE_SIG, computeScaleSignature(tempSelectedScale));
    launchMainApp();
  });

  // Salvar apelido na aba Ajustes
  document.getElementById('save-nickname-btn').addEventListener('click', () => {
    const val = document.getElementById('settings-nickname-input').value.trim().slice(0, 25);
    state.nickname = val;
    localStorage.setItem(STORAGE_KEYS.NICKNAME, val);
    renderHomeDashboard();
    showToast(val ? `Identificação salva: ${val}` : 'Apelido removido.');
  });

  // Navegação por Abas
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.add('hidden'));
      const activePanel = document.getElementById(targetId);
      activePanel.classList.remove('hidden');

      gsap.fromTo(activePanel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' });
    });
  });

  // Controles do Calendário
  document.getElementById('prev-month-btn').addEventListener('click', () => {
    state.currentViewDate = new Date(state.currentViewDate.getFullYear(), state.currentViewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  document.getElementById('next-month-btn').addEventListener('click', () => {
    state.currentViewDate = new Date(state.currentViewDate.getFullYear(), state.currentViewDate.getMonth() + 1, 1);
    renderCalendar();
  });

  document.getElementById('go-today-btn').addEventListener('click', () => {
    state.currentViewDate = new Date();
    renderCalendar();
  });

  // Modal WhatsApp
  document.getElementById('open-whatsapp-options-btn').addEventListener('click', openWhatsAppModal);
  document.getElementById('close-wa-modal-btn').addEventListener('click', closeWhatsAppModal);
  document.querySelectorAll('.wa-option-card').forEach((btn) => {
    btn.addEventListener('click', () => executeWhatsAppShare(btn.dataset.waMode));
  });

  // Modal de Apontamento
  document.getElementById('close-modal-btn').addEventListener('click', closeDayModal);
  document.getElementById('day-record-form').addEventListener('submit', saveDayRecord);
  document.getElementById('delete-record-btn').addEventListener('click', deleteDayRecord);

  document.getElementById('add-record-shortcut').addEventListener('click', () => {
    const today = new Date();
    openDayModal(today, getEffectiveDayInfo(today));
  });

  // Backup JSON com validação de Schema
  document.getElementById('export-backup-btn').addEventListener('click', () => {
    const payload = {
      app: 'EscalaN3-PicPay',
      exportedAt: new Date().toISOString(),
      records: state.records
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `backup-escala-n3-${toISODate(new Date())}.json`;
    a.click();
  });

  document.getElementById('import-backup-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const sourceRecords = parsed.records && typeof parsed.records === 'object' ? parsed.records : parsed;
        const validTypes = ['HE', 'BH', 'COMP', 'ATESTADO', 'TROCA'];
        let importedCount = 0;

        Object.entries(sourceRecords).forEach(([iso, rec]) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && rec && validTypes.includes(rec.type)) {
            state.records[iso] = {
              type: rec.type,
              hours: Math.min(24, Math.max(0, Number(rec.hours) || 0)),
              impact: ['none', 'to_off', 'to_work'].includes(rec.impact) ? rec.impact : 'none',
              is100: Boolean(rec.is100),
              note: String(rec.note || '').slice(0, 80)
            };
            importedCount++;
          }
        });

        if (importedCount === 0) throw new Error('Empty');
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(state.records));
        renderCalendar();
        renderHomeDashboard();
        renderRecordsList();
        showToast(`${importedCount} registro(s) restaurado(s)!`);
      } catch {
        showToast('Arquivo de backup inválido.');
      }
    };
    reader.readAsText(file);
  });

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
}

function updateConnectionStatus() {
  const dot = document.getElementById('offline-indicator');
  if (navigator.onLine) {
    dot.classList.remove('offline');
    dot.classList.add('online');
  } else {
    dot.classList.remove('online');
    dot.classList.add('offline');
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  gsap.fromTo(toast, { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 });

  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    gsap.to(toast, {
      opacity: 0,
      y: -10,
      duration: 0.25,
      onComplete: () => toast.classList.add('hidden')
    });
  }, 2600);
}
