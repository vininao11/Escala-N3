function doGet(e) {
  return handleRequest(e, null);
}

function doPost(e) {
  var body = null;
  if (e && e.postData && e.postData.contents) {
    try {
      body = JSON.parse(e.postData.contents);
    } catch (err) {
      return jsonResponse({ ok: false, error: "JSON inválido" });
    }
  }
  return handleRequest(e, body);
}

function handleRequest(e, body) {
  var params = (e && e.parameter) ? e.parameter : {};
  var action = (body && body.action) ? body.action : (params.action || "ping");

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (action === "ping") {
      return jsonResponse({ ok: true, message: "PicPay Escala Relato N3 API ativa" });
    }
    if (action === "login") {
      return actionLogin(ss, body || params);
    }
    if (action === "changePassword") {
      return actionChangePassword(ss, body || params);
    }
    if (action === "getInitialData") {
      return actionGetInitialData(ss, body || params);
    }
    if (action === "submitOccurrence") {
      return actionSubmitOccurrence(ss, body || params);
    }
    if (action === "reviewOccurrence") {
      return actionReviewOccurrence(ss, body || params);
    }
    if (action === "adminManageAnalyst") {
      return actionAdminManageAnalyst(ss, body || params);
    }
    return jsonResponse({ ok: false, error: "Ação desconhecida" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheetData(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0].map(function(h) { return String(h).trim(); });
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var rowObj = { _rowIndex: i + 1 };
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = values[i][j];
    }
    rows.push(rowObj);
  }
  return rows;
}

function formatDateCell(val) {
  if (!val) return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    var y = val.getFullYear();
    var m = ("0" + (val.getMonth() + 1)).slice(-2);
    var d = ("0" + val.getDate()).slice(-2);
    return y + "-" + m + "-" + d;
  }
  return String(val).trim();
}

function getNowStamp() {
  var now = new Date();
  return now.getFullYear() + "-" +
    ("0" + (now.getMonth() + 1)).slice(-2) + "-" +
    ("0" + now.getDate()).slice(-2) + " " +
    ("0" + now.getHours()).slice(-2) + ":" +
    ("0" + now.getMinutes()).slice(-2);
}

function getTodayStr() {
  var now = new Date();
  return now.getFullYear() + "-" +
    ("0" + (now.getMonth() + 1)).slice(-2) + "-" +
    ("0" + now.getDate()).slice(-2);
}

function actionLogin(ss, payload) {
  var email = String(payload.email || "").trim().toLowerCase();
  var password = String(payload.password || "").trim();
  if (!email || !password) {
    return jsonResponse({ ok: false, error: "Informe e-mail e senha." });
  }

  var sheet = ss.getSheetByName("Usuarios");
  var users = getSheetData(sheet);
  var todayStr = getTodayStr();

  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    var uEmail = String(u.Email || "").trim().toLowerCase();
    var uPass = String(u.Senha || "").trim();
    var ativo = String(u.Ativo || "SIM").trim().toUpperCase();
    var statusColab = String(u.Status_Colaborador || "Ativo").trim();
    var dataDeslig = formatDateCell(u.Data_Desligamento);

    if (uEmail === email && uPass === password) {
      if (ativo !== "SIM") {
        return jsonResponse({ ok: false, error: "Acesso desativado. Contate a supervisão." });
      }
      if (statusColab === "Demitido" && dataDeslig && todayStr >= dataDeslig) {
        return jsonResponse({ ok: false, error: "Acesso encerrado conforme desligamento." });
      }
      return jsonResponse({
        ok: true,
        user: {
          id: String(u.ID_Usuario || ""),
          nome: String(u.Nome || ""),
          email: uEmail,
          perfil: String(u.Perfil || "Analista"),
          escalaPadrao: String(u.Escala_Padrao || "3"),
          primeiroAcesso: String(u.Primeiro_Acesso || "NÃO").trim().toUpperCase() === "SIM",
          notificarApp: String(u.Notificar_App || "SIM").trim().toUpperCase() === "SIM",
          supervisorResponsavel: String(u.Supervisor_Responsavel || "").trim().toLowerCase(),
          statusColaborador: statusColab,
          dataDesligamento: dataDeslig,
          diasPresenciais: String(u.Dias_Presenciais || "2,4").trim()
        }
      });
    }
  }
  return jsonResponse({ ok: false, error: "E-mail ou senha incorretos." });
}

function actionChangePassword(ss, payload) {
  var email = String(payload.email || "").trim().toLowerCase();
  var newPassword = String(payload.newPassword || "").trim();
  if (!email || newPassword.length < 6) {
    return jsonResponse({ ok: false, error: "A nova senha deve ter pelo menos 6 caracteres." });
  }

  var sheet = ss.getSheetByName("Usuarios");
  var users = getSheetData(sheet);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var colSenha = headers.indexOf("Senha") + 1;
  var colPrimeiro = headers.indexOf("Primeiro_Acesso") + 1;

  for (var i = 0; i < users.length; i++) {
    var uEmail = String(users[i].Email || "").trim().toLowerCase();
    if (uEmail === email) {
      var rowIdx = users[i]._rowIndex;
      if (colSenha > 0) sheet.getRange(rowIdx, colSenha).setValue(newPassword);
      if (colPrimeiro > 0) sheet.getRange(rowIdx, colPrimeiro).setValue("NÃO");
      return jsonResponse({ ok: true });
    }
  }
  return jsonResponse({ ok: false, error: "Usuário não encontrado." });
}

function actionGetInitialData(ss, payload) {
  var email = String(payload.email || "").trim().toLowerCase();
  var perfil = String(payload.perfil || "Analista").trim();

  var escSheet = ss.getSheetByName("Escalas_Base");
  var escRows = escSheet ? getSheetData(escSheet) : [];
  var scales = { "1": {}, "2": {}, "3": {} };

  for (var i = 0; i < escRows.length; i++) {
    var r = escRows[i];
    var turma = String(r.Turma_Escala || "").trim();
    var mes = formatDateCell(r.Mes_Ref).slice(0, 7);
    if (!turma || !mes) continue;
    if (!scales[turma]) scales[turma] = {};
    scales[turma][mes] = {
      off: parseDayList(r.Dias_Folga),
      holiday: parseDayList(r.Feriados),
      optional: parseDayList(r.Ponto_Facultativo)
    };
  }

  var ocrSheet = ss.getSheetByName("Ocorrencias");
  var ocrRows = ocrSheet ? getSheetData(ocrSheet) : [];
  var occurrences = [];

  for (var j = 0; j < ocrRows.length; j++) {
    var o = ocrRows[j];
    var oEmail = String(o.Email_Analista || "").trim().toLowerCase();
    if (perfil === "Supervisor" || oEmail === email) {
      occurrences.push({
        id: String(o.ID_Ocorrencia || ""),
        dataRegistro: String(o.Data_Registro || ""),
        dataEscala: formatDateCell(o.Data_Escala),
        emailAnalista: oEmail,
        nomeAnalista: String(o.Nome_Analista || ""),
        turmaEscala: String(o.Turma_Escala || ""),
        tipoOcorrencia: String(o.Tipo_Ocorrencia || ""),
        horasExtrasMin: Number(o.Horas_Extras_Min || 0),
        modalidade: String(o.Modalidade || ""),
        observacao: String(o.Observacao || ""),
        notificarSupervisor: String(o.Notificar_Supervisor || "SIM").trim().toUpperCase(),
        statusSupervisao: String(o.Status_Supervisao || "Pendente"),
        dataValidacao: String(o.Data_Validacao || ""),
        comentarioSupervisor: String(o.Comentario_Supervisor || "")
      });
    }
  }

  var adjSheet = ss.getSheetByName("Ajustes_Escala_Admin");
  var adjRows = adjSheet ? getSheetData(adjSheet) : [];
  var adminAdjustments = [];

  for (var k = 0; k < adjRows.length; k++) {
    var a = adjRows[k];
    var aEmail = String(a.Email_Analista || "").trim().toLowerCase();
    if (perfil === "Supervisor" || aEmail === email) {
      adminAdjustments.push({
        id: String(a.ID_Ajuste || ""),
        dataRegistro: String(a.Data_Registro || ""),
        emailSupervisor: String(a.Email_Supervisor || "").trim().toLowerCase(),
        emailAnalista: aEmail,
        nomeAnalista: String(a.Nome_Analista || ""),
        tipoAjuste: String(a.Tipo_Ajuste || ""),
        dataInicio: formatDateCell(a.Data_Inicio),
        dataFim: formatDateCell(a.Data_Fim),
        novoStatus: String(a.Novo_Status || ""),
        novaModalidade: String(a.Nova_Modalidade || ""),
        novaTurma: String(a.Nova_Turma || ""),
        observacao: String(a.Observacao || "")
      });
    }
  }

  var usrSheet = ss.getSheetByName("Usuarios");
  var usrRows = usrSheet ? getSheetData(usrSheet) : [];
  var analysts = [];
  var selfUser = null;

  for (var m = 0; m < usrRows.length; m++) {
    var u = usrRows[m];
    var uEmail = String(u.Email || "").trim().toLowerCase();
    var uPerfil = String(u.Perfil || "Analista").trim();
    var ativo = String(u.Ativo || "SIM").trim().toUpperCase();
    var item = {
      id: String(u.ID_Usuario || ""),
      nome: String(u.Nome || ""),
      email: uEmail,
      perfil: uPerfil,
      escalaPadrao: String(u.Escala_Padrao || "3").trim(),
      supervisorResponsavel: String(u.Supervisor_Responsavel || "").trim().toLowerCase(),
      statusColaborador: String(u.Status_Colaborador || "Ativo").trim(),
      dataDesligamento: formatDateCell(u.Data_Desligamento),
      diasPresenciais: String(u.Dias_Presenciais || "2,4").trim(),
      ativo: ativo
    };
    if (uEmail === email) {
      selfUser = item;
    }
    if (perfil === "Supervisor" && uPerfil === "Analista" && ativo === "SIM") {
      analysts.push(item);
    }
  }

  return jsonResponse({
    ok: true,
    scales: scales,
    occurrences: occurrences,
    adminAdjustments: adminAdjustments,
    analysts: analysts,
    selfUser: selfUser
  });
}

function parseDayList(val) {
  if (val === null || val === undefined || val === "") return [];
  if (typeof val === "number") return [val];
  return String(val)
    .split(",")
    .map(function(s) { return Number(s.trim()); })
    .filter(function(n) { return !isNaN(n) && n > 0; });
}

function actionSubmitOccurrence(ss, payload) {
  var sheet = ss.getSheetByName("Ocorrencias");
  var stamp = getNowStamp();
  var id = "OCR-" + String(new Date().getTime()).slice(-6);
  var notifyFlag = payload.notificarSupervisor ? "SIM" : "NÃO";
  var statusSup = payload.notificarSupervisor ? "Pendente" : "Apenas Registro";

  sheet.appendRow([
    id,
    stamp,
    String(payload.dataEscala || ""),
    String(payload.emailAnalista || "").trim().toLowerCase(),
    String(payload.nomeAnalista || ""),
    String(payload.turmaEscala || ""),
    String(payload.tipoOcorrencia || ""),
    Number(payload.horasExtrasMin || 0),
    String(payload.modalidade || ""),
    String(payload.observacao || ""),
    notifyFlag,
    statusSup,
    "",
    ""
  ]);

  return jsonResponse({
    ok: true,
    occurrence: {
      id: id,
      dataRegistro: stamp,
      dataEscala: String(payload.dataEscala || ""),
      emailAnalista: String(payload.emailAnalista || "").trim().toLowerCase(),
      nomeAnalista: String(payload.nomeAnalista || ""),
      turmaEscala: String(payload.turmaEscala || ""),
      tipoOcorrencia: String(payload.tipoOcorrencia || ""),
      horasExtrasMin: Number(payload.horasExtrasMin || 0),
      modalidade: String(payload.modalidade || ""),
      observacao: String(payload.observacao || ""),
      notificarSupervisor: notifyFlag,
      statusSupervisao: statusSup,
      dataValidacao: "",
      comentarioSupervisor: ""
    }
  });
}

function actionReviewOccurrence(ss, payload) {
  var id = String(payload.id || "").trim();
  var decision = String(payload.decision || "Aprovado").trim();
  var comment = String(payload.comentario || "").trim();
  if (!id) return jsonResponse({ ok: false, error: "ID inválido." });

  var sheet = ss.getSheetByName("Ocorrencias");
  var rows = getSheetData(sheet);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var colStatus = headers.indexOf("Status_Supervisao") + 1;
  var colDataVal = headers.indexOf("Data_Validacao") + 1;
  var colComent = headers.indexOf("Comentario_Supervisor") + 1;
  var stamp = getNowStamp();

  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].ID_Ocorrencia || "").trim() === id) {
      var rIdx = rows[i]._rowIndex;
      if (colStatus > 0) sheet.getRange(rIdx, colStatus).setValue(decision);
      if (colDataVal > 0) sheet.getRange(rIdx, colDataVal).setValue(stamp);
      if (colComent > 0) sheet.getRange(rIdx, colComent).setValue(comment);
      return jsonResponse({ ok: true, dataValidacao: stamp });
    }
  }
  return jsonResponse({ ok: false, error: "Ocorrência não encontrada." });
}

function actionAdminManageAnalyst(ss, payload) {
  var emailAnalista = String(payload.emailAnalista || "").trim().toLowerCase();
  var emailSup = String(payload.emailSupervisor || "").trim().toLowerCase();
  var tipoAjuste = String(payload.tipoAjuste || "Ajuste Pontual").trim();
  var dataInicio = String(payload.dataInicio || "").trim();
  var dataFim = String(payload.dataFim || dataInicio).trim();
  var novoStatus = String(payload.novoStatus || "").trim();
  var novaModalidade = String(payload.novaModalidade || "").trim();
  var novaTurma = String(payload.novaTurma || "").trim();
  var obs = String(payload.observacao || "").trim();

  if (!emailAnalista) return jsonResponse({ ok: false, error: "Analista não informado." });

  var usrSheet = ss.getSheetByName("Usuarios");
  var users = getSheetData(usrSheet);
  var headers = usrSheet.getRange(1, 1, 1, usrSheet.getLastColumn()).getValues()[0];
  var colEscala = headers.indexOf("Escala_Padrao") + 1;
  var colStatusColab = headers.indexOf("Status_Colaborador") + 1;
  var colDataDeslig = headers.indexOf("Data_Desligamento") + 1;

  var nomeAnalista = String(payload.nomeAnalista || "");
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].Email || "").trim().toLowerCase() === emailAnalista) {
      var rIdx = users[i]._rowIndex;
      if (!nomeAnalista) nomeAnalista = String(users[i].Nome || "");
      if (novaTurma && colEscala > 0) {
        usrSheet.getRange(rIdx, colEscala).setValue(novaTurma);
      }
      if (tipoAjuste === "Demissao") {
        if (colStatusColab > 0) usrSheet.getRange(rIdx, colStatusColab).setValue("Demitido");
        if (colDataDeslig > 0 && dataInicio) usrSheet.getRange(rIdx, colDataDeslig).setValue(dataInicio);
      } else if (tipoAjuste === "Reativar") {
        if (colStatusColab > 0) usrSheet.getRange(rIdx, colStatusColab).setValue("Ativo");
        if (colDataDeslig > 0) usrSheet.getRange(rIdx, colDataDeslig).setValue("");
      }
      break;
    }
  }

  var adjSheet = ss.getSheetByName("Ajustes_Escala_Admin");
  var stamp = getNowStamp();
  var id = "ADJ-" + String(new Date().getTime()).slice(-6);

  if (adjSheet && tipoAjuste !== "Troca de Escala" && tipoAjuste !== "Reativar") {
    adjSheet.appendRow([
      id,
      stamp,
      emailSup,
      emailAnalista,
      nomeAnalista,
      tipoAjuste,
      dataInicio,
      dataFim,
      novoStatus,
      novaModalidade,
      novaTurma,
      obs
    ]);
  }

  return jsonResponse({
    ok: true,
    adjustment: {
      id: id,
      dataRegistro: stamp,
      emailSupervisor: emailSup,
      emailAnalista: emailAnalista,
      nomeAnalista: nomeAnalista,
      tipoAjuste: tipoAjuste,
      dataInicio: dataInicio,
      dataFim: dataFim,
      novoStatus: novoStatus,
      novaModalidade: novaModalidade,
      novaTurma: novaTurma,
      observacao: obs
    }
  });
}
