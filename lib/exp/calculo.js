// Orçamento instantâneo e horários livres. Código puro: corre igual no browser e no servidor,
// e o servidor recalcula sempre (o preço que o browser mostra nunca é confiado).
import PRECOS from "../../data/precos.json";
import DISP_PADRAO from "../../data/disponibilidade.json";

export { PRECOS, DISP_PADRAO };

const r2 = (x) => Math.round(x * 100) / 100;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const int = (x, a, b, d = 0) => { const n = parseInt(x, 10); return Number.isFinite(n) ? lim(n, a, b) : d; };

// Normaliza o que vem do formulário (browser ou API) para números seguros.
export function normalizarCasa(c = {}) {
  const quartos = int(c.quartos, 0, 8, 1);
  const camas = c.camas || {};
  const roupa = ["fornecida", "lavandaria", "nenhuma"].includes(c.roupa) ? c.roupa : "fornecida";
  return {
    quartos,
    banhos: int(c.banhos, 1, 6, 1),
    camas: { casal: int(camas.casal, 0, 10, quartos || 1), solteiro: int(camas.solteiro, 0, 12, 0), sofa: int(camas.sofa, 0, 4, 0) },
    m2: c.m2 ? int(c.m2, 15, 600, 0) : 0,
    roupa: roupa === "lavandaria" && !PRECOS.roupa.lavandaria.ativo ? "fornecida" : roupa,
    janelas: !!c.janelas,
    varanda: !!c.varanda,
    minutos: c.minutos ? int(c.minutos, 30, 900, 0) : 0,
  };
}

const chaveQ = (q) => String(Math.min(q, 4));

// Tempo na casa (minutos), calculado pelo tamanho. Devolve também as linhas que o explicam.
export function estimarMinutos(casaIn, P = PRECOS) {
  const c = normalizarCasa(casaIn);
  const k = P.casa;
  let base = k.minutos_por_quartos[chaveQ(c.quartos)] + Math.max(0, c.quartos - 4) * k.por_quarto_acima_de_4;
  const ref = k.m2_ref[chaveQ(c.quartos)] + Math.max(0, c.quartos - 4) * 25;
  const fatorM2 = c.m2 > ref * 1.15 ? lim(c.m2 / ref, 1, k.m2_fator_max) : 1;
  base = Math.round(base * fatorM2);
  const banhosExtra = Math.max(0, c.banhos - k.banhos_incluidos[chaveQ(c.quartos)]);
  const camasNormais = c.camas.casal + c.camas.solteiro;
  const camasExtra = Math.max(0, camasNormais - Math.max(1, c.quartos) * k.camas_incluidas_por_quarto);
  const trocaRoupa = c.roupa !== "nenhuma";
  let min = base + banhosExtra * k.por_banho_extra;
  if (trocaRoupa) min += camasExtra * k.por_cama_extra + c.camas.sofa * k.por_sofa_cama;
  const extraJanelas = c.janelas ? P.extras.janelas.minutos[chaveQ(c.quartos)] : 0;
  const extraVaranda = c.varanda ? P.extras.varanda.minutos : 0;
  const estimado = Math.ceil((min + extraJanelas + extraVaranda) / 15) * 15;
  return { casa: c, estimado, base, fatorM2: r2(fatorM2), banhosExtra, camasExtra, extraJanelas, extraVaranda, jogos: camasNormais + c.camas.sofa };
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

// Preço final. minutos = tempo na casa escolhido (pode ser maior do que o estimado, nunca menos de 80 %).
export function orcamento(entrada, P = PRECOS, agora = agoraLisboa()) {
  const est = estimarMinutos(entrada.casa, P);
  const c = est.casa;
  const minimo = Math.ceil((est.estimado * P.casa.ajuste_min_pct) / 15) * 15;
  const minutos = c.minutos ? lim(Math.round(c.minutos / 15) * 15, minimo, est.estimado * 3) : est.estimado;
  const porMin = (P.hora_trabalho * P.pessoas_por_visita) / 60;
  const linhas = [];
  const trabalho = r2(Math.max(P.minimo_visita, minutos * porMin));
  linhas.push({ k: "limpeza", v: trabalho, min: minutos });
  const urg = entrada.data ? urgenciaDe(entrada.data, agora) : "normal";
  if (urg !== "normal") linhas.push({ k: `urgencia_${urg}`, v: r2(trabalho * P.urgencia[urg]) });
  if (c.roupa === "lavandaria") linhas.push({ k: "lavandaria", v: r2(est.jogos * P.roupa.lavandaria.por_jogo), n: est.jogos });
  const conc = String(entrada.concelho || "Lisboa");
  if (!P.deslocacao.incluida.includes(conc)) linhas.push({ k: "deslocacao", v: P.deslocacao.outros });
  const semIva = r2(linhas.reduce((s, l) => s + l.v, 0));
  const iva = r2(semIva * P.iva.taxa);
  return { linhas, minutos, estimado: est.estimado, minimoMin: minimo, urgencia: urg, semIva, iva, total: r2(semIva + iva), detalhe: est };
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
