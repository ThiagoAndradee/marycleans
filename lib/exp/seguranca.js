// Proteção das rotas e dos formulários (só servidor). Nada aqui guarda dados pessoais: só IP com hash, rota e motivo.
//
// 1. Limite de pedidos por IP (limitar): usa Redis (Upstash/Vercel KV, por REST) se existirem
//    KV_REST_API_URL + KV_REST_API_TOKEN ou UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
//    Sem Redis: contador em memória, por instância da função (protege contra rajadas, não é global).
// 2. Anti-spam nos envios (antiSpam): campo isco escondido ("website"), tempo mínimo de preenchimento ("t0")
//    e Cloudflare Turnstile ("cf"), validado aqui com TURNSTILE_SECRET_KEY. Sem a chave, o Turnstile fica desligado
//    e só valem o isco e o tempo.
// 3. Alerta (falha): conta falhas de captcha/limite/isco por hora. Ao passar ALERTA_POR_HORA, escreve um aviso no log
//    ("[seguranca] ALERTA") e em seguranca/alertas.json (lido pelo painel em /api/exp/admin?was=alertas e pelo
//    marycleans_pedidos.py, que cria o card no BeOne).
import crypto from "crypto";
import store from "./store";

export const ALERTA_POR_HORA = Number(process.env.MC_ALERTA_POR_HORA) || 30;
const TEMPO_MINIMO_MS = 2500;

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
export const LIMITE_TIPO = REDIS_URL && REDIS_TOKEN ? "redis" : "memoria";
export const turnstileLigado = () => !!process.env.TURNSTILE_SECRET_KEY;

// Na Vercel, x-real-ip vem da própria plataforma (o visitante não consegue falsificar); x-forwarded-for é o plano B.
export function ipDe(req) {
  const real = String(req.headers["x-real-ip"] || "").trim();
  const f = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return real || f || req.socket?.remoteAddress || "0.0.0.0";
}
// O IP nunca vai para o log nem para o armazenamento: só um hash curto (dá para ver que é o mesmo, não quem é).
const SAL = process.env.MC_ADMIN_SECRET || "cmh";
export const ipHash = (ip) => crypto.createHash("sha256").update(`${SAL}:${ip}`).digest("hex").slice(0, 12);

// ---------- contadores ----------
const MEM = globalThis.__cmhContadores || (globalThis.__cmhContadores = new Map());
function memIncr(chave, janelaSeg) {
  const agora = Date.now();
  const x = MEM.get(chave);
  if (!x || x.ate <= agora) { MEM.set(chave, { n: 1, ate: agora + janelaSeg * 1000 }); return 1; }
  x.n += 1;
  if (MEM.size > 5000) for (const [k, v] of MEM) if (v.ate <= agora) MEM.delete(k);
  return x.n;
}
async function redisIncr(chave, janelaSeg) {
  const r = await fetch(`${REDIS_URL.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify([["INCR", chave], ["EXPIRE", chave, String(janelaSeg), "NX"]]),
    signal: AbortSignal.timeout(1500),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  const j = await r.json();
  return Number(j[0].result);
}
async function incr(chave, janelaSeg) {
  if (LIMITE_TIPO === "redis") {
    try { return await redisIncr(`cmh:${chave}`, janelaSeg); } catch { /* Redis em baixo: cai para a memória */ }
  }
  return memIncr(chave, janelaSeg);
}

// Limites por grupo de rota (por IP). Escrita: criar marcação, pedido de orçamento, ações do cliente.
export const LIMITES = {
  escrita: { max: 10, janela: 600 },
  leitura: { max: 180, janela: 600 },
  admin_falha: { max: 10, janela: 900 },
};

// Só lê o contador (sem somar). Para o admin: depois de muitas tentativas erradas, nem a chave certa entra até a janela passar.
export async function excedido(req, grupo) {
  const L = LIMITES[grupo];
  const chave = `rl:${grupo}:${ipHash(ipDe(req))}`;
  if (LIMITE_TIPO === "redis") {
    try {
      const r = await fetch(`${REDIS_URL.replace(/\/$/, "")}/get/cmh:${chave}`, { headers: { Authorization: `Bearer ${REDIS_TOKEN}` }, signal: AbortSignal.timeout(1500) });
      const j = await r.json();
      return Number(j.result || 0) >= L.max;
    } catch { /* cai para a memória */ }
  }
  const x = MEM.get(chave);
  return !!x && x.ate > Date.now() && x.n >= L.max;
}

export async function limitar(req, grupo) {
  const L = LIMITES[grupo];
  const n = await incr(`rl:${grupo}:${ipHash(ipDe(req))}`, L.janela);
  return { ok: n <= L.max, n, max: L.max, janela: L.janela };
}

// Responde 429 e regista a falha. Devolve true se cortou o pedido.
export async function cortarSeExcedeu(req, res, grupo, rota) {
  const r = await limitar(req, grupo);
  if (r.ok) return false;
  await falha(req, "limite", rota);
  res.setHeader("Retry-After", String(r.janela));
  res.status(429).setHeader("Cache-Control", "no-store");
  res.json({ erro: "limite" });
  return true;
}

// ---------- anti-spam ----------
export async function verificarTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, desligado: true };
  if (!token || typeof token !== "string" || token.length > 2048) return { ok: false, motivo: "captcha_falta" };
  try {
    const corpo = new URLSearchParams({ secret, response: token, remoteip: ip });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: corpo, signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    return j.success ? { ok: true } : { ok: false, motivo: "captcha" };
  } catch {
    // Cloudflare fora do ar: não perdemos a marcação de um cliente real por isso. O isco e o limite continuam a valer.
    console.warn("[seguranca] turnstile indisponível, pedido aceite sem captcha");
    return { ok: true, indisponivel: true };
  }
}

// d = corpo do pedido. Campos: website (isco, tem de vir vazio), t0 (ms em que o formulário abriu), cf (token Turnstile).
export async function antiSpam(req, d, rota) {
  if (d && typeof d.website === "string" && d.website.trim() !== "") { await falha(req, "isco", rota); return { ok: false, motivo: "isco" }; }
  const t0 = Number(d && d.t0);
  if (t0 && Date.now() - t0 < TEMPO_MINIMO_MS) { await falha(req, "rapido", rota); return { ok: false, motivo: "rapido" }; }
  const t = await verificarTurnstile(d && d.cf, ipDe(req));
  if (!t.ok) { await falha(req, t.motivo, rota); return t; }
  return { ok: true };
}

// O isco devolve "ok" falso ao robô (não sabe que foi apanhado); captcha e tempo devolvem 403 genérico.
export function responderSpam(res, r) {
  res.setHeader("Cache-Control", "no-store");
  if (r.motivo === "isco") return res.status(200).json({ ok: true });
  return res.status(403).json({ erro: "verificacao" });
}

// ---------- alerta ----------
const horaAtual = () => new Date().toISOString().slice(0, 13); // AAAA-MM-DDTHH (UTC)
export async function falha(req, motivo, rota) {
  const hora = horaAtual();
  const n = await incr(`falhas:${hora}`, 3700);
  if (n !== ALERTA_POR_HORA) return;
  // Uma vez por hora (quando o contador passa o limite): log + registo para o painel e para o card do BeOne.
  const aviso = { hora, falhas: n, ultimo_motivo: motivo, rota, ip: ipHash(ipDe(req)), contador: LIMITE_TIPO, em: new Date().toISOString() };
  console.warn("[seguranca] ALERTA", JSON.stringify(aviso));
  try {
    const lista = await store.readJSON("seguranca/alertas.json", []);
    if (!lista.some((a) => a.hora === hora)) await store.writeJSON("seguranca/alertas.json", [aviso, ...lista].slice(0, 200));
  } catch { console.warn("[seguranca] não consegui gravar o alerta"); }
}

export const alertas = () => store.readJSON("seguranca/alertas.json", []);
