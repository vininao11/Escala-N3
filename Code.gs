const SHEET_NAMES = {
  USERS: "Usuarios",
  SCALES: "Escalas_Base",
  OCCURRENCES: "Ocorrencias",
  ADMIN_ADJUSTMENTS: "Ajustes_Escala_Admin"
};

const DEFAULT_SUPERVISORS = [
  { id: "USR-001", nome: "Ana Queiroz", email: "ana.queiroz@picpay.com", senha: "12345" },
  { id: "USR-003", nome: "Kelvin Lima", email: "kelvin.lima@picpay.com", senha: "12345" },
  { id: "USR-004", nome: "Amanda Ferreira", email: "amanda.ferreira@picpay.com", senha: "12345" }
];

function doGet(e) {
  return buildJsonResponse({
    ok: true,
    service: "PicPay - Escala Relato N3 API",
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const payload = JSON.parse(raw);
    const action = String(payload.action || "").trim();

    if (!action) {
      return buildJsonResponse({ ok: false, error: "Ação não informada." });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureDefaultSupervisors(ss);

    switch (action) {
      case "getPublicData":
        return buildJsonResponse(actionGetPublicData(ss));
      case "registerAnalyst":
        return buildJsonResponse(actionRegisterAnalyst(ss, payload));
      case "login":
        return buildJsonResponse(actionLogin(ss, payload));
      case "changePassword":
        return buildJsonResponse(actionChangePassword(ss, payload));
      case "getInitialData":
        return buildJsonResponse(actionGetInitialData(ss, payload));
      case "submitOccurrence":
        return buildJsonResponse(actionSubmitOccurrence(ss, payload));
      case "reviewOccurrence":
        return buildJsonResponse(actionReviewOccurrence(ss, payload));
      case "adminManageAnalyst":
        return buildJsonResponse(actionAdminManageAnalyst(ss, payload));
      default:
        return buildJsonResponse({ ok: false, error: "Ação desconhecida: " + action });
    }
  } catch (err) {
    return buildJsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function buildJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error("Aba obrigatória não encontrada na planilha: " + name);
  }
  return sheet;
}

function formatDateCell(val) {
  if (!val) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    const tz = Session.getScriptTimeZone() || "America/Sao_Paulo";
    return Utilities.formatDate(val, tz, "yyyy-MM-dd");
  }
  return String(val).trim();
}

function parseIntList(str) {
  if (!str) return [];
  return String(str)
    .split(",")
    .map(function (s) { return parseInt(s.trim(), 10); })
    .filter(function (n) { return !isNaN(n); });
}

function ensureDefaultSupervisors(ss) {
  const sheet = getSheet(ss, SHEET_NAMES.USERS);
  const data = sheet.getDataRange().getValues();
  const existingEmails = {};
  for (let i = 1; i < data.length; i++) {
    const em = String(data[i][2] || "").trim().toLowerCase();
    if (em) existingEmails[em] = true;
  }

  DEFAULT_SUPERVISORS.forEach(function (sup) {
    if (!existingEmails[sup.email]) {
      sheet.appendRow([
        sup.id,
        sup.nome,
        sup.email,
        sup.senha,
        "Supervisor",
        "Todas",
        "SIM",
        "",
        "Ativo",
        "",
        ""
      ]);
    }
  });
}

function actionGetPublicData(ss) {
  const users = getUsersList(ss);
  const supervisors = users
    .filter(function (u) {
      return u.perfil === "Supervisor" && u.statusColaborador !== "Demitido";
    })
    .map(function (s) {
      return { id: s.id, nome: s.nome, email: s.email };
    });

  return {
    ok: true,
    supervisors: supervisors,
    scales: getScalesMap(ss)
  };
}

function actionRegisterAnalyst(ss, payload) {
  const nome = String(payload.nome || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const supervisorResponsavel = String(payload.supervisorResponsavel || "").trim().toLowerCase();
  const escalaPadrao = String(payload.escalaPadrao || "3").trim();
  const diasPresenciais = String(payload.diasPresenciais || "2,4").trim();

  if (!nome || !email) {
    return { ok: false, error: "Informe seu nome completo e e-mail." };
  }

  const sheet = getSheet(ss, SHEET_NAMES.USERS);
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const rowEmail = String(data[i][2] || "").trim().toLowerCase();
    if (rowEmail === email) {
      const perfil = String(data[i][4] || "Analista").trim();
      if (perfil === "Supervisor") {
        return { ok: false, error: "Este e-mail pertence a um supervisor. Use a aba Supervisor." };
      }

      const status = String(data[i][8] || "Ativo").trim();
      const dataDesligamento = formatDateCell(data[i][9]);
      const todayStr = formatDateCell(new Date());
      if (status === "Demitido" && dataDesligamento && todayStr >= dataDesligamento) {
        return { ok: false, error: "Cadastro desligado em " + dataDesligamento + ". Contate a supervisão." };
      }

      sheet.getRange(i + 1, 2).setValue(nome);
      sheet.getRange(i + 1, 6).setValue(escalaPadrao);
      sheet.getRange(i + 1, 8).setValue(supervisorResponsavel);
      sheet.getRange(i + 1, 11).setValue(diasPresenciais);

      return {
        ok: true,
        analyst: {
          id: String(data[i][0] || "").trim(),
          nome: nome,
          email: email,
          perfil: "Analista",
          escalaPadrao: escalaPadrao,
          primeiroAcesso: false,
          supervisorResponsavel: supervisorResponsavel,
          statusColaborador: status,
          dataDesligamento: dataDesligamento,
          diasPresenciais: diasPresenciais
        }
      };
    }
  }

  const id = "USR-" + String(Date.now()).slice(-6);
  sheet.appendRow([
    id,
    nome,
    email,
    "",
    "Analista",
    escalaPadrao,
    "NÃO",
    supervisorResponsavel,
    "Ativo",
    "",
    diasPresenciais
  ]);

  return {
    ok: true,
    analyst: {
      id: id,
      nome: nome,
      email: email,
      perfil: "Analista",
      escalaPadrao: escalaPadrao,
      primeiroAcesso: false,
      supervisorResponsavel: supervisorResponsavel,
      statusColaborador: "Ativo",
      dataDesligamento: "",
      diasPresenciais: diasPresenciais
    }
  };
}

function actionLogin(ss, payload) {
  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "").trim();

  if (!email || !password) {
    return { ok: false, error: "Informe e-mail e senha." };
  }

  const usersSheet = getSheet(ss, SHEET_NAMES.USERS);
  const data = usersSheet.getDataRange().getValues();
  const todayStr = formatDateCell(new Date());

  for (let i = 1; i < data.length; i++) {
    const rowEmail = String(data[i][2] || "").trim().toLowerCase();
    const rowPass = String(data[i][3] || "").trim();
    const perfil = String(data[i][4] || "Analista").trim();
    const status = String(data[i][8] || "Ativo").trim();
    const dataDesligamento = formatDateCell(data[i][9]);

    if (rowEmail === email) {
      if (perfil !== "Supervisor") {
        return { ok: false, error: "Analistas não precisam de senha. Utilize a aba Analista." };
      }
      if (rowPass !== password) {
        return { ok: false, error: "Senha incorreta." };
      }
      if (status === "Demitido" && dataDesligamento && todayStr >= dataDesligamento) {
        return { ok: false, error: "Acesso bloqueado por desligamento em " + dataDesligamento + "." };
      }

      return {
        ok: true,
        user: {
          id: String(data[i][0] || "").trim(),
          nome: String(data[i][1] || "").trim(),
          email: rowEmail,
          perfil: "Supervisor",
          escalaPadrao: String(data[i][5] || "Todas").trim(),
          primeiroAcesso: String(data[i][6] || "").trim().toUpperCase() === "SIM",
          supervisorResponsavel: "",
          statusColaborador: status,
          dataDesligamento: dataDesligamento
        }
      };
    }
  }

  return { ok: false, error: "Supervisor não encontrado na base." };
}

function actionChangePassword(ss, payload) {
  const email = String(payload.email || "").trim().toLowerCase();
  const newPassword = String(payload.newPassword || "").trim();

  if (!email || newPassword.length < 4) {
    return { ok: false, error: "A nova senha deve ter pelo menos 4 caracteres." };
  }

  const usersSheet = getSheet(ss, SHEET_NAMES.USERS);
  const data = usersSheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    const rowEmail = String(data[i][2] || "").trim().toLowerCase();
    if (rowEmail === email) {
      usersSheet.getRange(i + 1, 4).setValue(newPassword);
      usersSheet.getRange(i + 1, 7).setValue("NÃO");
      return { ok: true };
    }
  }

  return { ok: false, error: "Usuário não encontrado." };
}

function actionGetInitialData(ss, payload) {
  const email = String(payload.email || "").trim().toLowerCase();
  const perfil = String(payload.perfil || "Analista").trim();

  const scales = getScalesMap(ss);
  const occurrences = getOccurrencesList(ss, email, perfil);
  const adminAdjustments = getAdminAdjustmentsList(ss, email, perfil);
  const users = getUsersList(ss);
  const selfUser = users.find(function (u) { return u.email === email; }) || null;
  const analysts = users.filter(function (u) { return u.perfil === "Analista"; });
  const supervisors = users
    .filter(function (u) { return u.perfil === "Supervisor" && u.statusColaborador !== "Demitido"; })
    .map(function (s) { return { id: s.id, nome: s.nome, email: s.email }; });

  return {
    ok: true,
    scales: scales,
    occurrences: occurrences,
    adminAdjustments: adminAdjustments,
    selfUser: selfUser,
    analysts: analysts,
    supervisors: supervisors
  };
}

function getUsersList(ss) {
  const sheet = getSheet(ss, SHEET_NAMES.USERS);
  const data = sheet.getDataRange().getValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const email = String(data[i][2] || "").trim().toLowerCase();
    if (!email) continue;
    list.push({
      id: String(data[i][0] || "").trim(),
      nome: String(data[i][1] || "").trim(),
      email: email,
      perfil: String(data[i][4] || "Analista").trim(),
      escalaPadrao: String(data[i][5] || "3").trim(),
      primeiroAcesso: String(data[i][6] || "").trim().toUpperCase() === "SIM",
      supervisorResponsavel: String(data[i][7] || "").trim().toLowerCase(),
      statusColaborador: String(data[i][8] || "Ativo").trim(),
      dataDesligamento: formatDateCell(data[i][9]),
      diasPresenciais: String(data[i][10] || "2,4").trim()
    });
  }
  return list;
}

function getScalesMap(ss) {
  const sheet = getSheet(ss, SHEET_NAMES.SCALES);
  const data = sheet.getDataRange().getValues();
  const result = { "1": {}, "2": {}, "3": {} };

  for (let i = 1; i < data.length; i++) {
    const turma = String(data[i][0] || "").trim();
    const anoMes = String(data[i][1] || "").trim();
    if (!turma || !anoMes) continue;
    if (!result[turma]) result[turma] = {};

    result[turma][anoMes] = {
      off: parseIntList(data[i][2]),
      holiday: parseIntList(data[i][3]),
      optional: parseIntList(data[i][4])
    };
  }
  return result;
}

function getOccurrencesList(ss, email, perfil) {
  const sheet = getSheet(ss, SHEET_NAMES.OCCURRENCES);
  const data = sheet.getDataRange().getValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const id = String(data[i][0] || "").trim();
    if (!id) continue;

    const rowEmail = String(data[i][3] || "").trim().toLowerCase();
    if (perfil !== "Supervisor" && email && rowEmail !== email) {
      continue;
    }

    list.push({
      id: id,
      dataRegistro: formatDateCell(data[i][1]),
      dataEscala: formatDateCell(data[i][2]),
      emailAnalista: rowEmail,
      nomeAnalista: String(data[i][4] || "").trim(),
      turmaEscala: String(data[i][5] || "").trim(),
      tipoOcorrencia: String(data[i][6] || "").trim(),
      horasExtrasMin: Number(data[i][7] || 0),
      modalidade: String(data[i][8] || "").trim(),
      observacao: String(data[i][9] || "").trim(),
      notificarSupervisor: String(data[i][10] || "").trim(),
      statusSupervisao: String(data[i][11] || "Pendente").trim(),
      dataValidacao: formatDateCell(data[i][12]),
      comentarioSupervisor: String(data[i][13] || "").trim()
    });
  }
  return list;
}

function getAdminAdjustmentsList(ss, email, perfil) {
  const sheet = getSheet(ss, SHEET_NAMES.ADMIN_ADJUSTMENTS);
  const data = sheet.getDataRange().getValues();
  const list = [];

  for (let i = 1; i < data.length; i++) {
    const id = String(data[i][0] || "").trim();
    if (!id) continue;

    const rowEmailAnalista = String(data[i][3] || "").trim().toLowerCase();
    if (perfil !== "Supervisor" && email && rowEmailAnalista !== email) {
      continue;
    }

    list.push({
      id: id,
      dataRegistro: formatDateCell(data[i][1]),
      emailSupervisor: String(data[i][2] || "").trim().toLowerCase(),
      emailAnalista: rowEmailAnalista,
      nomeAnalista: String(data[i][4] || "").trim(),
      tipoAjuste: String(data[i][5] || "").trim(),
      dataInicio: formatDateCell(data[i][6]),
      dataFim: formatDateCell(data[i][7]),
      novoStatus: String(data[i][8] || "").trim(),
      novaModalidade: String(data[i][9] || "").trim(),
      novaTurma: String(data[i][10] || "").trim(),
      observacao: String(data[i][11] || "").trim()
    });
  }
  return list;
}

function actionSubmitOccurrence(ss, payload) {
  const sheet = getSheet(ss, SHEET_NAMES.OCCURRENCES);
  const id = "OCR-" + String(Date.now()).slice(-6);
  const nowStr = formatDateCell(new Date());
  const notify = payload.notificarSupervisor ? "SIM" : "NÃO";
  const statusSup = payload.notificarSupervisor ? "Pendente" : "Apenas Registro";

  const row = [
    id,
    nowStr,
    String(payload.dataEscala || "").trim(),
    String(payload.emailAnalista || "").trim().toLowerCase(),
    String(payload.nomeAnalista || "").trim(),
    String(payload.turmaEscala || "3").trim(),
    String(payload.tipoOcorrencia || "").trim(),
    Number(payload.horasExtrasMin || 0),
    String(payload.modalidade || "").trim(),
    String(payload.observacao || "").trim(),
    notify,
    statusSup,
    "",
    ""
  ];

  sheet.appendRow(row);

  return {
    ok: true,
    occurrence: {
      id: id,
      dataRegistro: nowStr,
      dataEscala: row[2],
      emailAnalista: row[3],
      nomeAnalista: row[4],
      turmaEscala: row[5],
      tipoOcorrencia: row[6],
      horasExtrasMin: row[7],
      modalidade: row[8],
      observacao: row[9],
      notificarSupervisor: notify,
      statusSupervisao: statusSup,
      dataValidacao: "",
      comentarioSupervisor: ""
    }
  };
}

function actionReviewOccurrence(ss, payload) {
  const targetId = String(payload.id || "").trim();
  const decision = String(payload.decision || "").trim();
  const comment = String(payload.comentario || "").trim();

  if (!targetId || (decision !== "Aprovado" && decision !== "Rejeitado")) {
    return { ok: false, error: "Parâmetros de validação inválidos." };
  }

  const sheet = getSheet(ss, SHEET_NAMES.OCCURRENCES);
  const data = sheet.getDataRange().getValues();
  const nowStr = formatDateCell(new Date());

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0] || "").trim() === targetId) {
      sheet.getRange(i + 1, 12).setValue(decision);
      sheet.getRange(i + 1, 13).setValue(nowStr);
      sheet.getRange(i + 1, 14).setValue(comment);
      return { ok: true, id: targetId, statusSupervisao: decision, dataValidacao: nowStr };
    }
  }

  return { ok: false, error: "Ocorrência não encontrada." };
}

function actionAdminManageAnalyst(ss, payload) {
  const emailSupervisor = String(payload.emailSupervisor || "").trim().toLowerCase();
  const emailAnalista = String(payload.emailAnalista || "").trim().toLowerCase();
  const nomeAnalista = String(payload.nomeAnalista || "").trim();
  const tipoAjuste = String(payload.tipoAjuste || "").trim();
  const dataInicio = String(payload.dataInicio || "").trim();
  const dataFim = String(payload.dataFim || dataInicio).trim();
  const novoStatus = String(payload.novoStatus || "").trim();
  const novaModalidade = String(payload.novaModalidade || "").trim();
  const novaTurma = String(payload.novaTurma || "").trim();
  const observacao = String(payload.observacao || "").trim();

  if (!emailAnalista || !tipoAjuste) {
    return { ok: false, error: "Analista ou tipo de ajuste não informado." };
  }

  const usersSheet = getSheet(ss, SHEET_NAMES.USERS);
  const usersData = usersSheet.getDataRange().getValues();

  for (let i = 1; i < usersData.length; i++) {
    const rowEmail = String(usersData[i][2] || "").trim().toLowerCase();
    if (rowEmail === emailAnalista) {
      if (tipoAjuste === "Troca de Escala" && novaTurma) {
        usersSheet.getRange(i + 1, 6).setValue(novaTurma);
      } else if (tipoAjuste === "Demissao" || tipoAjuste === "Demissão") {
        usersSheet.getRange(i + 1, 9).setValue("Demitido");
        usersSheet.getRange(i + 1, 10).setValue(dataInicio);
      } else if (tipoAjuste === "Reativar") {
        usersSheet.getRange(i + 1, 9).setValue("Ativo");
        usersSheet.getRange(i + 1, 10).setValue("");
      }
      break;
    }
  }

  if (tipoAjuste === "Troca de Escala" || tipoAjuste === "Reativar") {
    return { ok: true };
  }

  const adjSheet = getSheet(ss, SHEET_NAMES.ADMIN_ADJUSTMENTS);
  const id = "ADJ-" + String(Date.now()).slice(-6);
  const nowStr = formatDateCell(new Date());

  const row = [
    id,
    nowStr,
    emailSupervisor,
    emailAnalista,
    nomeAnalista,
    tipoAjuste,
    dataInicio,
    dataFim,
    novoStatus,
    novaModalidade,
    novaTurma,
    observacao
  ];

  adjSheet.appendRow(row);

  return {
    ok: true,
    adjustment: {
      id: id,
      dataRegistro: nowStr,
      emailSupervisor: emailSupervisor,
      emailAnalista: emailAnalista,
      nomeAnalista: nomeAnalista,
      tipoAjuste: tipoAjuste,
      dataInicio: dataInicio,
      dataFim: dataFim,
      novoStatus: novoStatus,
      novaModalidade: novaModalidade,
      novaTurma: novaTurma,
      observacao: observacao
    }
  };
}
