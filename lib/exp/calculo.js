// Orçamento instantâneo e horários livres. Código puro: corre igual no browser e no servidor,
// e o servidor recalcula sempre (o preço que o browser mostra nunca é confiado).
import PRECOS from "../../data/precos.json";
import DISP_PADRAO from "../../data/disponibilidade.json";
import ZONAS from "../../data/zonas.json";

export { PRECOS, DISP_PADRAO, ZONAS };

// Localidade -> { local, concelho, zona, grupo }. Devolve null se não estiver na lista (outra zona: sem marcação online).
export function acharLocal(nome) {
  const n = String(nome || "").trim();
  for (const g of ZONAS.grupos) if (g.locais.includes(n)) return { local: n, concelho: g.concelho, zona: g.zona, grupo: g.grupo };
  return null;
}

const r2 = (x) => Math.round(x * 100) / 100;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const int = (x, a, b, d = 0) => { const n = parseInt(x, 10); return Number.isFinite(n) ? lim(n, a, b) : d; };

// Normaliza o que vem do formulário (browser ou API) para números seguros.
// Tudo são contadores sem mínimo: salas, cozinhas, quartos, casas de banho, escadas, camas e extras.
// Pedidos antigos (antes de 29/11 à noite) não têm salas/cozinhas: contam 1 + 1, ou 0 + 0 se vinham com zonas: false.
export function normalizarCasa(c = {}) {
  const legado = c.salas === undefined && c.cozinhas === undefined ? (c.zonas === false ? 0 : 1) : null;
  const quartos = int(c.quartos, 0, 8, 1);
  const camas = c.camas || {};
  const roupa = ["fornecida", "lavandaria", "nenhuma"].includes(c.roupa) ? c.roupa : "fornecida";
  const cm = { casal: int(camas.casal, 0, 10, quartos), solteiro: int(camas.solteiro, 0, 12, 0), sofa: int(camas.sofa, 0, 4, 0) };
  return {
    salas: legado !== null ? legado : int(c.salas, 0, 6, 1),
    cozinhas: legado !== null ? legado : int(c.cozinhas, 0, 4, 1),
    quartos,
    banhos: int(c.banhos, 0, 6, 1),
    escadas: int(c.escadas, 0, 30, 0),
    camas: cm,
    roupa: roupa === "lavandaria" && !PRECOS.roupa.lavandaria.ativo ? "fornecida" : roupa,
    jogos: c.jogos === undefined || c.jogos === "" || c.jogos === null ? cm.casal + cm.solteiro + cm.sofa : int(c.jogos, 0, 30, 0),
    janelas: int(c.janelas, 0, 60, 0),
    portas: int(c.portas, 0, 20, 0),
    vidros_modo: c.vidros_modo === "dentro" ? "dentro" : "ambos",
    varandas: int(c.varandas, 0, 10, 0),
    minutos: c.minutos ? int(c.minutos, 15, 900, 0) : 0,
  };
}

// Há alguma coisa para limpar? (pelo menos um item no total)
export function temAlgo(c) {
  return c.salas + c.cozinhas + c.quartos + c.banhos + c.escadas + c.camas.casal + c.camas.solteiro + c.camas.sofa + c.janelas + c.portas + c.varandas > 0;
}

// Minutos no local de cada divisão e cama (preço = minutos x pessoas x hora).
export function divisoesDe(c, P = PRECOS) {
  const u = P.casa.unidades, cm = P.casa.camas;
  const out = [];
  for (const k of ["salas", "cozinhas", "quartos", "banhos"]) if (c[k] > 0) out.push({ k, n: c[k], min: c[k] * u[k] });
  if (c.roupa !== "nenhuma") for (const k of ["casal", "solteiro", "sofa"]) if (c.camas[k] > 0) out.push({ k: `cama_${k}`, n: c.camas[k], min: c.camas[k] * cm[k] });
  return out;
}

// Extras com quantidade: minutos de trabalho (uma pessoa) e preço de cada linha.
export function extrasDe(c, P = PRECOS) {
  const e = P.extras, por = P.hora_trabalho / 60;
  const out = [];
  const add = (k, n, min) => { if (n > 0) out.push({ k, n, lab: n * min, v: r2(n * min * por) }); };
  add("escadas", c.escadas, P.escadas.min_trabalho_por_andar);
  add("janelas", c.janelas, e.janelas.min_trabalho[c.vidros_modo]);
  add("portas", c.portas, e.portas_vidro.min_trabalho[c.vidros_modo]);
  add("varandas", c.varandas, e.varandas.min_trabalho);
  return out;
}

// Tempo no local (minutos) para a agenda e a base do preço. Soma simples por unidade; a agenda arredonda a 15 min.
export function estimarMinutos(casaIn, P = PRECOS) {
  const c = normalizarCasa(casaIn);
  const divisoes = divisoesDe(c, P);
  const base = divisoes.reduce((s, x) => s + x.min, 0);
  const extras = extrasDe(c, P);
  const total = base + extras.reduce((s, x) => s + x.lab, 0) / P.pessoas_por_visita;
  const estimado = total > 0 ? Math.ceil(total / 15) * 15 : 0;
  return { casa: c, estimado, base, divisoes, extras, jogos: c.jogos, vazio: !temAlgo(c) };
}

// Datas em Lisboa (o servidor corre em UTC).
export function agoraLisboa(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, min: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
}
export const somarDias = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diasEntre = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
export const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const paraMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return m ? int(m[1], 0, 23) * 60 + int(m[2], 0, 59) : null; };

export function urgenciaDe(data, agora = agoraLisboa()) {
  const d = diasEntre(agora.data, data);
  return d <= 0 ? "hoje" : d === 1 ? "amanha" : "normal";
}

// Preço final. minutos = tempo no local escolhido (pode ser maior do que o estimado, nunca menos de 80 %).
// Linhas: limpeza da casa, cada extra com quantidade, ajuste de tempo, urgência, lavandaria, deslocação e,
// se o total ficar abaixo, o acerto ao valor mínimo por visita (a validar com a Mary).
export function orcamento(entrada, P = PRECOS, agora = agoraLisboa()) {
  const est = estimarMinutos(entrada.casa, P);
  const c = est.casa;
  const minimo = Math.max(15, Math.ceil((est.estimado * P.casa.ajuste_min_pct) / 15) * 15);
  const minutos = est.estimado === 0 ? 0 : c.minutos ? lim(Math.round(c.minutos / 15) * 15, minimo, est.estimado * 3) : est.estimado;
  const porMin = (P.hora_trabalho * P.pessoas_por_visita) / 60;
  const linhas = [];
  if (est.base) linhas.push({ k: "limpeza", v: r2(est.base * porMin), min: est.base });
  for (const x of est.extras) linhas.push({ k: x.k, v: x.v, n: x.n });
  if (minutos !== est.estimado) linhas.push({ k: "ajuste_tempo", v: r2((minutos - est.estimado) * porMin), min: minutos - est.estimado });
  const trabalho = r2(linhas.reduce((s, l) => s + l.v, 0));
  const urg = entrada.data ? urgenciaDe(entrada.data, agora) : "normal";
  if (urg !== "normal" && trabalho > 0) linhas.push({ k: `urgencia_${urg}`, v: r2(trabalho * P.urgencia[urg]) });
  if (c.roupa === "lavandaria" && c.jogos) linhas.push({ k: "lavandaria", v: r2(c.jogos * P.roupa.lavandaria.por_jogo), n: c.jogos });
  const loc = acharLocal(entrada.local);
  const taxa = loc ? P.deslocacao.zonas[loc.zona] || 0 : 0;
  if (taxa) linhas.push({ k: "deslocacao", v: taxa, n: loc.concelho === "Setúbal" ? "Azeitão" : loc.concelho });
  const soma = r2(linhas.reduce((s, l) => s + l.v, 0));
  if (!est.vazio && soma < P.minimo_visita) linhas.push({ k: "minimo", v: r2(P.minimo_visita - soma) });
  const semIva = est.vazio ? 0 : r2(linhas.reduce((s, l) => s + l.v, 0));
  const iva = r2(semIva * P.iva.taxa);
  return { linhas, minutos, estimado: est.estimado, minimoMin: minimo, urgencia: urg, semIva, iva, total: r2(semIva + iva), vazio: est.vazio, local: loc, detalhe: est };
}

// ---------- Horários livres ----------
// disp: disponibilidade (admin). ocupados: [{data, inicio:"HH:MM", fim:"HH:MM"}].
// janela: {de, ate} em minutos (saída do hóspede / chegada do próximo). dur em minutos.
export function horariosDoDia(data, { disp = DISP_PADRAO, ocupados = [], dur = 60, janela = {}, agora = agoraLisboa() } = {}) {
  if (diasEntre(agora.data, data) < 0) return [];
  if ((disp.bloqueios || []).includes(data)) return [];
  const dow = new Date(data + "T12:00:00Z").getUTCDay();
  const h = disp.semana[String(dow)];
  if (!h) return [];
  let ini = h[0] * 60, fim = h[1] * 60;
  if (janela.de != null) ini = Math.max(ini, janela.de);
  if (janela.ate != null) fim = Math.min(fim, janela.ate);
  if (data === agora.data) ini = Math.max(ini, agora.min + (disp.antecedencia_horas || 0) * 60);
  const passo = disp.passo_min || 30;
  ini = Math.ceil(ini / passo) * passo;
  const doDia = ocupados.filter((o) => o.data === data).map((o) => [paraMin(o.inicio), paraMin(o.fim)]);
  const out = [];
  for (let t = ini; t + dur <= fim; t += passo) {
    const sobre = doDia.filter(([a, b]) => t < b && a < t + dur).length;
    if (sobre < (disp.equipas || 1)) out.push(hm(t));
  }
  return out;
}

export function proximaDisponibilidade(opts, dias = 21) {
  const agora = opts.agora || agoraLisboa();
  for (let i = 0; i < dias; i++) {
    const data = somarDias(agora.data, i);
    const hs = horariosDoDia(data, { ...opts, agora, janela: {} });
    if (hs.length) return { data, hora: hs[0] };
  }
  return null;
}

export const euro = (v, lang = "pt") =>
  new Intl.NumberFormat(lang === "en" ? "en-IE" : "pt-PT", { style: "currency", currency: "EUR" }).format(v || 0);
export const duracao = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? " " + String(m).padStart(2, "0") : ""}` : `${m} min`; };
