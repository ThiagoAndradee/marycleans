// Pedidos de limpeza: estados, tokens, o que o cliente vê, índice para o admin e clientes recorrentes (gestores de AL).
import crypto from "crypto";
import store from "./store";
import { DISP_PADRAO, agoraLisboa } from "./calculo";
import { descrever } from "./textos";

export const ESTADOS = ["recebido", "confirmado", "agendado", "feito"];
export const TODOS = [...ESTADOS, "cancelado"];
const OCUPA = ["recebido", "confirmado", "agendado"];

export const novoToken = () => crypto.randomBytes(18).toString("base64url");
export function tokenOk(guardado, dado) {
  if (!guardado || !dado) return false;
  const a = Buffer.from(String(guardado)), b = Buffer.from(String(dado));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export const nrValido = (nr) => /^MC-(\d{4}|TESTE)-[0-9A-Z]{4,6}$/.test(String(nr || ""));

export function base(req) {
  const env = process.env.MC_PUBLIC_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/+$/, "");
  const host = req && (req.headers["x-forwarded-host"] || req.headers.host);
  if (!host) return "https://marycleans.vercel.app";
  return `${/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https"}://${host}`;
}
export const linkPedido = (b, p) => `${b}/pedido/${p.nr}?t=${encodeURIComponent(p.token)}${p.lang === "en" ? "&lang=en" : ""}`;
export const linkCliente = (b, cl, lang) => `${b}/cliente?c=${cl.id}&t=${encodeURIComponent(cl.token)}${lang === "en" ? "&lang=en" : ""}`;
export const linkObrigado = (b, p) => `${b}/reservar/obrigado?nr=${p.nr}&t=${encodeURIComponent(p.token)}${p.lang === "en" ? "&lang=en" : ""}`;

// O que o cliente vê: nada de notas internas nem estado dos e-mails.
export function publico(p) {
  return {
    nr: p.nr, estado: p.estado, criado: p.criado, teste: !!p.teste, lang: p.lang,
    casa: p.casa, alojamento: p.alojamento, modo: p.modo, data: p.data, inicio: p.inicio, fim: p.fim,
    janela: p.janela, preco: p.preco, contacto: { nome: p.contacto.nome, email: p.contacto.email, telefone: p.contacto.telefone, empresa: p.contacto.empresa || "", nif: p.contacto.nif || "" },
    acesso: { tipo: p.acesso.tipo, preenchido: !!(p.acesso.tipo && p.acesso.tipo !== "depois") },
    pagamento: { metodo: p.pagamento.metodo, estado: p.pagamento.estado },
    confirmar_ate: p.confirmar_ate, historico: (p.historico || []).map((h) => ({ estado: h.estado, em: h.em })),
    fotos: (p.fotos || []).length, mensagem: p.mensagem_cliente || "", avaliacao: p.avaliacao ? { nota: p.avaliacao.nota } : null,
    observacoes: p.observacoes || "",
  };
}

export async function carregar(nr) { return nrValido(nr) ? store.readJSON(`pedidos/${nr}.json`, null) : null; }

export async function guardar(p) {
  await store.writeJSON(`pedidos/${p.nr}.json`, p);
  const idx = await store.readJSON("pedidos/index.json", []);
  const e = { nr: p.nr, estado: p.estado, teste: !!p.teste, criado: p.criado, data: p.data, inicio: p.inicio, fim: p.fim,
    nome: p.contacto.nome, empresa: p.contacto.empresa || "", alojamento: p.alojamento.nome || p.alojamento.morada, concelho: p.alojamento.concelho, bairro: p.alojamento.bairro || p.alojamento.concelho, sem_email: !p.contacto.email,
    total: p.preco.total, pago: p.pagamento.estado === "pago", cliente: p.cliente || null, quartos: p.casa.quartos, resumo: descrever(p.casa, "pt"), acesso: p.acesso.tipo !== "depois" };
  const i = idx.findIndex((x) => x.nr === p.nr);
  if (i >= 0) idx[i] = e; else idx.push(e);
  await store.writeJSON("pedidos/index.json", idx);
}

export async function novoNumero(teste) {
  const idx = await store.readJSON("pedidos/index.json", []);
  if (teste) return `MC-TESTE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const ano = new Date().getFullYear();
  const n = idx.filter((x) => x.nr.startsWith(`MC-${ano}-`)).length + 1;
  return `MC-${ano}-${String(n).padStart(4, "0")}`;
}

// Horários já ocupados (para o calendário). Só a data e as horas: nada de dados de clientes.
export async function ocupados() {
  const idx = await store.readJSON("pedidos/index.json", []);
  const hoje = agoraLisboa().data;
  return idx.filter((x) => OCUPA.includes(x.estado) && x.data >= hoje).map((x) => ({ data: x.data, inicio: x.inicio, fim: x.fim }));
}

export async function disponibilidade() {
  const d = await store.readJSON("config/disponibilidade.json", null);
  return d ? { ...DISP_PADRAO, ...d } : DISP_PADRAO;
}

// ---------- Clientes recorrentes ----------
// Um cliente por e-mail. O link da área de cliente leva id + token (vai no e-mail e na página de obrigado).
export async function clientePorEmail(email, dados) {
  const idx = await store.readJSON("clientes/index.json", {});
  const chave = String(email).trim().toLowerCase();
  let cl = idx[chave] ? await store.readJSON(`clientes/${idx[chave]}.json`, null) : null;
  if (!cl) {
    cl = { id: crypto.randomBytes(6).toString("hex"), token: novoToken(), email: chave, criado: new Date().toISOString(), pedidos: [], alojamentos: [] };
    idx[chave] = cl.id;
    await store.writeJSON("clientes/index.json", idx);
  }
  Object.assign(cl, { nome: dados.nome, telefone: dados.telefone, empresa: dados.empresa || cl.empresa || "", nif: dados.nif || cl.nif || "" });
  return cl;
}
export async function carregarCliente(id, token) {
  if (!/^[0-9a-f]{12}$/.test(String(id || ""))) return null;
  const cl = await store.readJSON(`clientes/${id}.json`, null);
  return cl && tokenOk(cl.token, token) ? cl : null;
}
export const guardarCliente = (cl) => store.writeJSON(`clientes/${cl.id}.json`, cl);

// Alojamento = a casa do gestor. A mesma morada vira o mesmo alojamento (para repetir com um clique).
export function registarAlojamento(cl, p) {
  const chave = String(p.alojamento.morada).trim().toLowerCase();
  let a = cl.alojamentos.find((x) => x.chave === chave);
  if (!a) { a = { id: crypto.randomBytes(4).toString("hex"), chave }; cl.alojamentos.push(a); }
  Object.assign(a, { nome: p.alojamento.nome || "", morada: p.alojamento.morada, concelho: p.alojamento.concelho, bairro: p.alojamento.bairro || "", casa: p.casa, acesso_tipo: p.acesso.tipo, ultimo: p.nr });
  if (!cl.pedidos.includes(p.nr)) cl.pedidos.push(p.nr);
  return a;
}

export function mudarEstado(p, estado, nota) {
  if (!TODOS.includes(estado) || p.estado === estado) return false;
  p.estado = estado;
  p.historico.push({ estado, em: new Date().toISOString(), ...(nota ? { nota } : {}) });
  return true;
}

// Prazo de confirmação: N horas de trabalho dentro do horário (8h a 20h, Lisboa), só em dias em que a Mary trabalha.
export function prazoConfirmacao(P, disp = DISP_PADRAO, agora = new Date()) {
  const [h0, h1] = P.confirmacao.horario;
  const l = agoraLisboa(agora);
  let falta = P.confirmacao.horas * 60, data = l.data, min = l.min;
  for (let i = 0; i < 14; i++) {
    const dow = new Date(data + "T12:00:00Z").getUTCDay();
    const trabalha = disp.semana[String(dow)] && !(disp.bloqueios || []).includes(data);
    if (trabalha) {
      const ini = Math.max(min, h0 * 60);
      if (ini < h1 * 60) {
        if (ini + falta <= h1 * 60) { const m = ini + falta; return `${data}T${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
        falta -= h1 * 60 - ini;
      }
    }
    data = new Date(Date.parse(data + "T12:00:00Z") + 864e5).toISOString().slice(0, 10);
    min = 0;
  }
  return `${data}T${String(h0 + P.confirmacao.horas).padStart(2, "0")}:00`;
}
