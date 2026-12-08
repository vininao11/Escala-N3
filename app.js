const SCALE_START_STR = "2026-12-14";

    const DEFAULT_SCALES_DB = {
      "1": {},
      "2": {},
      "3": {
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
    };

    const DEFAULT_SUPERVISORS_LIST = [
      { id: "USR-001", nome: "Ana Queiroz", email: "ana.queiroz@picpay.com", senha: "12345" },
      { id: "USR-003", nome: "Kelvin Lima", email: "kelvin.lima@picpay.com", senha: "12345" },
      { id: "USR-004", nome: "Amanda Ferreira", email: "amanda.ferreira@picpay.com", senha: "12345" }
    ];

    const LOCAL_USERS_FALLBACK = {
      "ana.queiroz@picpay.com": {
        id: "USR-001",
        nome: "Ana Queiroz",
        email: "ana.queiroz@picpay.com",
        senha: "12345",
        perfil: "Supervisor",
        escalaPadrao: "Todas",
        primeiroAcesso: true,
        supervisorResponsavel: "",
        statusColaborador: "Ativo",
        dataDesligamento: "",
        diasPresenciais: ""
      },
      "kelvin.lima@picpay.com": {
        id: "USR-003",
        nome: "Kelvin Lima",
        email: "kelvin.lima@picpay.com",
        senha: "12345",
        perfil: "Supervisor",
        escalaPadrao: "Todas",
        primeiroAcesso: true,
        supervisorResponsavel: "",
        statusColaborador: "Ativo",
        dataDesligamento: "",
        diasPresenciais: ""
      },
      "amanda.ferreira@picpay.com": {
        id: "USR-004",
        nome: "Amanda Ferreira",
        email: "amanda.ferreira@picpay.com",
        senha: "12345",
        perfil: "Supervisor",
        escalaPadrao: "Todas",
        primeiroAcesso: true,
        supervisorResponsavel: "",
        statusColaborador: "Ativo",
        dataDesligamento: "",
        diasPresenciais: ""
      },
      "vinicius.borges@picpay.com": {
        id: "USR-002",
        nome: "Vinícius Lima Borges",
        email: "vinicius.borges@picpay.com",
        senha: "",
        perfil: "Analista",
        escalaPadrao: "3",
        primeiroAcesso: false,
        supervisorResponsavel: "ana.queiroz@picpay.com",
        statusColaborador: "Ativo",
        dataDesligamento: "",
        diasPresenciais: "2,4"
      }
    };

    const HOLIDAY_NAMES = {
      "2026-12-25": "Natal",
      "2027-01-01": "Confraternização Universal",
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

    const STORAGE_KEY = "picpay_escala_n3_v7";
    const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const MONTHS_PT = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    let state = loadState();
    let scalesDB = JSON.parse(JSON.stringify(DEFAULT_SCALES_DB));
    let supervisorsDB = state.localSupervisors || DEFAULT_SUPERVISORS_LIST.map(s => ({ nome: s.nome, email: s.email }));
    let occurrencesDB = state.localOccurrences || [];
    let adminAdjustmentsDB = state.localAdminAdjustments || [];
    let analystsDB = state.localAnalysts || [LOCAL_USERS_FALLBACK["vinicius.borges@picpay.com"]];
    let simulatedDateStr = null;
    let viewYear = 2026;
    let viewMonth = 11;
    let editingDateStr = null;
    let draftStatus = "work";
    let draftMode = "auto";
    let supFilter = "Pendente";
    let teamScope = "mine";
    let selectedCalAnalystEmail = "";
    let managingAnalyst = null;
    let supDraftAction = "Ajuste Pontual";
    let supDraftTurma = "3";
    let supDraftStatus = "work";
    let supDraftMode = "auto";
    let regDraftScale = "3";
    let regDraftOfficeDays = [2, 4];

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (!parsed.overridesByScale) parsed.overridesByScale = { "1": {}, "2": {}, "3": {} };
          if (!parsed.localPasswords) parsed.localPasswords = {};
          if (!parsed.localOccurrences) parsed.localOccurrences = [];
          if (!parsed.localAdminAdjustments) parsed.localAdminAdjustments = [];
          if (!parsed.localSupervisors) parsed.localSupervisors = DEFAULT_SUPERVISORS_LIST.map(s => ({ nome: s.nome, email: s.email }));
          return parsed;
        }
      } catch (e) {}
      return {
        apiUrl: "",
        currentUser: null,
        selectedScale: "3",
        overridesByScale: { "1": {}, "2": {}, "3": {} },
        officeWeekdays: [2, 4],
        theme: "light",
        localPasswords: {},
        localOccurrences: [],
        localAdminAdjustments: [],
        localSupervisors: DEFAULT_SUPERVISORS_LIST.map(s => ({ nome: s.nome, email: s.email })),
        localAnalysts: [LOCAL_USERS_FALLBACK["vinicius.borges@picpay.com"]]
      };
    }

    function saveState() {
      state.localOccurrences = occurrencesDB;
      state.localAdminAdjustments = adminAdjustmentsDB;
      state.localAnalysts = analystsDB;
      state.localSupervisors = supervisorsDB;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function isSupervisorUser() {
      return state.currentUser && state.currentUser.perfil === "Supervisor";
    }

    function getActiveScaleId() {
      if (isSupervisorUser() && selectedCalAnalystEmail) {
        const target = analystsDB.find(a => a.email === selectedCalAnalystEmail);
        if (target && target.escalaPadrao) return target.escalaPadrao;
      }
      return state.selectedScale || "3";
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

    async function callApi(payload) {
      if (!state.apiUrl) return null;
      try {
        const res = await fetch(state.apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {
        return null;
      }
    }

    function showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      setTimeout(() => el.classList.remove("show"), 2600);
    }

    function applyTheme() {
      const isDark = state.theme === "dark";
      document.documentElement.classList.toggle("dark", isDark);
      document.getElementById("meta-theme-color").setAttribute("content", isDark ? "#0B0E0C" : "#082316");
    }

    function renderSupervisorDropdown() {
      const sel = document.getElementById("reg-analyst-sup");
      if (!sel) return;
      const merged = [];
      const seen = {};
      DEFAULT_SUPERVISORS_LIST.forEach(s => {
        if (!seen[s.email]) {
          seen[s.email] = true;
          merged.push({ nome: s.nome, email: s.email });
        }
      });
      supervisorsDB.forEach(s => {
        const em = String(s.email || "").trim().toLowerCase();
        if (em && !seen[em]) {
          seen[em] = true;
          merged.push({ nome: s.nome, email: em });
        }
      });

      const currentVal = sel.value || (state.currentUser && state.currentUser.supervisorResponsavel) || "";
      sel.innerHTML = `<option value="">Selecione seu supervisor...</option>` + merged.map(s =>
        `<option value="${s.email}" ${s.email === currentVal ? "selected" : ""}>${s.nome}</option>`
      ).join("");
    }

    function renderRegOfficePills() {
      const container = document.getElementById("reg-office-pills");
      if (!container) return;
      container.innerHTML = "";
      WEEKDAYS_SHORT.forEach((name, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wk-pill" + (regDraftOfficeDays.includes(idx) ? " active" : "");
        btn.textContent = name;
        btn.addEventListener("click", () => {
          if (regDraftOfficeDays.includes(idx)) {
            regDraftOfficeDays = regDraftOfficeDays.filter(d => d !== idx);
          } else {
            regDraftOfficeDays.push(idx);
          }
          renderRegOfficePills();
        });
        container.appendChild(btn);
      });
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

    function getBaseDayInfoForScale(dateStr, scaleId) {
      if (dateStr < SCALE_START_STR) {
        return { status: "outside", label: "Escala disponível a partir de 14/12/2026" };
      }
      if (dateStr > "2027-12-31") {
        return { status: "outside", label: "Fora do ciclo" };
      }
      const scaleMonths = scalesDB[scaleId] || {};
      const ym = dateStr.slice(0, 7);
      const day = Number(dateStr.slice(8, 10));
      const cfg = scaleMonths[ym];
      if (!cfg) {
        return { status: "outside", label: "Escala ainda não cadastrada" };
      }
      if (cfg.holiday && cfg.holiday.includes(day)) {
        return { status: "holiday", label: HOLIDAY_NAMES[dateStr] || "Feriado Nacional" };
      }
      if (cfg.optional && cfg.optional.includes(day)) {
        return { status: "optional", label: HOLIDAY_NAMES[dateStr] || "Ponto Facultativo" };
      }
      if (cfg.off && cfg.off.includes(day)) {
        return { status: "off", label: "Folga na escala" };
      }
      return { status: "work", label: "Dia de trabalho" };
    }

    function getAnalystDayStatus(analystObj, dateStr) {
      if (analystObj.statusColaborador === "Demitido" && analystObj.dataDesligamento && dateStr >= analystObj.dataDesligamento) {
        return { visible: false, status: "terminated", label: "Desligado", resolvedMode: "—", note: "" };
      }

      const scaleId = analystObj.escalaPadrao || "3";
      const base = getBaseDayInfoForScale(dateStr, scaleId);
      let status = base.status;
      let modeOverride = "auto";
      let note = "";

      const matchingAdjs = adminAdjustmentsDB.filter(a =>
        a.emailAnalista === analystObj.email &&
        a.dataInicio &&
        dateStr >= a.dataInicio &&
        dateStr <= (a.dataFim || a.dataInicio)
      );

      if (matchingAdjs.length) {
        const latest = matchingAdjs[matchingAdjs.length - 1];
        if (latest.tipoAjuste === "Ferias") {
          status = "vacation";
          note = latest.observacao || "Férias programadas";
        } else if (latest.tipoAjuste === "Afastamento") {
          status = "leave";
          note = latest.observacao || "Colaborador afastado";
        } else {
          if (latest.novoStatus) status = latest.novoStatus;
          if (latest.novaModalidade) modeOverride = latest.novaModalidade;
          if (latest.observacao) note = latest.observacao;
        }
      }

      const matchingOcrs = occurrencesDB.filter(o =>
        o.emailAnalista === analystObj.email &&
        o.dataEscala === dateStr &&
        o.statusSupervisao !== "Recusado"
      );

      if (matchingOcrs.length) {
        const lastOcr = matchingOcrs[matchingOcrs.length - 1];
        if (lastOcr.tipoOcorrencia === "Atestado") status = "sick";
        else if (lastOcr.tipoOcorrencia === "Falta") status = "absent";
        else if (lastOcr.tipoOcorrencia === "Folga") status = "off";
        else if (lastOcr.tipoOcorrencia === "Trabalho") status = "work";
        if (lastOcr.observacao) note = lastOcr.observacao;
      }

      const dateObj = parseDateStr(dateStr);
      const dow = dateObj.getDay();
      const presDays = String(analystObj.diasPresenciais || "2,4")
        .split(",")
        .map(s => Number(s.trim()))
        .filter(n => !isNaN(n));

      let resolvedMode = "—";
      if (status === "work" || status === "optional") {
        if (modeOverride === "office") resolvedMode = "Presencial • Vila Leopoldina";
        else if (modeOverride === "home") resolvedMode = "Home Office";
        else if (isGlobalHomeOfficeDate(dateStr, dateObj, base.status)) resolvedMode = "Home Office";
        else resolvedMode = presDays.includes(dow) ? "Presencial • Vila Leopoldina" : "Home Office";
      } else if (status === "vacation") {
        resolvedMode = "Férias";
      } else if (status === "leave") {
        resolvedMode = "Afastado";
      } else if (status === "sick") {
        resolvedMode = "Atestado";
      } else if (status === "absent") {
        resolvedMode = "Falta";
      }

      return { visible: true, status, base, resolvedMode, note };
    }

    function getDayData(dateStr) {
      if (isSupervisorUser() && selectedCalAnalystEmail) {
        const target = analystsDB.find(a => a.email === selectedCalAnalystEmail);
        if (target) {
          const info = getAnalystDayStatus(target, dateStr);
          return {
            dateStr,
            base: info.base || getBaseDayInfoForScale(dateStr, target.escalaPadrao || "3"),
            status: info.status === "terminated" ? "outside" : info.status,
            mode: "auto",
            resolvedMode: info.resolvedMode,
            extraMinutes: 0,
            note: info.note
          };
        }
      }

      const scaleId = getActiveScaleId();
      const base = getBaseDayInfoForScale(dateStr, scaleId);
      const overrides = getActiveOverrides();
      const ov = overrides[dateStr] || {};
      let status = ov.status || base.status;
      let mode = ov.mode || "auto";
      let note = ov.note || "";

      if (state.currentUser && !isSupervisorUser()) {
        const adjs = adminAdjustmentsDB.filter(a =>
          a.emailAnalista === state.currentUser.email &&
          a.dataInicio &&
          dateStr >= a.dataInicio &&
          dateStr <= (a.dataFim || a.dataInicio)
        );
        if (adjs.length) {
          const latest = adjs[adjs.length - 1];
          if (latest.tipoAjuste === "Ferias") {
            status = "vacation";
            note = latest.observacao || "Férias";
          } else if (latest.tipoAjuste === "Afastamento") {
            status = "leave";
            note = latest.observacao || "Afastamento";
          } else {
            if (latest.novoStatus) status = latest.novoStatus;
            if (latest.novaModalidade) mode = latest.novaModalidade;
            if (latest.observacao) note = latest.observacao;
          }
        }
      }

      const dateObj = parseDateStr(dateStr);
      const dow = dateObj.getDay();
      let resolvedMode = "—";
      if (status === "work" || status === "optional") {
        if (mode === "office") resolvedMode = "Presencial • Vila Leopoldina";
        else if (mode === "home") resolvedMode = "Home Office";
        else if (isGlobalHomeOfficeDate(dateStr, dateObj, base.status)) resolvedMode = "Home Office";
        else resolvedMode = state.officeWeekdays.includes(dow) ? "Presencial • Vila Leopoldina" : "Home Office";
      } else if (status === "vacation") {
        resolvedMode = "Férias Programadas";
      } else if (status === "leave") {
        resolvedMode = "Afastamento";
      } else if (status === "sick") {
        resolvedMode = "Atestado Médico";
      } else if (status === "absent") {
        resolvedMode = "Falta Registrada";
      }

      return {
        dateStr,
        base,
        status,
        mode,
        resolvedMode,
        extraMinutes: ov.extraMinutes || 0,
        note
      };
    }

    function checkAuthGate() {
      const loginEl = document.getElementById("login-screen");
      const firstEl = document.getElementById("first-access-screen");
      loginEl.classList.remove("open");
      firstEl.classList.remove("open");

      if (!state.currentUser) {
        document.getElementById("login-api-url").value = state.apiUrl || "";
        renderSupervisorDropdown();
        renderRegOfficePills();
        loginEl.classList.add("open");
        return false;
      }

      if (isSupervisorUser() && state.currentUser.primeiroAcesso) {
        document.getElementById("first-access-user-label").textContent =
          `Olá, ${state.currentUser.nome}. Cadastre sua senha definitiva para continuar.`;
        firstEl.classList.add("open");
        return false;
      }

      return true;
    }

    async function fetchPublicDirectory() {
      if (!state.apiUrl) return;
      const resp = await callApi({ action: "getPublicData" });
      if (resp && resp.ok) {
        if (resp.scales) scalesDB = resp.scales;
        if (Array.isArray(resp.supervisors) && resp.supervisors.length) {
          supervisorsDB = resp.supervisors;
        }
        saveState();
        renderSupervisorDropdown();
      }
    }

    async function syncFromSheet(silent) {
      if (!state.apiUrl || !state.currentUser) return;
      const resp = await callApi({
        action: "getInitialData",
        email: state.currentUser.email,
        perfil: state.currentUser.perfil
      });
      if (resp && resp.ok) {
        if (resp.scales) scalesDB = resp.scales;
        if (Array.isArray(resp.occurrences)) occurrencesDB = resp.occurrences;
        if (Array.isArray(resp.adminAdjustments)) adminAdjustmentsDB = resp.adminAdjustments;
        if (Array.isArray(resp.analysts) && resp.analysts.length) analystsDB = resp.analysts;
        if (Array.isArray(resp.supervisors) && resp.supervisors.length) supervisorsDB = resp.supervisors;

        if (resp.selfUser) {
          if (resp.selfUser.statusColaborador === "Demitido" && resp.selfUser.dataDesligamento && toDateStr(getActiveToday()) >= resp.selfUser.dataDesligamento) {
            state.currentUser = null;
            saveState();
            checkAuthGate();
            showToast("Seu acesso foi encerrado conforme desligamento");
            return;
          }
          if (resp.selfUser.escalaPadrao && resp.selfUser.escalaPadrao !== "Todas") {
            state.selectedScale = resp.selfUser.escalaPadrao;
            state.currentUser.escalaPadrao = resp.selfUser.escalaPadrao;
          }
          if (resp.selfUser.supervisorResponsavel) {
            state.currentUser.supervisorResponsavel = resp.selfUser.supervisorResponsavel;
          }
        }

        if (!isSupervisorUser()) {
          occurrencesDB.forEach(o => {
            if (o.emailAnalista === state.currentUser.email && o.dataEscala) {
              const turma = o.turmaEscala || getActiveScaleId();
              if (!state.overridesByScale[turma]) state.overridesByScale[turma] = {};
              const mapType = { "Atestado": "sick", "Falta": "absent", "Folga": "off", "Trabalho": "work" };
              const st = mapType[o.tipoOcorrencia];
              if (st || o.horasExtrasMin > 0) {
                const prev = state.overridesByScale[turma][o.dataEscala] || {};
                state.overridesByScale[turma][o.dataEscala] = {
                  status: st || prev.status,
                  mode: prev.mode || "auto",
                  extraMinutes: o.horasExtrasMin || prev.extraMinutes || 0,
                  note: o.observacao || prev.note || ""
                };
              }
            }
          });
        }

        saveState();
        refreshAllViews();
        if (!silent) showToast("Sincronizado com Google Sheets");
      } else if (!silent) {
        showToast("Usando cache local (planilha offline)");
      }
    }

    function updateHeaderAndRoleUI() {
      const user = state.currentUser;
      const isSup = isSupervisorUser();
      const scaleId = getActiveScaleId();

      document.getElementById("header-scale-label").textContent = isSup
        ? "PicPay • Supervisão N3"
        : `PicPay • Escala ${scaleId}`;
      document.getElementById("header-user-label").textContent = user
        ? `${user.nome} (${user.perfil})`
        : "Time de Relato";

      document.getElementById("settings-api-url").value = state.apiUrl || "";
      document.querySelectorAll("#settings-scale-grid .seg-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.scaleSelect === scaleId);
      });

      const analystProfileCard = document.getElementById("settings-analyst-profile-card");
      if (analystProfileCard) {
        analystProfileCard.style.display = (!isSup && user) ? "block" : "none";
        if (!isSup && user) {
          const supObj = supervisorsDB.find(s => s.email === user.supervisorResponsavel);
          const supName = supObj ? supObj.nome : (user.supervisorResponsavel || "Não definido");
          document.getElementById("settings-profile-summary").innerHTML =
            `<strong>${user.nome}</strong> • ${user.email}<br/>Supervisor(a): <strong>${supName}</strong>`;
        }
      }

      document.getElementById("analyst-today-block").style.display = isSup ? "none" : "block";
      document.getElementById("analyst-tomorrow-card").style.display = isSup ? "none" : "block";
      document.getElementById("supervisor-today-block").style.display = isSup ? "block" : "none";
      document.getElementById("sup-cal-selector-card").style.display = isSup ? "block" : "none";
      document.getElementById("supervisor-filter-card").style.display = isSup ? "block" : "none";

      document.getElementById("nav-today-label").textContent = isSup ? "Equipe" : "Hoje";
      document.getElementById("nav-ocr-label").textContent = isSup ? "Solicitações" : "Registros";
      document.getElementById("ocr-list-title").textContent = isSup
        ? "Solicitações dos Analistas"
        : "Minhas Ocorrências e Extras";
      document.getElementById("third-stat-label").textContent = isSup ? "Aguardando Análise" : "Pendentes";

      if (isSup) {
        const sel = document.getElementById("sup-cal-analyst-select");
        const activeList = analystsDB.filter(a => !(a.statusColaborador === "Demitido" && a.dataDesligamento && toDateStr(getActiveToday()) >= a.dataDesligamento));
        if (!selectedCalAnalystEmail && activeList.length) {
          selectedCalAnalystEmail = activeList[0].email;
        }
        sel.innerHTML = activeList.map(a =>
          `<option value="${a.email}" ${a.email === selectedCalAnalystEmail ? "selected" : ""}>${a.nome} • Escala ${a.escalaPadrao}</option>`
        ).join("");
      }

      const pendingCount = occurrencesDB.filter(o => o.statusSupervisao === "Pendente").length;
      const badge = document.getElementById("nav-ocr-badge");
      badge.textContent = pendingCount;
      badge.classList.toggle("show", pendingCount > 0);
    }

    function renderSupervisorTodayView() {
      const today = getActiveToday();
      const todayStr = toDateStr(today);
      const weekdayName = WEEKDAYS_SHORT[today.getDay()];
      document.getElementById("sup-today-date-label").textContent =
        `${weekdayName}, ${today.getDate()} de ${MONTHS_PT[today.getMonth()].toLowerCase()} de ${today.getFullYear()}`;

      const supEmail = state.currentUser ? state.currentUser.email : "";
      let visibleAnalysts = analystsDB.filter(a => {
        if (teamScope === "mine") {
          return a.supervisorResponsavel === supEmail;
        }
        return true;
      });

      const listEl = document.getElementById("sup-analysts-list");
      listEl.innerHTML = "";

      let workingCount = 0;
      let unavailableCount = 0;
      let activeHeadcount = 0;

      const statusBadgeMap = {
        work: { cls: "work", label: "Disponível" },
        off: { cls: "off", label: "Folga" },
        vacation: { cls: "vacation", label: "Férias" },
        leave: { cls: "leave", label: "Afastado" },
        sick: { cls: "sick", label: "Atestado" },
        absent: { cls: "absent", label: "Falta" },
        holiday: { cls: "holiday", label: "Feriado" },
        optional: { cls: "optional", label: "Facultativo" },
        outside: { cls: "pending", label: "Inicia 14/12" }
      };

      visibleAnalysts.forEach(analyst => {
        const info = getAnalystDayStatus(analyst, todayStr);
        if (!info.visible) return;
        activeHeadcount++;

        if (info.status === "work" || info.status === "optional") {
          workingCount++;
        } else if (info.status !== "outside") {
          unavailableCount++;
        }

        const badge = statusBadgeMap[info.status] || { cls: "pending", label: info.status };
        const row = document.createElement("div");
        row.className = "analyst-row";
        row.innerHTML = `
          <div style="min-width: 0; flex: 1;">
            <div style="font-size: 13.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${analyst.nome}</div>
            <div style="font-size: 11.5px; color: var(--text-secondary);">Escala ${analyst.escalaPadrao} • ${info.resolvedMode}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
            <span class="status-tag ${badge.cls}">${badge.label}</span>
            <button type="button" class="btn btn-subtle btn-sm">Gerenciar</button>
          </div>
        `;
        row.querySelector("button").addEventListener("click", () => openSupManageModal(analyst));
        listEl.appendChild(row);
      });

      if (activeHeadcount === 0) {
        listEl.innerHTML = `<p style="font-size: 13px; color: var(--text-secondary); padding: 8px 0;">Nenhum analista vinculado neste filtro.</p>`;
      }

      document.getElementById("sup-avail-headline").textContent =
        todayStr < SCALE_START_STR
          ? "Ciclo inicia em 14/12/2026"
          : `${workingCount} ${workingCount === 1 ? "analista disponível" : "analistas disponíveis"}`;
      document.getElementById("sup-avail-sub").textContent =
        teamScope === "mine"
          ? `Exibindo analistas sob sua supervisão (${activeHeadcount} ativos).`
          : `Visão geral de todas as turmas (${activeHeadcount} ativos).`;
      document.getElementById("sup-working-count").textContent = workingCount;
      document.getElementById("sup-off-count").textContent = unavailableCount;
    }

    function renderTodayView() {
      if (isSupervisorUser()) {
        renderSupervisorTodayView();
        return;
      }

      const today = getActiveToday();
      const todayStr = toDateStr(today);
      const data = getDayData(todayStr);
      const isBeforeStart = todayStr < SCALE_START_STR;

      const weekdayName = WEEKDAYS_SHORT[today.getDay()];
      document.getElementById("today-date-label").textContent =
        `${weekdayName}, ${today.getDate()} de ${MONTHS_PT[today.getMonth()].toLowerCase()} de ${today.getFullYear()}`;

      const tag = document.getElementById("today-status-tag");
      const headline = document.getElementById("today-headline");
      const sub = document.getElementById("today-sub");

      tag.className = "status-tag";
      if (data.status === "work") {
        tag.classList.add("work");
        tag.textContent = "Expediente";
        headline.textContent = "Você trabalha hoje";
        sub.textContent = data.note ? `Nota: ${data.note}` : `Turno regular ativo na Escala ${getActiveScaleId()}.`;
      } else if (data.status === "off") {
        tag.classList.add("off");
        tag.textContent = "Folga";
        headline.textContent = "Hoje você folga";
        sub.textContent = data.note ? `Nota: ${data.note}` : "Dia livre programado na sua escala.";
      } else if (data.status === "vacation") {
        tag.classList.add("vacation");
        tag.textContent = "Férias";
        headline.textContent = "Você está de férias";
        sub.textContent = data.note ? `Obs: ${data.note}` : "Período de férias registrado pela supervisão.";
      } else if (data.status === "leave") {
        tag.classList.add("leave");
        tag.textContent = "Afastado";
        headline.textContent = "Afastamento registrado";
        sub.textContent = data.note ? `Obs: ${data.note}` : "Status atualizado pela supervisão.";
      } else if (data.status === "sick") {
        tag.classList.add("sick");
        tag.textContent = "Atestado";
        headline.textContent = "Dia com atestado médico";
        sub.textContent = data.note ? `Obs: ${data.note}` : "Ocorrência registrada na escala.";
      } else if (data.status === "absent") {
        tag.classList.add("absent");
        tag.textContent = "Falta";
        headline.textContent = "Falta registrada hoje";
        sub.textContent = data.note ? `Obs: ${data.note}` : "Ausência registrada na escala.";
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
        headline.textContent = "Escala sem dados cadastrados";
        sub.textContent = "Selecione a Escala 3 ou atualize os dados na planilha.";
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
          if (info.status === "off" || info.status === "holiday" || info.status === "vacation") {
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
        vacation: "Férias",
        leave: "Afastado",
        sick: "Atestado médico",
        absent: "Falta registrada",
        holiday: "Feriado nacional",
        optional: "Ponto facultativo",
        outside: "Fora do ciclo"
      };

      if (tmrStr < SCALE_START_STR && tmrData.status === "outside") {
        document.getElementById("tomorrow-summary").textContent = "Disponível a partir do dia 14/12";
        document.getElementById("tomorrow-mode").textContent = "Início da escala em 14 de dezembro";
      } else {
        document.getElementById("tomorrow-summary").textContent =
          `${mapLabel[tmrData.status]} (${tmr.getDate()}/${pad(tmr.getMonth() + 1)})`;
        document.getElementById("tomorrow-mode").textContent =
          tmrData.resolvedMode !== "—" ? tmrData.resolvedMode : "Sem expediente previsto";
      }

      renderWeekStrip(today);
    }

    function renderWeekStrip(refDate) {
      const strip = document.getElementById("week-strip");
      strip.innerHTML = "";
      const dow = refDate.getDay();
      const diffToMon = dow === 0 ? -6 : 1 - dow;
      const monday = new Date(refDate);
      monday.setDate(refDate.getDate() + diffToMon);
      const todayStr = toDateStr(refDate);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      document.getElementById("week-range-label").textContent =
        `${pad(monday.getDate())}/${pad(monday.getMonth() + 1)} – ${pad(sunday.getDate())}/${pad(sunday.getMonth() + 1)}`;

      for (let i = 0; i < 7; i++) {
        const cur = new Date(monday);
        cur.setDate(monday.getDate() + i);
        const s = toDateStr(cur);
        const info = getDayData(s);

        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `week-day-pill ${info.status}`;
        if (s === todayStr) pill.classList.add("today");
        pill.innerHTML = `
          <span class="wd-name">${WEEKDAYS_SHORT[cur.getDay()].slice(0, 3)}</span>
          <span class="wd-num mono">${cur.getDate()}</span>
          <span class="wd-dot"></span>
        `;
        pill.addEventListener("click", () => openDayModal(s));
        strip.appendChild(pill);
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

        cell.addEventListener("click", () => {
          if (isSupervisorUser() && selectedCalAnalystEmail) {
            const target = analystsDB.find(a => a.email === selectedCalAnalystEmail);
            if (target) openSupManageModal(target, dateStr);
          } else {
            openDayModal(dateStr);
          }
        });
        grid.appendChild(cell);
      }
    }

    function renderOccurrencesAndStats() {
      let totalExtraMins = 0;
      let workCount = 0;
      let offCount = 0;

      const cur = new Date(2026, 11, 14);
      const end = new Date(2027, 11, 31);
      while (cur <= end) {
        const s = toDateStr(cur);
        const info = getDayData(s);
        if (info.status === "work") workCount++;
        if (info.status === "off") offCount++;
        if (info.extraMinutes > 0) totalExtraMins += info.extraMinutes;
        cur.setDate(cur.getDate() + 1);
      }

      const pendingCount = occurrencesDB.filter(o => o.statusSupervisao === "Pendente").length;
      const h = Math.floor(totalExtraMins / 60);
      const m = totalExtraMins % 60;
      document.getElementById("total-extra-val").textContent = `${pad(h)}h ${pad(m)}m`;
      document.getElementById("total-pending-val").textContent = pendingCount;
      document.getElementById("total-work-days").textContent = workCount;
      document.getElementById("total-off-days").textContent = offCount;

      const listEl = document.getElementById("occurrences-list");
      const user = state.currentUser;
      const isSup = isSupervisorUser();

      let items = occurrencesDB.slice().reverse();
      if (isSup && supFilter !== "Todas") {
        items = items.filter(o => o.statusSupervisao === supFilter);
      } else if (!isSup && user) {
        items = items.filter(o => o.emailAnalista === user.email);
      }

      if (!items.length) {
        listEl.innerHTML = `<p style="font-size: 13px; color: var(--text-secondary); padding: 8px 0;">Nenhuma ocorrência nesta visão.</p>`;
        return;
      }

      listEl.innerHTML = "";
      items.forEach(item => {
        const dObj = item.dataEscala ? parseDateStr(item.dataEscala) : null;
        const dateFormatted = dObj
          ? `${pad(dObj.getDate())}/${pad(dObj.getMonth() + 1)}/${dObj.getFullYear()}`
          : item.dataEscala;

        const statusClass = item.statusSupervisao === "Aprovado"
          ? "work"
          : (item.statusSupervisao === "Recusado" ? "off" : "holiday");

        const extraBadge = item.horasExtrasMin > 0
          ? ` • +${pad(Math.floor(item.horasExtrasMin / 60))}h${pad(item.horasExtrasMin % 60)}`
          : "";

        const card = document.createElement("div");
        card.className = "ocr-card";
        card.innerHTML = `
          <div class="ocr-top">
            <div style="font-size: 13.5px; font-weight: 700;">${item.tipoOcorrencia}${extraBadge}</div>
            <span class="status-tag ${statusClass}">${item.statusSupervisao}</span>
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            ${isSup ? `<strong>${item.nomeAnalista}</strong> (Escala ${item.turmaEscala}) • ` : ""}Data: <span class="mono">${dateFormatted}</span>
          </div>
          ${item.observacao ? `<div style="font-size: 12.5px; margin-top: 4px;">${item.observacao}</div>` : ""}
          ${item.comentarioSupervisor ? `<div style="font-size: 12px; color: var(--brand-text); margin-top: 4px;">Retorno supervisão: ${item.comentarioSupervisor}</div>` : ""}
        `;

        if (isSup && item.statusSupervisao === "Pendente") {
          const actions = document.createElement("div");
          actions.className = "ocr-actions";
          actions.innerHTML = `
            <button type="button" class="btn btn-sm btn-danger" style="width: 100%;" data-rev="Recusado">Recusar</button>
            <button type="button" class="btn btn-sm btn-primary" style="width: 100%;" data-rev="Aprovado">Aprovar</button>
          `;
          actions.querySelectorAll("button").forEach(btn => {
            btn.addEventListener("click", async () => {
              const decision = btn.dataset.rev;
              item.statusSupervisao = decision;
              saveState();
              updateHeaderAndRoleUI();
              renderOccurrencesAndStats();
              showToast(`Ocorrência ${decision.toLowerCase()}`);
              await callApi({
                action: "reviewOccurrence",
                id: item.id,
                decision: decision,
                comentario: decision === "Aprovado" ? "Validado pela supervisão" : "Revisar com supervisão"
              });
            });
          });
          card.appendChild(actions);
        }

        listEl.appendChild(card);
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
      updateHeaderAndRoleUI();
      renderOfficePills();
      renderTodayView();
      renderCalendar();
      renderOccurrencesAndStats();
    }

    function openSupManageModal(analyst, prefillDateStr) {
      managingAnalyst = analyst;
      const defaultDate = prefillDateStr || toDateStr(getActiveToday());
      document.getElementById("sup-mgr-title").textContent = analyst.nome;
      document.getElementById("sup-mgr-subtitle").textContent =
        `Escala atual: Turma ${analyst.escalaPadrao} • Status: ${analyst.statusColaborador || "Ativo"}`;

      supDraftAction = "Ajuste Pontual";
      supDraftTurma = analyst.escalaPadrao || "3";
      supDraftStatus = "work";
      supDraftMode = "auto";

      document.getElementById("sup-date-start").value = defaultDate;
      document.getElementById("sup-date-end").value = defaultDate;
      document.getElementById("sup-mgr-obs").value = "";
      updateSupModalUI();

      document.getElementById("sup-manage-modal").classList.add("open");
    }

    function updateSupModalUI() {
      document.querySelectorAll("#sup-action-grid .seg-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.supAct === supDraftAction);
      });
      document.querySelectorAll("#sup-turma-grid .seg-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.newTurma === supDraftTurma);
      });
      document.querySelectorAll("#sup-status-grid .seg-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.supStatus === supDraftStatus);
      });
      document.querySelectorAll("#sup-mode-grid .seg-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.supMode === supDraftMode);
      });

      const isTurma = supDraftAction === "Troca de Escala";
      const isDemissao = supDraftAction === "Demissão" || supDraftAction === "Demissao";
      const isReativar = supDraftAction === "Reativar";
      const isPontual = supDraftAction === "Ajuste Pontual";

      document.getElementById("sup-turma-block").style.display = isTurma ? "block" : "none";
      document.getElementById("sup-dates-block").style.display = (isTurma || isReativar) ? "none" : "block";
      document.getElementById("sup-end-wrap").style.display = isDemissao ? "none" : "block";
      document.getElementById("sup-pontual-block").style.display = isPontual ? "block" : "none";
      document.getElementById("sup-start-label").textContent = isDemissao
        ? "A partir de qual data não aparece mais"
        : "Data Início";
    }

    function closeSupManageModal() {
      document.getElementById("sup-manage-modal").classList.remove("open");
      managingAnalyst = null;
    }

    function openDayModal(dateStr) {
      editingDateStr = dateStr;
      const d = parseDateStr(dateStr);
      const info = getDayData(dateStr);

      document.getElementById("modal-date-title").textContent =
        `${d.getDate()} de ${MONTHS_PT[d.getMonth()]} de ${d.getFullYear()}`;
      document.getElementById("modal-base-info").textContent =
        `Escala ${getActiveScaleId()}: ${info.base.label}`;

      draftStatus = info.status === "outside" ? "work" : info.status;
      draftMode = info.mode;
      updateModalButtons();

      const h = Math.floor(info.extraMinutes / 60);
      const m = info.extraMinutes % 60;
      document.getElementById("extra-hours").value = h > 0 ? h : "";
      document.getElementById("extra-mins").value = m > 0 ? m : "";
      document.getElementById("full-day-extra-btn").classList.toggle("active", info.extraMinutes === 480);
      document.getElementById("day-note").value = info.note;
      document.getElementById("swap-date-input").value = "";
      document.getElementById("notify-sup-switch").checked = (draftStatus === "sick" || draftStatus === "absent");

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
      const rainEl = document.getElementById("rain-badge");
      const cityEl = document.getElementById("weather-city");

      const loadCoords = async (lat, lon, label) => {
        try {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=precipitation_probability_max&timezone=America%2FSao_Paulo`;
          const res = await fetch(url);
          const json = await res.json();
          const temp = Math.round(json.current.temperature_2m);
          const rain = json.daily.precipitation_probability_max[0] ?? 0;
          const code = json.current.weather_code;

          const codeMap = {
            0: "Céu limpo",
            1: "Predomínio de sol",
            2: "Parcialmente nublado",
            3: "Nublado",
            45: "Neblina",
            51: "Garoa leve",
            61: "Chuva leve",
            63: "Chuva moderada",
            65: "Chuva forte",
            80: "Pancadas de chuva",
            95: "Trovoadas"
          };

          cityEl.textContent = `${label} • Agora`;
          tempEl.textContent = `${temp}°`;
          descEl.textContent = codeMap[code] || "Tempo estável";
          rainEl.textContent = rain >= 40 ? `Chuva ${rain}% • Guarda-chuva` : `Chuva ${rain}%`;
          rainEl.classList.toggle("alert", rain >= 40);
        } catch (e) {
          descEl.textContent = "Previsão indisponível offline";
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

    function exportICS() {
      const scaleId = getActiveScaleId();
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//PicPay Time de Relato N3//Escala//PT-BR",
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
          vacation: "Férias",
          leave: "Afastamento",
          sick: "Atestado Médico",
          absent: "Falta",
          holiday: `Feriado • ${HOLIDAY_NAMES[s] || ""}`,
          optional: "Ponto Facultativo"
        };

        lines.push("BEGIN:VEVENT");
        lines.push(`UID:${ymd}-n3-escala-${scaleId}@picpay`);
        lines.push(`DTSTART;VALUE=DATE:${ymd}`);
        lines.push(`DTEND;VALUE=DATE:${ymdNext}`);
        lines.push(`SUMMARY:${titleMap[info.status] || "Escala"}`);
        if (info.note) {
          lines.push(`DESCRIPTION:${info.note.replace(/
?
/g, " ")}`);
        }
        lines.push("END:VEVENT");

        cur.setDate(cur.getDate() + 1);
      }

      lines.push("END:VCALENDAR");
      const blob = new Blob([lines.join("
")], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `escala-${scaleId}-picpay-n3.ics`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Arquivo .ics gerado");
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
      const text = `*PicPay - Time de Relato N3 (Escala ${scaleId})*
Folgas e feriados em *${MONTHS_PT[viewMonth]} ${viewYear}*:
${listText}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    }

    document.querySelectorAll("[data-auth-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach(b => {
          b.classList.toggle("active", b.dataset.authTab === tab);
        });
        document.getElementById("auth-analyst-panel").style.display = tab === "analyst" ? "block" : "none";
        document.getElementById("auth-supervisor-panel").style.display = tab === "supervisor" ? "block" : "none";
      });
    });

    document.querySelectorAll("[data-reg-scale]").forEach(btn => {
      btn.addEventListener("click", () => {
        regDraftScale = btn.dataset.regScale;
        document.querySelectorAll("[data-reg-scale]").forEach(b => {
          b.classList.toggle("active", b.dataset.regScale === regDraftScale);
        });
      });
    });

    document.getElementById("analyst-enter-btn").addEventListener("click", async () => {
      const nome = document.getElementById("reg-analyst-name").value.trim();
      const email = document.getElementById("reg-analyst-email").value.trim().toLowerCase();
      const supervisorEmail = document.getElementById("reg-analyst-sup").value;

      if (!nome) {
        showToast("Informe seu nome completo");
        return;
      }
      if (!email || !email.includes("@")) {
        showToast("Informe seu e-mail corporativo");
        return;
      }
      if (!supervisorEmail) {
        showToast("Selecione seu supervisor");
        return;
      }

      const btn = document.getElementById("analyst-enter-btn");
      btn.textContent = "Configurando...";
      btn.disabled = true;

      const diasPresenciaisStr = regDraftOfficeDays.join(",");
      let analystProfile = {
        id: "USR-" + String(Date.now()).slice(-5),
        nome,
        email,
        perfil: "Analista",
        escalaPadrao: regDraftScale,
        primeiroAcesso: false,
        supervisorResponsavel: supervisorEmail,
        statusColaborador: "Ativo",
        dataDesligamento: "",
        diasPresenciais: diasPresenciaisStr
      };

      if (state.apiUrl) {
        const resp = await callApi({
          action: "registerAnalyst",
          nome,
          email,
          supervisorResponsavel: supervisorEmail,
          escalaPadrao: regDraftScale,
          diasPresenciais: diasPresenciaisStr
        });
        if (resp && resp.ok && resp.analyst) {
          analystProfile = { ...analystProfile, ...resp.analyst };
        }
      }

      const existingIdx = analystsDB.findIndex(a => a.email === email);
      if (existingIdx >= 0) {
        analystsDB[existingIdx] = { ...analystsDB[existingIdx], ...analystProfile };
      } else {
        analystsDB.push(analystProfile);
      }

      state.currentUser = analystProfile;
      state.selectedScale = analystProfile.escalaPadrao;
      state.officeWeekdays = regDraftOfficeDays.slice();
      saveState();

      btn.textContent = "Acessar Minha Escala";
      btn.disabled = false;

      if (checkAuthGate()) {
        await syncFromSheet(true);
        refreshAllViews();
        showToast(`Bem-vindo(a), ${analystProfile.nome}`);
      }
    });

    document.getElementById("edit-analyst-profile-btn").addEventListener("click", () => {
      if (!state.currentUser || isSupervisorUser()) return;
      document.getElementById("reg-analyst-name").value = state.currentUser.nome || "";
      document.getElementById("reg-analyst-email").value = state.currentUser.email || "";
      regDraftScale = state.selectedScale || "3";
      regDraftOfficeDays = (state.officeWeekdays || [2, 4]).slice();

      document.querySelectorAll("[data-auth-tab]").forEach(b => {
        b.classList.toggle("active", b.dataset.authTab === "analyst");
      });
      document.getElementById("auth-analyst-panel").style.display = "block";
      document.getElementById("auth-supervisor-panel").style.display = "none";
      document.querySelectorAll("[data-reg-scale]").forEach(b => {
        b.classList.toggle("active", b.dataset.regScale === regDraftScale);
      });

      state.currentUser = null;
      saveState();
      checkAuthGate();
    });

    document.getElementById("toggle-api-setup-btn").addEventListener("click", () => {
      const box = document.getElementById("api-setup-drawer");
      box.style.display = box.style.display === "none" ? "block" : "none";
    });

    document.getElementById("save-login-api-btn").addEventListener("click", async () => {
      state.apiUrl = document.getElementById("login-api-url").value.trim();
      saveState();
      await fetchPublicDirectory();
      showToast("URL da planilha salva");
    });

    document.getElementById("login-submit-btn").addEventListener("click", async () => {
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const password = document.getElementById("login-password").value.trim();
      if (!email || !password) {
        showToast("Preencha e-mail e senha");
        return;
      }

      const btn = document.getElementById("login-submit-btn");
      btn.textContent = "Entrando...";
      btn.disabled = true;

      let authenticatedUser = null;
      if (state.apiUrl) {
        const resp = await callApi({ action: "login", email, password });
        if (resp && resp.ok && resp.user) {
          authenticatedUser = resp.user;
        } else if (resp && !resp.ok) {
          btn.textContent = "Entrar como Supervisor";
          btn.disabled = false;
          showToast(resp.error || "Falha no login");
          return;
        }
      }

      if (!authenticatedUser) {
        const localUser = LOCAL_USERS_FALLBACK[email];
        const savedOverride = state.localPasswords[email];
        const expectedPass = savedOverride ? savedOverride.senha : (localUser ? localUser.senha : null);
        if (localUser && localUser.perfil === "Supervisor" && password === expectedPass) {
          authenticatedUser = {
            id: localUser.id,
            nome: localUser.nome,
            email: localUser.email,
            perfil: "Supervisor",
            escalaPadrao: localUser.escalaPadrao,
            primeiroAcesso: savedOverride ? false : localUser.primeiroAcesso
          };
        }
      }

      btn.textContent = "Entrar como Supervisor";
      btn.disabled = false;

      if (!authenticatedUser) {
        showToast("E-mail ou senha de supervisor inválidos");
        return;
      }

      state.currentUser = authenticatedUser;
      saveState();

      if (checkAuthGate()) {
        await syncFromSheet(true);
        refreshAllViews();
        showToast(`Bem-vindo(a), ${authenticatedUser.nome}`);
      }
    });

    document.getElementById("save-new-pass-btn").addEventListener("click", async () => {
      const p1 = document.getElementById("new-pass-input").value.trim();
      const p2 = document.getElementById("confirm-pass-input").value.trim();
      if (p1.length < 6) {
        showToast("Use pelo menos 6 caracteres");
        return;
      }
      if (p1 !== p2) {
        showToast("As senhas não coincidem");
        return;
      }

      const email = state.currentUser.email;
      const btn = document.getElementById("save-new-pass-btn");
      btn.textContent = "Salvando...";
      btn.disabled = true;

      if (state.apiUrl) {
        await callApi({ action: "changePassword", email, newPassword: p1 });
      }

      state.localPasswords[email] = { senha: p1 };
      state.currentUser.primeiroAcesso = false;
      saveState();

      btn.textContent = "Salvar Senha e Entrar";
      btn.disabled = false;

      if (checkAuthGate()) {
        await syncFromSheet(true);
        refreshAllViews();
        showToast("Nova senha cadastrada com sucesso");
      }
    });

    document.getElementById("logout-btn").addEventListener("click", () => {
      state.currentUser = null;
      saveState();
      checkAuthGate();
      showToast("Sessão encerrada");
    });

    document.querySelectorAll("[data-team-scope]").forEach(btn => {
      btn.addEventListener("click", () => {
        teamScope = btn.dataset.teamScope;
        document.querySelectorAll("[data-team-scope]").forEach(b => {
          b.classList.toggle("active", b.dataset.teamScope === teamScope);
        });
        renderSupervisorTodayView();
      });
    });

    document.getElementById("sup-cal-analyst-select").addEventListener("change", e => {
      selectedCalAnalystEmail = e.target.value;
      renderCalendar();
    });

    document.querySelectorAll("#sup-action-grid .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        supDraftAction = btn.dataset.supAct;
        updateSupModalUI();
      });
    });

    document.querySelectorAll("#sup-turma-grid .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        supDraftTurma = btn.dataset.newTurma;
        updateSupModalUI();
      });
    });

    document.querySelectorAll("#sup-status-grid .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        supDraftStatus = btn.dataset.supStatus;
        updateSupModalUI();
      });
    });

    document.querySelectorAll("#sup-mode-grid .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        supDraftMode = btn.dataset.supMode;
        updateSupModalUI();
      });
    });

    document.getElementById("close-sup-mgr").addEventListener("click", closeSupManageModal);
    document.getElementById("sup-manage-modal").addEventListener("click", e => {
      if (e.target.id === "sup-manage-modal") closeSupManageModal();
    });

    document.getElementById("save-sup-mgr-btn").addEventListener("click", async () => {
      if (!managingAnalyst) return;
      const dStart = document.getElementById("sup-date-start").value;
      const dEnd = document.getElementById("sup-date-end").value || dStart;
      const obs = document.getElementById("sup-mgr-obs").value.trim();

      const btn = document.getElementById("save-sup-mgr-btn");
      btn.textContent = "Aplicando...";
      btn.disabled = true;

      const targetRef = analystsDB.find(a => a.email === managingAnalyst.email);
      if (targetRef) {
        if (supDraftAction === "Troca de Escala") {
          targetRef.escalaPadrao = supDraftTurma;
        } else if (supDraftAction === "Demissao") {
          targetRef.statusColaborador = "Demitido";
          targetRef.dataDesligamento = dStart;
        } else if (supDraftAction === "Reativar") {
          targetRef.statusColaborador = "Ativo";
          targetRef.dataDesligamento = "";
        }
      }

      const payload = {
        action: "adminManageAnalyst",
        emailSupervisor: state.currentUser ? state.currentUser.email : "",
        emailAnalista: managingAnalyst.email,
        nomeAnalista: managingAnalyst.nome,
        tipoAjuste: supDraftAction,
        dataInicio: dStart,
        dataFim: dEnd,
        novoStatus: supDraftAction === "Ajuste Pontual" ? supDraftStatus : "",
        novaModalidade: supDraftAction === "Ajuste Pontual" ? supDraftMode : "",
        novaTurma: supDraftAction === "Troca de Escala" ? supDraftTurma : "",
        observacao: obs
      };

      const apiRes = await callApi(payload);
      if (supDraftAction !== "Troca de Escala" && supDraftAction !== "Reativar") {
        if (apiRes && apiRes.ok && apiRes.adjustment) {
          adminAdjustmentsDB.push(apiRes.adjustment);
        } else {
          adminAdjustmentsDB.push({
            id: "ADJ-" + String(Date.now()).slice(-6),
            dataRegistro: toDateStr(new Date()),
            emailSupervisor: payload.emailSupervisor,
            emailAnalista: payload.emailAnalista,
            nomeAnalista: payload.nomeAnalista,
            tipoAjuste: payload.tipoAjuste,
            dataInicio: payload.dataInicio,
            dataFim: payload.dataFim,
            novoStatus: payload.novoStatus,
            novaModalidade: payload.novaModalidade,
            novaTurma: payload.novaTurma,
            observacao: payload.observacao
          });
        }
      }

      saveState();
      btn.textContent = "Aplicar e Sincronizar no App do Analista";
      btn.disabled = false;
      closeSupManageModal();
      refreshAllViews();
      showToast("Escala do analista atualizada");
    });

    document.querySelectorAll("[data-scale-select]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const chosen = btn.dataset.scaleSelect;
        state.selectedScale = chosen;
        if (state.currentUser && !isSupervisorUser()) {
          state.currentUser.escalaPadrao = chosen;
          if (state.apiUrl) {
            await callApi({
              action: "registerAnalyst",
              nome: state.currentUser.nome,
              email: state.currentUser.email,
              supervisorResponsavel: state.currentUser.supervisorResponsavel,
              escalaPadrao: chosen,
              diasPresenciais: (state.officeWeekdays || [2, 4]).join(",")
            });
          }
        }
        saveState();
        refreshAllViews();
        showToast(`Escala ${chosen} selecionada`);
      });
    });

    document.querySelectorAll("[data-sup-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        supFilter = btn.dataset.supFilter;
        document.querySelectorAll("[data-sup-filter]").forEach(b => {
          b.classList.toggle("active", b.dataset.supFilter === supFilter);
        });
        renderOccurrencesAndStats();
      });
    });

    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.target;
        document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
        document.getElementById(`view-${target}`).classList.add("active");
        if (target === "occurrences") renderOccurrencesAndStats();
      });
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.getElementById("sync-btn").addEventListener("click", () => {
      syncFromSheet(false);
    });

    document.getElementById("save-settings-api-btn").addEventListener("click", async () => {
      state.apiUrl = document.getElementById("settings-api-url").value.trim();
      saveState();
      await syncFromSheet(false);
    });

    function goPrevMonth() {
      if (viewYear === 2026 && viewMonth === 11) return;
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    }

    function goNextMonth() {
      if (viewYear === 2027 && viewMonth === 11) return;
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    }

    document.getElementById("prev-month").addEventListener("click", goPrevMonth);
    document.getElementById("next-month").addEventListener("click", goNextMonth);

    let touchStartX = 0;
    const calGridEl = document.getElementById("days-grid");
    calGridEl.addEventListener("touchstart", e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    calGridEl.addEventListener("touchend", e => {
      const deltaX = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(deltaX) > 48) {
        if (deltaX < 0) goNextMonth();
        else goPrevMonth();
      }
    }, { passive: true });

    document.querySelectorAll("#status-options .seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        draftStatus = btn.dataset.status;
        updateModalButtons();
        if (draftStatus === "sick" || draftStatus === "absent") {
          document.getElementById("notify-sup-switch").checked = true;
        }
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

    document.getElementById("save-day-btn").addEventListener("click", async () => {
      if (!editingDateStr) return;
      const h = Math.max(0, Number(document.getElementById("extra-hours").value) || 0);
      const m = Math.max(0, Number(document.getElementById("extra-mins").value) || 0);
      const extraMinutes = h * 60 + m;
      const note = document.getElementById("day-note").value.trim();
      const swapTargetStr = document.getElementById("swap-date-input").value;
      const notifySup = document.getElementById("notify-sup-switch").checked;

      const overrides = getActiveOverrides();

      if (swapTargetStr && swapTargetStr !== editingDateStr) {
        const infoA = getDayData(editingDateStr);
        const infoB = getDayData(swapTargetStr);
        const statusA = infoA.status === "outside" ? "work" : infoA.status;
        const statusB = infoB.status === "outside" ? "work" : infoB.status;

        overrides[editingDateStr] = {
          status: statusB,
          mode: draftMode,
          extraMinutes,
          note: note || `Troca com ${swapTargetStr.slice(8, 10)}/${swapTargetStr.slice(5, 7)}`
        };
        overrides[swapTargetStr] = {
          status: statusA,
          mode: infoB.mode,
          extraMinutes: infoB.extraMinutes,
          note: `Troca com ${editingDateStr.slice(8, 10)}/${editingDateStr.slice(5, 7)}`
        };
      } else {
        overrides[editingDateStr] = {
          status: draftStatus,
          mode: draftMode,
          extraMinutes,
          note
        };
      }

      const typeLabelMap = {
        sick: "Atestado",
        absent: "Falta",
        off: "Folga",
        work: extraMinutes > 0 ? "Hora Extra" : (swapTargetStr ? "Troca" : "Trabalho"),
        holiday: "Feriado",
        optional: "Ponto Facultativo"
      };

      const shouldRecordOccurrence = notifySup || draftStatus === "sick" || draftStatus === "absent" || extraMinutes > 0 || Boolean(swapTargetStr);

      if (shouldRecordOccurrence && state.currentUser) {
        const tipoFinal = (draftStatus === "sick")
          ? "Atestado"
          : (draftStatus === "absent" ? "Falta" : (swapTargetStr ? "Troca" : (extraMinutes > 0 ? "Hora Extra" : typeLabelMap[draftStatus])));

        const dayInfoAfter = getDayData(editingDateStr);
        const payload = {
          action: "submitOccurrence",
          dataEscala: editingDateStr,
          emailAnalista: state.currentUser.email,
          nomeAnalista: state.currentUser.nome,
          turmaEscala: getActiveScaleId(),
          tipoOcorrencia: tipoFinal,
          horasExtrasMin: extraMinutes,
          modalidade: dayInfoAfter.resolvedMode,
          observacao: swapTargetStr
            ? `${note ? note + " | " : ""}Troca entre ${editingDateStr} e ${swapTargetStr}`
            : note,
          notificarSupervisor: notifySup
        };

        const apiRes = await callApi(payload);
        if (apiRes && apiRes.ok && apiRes.occurrence) {
          occurrencesDB.push(apiRes.occurrence);
        } else {
          occurrencesDB.push({
            id: "OCR-" + String(Date.now()).slice(-6),
            dataRegistro: toDateStr(new Date()),
            dataEscala: payload.dataEscala,
            emailAnalista: payload.emailAnalista,
            nomeAnalista: payload.nomeAnalista,
            turmaEscala: payload.turmaEscala,
            tipoOcorrencia: payload.tipoOcorrencia,
            horasExtrasMin: payload.horasExtrasMin,
            modalidade: payload.modalidade,
            observacao: payload.observacao,
            notificarSupervisor: notifySup ? "SIM" : "NÃO",
            statusSupervisao: notifySup ? "Pendente" : "Apenas Registro",
            dataValidacao: "",
            comentarioSupervisor: ""
          });
        }
      }

      saveState();
      closeDayModal();
      refreshAllViews();
      showToast(notifySup ? "Salvo e transmitido para supervisão" : "Alterações salvas");
    });

    document.getElementById("clear-day-btn").addEventListener("click", () => {
      if (!editingDateStr) return;
      const overrides = getActiveOverrides();
      delete overrides[editingDateStr];
      saveState();
      closeDayModal();
      refreshAllViews();
      showToast("Data restaurada ao original");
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

    function hidePreloader() {
      const pre = document.getElementById("preloader");
      if (pre && !pre.classList.contains("hidden")) {
        pre.classList.add("hidden");
        checkAuthGate();
      }
    }

    async function initApp() {
      applyTheme();
      const now = getActiveToday();
      if (now >= new Date(2026, 11, 1) && now <= new Date(2027, 11, 31)) {
        viewYear = now.getFullYear();
        viewMonth = now.getMonth();
      }
      refreshAllViews();
      fetchWeather();
      if (state.apiUrl) {
        await fetchPublicDirectory();
      }
      if (state.currentUser && !state.currentUser.primeiroAcesso) {
        await syncFromSheet(true);
      }
      setTimeout(hidePreloader, 1250);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initApp);
    } else {
      initApp();
    }
    setTimeout(hidePreloader, 2400);