/**
 * Central TRX · Edição — v30 (14/12/2026): a medicaoAuto devolve os acessos do arquivo que já estão em
 * medição com nota emitida (jaFaturados); a página tira esses laudos do PDF de fechamento.
 * v29 (14/12/2026): teto da AF. Cada pagamento sai da AF correta (Marcos): a medição
 *   de um pacote ou bolsão para de contar no teto de laudos dele (linhas pacote da Producao_Params, que a
 *   página manda); o que passa do teto fica fora da nota e a tela avisa que falta a AF nova.
 *   v28 (14/12/2026): fechamento mensal de 15 a 14, sem pacote nem bolsão (regra do
 *   Marcos). medicaoAuto conta os laudos pelo período de cada medição sem nota, seja qual for a letra;
 *   não usa mais o acumulado menos as anteriores.
 *   v27 (14/12/2026): fechamento automático. Regra do Marcos (14/12/2026): a
 *   Carla só sobe a planilha; nada depende de correção à mão. Três ações novas, usadas pela aba
 *   Relatórios logo depois de ler o arquivo: medicaoAuto (escolhe sozinha a medição aberta da Parte
 *   e grava os laudos por período), notasSincronizar (guarda os laudos de cada medição na
 *   Notas_Laudos pela contagem da aba de medições, sem repetir exame que já está em outra nota, e
 *   abre a linha da Notas_Fiscais com bruto, retenções e líquido calculados quando a medição já
 *   tem número de nota) e notaDados (número e data da nota e data do pagamento, digitados na tela).
 *   v26 (11/12/2026): a nota diz se já foi recebida. demonstrativoNotas e
 *   demonstrativoMedico devolvem "recebida" (data) por nota: vale a coluna Recebida_em da aba
 *   Notas_Fiscais e, vazia, a coluna "Pago em" da linha da medição (Medicoes ou Medicoes_<sigla>).
 *   O fechamento de repasse por médico usa isso para dizer se o repasse já pode ser pago (regra do
 *   Marcos: o médico recebe só os exames das notas já pagas). Pedido do Marcos, 11/12/2026.
 *   v25 (11/12/2026): a produção ACUMULA por intervalo de datas e a medição
 *   respeita o fim do período. producaoLancar deixa de trocar o mês inteiro: só sai da aba o bloco
 *   cujo intervalo de assinatura cabe dentro do arquivo novo; bloco de outros dias fica como está
 *   e arquivo que cobre só parte de um bloco não é gravado. medicaoGravar recebe os laudos por dia
 *   (m.porDia): a medição escolhida fica com o que foi finalizado até o fim do período dela e o
 *   que veio depois vai para as medições seguintes da mesma Parte. Pedido do Marcos, 11/12/2026.
 *   v23 (07/12/2026): demonstrativo por médico na nota fiscal. A aba Relatórios
 *   lista as notas com laudos guardados (aba Notas_Laudos da planilha de cobrança), a Carla escolhe a
 *   nota e o médico e recebe laudos, valor faturado, PJ e CNPJ (aba Medicos_PJ) e o repasse pela
 *   régua da Producao_Params (o item principal; impostos ficam com a contabilidade). A aba
 *   Relatórios também guarda os laudos de uma nota nova (notaLaudosGravar). Pedido do Marcos.
 *   v22 (05/12/2026): aviso por e-mail das notas gravadas direto na aba
 *   Historico (por exemplo, pelo Claude a pedido do Marcos). A coluna K "Avisado" guarda quando
 *   o e-mail saiu; as notas salvas pelo app já nascem avisadas. A função avisarNotasPendentes
 *   roda por acionador de tempo (a cada 10 minutos) e manda o e-mail de toda nota com marcação
 *   e K vazia, a partir de AVISO_DESDE. Pedido da Carla, 05/12/2026.
 *   v21 (01/12/2026): a medição na planilha de cobrança recebe todas as
 *   modalidades do hospital de uma vez (RM em F, TC em G, RX em H, coronária em U da mesma linha),
 *   porque a nota fiscal é uma só, no valor total. Cada contrato tem a sua aba: HRVJ em Medicoes,
 *   HRI em Medicoes_HRI (aberta em 01/12/2026), os próximos em Medicoes_<sigla>.
 *   v20 (30/11/2026): repasse do abdome total pelo par. A página manda quantas
 *   linhas de abdome total cada médico laudou (campo at) e producaoLancar aplica meio par por linha,
 *   lendo repasse_abdome_total_<MOD> (e a exceção "repasse_abdome_total_<MOD>: Nome") da Producao_Params.
 *   Sem a chave, nada muda. A coronária entra como modalidade ACOR (repasse_padrao_ACOR).
 *   v19 (29/11/2026): o roteiro comercial deixa de ficar embutido neste arquivo e
 *   passa a ser lido da aba Roteiro da Pipeline Licitações (cache de 10 minutos).
 *   v18 (20/11/2026): relatório, banco de entregas e produção POR HOSPITAL e
 *   por modalidade. entregaGuardar aceita contrato e modalidade (a RM do HRVJ segue na aba
 *   Entregas_HRVJ; o resto vai para a aba Entregas_Geral, criada na primeira gravação) e
 *   producaoLancar aplica o repasse da modalidade (repasse_padrao_TC, "repasse_TC: Nome").
 *   v17 (17/11/2026): banco de entregas do HRVJ (aba Entregas_HRVJ),
 *   medição na planilha de cobrança e produção restrita a producao_lancadores, com o repasse
 *   lido da Producao_Params. v16: producaoLancar. v15 (17/11/2026): Objetivos da semana (aba Objetivos) e e-mail para a
 *   equipe enviado pela Central (conta da TRX, resposta para quem escreveu; registro na aba Emails).
 *   v14 (16/11/2026): Feito, Ciente e Observação nas tarefas do bloco Hoje
 *   (aba Tarefas_Status na Pipeline TRX). v13 (15/11/2026): Mural da equipe (aba Mural).
 * App web (projeto próprio, separado dos scripts da planilha) que lê e grava na
 * "Pipeline TRX — Prospecção (fonte da verdade)" pelo ID em PLANILHA_ID.
 *
 * A planilha continua sendo a fonte da verdade. Desde a v12 o app roda como a
 * conta da TRX (implantar como "Executar como: eu" e acesso "Qualquer pessoa,
 * inclusive anônima") e quem usa se identifica por APELIDO + PIN, validados na
 * aba Equipe (coluna PIN; Ativo e Edicao diferentes de "não"). Ninguém precisa
 * de login Google, de autorizar o app nem de acesso à planilha. Toda função
 * chamada pela página valida a credencial antes de ler ou gravar; o histórico
 * registra o e-mail da pessoa da aba Equipe como autor.
 *
 * Cada frente é uma entrada em FRENTES: clínicas (Pipeline TRX), licitações e quadro de
 * credenciamento (Pipeline Licitações TRX, aba Licitacoes, separadas pela coluna Trilha).
 * Historico e Equipe ficam sempre na Pipeline TRX, para todas as frentes.
 */

const PLANILHA_ID = '1rdhgZ_ps8Ih-wwj1dF4WuQhVsz_CnCLJI8JJwTyK9u0';  // Pipeline TRX — Prospecção (fonte da verdade): clínicas, Historico e Equipe
const LICIT_ID = '1ReCnYKNThynTD6-xxvyuDKQ33pakPrZBDqg_1U0PPe8';    // Pipeline Licitações TRX (fonte da verdade)

// ROTEIRO-INICIO (v19, 29/11/2026: o roteiro mora na aba Roteiro da Pipeline Licitações, não no código)
function lerRoteiro_() {
  const cache = CacheService.getScriptCache();
  let txt = cache.get('roteiro_v1');
  if (!txt) {
    const aba = SpreadsheetApp.openById(LICIT_ID).getSheetByName('Roteiro');
    if (!aba) throw new Error('Aba Roteiro não encontrada na planilha Pipeline Licitações.');
    const obj = {};
    aba.getDataRange().getValues().slice(1).forEach(function (l) {
      const k = String(l[0] || '').trim();
      if (k) obj[k] = JSON.parse(l[1]);
    });
    ['regras', 'particulares', 'licitacoes', 'quadro'].forEach(function (k) {
      if (!obj[k]) throw new Error('Aba Roteiro sem a chave ' + k + '.');
    });
    txt = JSON.stringify(obj);
    cache.put('roteiro_v1', txt, 600);  // 10 minutos
  }
  return JSON.parse(txt);
}
const ROTEIRO = lerRoteiro_();
// ROTEIRO-FIM

// Fases e responsáveis seguem o roteiro comercial (aba Roteiro da Pipeline Licitações). A validação da planilha usa as mesmas listas.
const FASES_CLINICA = Object.keys(ROTEIRO.particulares.fases);
// Sem gestores desde 09/12/2026 (decisao do Marcos): o papel de gestor do contrato e da Carla.
const RESP_CLINICA = ['Carla', 'Socios medicos', 'Marcos', 'Bruno Sato', 'TI'];
const FASES_PROCESSO = ['Mapeado', 'Em contato', 'Contato feito', 'Lendo edital', 'Montando habilitacao', 'Documentos enviados', 'Proposta enviada',
  'Em analise', 'Em julgamento', 'Habilitado', 'Credenciado', 'Ganho', 'Implantacao', 'Em operacao', 'Perdido', 'Descartado'];
const FASES_SEM_PROCESSO = ['Em aberto', 'E-mail enviado', 'Documentos enviados', 'Respondeu', 'Reuniao marcada',
  'Sem interesse', 'Descartado'];
const ENVIO = ['Aguardando envio', 'Sem e-mail (achar contato)', 'Rascunho gerado', 'E-mail enviado',
  'Documentos enviados', 'Respondeu', 'Reenviar'];

const LEITURA_LIC = ['ID', 'Trilha', 'Fase', 'Situacao do envio', 'Encaixe', 'Score', 'Faixa', 'Dor', 'Prazo', 'Dias',
  'Orgao', 'Cidade', 'UF', 'Modalidade', 'Edital', 'Objeto', 'Valor estimado', 'Onde disputa', 'Bloqueio', 'Contato',
  'Cargo', 'Telefone', 'WhatsApp', 'E-mail', 'Proxima acao', 'Quando', 'Responsavel', 'Notas da Carla', 'Resultado',
  'Link edital', 'Link PNCP', 'Origem', 'Atualizado em'];

function doQuadro_(r) { return String(r.Origem || '').indexOf('Quadro') === 0 && !String(r.Edital || '').trim(); }

const FRENTES = {
  clinicas: {
    titulo: 'Clínicas particulares',
    planilha: PLANILHA_ID,
    aba: 'Pipeline',
    chave: 'Clinica',            // coluna que identifica a linha
    chave2: 'Cidade',            // desempate quando há nomes repetidos
    // colunas mostradas na lista e no detalhe (só leitura)
    leitura: ['Clinica', 'Cidade', 'UF', 'Prioridade', 'Modalidades', 'Gancho', 'Responsavel', 'Fase',
      'Decisor', 'Cargo', 'Telefone', 'WhatsApp', 'Email', 'LinkedIn', 'Toque_atual', 'Inicio_cadencia', 'Proximo_toque', 'Ultima_atualizacao',
      'Resultado', 'Notas', 'Proxima_Acao', 'Score', 'Faixa', 'Dor', 'Cobertura', 'Janela',
      'Sinal_de_compra', 'Necessidade', 'Sinal_operacional', 'Nota_RA', 'O_que_reclamam', 'Medido_em'],
    // colunas que a equipe pode mudar pelo app
    edicao: {
      Fase: { tipo: 'lista', opcoes: FASES_CLINICA },
      Responsavel: { tipo: 'lista', opcoes: RESP_CLINICA },
      Proxima_Acao: { tipo: 'texto' },
      Inicio_cadencia: { tipo: 'data' },
      Toque_atual: { tipo: 'lista', opcoes: ['', '0', '1', '2', '3', '4', '5', '6'] },
      Proximo_toque: { tipo: 'data' },
      Resultado: { tipo: 'texto' },
      Decisor: { tipo: 'texto' },
      Cargo: { tipo: 'texto' },
      Telefone: { tipo: 'tel' },
      WhatsApp: { tipo: 'whats' },
      Email: { tipo: 'email' }
    },
    carimbo: 'Ultima_atualizacao'   // gravado com a data de hoje a cada edição
  },
  licitacoes: {
    titulo: 'Licitações e credenciamentos',
    planilha: LICIT_ID,
    aba: 'Licitacoes',
    chave: 'ID',
    filtro: function (r) {
      if (r.Trilha === 'CREDENCIAMENTO' || r.Trilha === 'PREGAO' || r.Trilha === 'ENCERRADO') return true;
      return r.Trilha === 'DESCARTADOS' && !doQuadro_(r);
    },
    leitura: LEITURA_LIC,
    edicao: {
      Fase: { tipo: 'lista', opcoes: FASES_PROCESSO },
      Responsavel: { tipo: 'equipe' },
      'Proxima acao': { tipo: 'texto' },
      Quando: { tipo: 'data' },
      Contato: { tipo: 'texto' },
      Cargo: { tipo: 'texto' },
      Telefone: { tipo: 'tel' },
      WhatsApp: { tipo: 'whats' },
      'E-mail': { tipo: 'email' },
      Resultado: { tipo: 'texto' }
    }
  },
  quadro: {
    titulo: 'Quadro de credenciamento (municípios sem processo aberto)',
    planilha: LICIT_ID,
    aba: 'Licitacoes',
    chave: 'ID',
    filtro: function (r) {
      if (r.Trilha === 'SEM PROCESSO') return true;
      return r.Trilha === 'DESCARTADOS' && doQuadro_(r);
    },
    leitura: LEITURA_LIC,
    edicao: {
      Fase: { tipo: 'lista', opcoes: FASES_SEM_PROCESSO },
      'Situacao do envio': { tipo: 'lista', opcoes: ENVIO },
      Responsavel: { tipo: 'equipe' },
      'Proxima acao': { tipo: 'texto' },
      Quando: { tipo: 'data' },
      Contato: { tipo: 'texto' },
      Cargo: { tipo: 'texto' },
      Telefone: { tipo: 'tel' },
      WhatsApp: { tipo: 'whats' },
      'E-mail': { tipo: 'email' },
      Resultado: { tipo: 'texto' }
    }
  }
};

const ABA_HIST = 'Historico';
const ABA_EQUIPE = 'Equipe';
const TZ = 'America/Sao_Paulo';

/** Credencial apelido + PIN contra a aba Equipe. Entra quem tem PIN preenchido,
 *  Ativo diferente de "não" e Edicao diferente de "não". Devolve a pessoa ou null.
 *  Sem Session.getActiveUser(): com o app rodando como a conta da TRX, o login
 *  Google de quem acessa não identifica ninguém. */
function validar_(cred) {
  const a = String(cred && cred.apelido || '').trim().toLowerCase();
  const p = String(cred && cred.pin || '').trim();
  if (!a || !p) return null;
  return equipeComPin_().filter(function (q) {
    return q.apelido === a && q.edicao && q.pin && q.pin === p;
  })[0] || null;
}

/** Toda função chamada pela página começa por aqui. A página serve a qualquer um;
 *  os dados, não: sem credencial válida nada é lido nem gravado. */
function exigir_(cred) {
  const eu = validar_(cred);
  if (!eu) throw new Error('LOGIN: apelido ou PIN não conferem. Confira com o Marcos o seu PIN na aba Equipe.');
  return eu;
}

function doGet(e) {
  // A página abre para qualquer um e pede apelido + PIN; sem credencial válida nenhum dado sai.
  // Link vindo da Central (GitHub): ?f=clinicas|licitacoes|quadro&l=<linha da planilha> abre a linha direto.
  const t = HtmlService.createTemplateFromFile('Index');
  const p = (e && e.parameter) || {};
  t.abrirFrente = /^(clinicas|licitacoes|quadro)$/.test(p.f || '') ? p.f : '';
  t.abrirLinha = /^\d{1,6}$/.test(p.l || '') ? p.l : '';
  return t.evaluate()
    .setTitle('Central TRX · Edição')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** API JSON do mural para a Central (GitHub Pages), v13.1 de 15/11/2026.
 *  A Central posta por fetch(EDIT_URL, {method:'POST', body: JSON com action/cred/msg}).
 *  Mesma regra de sempre: nada é lido nem gravado sem apelido+PIN válidos. */
function doPost(e) {
  let out;
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p.action === 'muralGet') out = muralGet(p.cred);
    else if (p.action === 'muralPostar') out = muralPostar(p.cred, p.msg);
    else if (p.action === 'tarefaMarcar') out = tarefaMarcar(p.cred, p.t);
    else if (p.action === 'objetivoNovo') out = objetivoNovo(p.cred, p.o);
    else if (p.action === 'objetivoMarcar') out = objetivoMarcar(p.cred, p.o);
    else if (p.action === 'emailEnviar') out = emailEnviar(p.cred, p.m);
    else if (p.action === 'producaoLancar') out = producaoLancar(p.cred, p.dados);
    else if (p.action === 'versao') out = { versao: 30 };
    else if (p.action === 'medicaoAuto') out = medicaoAuto(p.cred, p.m);
    else if (p.action === 'notasSincronizar') out = notasSincronizar(p.cred, p.d);
    else if (p.action === 'notaDados') out = notaDados(p.cred, p.n);
    else if (p.action === 'demonstrativoNotas') out = demonstrativoNotas(p.cred);
    else if (p.action === 'demonstrativoMedico') out = demonstrativoMedico(p.cred, p.q);
    else if (p.action === 'notaLaudosGravar') out = notaLaudosGravar(p.cred, p.n);
    else if (p.action === 'entregaGuardar') out = entregaGuardar(p.cred, p.e);
    else if (p.action === 'medicaoGravar') out = medicaoGravar(p.cred, p.m);
    else throw new Error('Ação desconhecida.');
    out.ok = true;
  } catch (err) {
    out = { ok: false, erro: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- leitura ---------------- */

function planilha_(id) { return SpreadsheetApp.openById(id || PLANILHA_ID); }

function cabecalho_(sh) {
  const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const idx = {};
  h.forEach(function (n, i) { if (n) idx[String(n).trim()] = i; });
  return idx;
}

/** "não" em qualquer grafia (nao, Não, NAO). Em branco nunca é não. */
function ehNao_(v) {
  const t = String(v == null ? '' : v).trim().toLowerCase();
  return t === 'não' || t === 'nao';
}

/** Aba Equipe, colunas lidas pelo cabeçalho: Nome | Email | Apelido | Ativo | Papel | ... | Edicao | PIN.
 *  Ativo = está na equipe (menções, papéis e avisos). Edicao = entra no app de Edição.
 *  PIN = credencial de entrada no app (v12); sem PIN a pessoa não entra. */
function equipeComPin_() {
  const sh = planilha_().getSheetByName(ABA_EQUIPE);
  if (!sh || sh.getLastRow() < 2) return [];
  const idx = cabecalho_(sh);
  const col = function (r, nome, padrao) {
    const i = idx[nome];
    return i === undefined ? (padrao === undefined ? '' : padrao) : r[i];
  };
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues()
    .filter(function (r) { return col(r, 'Nome') && !ehNao_(col(r, 'Ativo')); })
    .map(function (r) {
      const nome = col(r, 'Nome');
      return { nome: nome, email: String(col(r, 'Email') || '').trim(),
        apelido: String(col(r, 'Apelido') || nome).toLowerCase(),
        edicao: !ehNao_(col(r, 'Edicao')),
        pin: String(col(r, 'PIN') || '').trim(),
        papeis: String(col(r, 'Papel') || '').split(',').map(function (x) { return x.trim(); }).filter(String) };
    });
}

/** A mesma lista SEM o PIN: é a que vai para a página. O PIN nunca sai do servidor. */
function equipe_() {
  return equipeComPin_().map(function (p) {
    return { nome: p.nome, email: p.email, apelido: p.apelido, edicao: p.edicao, papeis: p.papeis };
  });
}

/** Quem recebe aviso quando uma linha passa para "quem": nome da pessoa ou papel do roteiro (Socios medicos, TI...). */
function emailsDe_(quem, eq) {
  const q = String(quem || '').trim().toLowerCase();
  if (!q) return [];
  return eq.filter(function (e) {
    return e.email && (e.nome.toLowerCase() === q || e.apelido === q ||
      e.papeis.some(function (p) { return p.toLowerCase() === q; }));
  }).map(function (e) { return e.email; });
}

/** Menções e passagens dos últimos 30 dias para o e-mail da pessoa logada.
 *  O "lido até quando" vive no navegador de cada um desde a v12 (sem conta Google
 *  não há UserProperties por pessoa): a página marca os novos pelo campo t. */
function getAvisos_(eu) {
  eu = String(eu || '').toLowerCase();
  const sh = planilha_().getSheetByName(ABA_HIST);
  if (!eu || !sh || sh.getLastRow() < 2) return { avisos: [] };
  const ini = Math.max(2, sh.getLastRow() - 3000);
  const vals = sh.getRange(ini, 1, sh.getLastRow() - ini + 1, 10).getValues();
  const limite = Date.now() - 30 * 864e5;
  const out = [];
  vals.forEach(function (r) {
    const menc = String(r[9] || '').toLowerCase();
    if (menc.indexOf(eu) < 0) return;
    const quando = r[0] instanceof Date ? r[0] : parseBr_(r[0]);
    const t = quando ? quando.getTime() : 0;
    if (t && t < limite) return;
    const tipo = String(r[4] || '');
    out.push({ quando: quando ? Utilities.formatDate(quando, TZ, 'dd/MM HH:mm') : String(r[0]), t: t,
      autor: r[1], linha: r[2], nome: r[3], frente: tipo.indexOf(':') > 0 ? tipo.split(':')[0] : 'clinicas',
      tipo: tipo.replace(/^[^:]+:/, ''), msg: r[8] });
  });
  out.sort(function (a, b) { return b.t - a.t; });
  return { avisos: out.slice(0, 60) };
}

function parseBr_(v) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/.exec(String(v || ''));
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) : null;
}

function historico_(frente) {
  const sh = planilha_().getSheetByName(ABA_HIST);
  const porChave = {};
  if (!sh || sh.getLastRow() < 2) return porChave;
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getDisplayValues();
  vals.forEach(function (r) {
    const [quando, autor, linha, nome, tipo, campo, de, para, msg, menc] = r;
    if (tipo.indexOf(frente + ':') !== 0 && !(frente === 'clinicas' && tipo.indexOf(':') < 0)) return;
    const k = nome;
    (porChave[k] = porChave[k] || []).push({ quando: quando, autor: autor, tipo: tipo.replace(/^[^:]+:/, ''), campo: campo, de: de, para: para, msg: msg, menc: menc });
  });
  return porChave;
}

/** Tudo o que a página precisa para abrir. Exige a credencial apelido + PIN. */
function getDados(frente, cred) {
  const eu = exigir_(cred);
  frente = frente || 'clinicas';
  const cfg = FRENTES[frente];
  if (!cfg) throw new Error('Frente desconhecida: ' + frente);
  const ss = planilha_(cfg.planilha);
  const sh = ss.getSheetByName(cfg.aba);
  const idx = cabecalho_(sh);
  const n = sh.getLastRow() - 1;
  const vals = n > 0 ? sh.getRange(2, 1, n, sh.getLastColumn()).getDisplayValues() : [];
  const cols = cfg.leitura.filter(function (c) { return idx[c] !== undefined; });
  const linhas = [];
  vals.forEach(function (r, i) {
    if (!String(r[idx[cfg.chave]] || '').trim()) return;
    const o = { _l: i + 2, _k: r[idx[cfg.chave]] + (cfg.chave2 ? ' · ' + r[idx[cfg.chave2]] : '') };
    cols.forEach(function (c) { o[c] = r[idx[c]]; });
    if (cfg.filtro && !cfg.filtro(o)) return;
    linhas.push(o);
  });
  const hist = historico_(frente);
  return {
    frente: frente,
    titulo: cfg.titulo,
    usuario: eu.email || '',
    usuarioNome: eu.nome || '',
    avisos: getAvisos_(eu.email),
    agora: Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm"),
    edicao: cfg.edicao,
    roteiro: ROTEIRO[{ clinicas: 'particulares', licitacoes: 'licitacoes', quadro: 'quadro' }[frente]],
    regras: ROTEIRO.regras,
    equipe: equipe_(),
    linhas: linhas,
    historico: hist,
    frentes: Object.keys(FRENTES).map(function (k) { return { id: k, titulo: FRENTES[k].titulo }; }),
    planilha: ss.getUrl(),
    gid: sh.getSheetId()
  };
}

/* ---------------- gravação ---------------- */

/**
 * pedido = { frente, linha, chave, chave2, campos: {Coluna: valor}, nota, mencoes: [email] }
 * Confere se a linha ainda é a mesma clínica antes de gravar.
 */
function salvar(pedido) {
  const eu = exigir_(pedido && pedido.cred);
  pedido.frente = pedido.frente || 'clinicas';
  const cfg = FRENTES[pedido.frente];
  if (!cfg) throw new Error('Frente desconhecida.');
  const lock = LockService.getScriptLock();   // projeto separado: getDocumentLock() devolve null fora da planilha
  if (!lock.tryLock(20000)) throw new Error('A planilha está ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = planilha_(cfg.planilha);
    const sh = ss.getSheetByName(cfg.aba);
    const idx = cabecalho_(sh);
    let linha = localizar_(sh, idx, cfg, pedido);
    const larg = sh.getLastColumn();
    const atual = sh.getRange(linha, 1, 1, larg).getDisplayValues()[0];
    const autor = eu.email || eu.nome;   // v12: autoria pela aba Equipe, não pelo login Google
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    // identificação usada no histórico: "Clínica · Cidade" (há nomes repetidos em cidades diferentes)
    const nome = atual[idx[cfg.chave]] + (cfg.chave2 ? ' · ' + atual[idx[cfg.chave2]] : '');
    const hist = [];
    let mudou = false;

    Object.keys(pedido.campos || {}).forEach(function (c) {
      if (!cfg.edicao[c] || idx[c] === undefined) return;       // só colunas liberadas
      const tipo = cfg.edicao[c].tipo;
      let novo = String(pedido.campos[c] == null ? '' : pedido.campos[c]).trim();
      if (tipo === 'whats' && novo) {           // WhatsApp só com dígitos e o 55 do Brasil
        novo = novo.replace(/\D/g, '');
        if (novo.length === 10 || novo.length === 11) novo = '55' + novo;
        if (novo.length < 12 || novo.length > 13) throw new Error('WhatsApp inválido: use DDD e número, ex.: (62) 99430-7537');
      }
      if (tipo === 'email' && novo) {
        novo = novo.toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(novo)) throw new Error('E-mail inválido: ' + novo);
      }
      const velho = String(atual[idx[c]] || '').trim();
      if (novo === velho) return;
      if (tipo === 'lista' && novo && cfg.edicao[c].opcoes.indexOf(novo) < 0)
        throw new Error('Valor inválido para ' + c + ': ' + novo);
      const cel = sh.getRange(linha, idx[c] + 1);
      if (tipo === 'whats' || tipo === 'tel') cel.setNumberFormat('@');   // não vira número nem perde o zero
      cel.setValue(novo);
      hist.push([agora, autor, linha, nome, pedido.frente + ':mudança', c, velho, novo, '', '']);
      mudou = true;
    });

    const nota = String(pedido.nota || '').trim();
    const eq = equipe_();
    // menção a um papel (ex.: "papel:TI") vale para todos que têm esse papel na aba Equipe
    let menc = [];
    (pedido.mencoes || []).filter(String).forEach(function (m) {
      (m.indexOf('papel:') === 0 ? emailsDe_(m.slice(6), eq) : [m]).forEach(function (x) { if (menc.indexOf(x) < 0) menc.push(x); });
    });
    menc = menc.filter(function (x) { return x.toLowerCase() !== autor.toLowerCase(); });
    // passagem: quem passa a ser Responsável pela linha é avisado no app e por e-mail
    let passagem = null;
    if (pedido.campos && cfg.edicao.Responsavel && idx.Responsavel !== undefined) {
      const novoResp = String(pedido.campos.Responsavel || '').trim();
      // início do circuito (etapa 1 do roteiro, que já nasce com a Carla): passar para a Carla não gera aviso,
      // senão ela recebe um aviso por linha nova e se perde (decisão do Marcos, 01/10/2026)
      const faseNova = String((pedido.campos.Fase || atual[idx.Fase]) || '').trim();
      const rot = ROTEIRO[{ clinicas: 'particulares', licitacoes: 'licitacoes', quadro: 'quadro' }[pedido.frente]];
      const etapa = rot && rot.fases[faseNova] ? rot.fases[faseNova].e : 0;
      const inicioDaCarla = novoResp.toLowerCase() === 'carla' && etapa <= 1;
      if (novoResp && !inicioDaCarla && novoResp !== String(atual[idx.Responsavel] || '').trim()) {
        const para = emailsDe_(novoResp, eq).filter(function (x) { return x.toLowerCase() !== autor.toLowerCase(); });
        if (para.length) passagem = { para: para, quem: novoResp,
          fase: String((pedido.campos.Fase || atual[idx.Fase]) || '') };
      }
    }
    if (passagem) hist.push([agora, autor, linha, nome, pedido.frente + ':passagem', 'Responsavel', '', passagem.quem,
      'A linha passou para ' + passagem.quem + (passagem.fase ? ' (Fase ' + passagem.fase + ')' : '') + '.', passagem.para.join(', '), 'app ' + agora]);
    if (nota) {
      // v22: a coluna K registra que o aviso já saiu por aqui, para avisarNotasPendentes não repetir
      hist.push([agora, autor, linha, nome, pedido.frente + ':nota', '', '', '', nota, menc.join(', '), menc.length ? 'app ' + agora : '']);
      mudou = true;
    }
    if (!mudou && !passagem) return { ok: true, nada: true };

    if (cfg.carimbo && idx[cfg.carimbo] !== undefined)
      sh.getRange(linha, idx[cfg.carimbo] + 1).setValue(Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'));

    const hs = planilha_().getSheetByName(ABA_HIST);
    hist.forEach(function (h) { while (h.length < 11) h.push(''); });
    if (!String(hs.getRange(1, 11).getValue() || '').trim()) hs.getRange(1, 11).setValue('Avisado');
    hs.getRange(hs.getLastRow() + 1, 1, hist.length, 11).setValues(hist);
    SpreadsheetApp.flush();

    if (nota && menc.length) avisar_(menc, autor, nome, nota, linha, cfg, pedido.frente);
    if (passagem) avisar_(passagem.para, autor, nome, 'Esta linha passou para ' + passagem.quem +
      (passagem.fase ? ', na Fase ' + passagem.fase : '') + '. Abra para ver o histórico e o próximo passo do roteiro.', linha, cfg, pedido.frente, true);
    return { ok: true, linha: linha, historico: hist.length };
  } finally {
    lock.releaseLock();
  }
}

function localizar_(sh, idx, cfg, pedido) {
  const ultima = sh.getLastRow();
  const ok = function (l) {
    if (l < 2 || l > ultima) return false;
    const r = sh.getRange(l, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    return r[idx[cfg.chave]] === pedido.chave && (!cfg.chave2 || r[idx[cfg.chave2]] === pedido.chave2);
  };
  if (ok(pedido.linha)) return pedido.linha;
  // a planilha foi reordenada: procura pela chave
  const col = sh.getRange(2, idx[cfg.chave] + 1, ultima - 1, 1).getDisplayValues();
  const col2 = cfg.chave2 ? sh.getRange(2, idx[cfg.chave2] + 1, ultima - 1, 1).getDisplayValues() : null;
  for (let i = 0; i < col.length; i++) {
    if (col[i][0] === pedido.chave && (!col2 || col2[i][0] === pedido.chave2)) return i + 2;
  }
  throw new Error('Não encontrei "' + pedido.chave + '" na planilha. Ela pode ter sido renomeada. Recarregue a página.');
}

function avisar_(emails, autor, nome, nota, linha, cfg, frente, passagem) {
  const url = ScriptApp.getService().getUrl() + '?f=' + (frente || 'clinicas') + '&l=' + linha;
  emails.forEach(function (e) {
    try {
      MailApp.sendEmail({
        to: e,
        subject: 'Central TRX: ' + (passagem ? 'passou para você: ' : 'nota em ') + nome,
        htmlBody: '<p><b>' + autor + '</b> ' + (passagem ? 'passou para você' : 'marcou você numa nota sobre') + ' <b>' + nome + '</b>:</p>' +
          '<blockquote>' + nota.replace(/</g, '&lt;') + '</blockquote>' +
          '<p><a href="' + url + '">Abrir a Central TRX · Edição</a> (' + cfg.titulo + ', linha ' + linha + ' da aba ' + cfg.aba + ').</p>'
      });
    } catch (err) { console.warn('Aviso não enviado para ' + e + ': ' + err); }
  });
}

/* ---------------- aviso das notas gravadas fora do app (v22, 05/12/2026) ---------------- */

// Notas mais antigas que isto nunca são avisadas por aqui: antes da v22 o app não marcava a
// coluna K, e as notas dele já tinham mandado o e-mail na hora.
const AVISO_DESDE = new Date(2026, 11, 5, 16, 50);   // 05/12/2026 16:50, Brasília

/** Rodar por acionador de tempo (a cada 10 minutos). Manda o e-mail de cada nota com
 *  marcação (coluna J) que ainda não foi avisada (coluna K vazia) e grava a hora em K.
 *  J aceita e-mails ou apelidos da aba Equipe, separados por vírgula. */
function avisarNotasPendentes() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    const sh = planilha_().getSheetByName(ABA_HIST);
    if (!sh || sh.getLastRow() < 2) return;
    if (!String(sh.getRange(1, 11).getValue() || '').trim()) sh.getRange(1, 11).setValue('Avisado');
    const ini = Math.max(2, sh.getLastRow() - 499);
    const n = sh.getLastRow() - ini + 1;
    const vals = sh.getRange(ini, 1, n, 11).getValues();
    const eq = equipe_();
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    vals.forEach(function (r, i) {
      const tipo = String(r[4] || '');
      const menc = String(r[9] || '').trim();
      if (!/:nota$/.test(tipo) || !menc || String(r[10] || '').trim()) return;
      const quando = r[0] instanceof Date ? r[0] : parseBr_(r[0]);
      if (!quando || quando < AVISO_DESDE) return;
      const frente = tipo.split(':')[0];
      const cfg = FRENTES[frente];
      if (!cfg) return;
      const autor = String(r[1] || '').trim();
      let para = [];
      menc.split(',').map(function (x) { return x.trim(); }).filter(String).forEach(function (m) {
        (m.indexOf('@') > 0 ? [m] : emailsDe_(m, eq)).forEach(function (e) {
          if (para.indexOf(e) < 0 && e.toLowerCase() !== autor.toLowerCase()) para.push(e);
        });
      });
      if (para.length) avisar_(para, autor, String(r[3] || ''), String(r[8] || ''), Number(r[2]) || 0, cfg, frente);
      sh.getRange(ini + i, 11).setValue(para.length ? 'auto ' + agora : 'sem destinatário ' + agora);
    });
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- mural da equipe (v13, 15/11/2026) ---------------- */

const ABA_MURAL = 'Mural';

function muralAba_() {
  const ss = planilha_();
  let sh = ss.getSheetByName(ABA_MURAL);
  if (!sh) {
    sh = ss.insertSheet(ABA_MURAL);
    sh.getRange(1, 1, 1, 4).setValues([['Quando', 'Autor', 'Mensagem', 'Mencoes']]);
  }
  return sh;
}

function muralLer_() {
  const sh = muralAba_();
  if (sh.getLastRow() < 2) return [];
  const ini = Math.max(2, sh.getLastRow() - 199);
  const vals = sh.getRange(ini, 1, sh.getLastRow() - ini + 1, 4).getDisplayValues();
  return vals.map(function (r) { return { quando: r[0], autor: r[1], msg: r[2], menc: r[3] }; }).reverse();
}

/** Mural da equipe: as últimas 200 mensagens, mais novas primeiro. */
function muralGet(cred) {
  exigir_(cred);
  return { mural: muralLer_() };
}

/** Posta no mural. @apelido no texto vira menção (a Central avisa no zap quando ativo). */
function muralPostar(cred, msg) {
  const eu = exigir_(cred);
  msg = String(msg || '').trim();
  if (!msg) throw new Error('Escreva a mensagem.');
  if (msg.length > 1000) throw new Error('Mensagem longa demais (máximo 1000 caracteres).');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha está ocupada. Tente de novo em alguns segundos.');
  try {
    const aps = equipeComPin_().map(function (q) { return q.apelido; });
    const menc = (msg.match(/@[a-z0-9]+/gi) || []).map(function (m) { return m.slice(1).toLowerCase(); })
      .filter(function (a, i, arr) { return aps.indexOf(a) >= 0 && arr.indexOf(a) === i; }).join(', ');
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    muralAba_().appendRow([agora, eu.nome || eu.email, msg, menc]);
  } finally { lock.releaseLock(); }
  return { mural: muralLer_() };
}

/* ---------------- tarefas do bloco Hoje (v14, 16/11/2026) ----------------
 * Cada tarefa da fila de uma pessoa na Central ganha Feito, Ciente e Observação.
 * Uma linha por marcação na aba Tarefas_Status (nada é apagado: é o histórico).
 * Feito ou Ciente tira a tarefa da fila daquela pessoa; observação sozinha não tira,
 * fica visível embaixo da tarefa para quem olhar a fila. A Chave vem da Central
 * (origem + título + prazo + ação): se o prazo ou a ação mudar, a tarefa volta. */

const ABA_TAREFAS = 'Tarefas_Status';
const CAB_TAREFAS = ['Quando', 'Autor', 'Pessoa', 'Chave', 'Tarefa', 'Origem', 'Status', 'Observacao'];

function tarefasAba_() {
  const ss = planilha_();
  let sh = ss.getSheetByName(ABA_TAREFAS);
  if (!sh) {
    sh = ss.insertSheet(ABA_TAREFAS);
    sh.getRange(1, 1, 1, CAB_TAREFAS.length).setValues([CAB_TAREFAS]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function tarefaMarcar(cred, t) {
  const eu = exigir_(cred);
  t = t || {};
  const st = String(t.status || '').trim().toLowerCase();
  if (st && st !== 'feito' && st !== 'ciente') throw new Error('Status inválido.');
  const obs = String(t.obs || '').trim();
  if (!st && !obs) throw new Error('Marque Feito ou Ciente, ou escreva uma observação.');
  if (obs.length > 600) throw new Error('Observação longa demais (máximo 600 caracteres).');
  const chave = String(t.chave || '').trim(), pessoa = String(t.pessoa || '').trim();
  if (!chave || !pessoa) throw new Error('Tarefa sem identificação.');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha está ocupada. Tente de novo em alguns segundos.');
  const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  try {
    tarefasAba_().appendRow([agora, eu.nome || eu.email, pessoa.slice(0, 60), chave.slice(0, 80),
      String(t.titulo || '').slice(0, 200), String(t.origem || '').slice(0, 40), st, obs]);
  } finally { lock.releaseLock(); }
  return { quando: agora, autor: eu.nome || eu.email };
}

/* ---------------- objetivos da semana (v15, 17/11/2026) ----------------
 * Aba Objetivos da Pipeline TRX, uma linha por objetivo. Qualquer pessoa da equipe com
 * apelido + PIN propõe um objetivo para a semana (com dono) e marca Feito ou Não deu,
 * com observação. Semana = data da segunda-feira (dd/MM/yyyy). A Central mostra a semana
 * corrente e o que ficou aberto das anteriores. */

const ABA_OBJ = 'Objetivos';
const CAB_OBJ = ['Semana', 'Objetivo', 'Dono', 'Status', 'Criado', 'Autor', 'Atualizado', 'Observacao'];

function objetivosAba_() {
  const ss = planilha_();
  let sh = ss.getSheetByName(ABA_OBJ);
  if (!sh) {
    sh = ss.insertSheet(ABA_OBJ);
    sh.getRange(1, 1, 1, CAB_OBJ.length).setValues([CAB_OBJ]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function segunda_(d) {
  const x = new Date(d.getTime());
  const dw = (Number(Utilities.formatDate(x, TZ, 'u')) + 6) % 7;   // segunda = 0
  x.setDate(x.getDate() - dw);
  return Utilities.formatDate(x, TZ, 'dd/MM/yyyy');
}

function objetivosLer_() {
  const sh = objetivosAba_();
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, CAB_OBJ.length).getDisplayValues()
    .map(function (r, i) { return { l: i + 2, sem: r[0], t: r[1], dono: r[2], st: r[3], a: r[5], q: r[6] || r[4], obs: r[7] }; })
    .filter(function (o) { return o.t; });
}

function objetivoNovo(cred, o) {
  const eu = exigir_(cred);
  o = o || {};
  const t = String(o.objetivo || '').trim(), dono = String(o.dono || '').trim();
  if (!t) throw new Error('Escreva o objetivo.');
  if (t.length > 300) throw new Error('Objetivo longo demais (máximo 300 caracteres).');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha está ocupada. Tente de novo em alguns segundos.');
  const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  try {
    objetivosAba_().appendRow([segunda_(new Date()), t, dono.slice(0, 60) || (eu.nome || eu.email), 'aberto', agora, eu.nome || eu.email, '', '']);
  } finally { lock.releaseLock(); }
  return { objetivos: objetivosLer_() };
}

function objetivoMarcar(cred, o) {
  const eu = exigir_(cred);
  o = o || {};
  const st = String(o.status || '').trim().toLowerCase();
  if (['aberto', 'feito', 'nao deu'].indexOf(st) < 0) throw new Error('Status inválido.');
  const l = Number(o.linha), obs = String(o.obs || '').trim().slice(0, 400);
  const sh = objetivosAba_();
  if (!(l >= 2 && l <= sh.getLastRow())) throw new Error('Objetivo não encontrado.');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha está ocupada. Tente de novo em alguns segundos.');
  const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  try {
    const atual = sh.getRange(l, 1, 1, CAB_OBJ.length).getDisplayValues()[0];
    if (String(atual[1]).trim() !== String(o.objetivo || '').trim()) throw new Error('A lista mudou; recarregue a página.');
    sh.getRange(l, 4).setValue(st);
    sh.getRange(l, 7).setValue(agora + ' · ' + (eu.nome || eu.email));
    if (obs) sh.getRange(l, 8).setValue(obs);
  } finally { lock.releaseLock(); }
  return { objetivos: objetivosLer_() };
}

/* ---------------- e-mail para a equipe pela Central (v15, 17/11/2026) ----------------
 * A pessoa escolhe destinatários da aba Equipe (por apelido), escreve e envia. O e-mail sai
 * da conta da TRX com o nome de quem escreveu, resposta (Reply-To) e cópia para ela.
 * Só vai para endereços da aba Equipe; cada envio fica registrado na aba Emails. */

const ABA_EMAILS = 'Emails';

function emailEnviar(cred, m) {
  const eu = exigir_(cred);
  m = m || {};
  const eq = equipeComPin_();
  const aps = (m.para || []).map(function (x) { return String(x).trim().toLowerCase(); });
  const dest = eq.filter(function (q) { return q.email && aps.indexOf(q.apelido) >= 0; })
    .map(function (q) { return q.email; })
    .filter(function (e, i, arr) { return arr.indexOf(e) === i; });
  if (!dest.length) throw new Error('Escolha pelo menos uma pessoa da equipe.');
  const assunto = String(m.assunto || '').trim().slice(0, 150);
  const corpo = String(m.corpo || '').trim();
  if (!assunto) throw new Error('Escreva o assunto.');
  if (!corpo) throw new Error('Escreva a mensagem.');
  if (corpo.length > 6000) throw new Error('Mensagem longa demais (máximo 6000 caracteres).');
  if (MailApp.getRemainingDailyQuota() < dest.length) throw new Error('A cota diária de e-mails da conta da TRX acabou. Tente amanhã.');
  const nome = eu.nome || eu.email;
  const opts = {
    to: dest.join(','),
    subject: '[TRX] ' + assunto,
    body: corpo + '\n\n--\n' + nome + ' · enviado pela Central TRX. Responda este e-mail para falar com ' + nome + '.',
    name: nome + ' · Central TRX'
  };
  if (eu.email) { opts.replyTo = eu.email; if (dest.indexOf(eu.email) < 0) opts.cc = eu.email; }
  MailApp.sendEmail(opts);
  try {
    const ss = planilha_();
    let sh = ss.getSheetByName(ABA_EMAILS);
    if (!sh) { sh = ss.insertSheet(ABA_EMAILS); sh.getRange(1, 1, 1, 4).setValues([['Quando', 'Autor', 'Para', 'Assunto']]); sh.setFrozenRows(1); }
    sh.appendRow([Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), nome, dest.join(', '), assunto]);
  } catch (e) {}
  return { enviados: dest.length };
}

/* ---------------- Producao dos socios: lancamento pela aba Relatorios da Central (17/11/2026) ----------------
 * A Carla sobe a planilha de apuracao na Central, a pagina agrupa os laudos no navegador e manda para ca
 * a producao do periodo, com o intervalo de datas de assinatura do arquivo. As linhas de credito
 * ADM e de outros contratos ficam como estao.
 * v25 (11/12/2026): o lancamento ACUMULA. Cada bloco de linhas guarda na Obs o intervalo
 * "(assinados de DD/MM/AAAA a DD/MM/AAAA)". Do mesmo periodo + contrato + modalidade so sai o bloco
 * cujo intervalo cabe inteiro dentro do intervalo do arquivo novo (o mesmo arquivo de novo, ou um
 * que cobre mais dias). Bloco de outros dias fica. Se o arquivo novo cobre so parte de um bloco ja
 * lancado, nada e gravado: nao da para separar os dias de um bloco somado. Antes o mes inteiro era
 * trocado, e o arquivo do bolsao (que comeca no meio do mes) apagava os laudos do comeco do mes.
 * As colunas No_prazo e Horas_medianas ficam SEMPRE vazias: prazo nao e criterio entre socios.
 * Desde 17/11/2026 (v17): so lanca quem esta em producao_lancadores da Producao_Params, e o repasse
 * e a marca de socio sao calculados AQUI, pelas linhas repasse_padrao, "repasse: Nome" e socio_nomes
 * da mesma aba. A pagina manda so medico, exames e receita; nenhum valor de repasse mora no codigo. */

const ABA_PROD = 'Producao_Socios';
const PROD_COLS = ['Periodo', 'Medico', 'Socio', 'Contrato', 'Modalidade', 'Exames', 'No_prazo',
                   'Horas_medianas', 'Receita', 'Repasse', 'Fator', 'Obs'];

function producaoLancar(cred, d) {
  lancador_(cred);
  const regua = reguaProd_();
  d = d || {};
  const periodo = String(d.periodo || '').trim();
  const contrato = String(d.contrato || '').trim();
  const modalidade = String(d.modalidade || '').trim();
  const linhas = Array.isArray(d.linhas) ? d.linhas : [];
  if (!/^\d{4}-\d{2}$/.test(periodo)) throw new Error('Periodo invalido (use AAAA-MM).');
  if (!contrato || !modalidade) throw new Error('Diga o contrato e a modalidade.');
  if (!linhas.length) throw new Error('Nada para lancar.');
  if (linhas.length > 100) throw new Error('Lancamento grande demais.');
  // v18: modalidade que nao e RM so entra com a linha de repasse dela na Producao_Params
  repasseDe_('', regua, modalidade);
  // v25: intervalo de assinatura do arquivo. A pagina nova manda d.de e d.ate; a antiga traz na obs.
  let novo = (dataBr_(d.de) && dataBr_(d.ate)) ? { de: dataBr_(d.de), ate: dataBr_(d.ate) } : null;
  if (!novo) linhas.some(function (l) { novo = intervaloObs_(l.obs, periodo); return !!novo; });
  if (!novo || novo.de > novo.ate) throw new Error('O lancamento veio sem o intervalo de datas de assinatura. Recarregue a Central e tente de novo; nada foi gravado.');
  // o primeiro mes do contrato recebe tambem os dias de antes dele (30 e 31/10 do HRVJ), entao so o fim e conferido
  if (novo.ate.slice(0, 6) !== periodo.replace('-', '')) throw new Error('O intervalo de datas nao termina no periodo ' + periodo + '. Nada foi gravado.');
  const br = function (x) { return x.slice(6, 8) + '/' + x.slice(4, 6) + '/' + x.slice(0, 4); };
  const marca = '(assinados de ' + br(novo.de) + ' a ' + br(novo.ate) + ')';

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const sh = SpreadsheetApp.openById(LICIT_ID).getSheetByName(ABA_PROD);
    if (!sh) throw new Error('A aba ' + ABA_PROD + ' nao existe na Pipeline Licitacoes.');
    const idx = cabecalho_(sh);
    PROD_COLS.forEach(function (c) { if (idx[c] === undefined) throw new Error('Falta a coluna ' + c + ' na aba ' + ABA_PROD + '.'); });

    // v25: do mesmo periodo + contrato + modalidade so sai o bloco que cabe dentro do arquivo novo.
    // Primeiro confere tudo; so depois apaga, de baixo para cima. Ou entra tudo, ou nada.
    const ult = sh.getLastRow();
    let tirou = 0, mantidas = 0;
    const sair = [];
    if (ult > 1) {
      const vals = sh.getRange(2, 1, ult - 1, sh.getLastColumn()).getDisplayValues();
      for (let i = vals.length - 1; i >= 0; i--) {
        const r = vals[i];
        if (String(r[idx['Periodo']]).trim() !== periodo ||
            String(r[idx['Contrato']]).trim() !== contrato ||
            String(r[idx['Modalidade']]).trim() !== modalidade) continue;
        const velho = intervaloObs_(r[idx['Obs']], periodo);
        if (!velho) {
          // linha antiga sem intervalo na Obs: vale como mes inteiro e so sai com arquivo do comeco do mes
          if (parseInt(novo.de.slice(6, 8), 10) > 3) throw new Error('Ja existe producao de ' + modalidade + ' do ' + contrato + ' em ' + periodo + ' lancada sem intervalo de datas (linha ' + (i + 2) + '). Use um arquivo que comece no dia 01 do mes. Nada foi gravado.');
          sair.push(i + 2);
        } else if (velho.ate < novo.de || velho.de > novo.ate) {
          mantidas++;   // bloco de outros dias: fica
        } else if (velho.de >= novo.de && velho.ate <= novo.ate) {
          sair.push(i + 2);   // bloco coberto pelo arquivo novo: sai e entra o novo
        } else {
          throw new Error('Este arquivo vai de ' + br(novo.de) + ' a ' + br(novo.ate) + ' e cobre so uma parte do que ja esta lancado de ' + modalidade + ' do ' + contrato
            + ' (' + br(velho.de) + ' a ' + br(velho.ate) + '). Use um arquivo que comece em ' + br(velho.de) + ' ou antes e chegue ate ' + br(velho.ate) + ' ou depois. Nada foi gravado.');
        }
      }
    }
    sair.forEach(function (n) { sh.deleteRow(n); tirou++; });   // ja em ordem decrescente

    // escreve as novas na ordem das colunas da aba
    const larg = sh.getLastColumn();
    const novas = linhas.map(function (l) {
      const linha = new Array(larg).fill('');
      linha[idx['Periodo']] = periodo;
      linha[idx['Medico']] = String(l.medico || '').slice(0, 60);
      linha[idx['Socio']] = ehSocio_(l.medico, regua) ? 'sim' : 'nao';
      linha[idx['Contrato']] = contrato;
      linha[idx['Modalidade']] = modalidade;
      linha[idx['Exames']] = Number(l.exames) || 0;
      linha[idx['No_prazo']] = '';
      linha[idx['Horas_medianas']] = '';
      linha[idx['Receita']] = Number(l.receita) || 0;
      // v20: cada linha de abdome total vale meio par (o hospital abre dois pedidos por exame)
      const ex = Number(l.exames) || 0, base = repasseDe_(l.medico, regua, modalidade);
      const par = parAbdomeTotal_(l.medico, regua, modalidade);
      const at = par === null ? 0 : Math.max(0, Math.min(ex, Math.floor(Number(l.at) || 0)));
      linha[idx['Repasse']] = Math.round(((ex - at) * base + at * (par || 0) / 2) * 100) / 100;
      linha[idx['Fator']] = 1;
      // v25: a Obs sempre traz o intervalo do bloco, que e a chave da acumulacao
      let obs = String(l.obs || '').slice(0, 150);
      const jaTem = intervaloObs_(obs, periodo);
      if (!jaTem || jaTem.de !== novo.de || jaTem.ate !== novo.ate) obs = (obs.replace(/\s*\(assinados de[^)]*\)/, '') + ' ' + marca).trim();
      linha[idx['Obs']] = (obs + (at ? '; ' + at + ' de abdome total, par a R$ ' + par : '')).slice(0, 220);
      return linha;
    });
    const inicio = sh.getLastRow() + 1;
    sh.getRange(inicio, 1, novas.length, larg).setValues(novas);
    return { tirou: tirou, mantidas: mantidas, gravou: novas.length, periodo: periodo, contrato: contrato, de: br(novo.de), ate: br(novo.ate) };
  } finally { lock.releaseLock(); }
}

/** Intervalo de assinatura gravado na Obs de um bloco: "(assinados de DD/MM[/AAAA] a DD/MM/AAAA".
 *  Devolve {de, ate} em AAAAMMDD, ou null quando a Obs nao traz o intervalo. */
function intervaloObs_(obs, periodo) {
  const m = /assinados de (\d{2})\/(\d{2})(?:\/(\d{4}))? a (\d{2})\/(\d{2})\/(\d{4})/.exec(String(obs || ''));
  if (!m) return null;
  const de = (m[3] || m[6]) + m[2] + m[1], ate = m[6] + m[5] + m[4];
  return de <= ate ? { de: de, ate: ate } : null;
}

/* ---------------- regua de repasse e quem pode lancar (v17, 17/11/2026) ---------------- */

function semAcento_(t) {
  return String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Le a Producao_Params: repasse padrao, repasse por medico, trechos de nome dos socios e lancadores. */
function reguaProd_() {
  const sh = SpreadsheetApp.openById(LICIT_ID).getSheetByName('Producao_Params');
  if (!sh) throw new Error('A aba Producao_Params nao existe na Pipeline Licitacoes.');
  const vals = sh.getRange(1, 1, sh.getLastRow(), 2).getDisplayValues();
  const r = { padrao: null, porMedico: {}, padraoMod: {}, porMedicoMod: {}, parAT: {}, parATMedico: {}, socios: [], lancadores: [] };
  const num = function (v) { const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? null : n; };
  vals.forEach(function (l) {
    const k = String(l[0]).trim(), v = String(l[1]).trim(), kl = k.toLowerCase();
    const mMod = /^repasse_([a-z]{2,4}):(.*)$/.exec(kl);
    // v20: repasse do PAR de abdome total. "repasse_abdome_total_TC" e o padrao; com ": Nome" e a excecao
    const mAT = /^repasse_abdome_total_([a-z]{2,4})\s*(?::(.*))?$/.exec(kl);
    if (mAT) { const n = num(v), md = mAT[1].toUpperCase(); if (n !== null) { if (mAT[2] === undefined) r.parAT[md] = n; else { r.parATMedico[md] = r.parATMedico[md] || {}; r.parATMedico[md][semAcento_(k.slice(k.indexOf(':') + 1))] = n; } } }
    else if (kl === 'repasse_padrao') r.padrao = num(v);
    // v18: repasse por modalidade. "repasse_padrao_TC" e o padrao da TC; "repasse_TC: Nome" e a excecao por medico
    else if (kl.indexOf('repasse_padrao_') === 0) { const n = num(v); if (n !== null) r.padraoMod[kl.slice(15).toUpperCase()] = n; }
    else if (mMod) { const n = num(v), md = mMod[1].toUpperCase(); if (n !== null) { r.porMedicoMod[md] = r.porMedicoMod[md] || {}; r.porMedicoMod[md][semAcento_(k.slice(k.indexOf(':') + 1))] = n; } }
    else if (kl.indexOf('repasse:') === 0) { const n = num(v); if (n !== null) r.porMedico[semAcento_(k.slice(8))] = n; }
    else if (kl === 'socio_nomes') r.socios = v.split(';').map(semAcento_).filter(String);
    else if (kl === 'producao_lancadores') r.lancadores = v.split(';').map(function (x) { return x.trim().toLowerCase(); }).filter(String);
  });
  if (r.padrao === null) throw new Error('Falta a linha repasse_padrao na Producao_Params.');
  return r;
}
/** Repasse por laudo. RM (ou modalidade vazia) usa repasse_padrao e "repasse: Nome", como sempre.
 *  Outra modalidade exige a linha repasse_padrao_<MOD> na Producao_Params: sem ela nada e lancado,
 *  para o repasse da RM nunca ser aplicado por engano a uma TC ou a um RX. */
function repasseDe_(nome, r, modalidade) {
  const k = semAcento_(nome);
  const md = String(modalidade || 'RM').trim().toUpperCase();
  if (md === 'RM' || md === 'MR') return r.porMedico[k] !== undefined ? r.porMedico[k] : r.padrao;
  if (r.padraoMod[md] === undefined) throw new Error('Falta a linha repasse_padrao_' + md + ' na Producao_Params. Sem ela a producao de ' + md + ' nao e lancada. Fale com o Marcos.');
  const pm = r.porMedicoMod[md] || {};
  return pm[k] !== undefined ? pm[k] : r.padraoMod[md];
}
/** Repasse do par de abdome total na modalidade, ou null quando a regua nao traz a chave. */
function parAbdomeTotal_(nome, r, modalidade) {
  let md = String(modalidade || 'RM').trim().toUpperCase(); if (md === 'MR') md = 'RM'; if (md === 'CT') md = 'TC';
  const pm = r.parATMedico[md] || {}, k = semAcento_(nome);
  if (pm[k] !== undefined) return pm[k];
  return r.parAT[md] !== undefined ? r.parAT[md] : null;
}
function ehSocio_(nome, r) { const k = semAcento_(nome); return r.socios.some(function (x) { return k.indexOf(x) >= 0; }); }

/** Producao, entregas e medicao sao da area financeira: so entra quem esta em producao_lancadores. */
function lancador_(cred) {
  const eu = exigir_(cred);
  const ap = String(cred && cred.apelido || '').trim().toLowerCase();
  const lista = reguaProd_().lancadores;
  if (lista.indexOf(ap) < 0) throw new Error('Sem permissao: so ' + (lista.join(', ') || 'a area financeira') + ' lanca producao, entrega e medicao. Fale com o Marcos.');
  return eu;
}

/* ---------------- banco de entregas do HRVJ (v17, 17/11/2026) ----------------
 * Aba Entregas_HRVJ da Pipeline Licitacoes: Emissao | Total | Autor | Quando | Obs. Uma linha por
 * relatorio diario emitido; o relatorio seguinte compara com a ultima linha anterior a data dele.
 * Guardar a mesma data de novo substitui o total. A cada entrega a linha automatica do
 * Destaque_ISGH (titulo que comeca por "Producao do HRVJ") e reescrita com o total e o saldo. */

const ABA_ENT = 'Entregas_HRVJ';
const ABA_DESTAQUE = 'Destaque_ISGH';
const DESTAQUE_AUTO = 'Produção do HRVJ';

function dataBr_(t) { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(t || '').trim()); return m ? m[3] + m[2] + m[1] : ''; }

/* v18 (20/11/2026): cada hospital e cada modalidade tem o seu banco de entregas. A RM do HRVJ
 * continua na aba Entregas_HRVJ, como estava. O resto mora na aba Entregas_Geral
 * (Contrato | Modalidade | Emissao | Total | Autor | Quando | Obs), criada na primeira gravacao.
 * A linha automatica do Destaque_ISGH da RM do HRVJ comeca por "Producao do HRVJ"; as outras
 * comecam por "Producao <SIGLA> <MOD>:", para uma nunca casar com a outra. */
const ABA_ENT_GERAL = 'Entregas_Geral';
const ENT_GERAL_COLS = ['Contrato', 'Modalidade', 'Emissao', 'Total', 'Autor', 'Quando', 'Obs'];

function entregaGuardar(cred, e) {
  const eu = lancador_(cred);
  e = e || {};
  const emissao = String(e.emissao || '').trim();
  const total = parseInt(e.total, 10);
  const pacote = parseInt(e.pacote, 10) || 0;
  const contrato = String(e.contrato || 'HRVJ').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  let modalidade = String(e.modalidade || 'RM').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (modalidade === 'MR') modalidade = 'RM';
  if (!dataBr_(emissao)) throw new Error('Data de emissao invalida (use DD/MM/AAAA).');
  if (!(total > 0) || total > 100000) throw new Error('Total invalido.');
  if (!contrato || !modalidade) throw new Error('Diga o hospital e a modalidade da entrega.');
  const legado = contrato === 'HRVJ' && modalidade === 'RM';
  const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
  const autor = eu.nome || eu.email;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = SpreadsheetApp.openById(LICIT_ID);
    let todas = [];
    if (legado) {
      const sh = ss.getSheetByName(ABA_ENT);
      if (!sh) throw new Error('A aba ' + ABA_ENT + ' nao existe na Pipeline Licitacoes.');
      const ult = sh.getLastRow();
      const vals = ult > 1 ? sh.getRange(2, 1, ult - 1, 2).getDisplayValues() : [];
      let linha = 0;
      vals.forEach(function (r, i) { if (String(r[0]).trim() === emissao) linha = i + 2; });
      const nova = [emissao, total, autor, agora, String(e.obs || '').slice(0, 200)];
      if (linha) sh.getRange(linha, 1, 1, 5).setValues([nova]); else sh.appendRow(nova);
      SpreadsheetApp.flush();
      todas = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues()
        .map(function (r) { return [String(r[0]).trim(), parseInt(r[1], 10) || 0]; });
    } else {
      let sh = ss.getSheetByName(ABA_ENT_GERAL);
      if (!sh) { sh = ss.insertSheet(ABA_ENT_GERAL); sh.getRange(1, 1, 1, ENT_GERAL_COLS.length).setValues([ENT_GERAL_COLS]); sh.setFrozenRows(1); }
      const ult = sh.getLastRow();
      const vals = ult > 1 ? sh.getRange(2, 1, ult - 1, 3).getDisplayValues() : [];
      let linha = 0;
      vals.forEach(function (r, i) {
        if (String(r[0]).trim().toUpperCase() === contrato && String(r[1]).trim().toUpperCase() === modalidade && String(r[2]).trim() === emissao) linha = i + 2;
      });
      const nova = [contrato, modalidade, emissao, total, autor, agora, String(e.obs || '').slice(0, 200)];
      if (linha) sh.getRange(linha, 1, 1, 7).setValues([nova]); else sh.appendRow(nova);
      SpreadsheetApp.flush();
      todas = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues()
        .filter(function (r) { return String(r[0]).trim().toUpperCase() === contrato && String(r[1]).trim().toUpperCase() === modalidade; })
        .map(function (r) { return [String(r[2]).trim(), parseInt(r[3], 10) || 0]; });
    }
    todas = todas.filter(function (r) { return dataBr_(r[0]) && r[1] > 0; })
      .sort(function (a, b) { return dataBr_(a[0]) < dataBr_(b[0]) ? -1 : 1; });
    // linha automatica do Destaque_ISGH: so quando a entrega guardada e a mais recente
    try {
      const ultima = todas[todas.length - 1];
      if (ultima && ultima[0] === emissao) {
        const ant = todas.length > 1 ? todas[todas.length - 2] : null;
        const prefixo = legado ? DESTAQUE_AUTO : ('Produção ' + contrato + ' ' + modalidade);
        const titulo = prefixo + ': ' + total + ' laudos até ' + emissao.slice(0, 5);
        const texto = 'Atualizado sozinho pela aba Relatórios em ' + agora + '. Entrega de ' + emissao + ' com ' + total + ' laudos acumulados'
          + (legado ? '' : ' de ' + modalidade + ' do ' + contrato)
          + (ant ? ', ' + (total - ant[1]) + ' liberados desde a entrega de ' + ant[0] : '') + '.'
          + (pacote ? ' Saldo do pacote de ' + pacote + ': ' + Math.max(0, pacote - total) + ' laudos.' : '');
        const sd = ss.getSheetByName(ABA_DESTAQUE);
        if (sd) {
          const dv = sd.getRange(1, 1, sd.getLastRow(), 2).getDisplayValues();
          let ld = 0;
          dv.forEach(function (r, i) { if (i && String(r[1]).indexOf(legado ? DESTAQUE_AUTO : prefixo + ':') === 0) ld = i + 1; });
          if (ld) sd.getRange(ld, 2, 1, 2).setValues([[titulo, texto]]);
          else sd.appendRow(['contrato', titulo, texto, '', 'Carla', 0, '']);
        }
      }
    } catch (err) {}
    return { entregas: todas, quando: agora, contrato: contrato, modalidade: modalidade };
  } finally { lock.releaseLock(); }
}

/* ---------------- medicao na planilha de cobranca (v17, 17/11/2026) ----------------
 * O fechamento para nota fiscal da aba Relatorios grava na aba Medicoes da planilha
 * "Faturamento e Cobranca HRVJ ISGH" os laudos da medicao escolhida e a data do relatorio (K),
 * para a tarefa de cobranca enxergar sem ninguem digitar de novo. Q, R e S sao formulas e o
 * resto e preenchimento da equipe.
 * m164 (28/11/2026): as colunas de laudos guardam so o PERIODO da medicao. A aba Relatorios manda
 * o acumulado do relatorio com m.acumulado = true e aqui se desconta o que ja esta nas medicoes
 * anteriores da mesma Parte (A-2 = acumulado menos A-1). Sem isso a A-1 era cobrada de novo.
 * v21 (01/12/2026, pedido do Marcos): a nota e uma so, no valor total de todas as modalidades.
 * A medicao passa a receber todas as modalidades do hospital de uma vez (m.laudos = {RM, TC, RX,
 * ACOR}), cada uma na sua coluna da MESMA linha: RM em F, TC em G, RX em H e coronaria em U.
 * Cada contrato tem a sua aba: HRVJ em "Medicoes" (como sempre), os outros em "Medicoes_<sigla>"
 * (Medicoes_HRI aberta em 01/12/2026). m.laudos numerico continua valendo como RM, para a tela antiga.
 * v25 (11/12/2026, pedido do Marcos): a medicao respeita o fim do periodo dela (coluna E). A pagina
 * manda os laudos por dia de finalizacao (m.porDia = {RM: {"DD/MM/AAAA": n}, TC: {...}}). A medicao
 * escolhida recebe o acumulado finalizado ate o fim do periodo dela, menos as anteriores da Parte.
 * O que foi finalizado depois vai, pela data, para as medicoes seguintes da mesma Parte. Antes a H-1
 * do HRI, fechada em 03/12, seguia recebendo o acumulado de cada dia e a H-2 ficava vazia.
 * A data do relatorio (K) de medicao ja encerrada so e preenchida se estiver vazia. */

const FATUR_ID = '14i23-uo6aCZ30SM-XoSKtrqIN4dyCmcsGyFZ1RdFCTk';
const MED_COL = { RM: 6, TC: 7, RX: 8, ACOR: 21 };

function medicaoGravar(cred, m) {
  const eu = lancador_(cred);
  m = m || {};
  const numero = String(m.numero || '').trim().toUpperCase();
  const contrato = String(m.contrato || 'HRVJ').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'HRVJ';
  const enviado = String(m.enviadoEm || '').trim();
  const laudos = {};
  if (m.laudos && typeof m.laudos === 'object') {
    Object.keys(m.laudos).forEach(function (k) { const n = parseInt(m.laudos[k], 10); if (n > 0) laudos[String(k).toUpperCase()] = n; });
  } else { const n = parseInt(m.laudos, 10); if (n > 0) laudos.RM = n; }
  const mods = Object.keys(laudos);
  if (!/^[A-Z]-\d{1,2}$/.test(numero)) throw new Error('Medicao invalida (use A-1, A-2, B-1, H-1...).');
  if (!mods.length) throw new Error('Nenhuma quantidade de laudos para gravar.');
  mods.forEach(function (k) { if (!MED_COL[k]) throw new Error('Modalidade sem coluna na planilha de cobranca: ' + k + '.'); if (laudos[k] > 100000) throw new Error('Quantidade de laudos invalida (' + k + ').'); });
  if (enviado && !dataBr_(enviado)) throw new Error('Data do relatorio invalida (use DD/MM/AAAA).');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const nomeAba = contrato === 'HRVJ' ? 'Medicoes' : 'Medicoes_' + contrato;
    const sh = SpreadsheetApp.openById(FATUR_ID).getSheetByName(nomeAba);
    if (!sh) throw new Error('A aba ' + nomeAba + ' nao existe na planilha de cobranca. Abra a aba do contrato antes de registrar a medicao.');
    if (laudos.ACOR && sh.getLastColumn() < MED_COL.ACOR) throw new Error('A aba ' + nomeAba + ' nao tem a coluna de coronaria (U). Nada foi gravado.');
    const col = sh.getRange(1, 1, Math.min(sh.getLastRow(), 40), 1).getDisplayValues();
    let linha = 0;
    col.forEach(function (r, i) { if (String(r[0]).trim().toUpperCase() === numero) linha = i + 1; });
    if (!linha) throw new Error('Nao achei a medicao ' + numero + ' na aba ' + nomeAba + '.');
    const parte = numero.charAt(0);
    const acima = linha > 2 ? sh.getRange(2, 1, linha - 2, MED_COL.ACOR).getValues() : [];
    // v25: laudos por dia de finalizacao, para respeitar o fim do periodo de cada medicao
    const porDia = {};
    let temDias = !!(m.acumulado && m.porDia && typeof m.porDia === 'object');
    if (temDias) mods.forEach(function (k) {
      const o = m.porDia[k] || m.porDia[k.toLowerCase()], lista = [];
      let soma = 0;
      if (o && typeof o === 'object') Object.keys(o).forEach(function (dia) { const n = parseInt(o[dia], 10), iso = dataBr_(dia); if (iso && n > 0) { lista.push([iso, n]); soma += n; } });
      if (soma !== laudos[k]) temDias = false;   // sem a conta por dia fechada, vale a regra antiga
      porDia[k] = lista;
    });
    const fimDe = function (l) { return dataBr_(sh.getRange(l, 5).getDisplayValue()); };
    const ate = function (k, iso) { return porDia[k].reduce(function (a, x) { return a + (x[0] <= iso ? x[1] : 0); }, 0); };
    const entre = function (k, de, fim) { return porDia[k].reduce(function (a, x) { return a + (x[0] > de && x[0] <= fim ? x[1] : 0); }, 0); };
    const fimSel = temDias ? fimDe(linha) : '';
    const resultado = {}, notas = [];
    mods.forEach(function (k) {
      const c = MED_COL[k], antes = sh.getRange(linha, c).getDisplayValue();
      let gravar = laudos[k], anteriores = 0, deQuais = [], base = laudos[k];
      if (m.acumulado) {
        acima.forEach(function (r) {
          const n = String(r[0]).trim().toUpperCase(), q = parseInt(r[c - 1], 10);
          if (n.charAt(0) === parte && /^[A-Z]-\d{1,2}$/.test(n) && q > 0) { anteriores += q; deQuais.push(n + ' ' + q); }
        });
        if (fimSel) base = ate(k, fimSel);
        gravar = base - anteriores;
      }
      resultado[k] = { laudos: gravar, antes: antes, acumulado: laudos[k], anteriores: anteriores, ateFim: base, depois: laudos[k] - base };
    });
    // o que foi finalizado depois do fim do periodo vai para as medicoes seguintes da mesma Parte
    const seguintes = [];
    if (fimSel && mods.some(function (k) { return resultado[k].depois > 0; })) {
      let fimAnt = fimSel;
      for (let l = linha + 1; l <= col.length; l++) {
        const n = String(col[l - 1][0]).trim().toUpperCase();
        if (n.charAt(0) !== parte || !/^[A-Z]-\d{1,2}$/.test(n)) continue;
        const f = fimDe(l); if (!f || f <= fimAnt) break;
        const q = {}; let algum = false, resto = false;
        mods.forEach(function (k) { q[k] = entre(k, fimAnt, f); if (q[k] > 0) algum = true; if (laudos[k] - ate(k, f) > 0) resto = true; });
        if (algum) seguintes.push({ linha: l, numero: n, q: q, fim: f });
        fimAnt = f;
        if (!resto) break;
      }
      mods.forEach(function (k) {
        const posto = seguintes.reduce(function (a, s) { return a + (s.q[k] || 0); }, 0);
        if (posto !== resultado[k].depois) throw new Error('Ha ' + resultado[k].depois + ' laudos de ' + k + ' finalizados depois do fim da medicao ' + numero + ' e nao achei medicao seguinte da Parte ' + parte + ' com periodo para todos eles. Confira as datas na aba ' + nomeAba + '. Nada foi gravado.');
      });
    }
    const cabe = function (k) { return resultado[k].laudos > 0 || (resultado[k].laudos === 0 && resultado[k].depois > 0 && !resultado[k].anteriores); };
    mods.forEach(function (k) {
      const r = resultado[k];
      if (m.acumulado && !cabe(k)) throw new Error('O acumulado de ' + k + ' (' + (fimSel ? r.ateFim + ' ate o fim do periodo' : laudos[k]) + ') nao passa do que ja esta nas medicoes anteriores (' + r.anteriores + '). Nada foi gravado.');
      notas.push(r.laudos + ' de ' + k + (r.anteriores || r.depois ? ' (' + r.ateFim + ' acumulados' + (r.depois ? ' ate o fim do periodo' : '') + (r.anteriores ? ' menos ' + r.anteriores + ' das anteriores' : '') + ')' : '') + (r.antes && String(r.antes) !== String(r.laudos) ? ' (antes: ' + r.antes + ')' : ''));
    });
    // v27: no modo automatico, arquivo que nao muda nenhum numero nao regrava nem anota de novo
    if (m.auto) {
      const igual = mods.every(function (k) { return String(resultado[k].laudos > 0 ? resultado[k].laudos : '') === String(resultado[k].antes || ''); })
        && seguintes.every(function (s) { return mods.every(function (k) { return !(s.q[k] > 0) || String(sh.getRange(s.linha, MED_COL[k]).getDisplayValue()) === String(s.q[k]); }); });
      if (igual) {
        const rmI = resultado.RM || resultado[mods[0]];
        return { numero: numero, contrato: contrato, aba: nomeAba, igual: true, laudos: rmI.laudos, modalidades: resultado,
          seguintes: seguintes.map(function (s) { return { numero: s.numero, laudos: s.q }; }) };
      }
    }
    // so grava depois de conferir todas as modalidades: ou entra tudo, ou nada
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    const quem = eu.nome || eu.email;
    const anota = function (l, texto) { const o = sh.getRange(l, 20); o.setValue((String(o.getValue() || '') + ' | ' + agora + ': ' + texto).replace(/^ \| /, '')); };
    const encerrada = !!(fimSel && enviado && dataBr_(enviado) > fimSel && seguintes.length);
    mods.forEach(function (k) { sh.getRange(linha, MED_COL[k]).setValue(resultado[k].laudos > 0 ? resultado[k].laudos : ''); });
    if (enviado && (!encerrada || !sh.getRange(linha, 11).getDisplayValue())) sh.getRange(linha, 11).setValue(enviado);
    anota(linha, quem + ' gravou pela aba Relatórios ' + notas.join('; ') + (enviado ? ', relatório de ' + enviado : '')
      + (seguintes.length ? '. O que foi finalizado depois do fim do período foi para ' + seguintes.map(function (s) { return s.numero; }).join(', ') : '') + '.');
    seguintes.forEach(function (s, i) {
      const partes = [];
      mods.forEach(function (k) { if (s.q[k] > 0) { sh.getRange(s.linha, MED_COL[k]).setValue(s.q[k]); partes.push(s.q[k] + ' de ' + k); } });
      const ultima = i === seguintes.length - 1;
      if (enviado && (ultima || !sh.getRange(s.linha, 11).getDisplayValue())) sh.getRange(s.linha, 11).setValue(enviado);
      anota(s.linha, quem + ' gravou pela aba Relatórios ' + partes.join('; ') + ', finalizados depois de ' + fimAnterior_(i ? seguintes[i - 1].fim : fimSel) + (enviado ? ', relatório de ' + enviado : '') + '.');
    });
    // compatibilidade com a tela antiga, que le j.laudos como RM
    const rm = resultado.RM || resultado[mods[0]];
    return { numero: numero, contrato: contrato, aba: nomeAba, laudos: rm.laudos, antes: rm.antes, acumulado: rm.acumulado, anteriores: rm.anteriores, modalidades: resultado,
      seguintes: seguintes.map(function (s) { return { numero: s.numero, laudos: s.q }; }) };
  } finally { lock.releaseLock(); }
}
function fimAnterior_(iso) { return iso.slice(6, 8) + '/' + iso.slice(4, 6) + '/' + iso.slice(0, 4); }

/* ---------------- demonstrativo por medico na nota fiscal (v23, 07/12/2026) ----------------
 * Pedido do Marcos (07/12/2026): o ISGH quer saber a participacao de cada medico, em especial dos
 * nao socios, em cada nota fiscal. A Carla escolhe a nota e o medico na aba Relatorios e a Central
 * monta o demonstrativo em A4.
 * Tres abas da planilha de cobranca (FATUR_ID) guardam os dados; nenhum nome nem valor mora aqui:
 *   Notas_Laudos  uma linha por laudo faturado: Contrato | Medicao | NF | Acesso | Finalizado_em |
 *                 Exame | Modalidade | Medico | CRM | UF | Abdome_total | Valor_unitario
 *   Notas_Fiscais uma linha por nota: Contrato | Medicao | NF | Emissao | Competencia | Chave | Tomador |
 *                 CNPJ_tomador | Bruto | IRRF | CSRF | ISS | ISS_retido | Liquido | Servico | Obs | Recebida_em
 *                 (Recebida_em vazia: vale o "Pago em" da medicao; v26, 11/12/2026)
 *   Medicos_PJ    Medico | CRM | UF | Socio | PJ | CNPJ | Obs
 * A participacao e proporcional ao valor dos laudos do medico na nota. Os impostos e as retencoes
 * saem na mesma proporcao. O repasse vem da Producao_Params (mesma regua do producaoLancar) e so
 * vai para a pagina; ela decide mostrar ou nao (versao interna). */

const ABA_NL = 'Notas_Laudos', ABA_NF = 'Notas_Fiscais', ABA_PJ = 'Medicos_PJ';
const NL_COLS = ['Contrato', 'Medicao', 'NF', 'Acesso', 'Finalizado_em', 'Exame', 'Modalidade', 'Medico', 'CRM', 'UF', 'Abdome_total', 'Valor_unitario'];

function numBr_(v) {
  let s = String(v == null ? '' : v).replace(/R\$|\s/g, '');
  if (!s) return 0;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
/** Le uma aba como lista de objetos pelo cabecalho (valores como aparecem na tela). */
function objetos_(ss, nome) {
  const sh = ss.getSheetByName(nome);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getDisplayValues();
  const h = v[0].map(function (x) { return String(x).trim(); });
  return v.slice(1).filter(function (r) { return r.some(String); }).map(function (r) {
    const o = {}; h.forEach(function (k, i) { if (k) o[k] = String(r[i]).trim(); }); return o;
  });
}
function chaveNota_(c, m) { return String(c || '').trim().toUpperCase() + '|' + String(m || '').trim().toUpperCase(); }
function ordData_(t) { const m = /^(\d{2})\/(\d{2})\/(\d{4})(.*)$/.exec(String(t || '').trim()); return m ? m[3] + m[2] + m[1] + m[4] : String(t || ''); }
function mod_(m) { m = String(m || 'RM').trim().toUpperCase(); return m === 'MR' ? 'RM' : (m === 'CT' ? 'TC' : m); }

/** Data em que a nota foi recebida (v26): Recebida_em da Notas_Fiscais ou, vazia, o "Pago em" da
 *  linha da medicao. Devolve '' quando a nota ainda nao foi paga. pagos e um cache por contrato. */
function recebidaDe_(ss, contrato, medicao, fiscal, pagos) {
  const r = fiscal && String(fiscal.Recebida_em || '').trim();
  if (r) return r;
  const c = String(contrato || '').toUpperCase();
  if (!pagos[c]) {
    pagos[c] = {};
    objetos_(ss, c === 'HRVJ' ? 'Medicoes' : 'Medicoes_' + c).forEach(function (l) {
      const n = String(l['Nº'] || '').trim().toUpperCase(), pg = String(l['Pago em'] || '').trim();
      if (n && pg) pagos[c][n] = pg;
    });
  }
  return pagos[c][String(medicao || '').trim().toUpperCase()] || '';
}

/** Lista as notas com laudos guardados e os medicos de cada uma. */
function demonstrativoNotas(cred) {
  lancador_(cred);
  const regua = reguaProd_();
  const ss = SpreadsheetApp.openById(FATUR_ID);
  const pj = pjMapa_(ss);
  const fiscais = {};
  objetos_(ss, ABA_NF).forEach(function (n) { fiscais[chaveNota_(n.Contrato, n.Medicao)] = n; });
  const notas = {}, pagos = {};
  objetos_(ss, ABA_NL).forEach(function (l) {
    const k = chaveNota_(l.Contrato, l.Medicao);
    if (!notas[k]) notas[k] = { contrato: l.Contrato.toUpperCase(), medicao: l.Medicao.toUpperCase(), nf: l.NF, laudos: 0, medicos: {} };
    const n = notas[k]; n.laudos++;
    if (l.NF && !n.nf) n.nf = l.NF;
    n.medicos[l.Medico] = (n.medicos[l.Medico] || 0) + 1;
  });
  return { notas: Object.keys(notas).map(function (k) {
    const n = notas[k], f = fiscais[k] || {};
    return { contrato: n.contrato, medicao: n.medicao, nf: n.nf || f.NF || '', emissao: f.Emissao || '', bruto: numBr_(f.Bruto), laudos: n.laudos,
      recebida: recebidaDe_(ss, n.contrato, n.medicao, fiscais[k], pagos),
      medicos: Object.keys(n.medicos).map(function (m) { return { nome: m, laudos: n.medicos[m], socio: socioDe_(m, pj, regua) }; })
        .sort(function (a, b) { return b.laudos - a.laudos; }) };
  }).sort(function (a, b) { return a.contrato === b.contrato ? (a.medicao < b.medicao ? 1 : -1) : (a.contrato < b.contrato ? -1 : 1); }) };
}

function pjMapa_(ss) {
  const m = {};
  objetos_(ss, ABA_PJ).forEach(function (p) { if (p.Medico) m[semAcento_(p.Medico)] = p; });
  return m;
}
function socioDe_(nome, pj, regua) {
  const p = pj[semAcento_(nome)];
  if (p && p.Socio) return !ehNao_(p.Socio);
  return ehSocio_(nome, regua);
}

/** Demonstrativo de um medico numa nota. q = {contrato, medicao, medico}; medico "*parceiros" traz
 *  o resumo de todos os nao socios e "*todos" o resumo de todos os medicos da nota. */
function demonstrativoMedico(cred, q) {
  lancador_(cred);
  q = q || {};
  const k = chaveNota_(q.contrato, q.medicao), quem = String(q.medico || '').trim();
  if (!quem) throw new Error('Escolha o medico.');
  const regua = reguaProd_();
  const ss = SpreadsheetApp.openById(FATUR_ID);
  const pj = pjMapa_(ss);
  const linhas = objetos_(ss, ABA_NL).filter(function (l) { return chaveNota_(l.Contrato, l.Medicao) === k; });
  if (!linhas.length) throw new Error('Nao ha laudos guardados para a medicao ' + q.medicao + ' do ' + q.contrato + ' (aba ' + ABA_NL + ').');
  const fiscal = objetos_(ss, ABA_NF).filter(function (n) { return chaveNota_(n.Contrato, n.Medicao) === k; })[0] || null;

  // valor de cada laudo e total da nota
  let totalValor = 0, ini = '', fim = '';
  linhas.forEach(function (l) {
    l._v = numBr_(l.Valor_unitario); totalValor += l._v;
    const o = ordData_(l.Finalizado_em);
    if (!ini || o < ordData_(ini)) ini = l.Finalizado_em;
    if (!fim || o > ordData_(fim)) fim = l.Finalizado_em;
  });
  const bruto = fiscal && numBr_(fiscal.Bruto) ? numBr_(fiscal.Bruto) : totalValor;
  const imp = fiscal ? { irrf: numBr_(fiscal.IRRF), csrf: numBr_(fiscal.CSRF), iss: numBr_(fiscal.ISS), issRetido: !ehNao_(fiscal.ISS_retido) && !!String(fiscal.ISS_retido || '').trim(), liquido: numBr_(fiscal.Liquido) } : null;
  const r2 = function (x) { return Math.round(x * 100) / 100; };

  function resumoDe(nome, ls) {
    const porMod = {};
    let valor = 0;
    ls.forEach(function (l) {
      const md = mod_(l.Modalidade);
      if (!porMod[md]) porMod[md] = { mod: md, laudos: 0, valor: 0, at: 0 };
      porMod[md].laudos++; porMod[md].valor += l._v; valor += l._v;
      if (!ehNao_(l.Abdome_total) && String(l.Abdome_total).trim()) porMod[md].at++;
    });
    let repasse = 0, repasseOk = true;
    Object.keys(porMod).forEach(function (md) {
      const m = porMod[md];
      try {
        const base = repasseDe_(nome, regua, md), par = parAbdomeTotal_(nome, regua, md);
        const at = par === null ? 0 : m.at;
        m.repasse = r2((m.laudos - at) * base + at * (par || 0) / 2);
        m.repasseUnit = base; m.par = par;
        repasse += m.repasse;
      } catch (e) { repasseOk = false; m.repasse = null; }
    });
    const share = totalValor ? valor / totalValor : 0;
    const p = pj[semAcento_(nome)] || {};
    const prim = ls[0] || {};
    return { nome: nome, crm: p.CRM || prim.CRM || '', uf: p.UF || prim.UF || '', pj: p.PJ || '', cnpj: p.CNPJ || '',
      socio: socioDe_(nome, pj, regua), laudos: ls.length, valor: r2(valor), pct: share,
      bruto: r2(bruto * share),
      irrf: imp ? r2(imp.irrf * share) : null, csrf: imp ? r2(imp.csrf * share) : null,
      iss: imp ? r2(imp.iss * share) : null, liquido: imp ? r2(imp.liquido * share) : null,
      modalidades: Object.keys(porMod).map(function (x) { const m = porMod[x]; m.valor = r2(m.valor); return m; }),
      repasse: repasseOk ? r2(repasse) : null };
  }

  const grupos = {};
  linhas.forEach(function (l) { (grupos[l.Medico] = grupos[l.Medico] || []).push(l); });
  const nota = { contrato: linhas[0].Contrato.toUpperCase(), medicao: linhas[0].Medicao.toUpperCase(), nf: (fiscal && fiscal.NF) || linhas[0].NF || '',
    emissao: fiscal ? fiscal.Emissao : '', competencia: fiscal ? fiscal.Competencia : '', chave: fiscal ? fiscal.Chave : '',
    tomador: fiscal ? fiscal.Tomador : '', cnpjTomador: fiscal ? fiscal.CNPJ_tomador : '', servico: fiscal ? fiscal.Servico : '',
    bruto: r2(bruto), irrf: imp ? imp.irrf : null, csrf: imp ? imp.csrf : null, iss: imp ? imp.iss : null,
    issRetido: imp ? imp.issRetido : null, liquido: imp ? imp.liquido : null,
    laudos: linhas.length, valorLaudos: r2(totalValor), inicio: ini, fim: fim, temFiscal: !!fiscal,
    recebida: recebidaDe_(ss, linhas[0].Contrato, linhas[0].Medicao, fiscal, {}) };

  if (quem.charAt(0) === '*') {
    const parceiros = quem === '*parceiros';
    const lista = Object.keys(grupos).map(function (n) { return resumoDe(n, grupos[n]); })
      .filter(function (r) { return parceiros ? !r.socio : true; })
      .sort(function (a, b) { return b.laudos - a.laudos; });
    return { nota: nota, resumo: lista, filtro: parceiros ? 'parceiros' : 'todos' };
  }
  const meus = grupos[quem] || [];
  if (!meus.length) throw new Error(quem + ' nao tem laudo nesta nota.');
  const r = resumoDe(quem, meus);
  r.laudosLista = meus.slice().sort(function (a, b) { return ordData_(a.Finalizado_em) < ordData_(b.Finalizado_em) ? -1 : 1; })
    .map(function (l) { return { acesso: l.Acesso, fim: l.Finalizado_em, exame: l.Exame, mod: mod_(l.Modalidade), at: !ehNao_(l.Abdome_total) && !!String(l.Abdome_total).trim(), valor: l._v }; });
  return { nota: nota, medico: r };
}

/** Guarda os laudos de uma nota (substitui os da mesma medicao do mesmo contrato).
 *  n = {contrato, medicao, nf, linhas: [{acesso, fim, exame, mod, medico, crm, uf, at, valor}]} */
function notaLaudosGravar(cred, n) {
  const eu = lancador_(cred);
  n = n || {};
  const contrato = String(n.contrato || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const medicao = String(n.medicao || '').trim().toUpperCase();
  const nf = String(n.nf || '').replace(/[^0-9A-Za-z\-\/]/g, '').slice(0, 20);
  const ls = Array.isArray(n.linhas) ? n.linhas : [];
  if (!contrato) throw new Error('Diga o hospital.');
  if (!/^[A-Z]-\d{1,2}$/.test(medicao)) throw new Error('Medicao invalida (use A-1, A-2, H-1...).');
  if (!ls.length) throw new Error('Nenhum laudo para guardar.');
  if (ls.length > 5000) throw new Error('Laudos demais para uma nota.');
  const novas = ls.map(function (l) {
    const v = Number(l.valor);
    if (!(v > 0)) throw new Error('Laudo sem valor unitario (acesso ' + (l.acesso || '?') + ').');
    return [contrato, medicao, nf, String(l.acesso || '').slice(0, 30), String(l.fim || '').slice(0, 25), String(l.exame || '').slice(0, 120),
      mod_(l.mod), String(l.medico || '').slice(0, 80), String(l.crm || '').slice(0, 15), String(l.uf || '').slice(0, 2).toUpperCase(), l.at ? 'sim' : '', v];
  });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = SpreadsheetApp.openById(FATUR_ID);
    let sh = ss.getSheetByName(ABA_NL);
    if (!sh) { sh = ss.insertSheet(ABA_NL); sh.getRange(1, 1, 1, NL_COLS.length).setValues([NL_COLS]); sh.setFrozenRows(1); }
    const ult = sh.getLastRow();
    let tirou = 0;
    if (ult > 1) {
      const vals = sh.getRange(2, 1, ult - 1, 2).getDisplayValues();
      // apaga de baixo para cima, em blocos continuos
      let i = vals.length - 1;
      while (i >= 0) {
        if (chaveNota_(vals[i][0], vals[i][1]) === chaveNota_(contrato, medicao)) {
          let j = i; while (j - 1 >= 0 && chaveNota_(vals[j - 1][0], vals[j - 1][1]) === chaveNota_(contrato, medicao)) j--;
          sh.deleteRows(j + 2, i - j + 1); tirou += i - j + 1; i = j - 1;
        } else i--;
      }
    }
    const inicio = Math.max(sh.getLastRow(), 1) + 1;
    sh.getRange(inicio, 1, novas.length, NL_COLS.length).setNumberFormat('@').setValues(novas.map(function (r) { return r.map(String); }));
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    return { gravou: novas.length, tirou: tirou, contrato: contrato, medicao: medicao, quando: agora, autor: eu.nome || eu.email };
  } finally { lock.releaseLock(); }
}


/* ---------------- fechamento automatico (v27, 14/12/2026) ----------------
 * Regra do Marcos (14/12/2026): a unica acao da Carla e subir a planilha. A aba Relatorios chama,
 * sem clique, medicaoAuto e notasSincronizar para cada hospital do arquivo. Nenhum nome de medico
 * nem valor de repasse mora aqui. */

const MED_C = { numero: 1, competencia: 3, inicio: 4, fim: 5, valor: 10, enviado: 11, nfEm: 12, nf: 13, pago: 15 };
// Retencoes da nota de servico, como na NF 191 (IRRF 1,5% e PIS/COFINS/CSLL 4,65% retidos; ISS 2% nao retido)
const NOTA_PCT = { irrf: 1.5, csrf: 4.65, iss: 2 };

function abaMedicoes_(contrato) { return contrato === 'HRVJ' ? 'Medicoes' : 'Medicoes_' + contrato; }

/** Le as medicoes de um contrato na ordem da aba. */
function medicoesDe_(ss, contrato) {
  const sh = ss.getSheetByName(abaMedicoes_(contrato));
  if (!sh) throw new Error('A aba ' + abaMedicoes_(contrato) + ' nao existe na planilha de cobranca.');
  const n = Math.min(sh.getLastRow(), 40), larg = Math.max(sh.getLastColumn(), MED_COL.ACOR);
  const v = n > 1 ? sh.getRange(2, 1, n - 1, larg).getDisplayValues() : [];
  const out = [];
  v.forEach(function (r, i) {
    const num = String(r[0]).trim().toUpperCase();
    if (!/^[A-Z]-\d{1,2}$/.test(num)) return;
    const q = {};
    Object.keys(MED_COL).forEach(function (k) { const x = parseInt(r[MED_COL[k] - 1], 10); if (x > 0) q[k] = x; });
    out.push({ numero: num, parte: num.charAt(0), linha: i + 2, ini: dataBr_(r[MED_C.inicio - 1]), fim: dataBr_(r[MED_C.fim - 1]), q: q,
      competencia: r[MED_C.competencia - 1], valor: numBr_(r[MED_C.valor - 1]), nfEm: String(r[MED_C.nfEm - 1]).trim(),
      nf: String(r[MED_C.nf - 1]).trim(), pago: String(r[MED_C.pago - 1]).trim() });
  });
  return { sh: sh, meds: out };
}

/** Medicao automatica por periodo (v28, 14/12/2026). Regra do Marcos: todo dia 15 fecham os exames
 *  dos dois hospitais, do dia 15 do mes anterior ao dia 14 do mes vigente, sem separar por pacote
 *  ou bolsao. Cada medicao ainda sem nota recebe os laudos assinados dentro do periodo dela (colunas
 *  D e E da aba), seja qual for a letra da medicao. Exame ja guardado em outra medicao com nota nao
 *  conta de novo (retificacao assinada depois). Arquivo que comeca depois do inicio do periodo nunca
 *  baixa o numero que ja esta na aba. m = {contrato, linhas: [{acesso, mod, fim}], enviadoEm} */
function medicaoAuto(cred, m) {
  const eu = lancador_(cred);
  m = m || {};
  const contrato = String(m.contrato || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const enviado = String(m.enviadoEm || '').trim();
  if (!contrato) throw new Error('Diga o hospital da medicao.');
  if (enviado && !dataBr_(enviado)) throw new Error('Data do relatorio invalida (use DD/MM/AAAA).');
  const ls = Array.isArray(m.linhas) ? m.linhas : [];
  if (ls.length > 20000) throw new Error('Laudos demais em um arquivo.');
  const vistos = {}, linhas = [];
  ls.forEach(function (l) {
    const ac = String(l.acesso || '').trim().slice(0, 30), dia = dataBr_(String(l.fim || '').trim().slice(0, 10)), k = mod_(l.mod);
    if (!ac || !dia || !MED_COL[k] || vistos[ac + '|' + k]) return;
    vistos[ac + '|' + k] = 1; linhas.push({ acesso: ac, dia: dia, mod: k, ord: dia + String(l.fim || '').trim().slice(10, 25) });
  });
  if (!linhas.length) return { nada: true, motivo: 'O arquivo não tem laudo do ' + contrato + ' com data de assinatura.' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = SpreadsheetApp.openById(FATUR_ID);
    const M = medicoesDe_(ss, contrato), sh = M.sh;
    const dono = {};
    const nl = ss.getSheetByName(ABA_NL);
    if (nl && nl.getLastRow() > 1) nl.getRange(2, 1, nl.getLastRow() - 1, 4).getDisplayValues().forEach(function (r) {
      if (String(r[0]).trim().toUpperCase() === contrato) dono[String(r[3]).trim()] = String(r[1]).trim().toUpperCase(); });
    // tetos: {LETRA: {MOD: quantidade}} das linhas pacote da regua (a pagina manda); so numeros
    const tetos = {};
    Object.keys(m.tetos || {}).forEach(function (L) { const o = m.tetos[L] || {}, t = {}; Object.keys(o).forEach(function (k) { const n = parseInt(o[k], 10); if (n > 0 && MED_COL[mod_(k)]) t[mod_(k)] = n; });
      if (/^[A-Za-z]$/.test(L) && Object.keys(t).length) tetos[L.toUpperCase()] = t; });
    const plano = medicaoPorPeriodo_(M.meds, dono, linhas, tetos);
    const fora = plano.fora || {};
    // v30: acessos do arquivo que ja estao guardados em medicao com nota emitida. A pagina tira esses
    // laudos do PDF de fechamento, para exame retificado de nota anterior nao ser cobrado de novo.
    const comNf = {}; M.meds.forEach(function (x) { if (x.nf) comNf[x.numero] = 1; });
    const jaFat = []; linhas.forEach(function (l) { if (dono[l.acesso] && comNf[dono[l.acesso]] && jaFat.length < 5000) jaFat.push(l.acesso); });
    if (!plano.length) return { nada: true, fora: fora, jaFaturados: jaFat, motivo: 'Nenhum laudo do arquivo cai em medição do ' + contrato + ' ainda sem nota. Confira as datas na aba ' + abaMedicoes_(contrato) + '.' };
    const agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), quem = eu.nome || eu.email;
    plano.forEach(function (p) {
      if (p.estado !== 'gravar') return;
      if (p.q.ACOR && sh.getLastColumn() < MED_COL.ACOR) throw new Error('A aba ' + abaMedicoes_(contrato) + ' nao tem a coluna de coronaria (U). Nada foi gravado.');
    });
    plano.forEach(function (p) {
      if (p.estado !== 'gravar') return;
      Object.keys(p.q).forEach(function (k) { sh.getRange(p.linha, MED_COL[k]).setValue(p.q[k]); });
      if (enviado) sh.getRange(p.linha, MED_C.enviado).setValue(enviado);
      const o = sh.getRange(p.linha, 20);
      o.setValue((String(o.getValue() || '') + ' | ' + agora + ': ' + quem + ' gravou pela aba Relatórios, pelo período de ' + fimAnterior_(p.ini) + ' a ' + fimAnterior_(p.fim) + ', '
        + Object.keys(p.q).map(function (k) { return p.q[k] + ' de ' + k + (p.antes[k] && String(p.antes[k]) !== String(p.q[k]) ? ' (antes: ' + p.antes[k] + ')' : ''); }).join('; ')
        + (enviado ? ', relatório de ' + enviado : '') + '.').replace(/^ \| /, ''));
    });
    return { contrato: contrato, aba: abaMedicoes_(contrato), fora: fora, jaFaturados: jaFat, medicoes: plano.map(function (p) { return { numero: p.numero, estado: p.estado, laudos: p.q, antes: p.antes, motivo: p.motivo || '' }; }) };
  } finally { lock.releaseLock(); }
}

/** Decide, sem tocar em planilha, quantos laudos cada medicao sem nota recebe pelo periodo dela.
 *  meds: medicoes na ordem da aba ({numero, linha, ini, fim, q, nf}); dono: {acesso: NUMERO} dos
 *  laudos ja guardados; linhas: laudos do arquivo ({acesso, mod, dia}). */
function medicaoPorPeriodo_(meds, dono, linhas, tetos) {
  tetos = tetos || {};
  // o que ja esta em medicao com nota da mesma letra gasta o teto da AF
  const gasto = {}, fora = {};
  meds.forEach(function (x) { if (!x.nf) return; const t = tetos[x.parte]; if (!t) return; Object.keys(t).forEach(function (k) { gasto[x.parte + k] = (gasto[x.parte + k] || 0) + (x.q[k] || 0); }); });
  linhas = linhas.slice().sort(function (a, b) { const p = a.ord || a.dia, q2 = b.ord || b.dia; return p < q2 ? -1 : p > q2 ? 1 : 0; });
  const comNota = {}; meds.forEach(function (x) { if (x.nf) comNota[x.numero] = 1; });
  let primeiro = ''; linhas.forEach(function (l) { if (!primeiro || l.dia < primeiro) primeiro = l.dia; });
  const out = [];
  meds.forEach(function (x) {
    if (x.nf || !x.ini || !x.fim) return;
    const q = {}, fixo = {};
    const dela = function (l) { return !(l.dia < x.ini || l.dia > x.fim) && !(dono[l.acesso] && dono[l.acesso] !== x.numero && comNota[dono[l.acesso]]); };
    // arquivo que traz menos do que a aba ja tem (parcial): a medicao fica como esta e gasta do teto o que a aba diz
    if (tetos[x.parte]) Object.keys(tetos[x.parte]).forEach(function (k) {
      const c = linhas.filter(function (l) { return l.mod === k && dela(l); }).length;
      if (c < (x.q[k] || 0)) { fixo[k] = 1; gasto[x.parte + k] = (gasto[x.parte + k] || 0) + x.q[k]; }
    });
    linhas.forEach(function (l) {
      if (!dela(l)) return;
      const t = tetos[x.parte] && tetos[x.parte][l.mod];
      if (t && !fixo[l.mod]) {
        if ((gasto[x.parte + l.mod] || 0) >= t) { const f = fora[l.mod] = fora[l.mod] || { n: 0, desde: l.dia, teto: t, parte: x.parte }; f.n++; return; }
        gasto[x.parte + l.mod] = (gasto[x.parte + l.mod] || 0) + 1;
      }
      q[l.mod] = (q[l.mod] || 0) + 1;
    });
    const mods = Object.keys(q);
    if (!mods.length) return;
    const antes = {}; mods.forEach(function (k) { antes[k] = x.q[k] || 0; });
    Object.keys(x.q).forEach(function (k) { if (!q[k]) antes[k] = x.q[k]; });
    const p = { numero: x.numero, linha: x.linha, ini: x.ini, fim: x.fim, q: q, antes: antes };
    const menor = Object.keys(antes).some(function (k) { return (q[k] || 0) < antes[k]; });
    const igual = Object.keys(antes).every(function (k) { return (q[k] || 0) === antes[k]; });
    if (igual) p.estado = 'igual';
    else if (menor && primeiro > x.ini) { p.estado = 'mantida'; p.motivo = 'O arquivo começa em ' + fimAnterior_(primeiro) + ', depois do início do período (' + fimAnterior_(x.ini) + '), e traz menos laudos do que a aba já tem. Ficou o que estava.'; }
    else if (menor) { p.estado = 'mantida'; p.motivo = 'O arquivo traz menos laudos do que a aba já tem nesta medição (' + Object.keys(antes).map(function (k) { return (q[k] || 0) + ' de ' + antes[k] + ' de ' + k; }).join('; ') + '). Ficou o que estava; confira o arquivo.'; }
    else p.estado = 'gravar';
    out.push(p);
  });
  out.fora = fora;
  return out;
}

/** Decide, sem tocar em planilha, que laudos do arquivo vao para cada medicao.
 *  meds: medicoes na ordem da aba ({numero, ini, fim, q:{MOD:n}, nf}); guard: {NUMERO: [acessos ja guardados]};
 *  linhas: laudos do arquivo ({acesso, mod, dia (AAAAMMDD), ord (ordenavel)}).
 *  Regras: medicao com nota e laudos guardados nao muda; exame guardado em outra medicao nunca entra
 *  de novo (retificacao assinada depois nao vai para a nota seguinte); cada medicao recebe, por
 *  modalidade, os primeiros laudos livres do periodo dela ate a quantidade que esta na aba; arquivo
 *  que nao cobre a medicao inteira nao grava nada nela, e a medicao seguinte so e preenchida quando
 *  as anteriores ja estao guardadas. */
function distribuiLaudos_(meds, guard, linhas) {
  const dono = {}, usado = {}, out = [];
  Object.keys(guard).forEach(function (n) { guard[n].forEach(function (a) { dono[a] = n; }); });
  let cadeia = true, travou = '';
  meds.forEach(function (m) {
    const mods = Object.keys(m.q), esperado = mods.reduce(function (a, k) { return a + m.q[k]; }, 0);
    if (!esperado) return;
    const tem = guard[m.numero] || [];
    if (m.nf && tem.length) { out.push({ numero: m.numero, estado: 'fechada', laudos: tem.length, esperado: esperado }); return; }
    // medicao ja guardada so e refeita por arquivo que traz os laudos dela (o arquivo do bolsao nao refaz o pacote anterior)
    if (tem.length) {
      const noArq = {}; linhas.forEach(function (l) { noArq[l.acesso] = 1; });
      const achou = tem.filter(function (a) { return noArq[a]; }).length;
      if (achou < tem.length * 0.9) { out.push({ numero: m.numero, estado: 'mantida', laudos: tem.length, esperado: esperado, motivo: 'O arquivo não traz os laudos desta medição. Ficou o que já estava guardado.' }); return; }
    }
    if (!cadeia) { out.push({ numero: m.numero, estado: 'espera', laudos: tem.length, esperado: esperado, motivo: 'A medição ' + travou + ' ainda não tem os laudos guardados. Suba uma vez a planilha com o período inteiro dela.' }); return; }
    const livres = linhas.filter(function (l) { return !usado[l.acesso] && (!dono[l.acesso] || dono[l.acesso] === m.numero) && l.dia >= m.ini && l.dia <= m.fim; })
      .sort(function (a, b) { return a.ord < b.ord ? -1 : a.ord > b.ord ? 1 : 0; });
    let pega = [], falta = '';
    mods.forEach(function (k) {
      const c = livres.filter(function (l) { return l.mod === k; }).slice(0, m.q[k]);
      if (c.length < m.q[k]) falta += (falta ? '; ' : '') + c.length + ' de ' + m.q[k] + ' de ' + k;
      pega = pega.concat(c);
    });
    if (falta) {
      if (tem.length) out.push({ numero: m.numero, estado: 'mantida', laudos: tem.length, esperado: esperado, motivo: 'O arquivo não traz a medição inteira (' + falta + '). Ficou o que já estava guardado.' });
      else { cadeia = false; travou = m.numero; out.push({ numero: m.numero, estado: 'incompleta', laudos: 0, esperado: esperado, motivo: 'O arquivo não traz a medição inteira (achei ' + falta + '). Suba uma vez a planilha com o período inteiro dela.' }); }
      return;
    }
    pega.forEach(function (l) { usado[l.acesso] = 1; });
    out.push({ numero: m.numero, estado: 'guardar', laudos: pega.length, esperado: esperado, linhas: pega });
  });
  return out;
}

/** Guarda os laudos de cada medicao do contrato e abre a linha da nota quando ja ha numero.
 *  d = {contrato, linhas: [{acesso, fim, exame, mod, medico, crm, uf, at, valor}]} (todos os laudos do hospital no arquivo) */
function notasSincronizar(cred, d) {
  const eu = lancador_(cred);
  d = d || {};
  const contrato = String(d.contrato || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const ls = Array.isArray(d.linhas) ? d.linhas : [];
  if (!contrato) throw new Error('Diga o hospital.');
  if (ls.length > 20000) throw new Error('Laudos demais em um arquivo.');
  const vistos = {}, linhas = [];
  ls.forEach(function (l) {
    const ac = String(l.acesso || '').trim().slice(0, 30), fim = String(l.fim || '').trim().slice(0, 25), dia = dataBr_(fim.slice(0, 10));
    if (!ac || !dia || vistos[ac + '|' + mod_(l.mod)]) return;
    vistos[ac + '|' + mod_(l.mod)] = 1;
    linhas.push({ acesso: ac, fim: fim, dia: dia, ord: dia + fim.slice(10), mod: mod_(l.mod), exame: String(l.exame || '').slice(0, 120), medico: String(l.medico || '').slice(0, 80),
      crm: String(l.crm || '').slice(0, 15), uf: String(l.uf || '').slice(0, 2).toUpperCase(), at: !!l.at, valor: Number(l.valor) });
  });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = SpreadsheetApp.openById(FATUR_ID);
    const meds = medicoesDe_(ss, contrato).meds;
    let sh = ss.getSheetByName(ABA_NL);
    if (!sh) { sh = ss.insertSheet(ABA_NL); sh.getRange(1, 1, 1, NL_COLS.length).setValues([NL_COLS]); sh.setFrozenRows(1); }
    const ult = sh.getLastRow();
    const todas = ult > 1 ? sh.getRange(2, 1, ult - 1, NL_COLS.length).getDisplayValues() : [];
    const guard = {};
    todas.forEach(function (r) { if (String(r[0]).trim().toUpperCase() === contrato) { const n = String(r[1]).trim().toUpperCase(); (guard[n] = guard[n] || []).push(String(r[3]).trim()); } });
    const plano = linhas.length ? distribuiLaudos_(meds, guard, linhas) : [];
    const nfDe = {}; meds.forEach(function (m) { nfDe[m.numero] = m.nf; });
    const trocar = {};
    plano.forEach(function (p) {
      if (p.estado !== 'guardar') return;
      p.linhas.forEach(function (l) { if (!(l.valor > 0)) throw new Error('Há laudo sem valor por laudo (acesso ' + l.acesso + ', ' + l.mod + '). Nada foi gravado.'); });
      // nada muda quando a lista guardada ja e a mesma
      const antes = (guard[p.numero] || []).slice().sort().join(','), agora = p.linhas.map(function (l) { return l.acesso; }).sort().join(',');
      if (antes === agora) { p.estado = 'igual'; return; }
      trocar[p.numero] = p;
    });
    const nums = Object.keys(trocar);
    if (nums.length) {
      // a aba e reescrita de uma vez: ficam as linhas dos outros contratos e das medicoes que nao mudaram
      const ficam = todas.filter(function (r) { return !(String(r[0]).trim().toUpperCase() === contrato && trocar[String(r[1]).trim().toUpperCase()]); });
      let novas = [];
      nums.forEach(function (n) {
        novas = novas.concat(trocar[n].linhas.map(function (l) { return [contrato, n, nfDe[n] || '', l.acesso, l.fim, l.exame, l.mod, l.medico, l.crm, l.uf, l.at ? 'sim' : '', String(l.valor)]; }));
      });
      const tudo = ficam.concat(novas);
      sh.getRange(2, 1, tudo.length, NL_COLS.length).setNumberFormat('@').setValues(tudo);
      if (ult - 1 > tudo.length) sh.getRange(2 + tudo.length, 1, ult - 1 - tudo.length, NL_COLS.length).clearContent();
    }
    const fiscais = notasFiscaisAbrir_(ss, contrato, meds);
    const sobra = linhas.length ? (function () {
      const posto = {}; Object.keys(guard).forEach(function (n) { guard[n].forEach(function (a) { posto[a] = 1; }); });
      plano.forEach(function (p) { (p.linhas || []).forEach(function (l) { posto[l.acesso] = 1; }); });
      return linhas.filter(function (l) { return !posto[l.acesso]; }).length;
    })() : 0;
    return { contrato: contrato, quando: Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'), autor: eu.nome || eu.email, semMedicao: sobra, notasAbertas: fiscais,
      medicoes: plano.map(function (p) { const m = meds.filter(function (x) { return x.numero === p.numero; })[0] || {};
        return { numero: p.numero, estado: p.estado, laudos: p.laudos, esperado: p.esperado, motivo: p.motivo || '', nf: m.nf || '', pago: m.pago || '', fim: m.fim || '' }; }) };
  } finally { lock.releaseLock(); }
}

/** Abre na Notas_Fiscais a linha de cada medicao que ja tem numero de nota na aba de medicoes e
 *  ainda nao tem linha. Bruto = valor da medicao; retencoes e liquido calculados (NOTA_PCT). */
function notasFiscaisAbrir_(ss, contrato, meds) {
  const sh = ss.getSheetByName(ABA_NF);
  if (!sh || sh.getLastRow() < 1) return [];
  const cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(function (x) { return String(x).trim(); });
  const tem = {}; let modelo = null;
  objetos_(ss, ABA_NF).forEach(function (n) { tem[chaveNota_(n.Contrato, n.Medicao)] = 1; if (String(n.Contrato).toUpperCase() === contrato) modelo = n; });
  const r2 = function (x) { return Math.round(x * 100) / 100; };
  const abertas = [];
  meds.forEach(function (m) {
    if (!m.nf || !(m.valor > 0) || tem[chaveNota_(contrato, m.numero)]) return;
    const irrf = r2(m.valor * NOTA_PCT.irrf / 100), csrf = r2(m.valor * NOTA_PCT.csrf / 100), iss = r2(m.valor * NOTA_PCT.iss / 100);
    const o = { Contrato: contrato, Medicao: m.numero, NF: m.nf, Emissao: m.nfEm, Competencia: m.competencia, Tomador: modelo ? modelo.Tomador : '', CNPJ_tomador: modelo ? modelo.CNPJ_tomador : '',
      Bruto: m.valor, IRRF: irrf, CSRF: csrf, ISS: iss, ISS_retido: 'nao', Liquido: r2(m.valor - irrf - csrf), Servico: modelo ? modelo.Servico : '',
      Obs: 'Linha aberta pela Central em ' + Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy') + ' com valores calculados (IRRF 1,5%, PIS/COFINS/CSLL 4,65%, ISS 2% não retido). A contabilidade confere com a nota.' };
    sh.getRange(sh.getLastRow() + 1, 1, 1, cab.length).setValues([cab.map(function (k) { return o[k] === undefined ? '' : o[k]; })]);
    abertas.push(m.numero);
  });
  return abertas;
}

/** Numero e data da nota e data do pagamento, digitados na tela. n = {contrato, medicao, nf, emissao, pagoEm}.
 *  Campo vazio nao apaga o que ja esta na planilha. */
function notaDados(cred, n) {
  const eu = lancador_(cred);
  n = n || {};
  const contrato = String(n.contrato || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const medicao = String(n.medicao || '').trim().toUpperCase();
  const nf = String(n.nf || '').replace(/[^0-9A-Za-z\-\/]/g, '').slice(0, 20);
  const emissao = String(n.emissao || '').trim(), pago = String(n.pagoEm || '').trim();
  if (!contrato || !/^[A-Z]-\d{1,2}$/.test(medicao)) throw new Error('Diga o hospital e a medicao.');
  if (emissao && !dataBr_(emissao)) throw new Error('Data da nota invalida (use DD/MM/AAAA).');
  if (pago && !dataBr_(pago)) throw new Error('Data do pagamento invalida (use DD/MM/AAAA).');
  if (!nf && !emissao && !pago) throw new Error('Preencha o numero da nota ou a data do pagamento.');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('A planilha esta ocupada. Tente de novo em alguns segundos.');
  try {
    const ss = SpreadsheetApp.openById(FATUR_ID);
    const M = medicoesDe_(ss, contrato), m = M.meds.filter(function (x) { return x.numero === medicao; })[0];
    if (!m) throw new Error('Nao achei a medicao ' + medicao + ' na aba ' + abaMedicoes_(contrato) + '.');
    if (pago && !(nf || m.nf)) throw new Error('A medição ' + medicao + ' ainda não tem número de nota. Informe a nota antes do pagamento.');
    if (nf) M.sh.getRange(m.linha, MED_C.nf).setValue(nf);
    if (emissao) M.sh.getRange(m.linha, MED_C.nfEm).setValue(emissao);
    if (pago) M.sh.getRange(m.linha, MED_C.pago).setValue(pago);
    const o = M.sh.getRange(m.linha, 20), agora = Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm');
    o.setValue((String(o.getValue() || '') + ' | ' + agora + ': ' + (eu.nome || eu.email) + ' informou pela aba Relatórios'
      + (nf ? ' a NF ' + nf : '') + (emissao ? ', emitida em ' + emissao : '') + (pago ? (nf ? ' e' : '') + ' o pagamento em ' + pago : '') + '.').replace(/^ \| /, ''));
    // o numero da nota vai tambem para os laudos ja guardados da medicao
    if (nf) {
      const sh = ss.getSheetByName(ABA_NL);
      if (sh && sh.getLastRow() > 1) {
        const rg = sh.getRange(2, 3, sh.getLastRow() - 1, 1), col = rg.getDisplayValues();
        const v = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues();
        let mudou = false;
        v.forEach(function (r, i) { if (chaveNota_(r[0], r[1]) === chaveNota_(contrato, medicao) && String(col[i][0]).trim() !== nf) { col[i][0] = nf; mudou = true; } });
        if (mudou) rg.setNumberFormat('@').setValues(col);
      }
    }
    const abertas = notasFiscaisAbrir_(ss, contrato, medicoesDe_(ss, contrato).meds);
    return { contrato: contrato, medicao: medicao, nf: nf || m.nf, emissao: emissao || m.nfEm, pago: pago || m.pago, notasAbertas: abertas };
  } finally { lock.releaseLock(); }
}
