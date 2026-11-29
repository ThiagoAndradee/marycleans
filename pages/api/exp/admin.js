// Painel da Mary (Authorization: Bearer MC_ADMIN_SECRET). Interface: /admin
//   GET  ?was=pedidos                 lista (índice)
//   GET  ?was=pedido&nr=MC-...        pedido completo (com acesso e notas internas)
//   GET  ?was=disp                    disponibilidade atual
//   GET  ?was=config                  o que está ligado (e-mail, pagamento online, armazenamento), sem mostrar chaves
//   POST ?acao=estado { nr, estado, mensagem?, mail?: true }   muda o estado e manda o e-mail ao cliente
//   POST ?acao=pago   { nr }                                   marca a transferência como recebida
//   POST ?acao=nota   { nr, nota }                             nota interna
//   POST ?acao=foto   { nr, jpeg: "data:image/jpeg;base64,..." } junta uma fotografia do resultado
//   POST ?acao=disp   { semana, bloqueios, equipas, antecedencia_horas }
import store from "../../../lib/exp/store";
import * as Pd from "../../../lib/exp/pedidos";
import * as M from "../../../lib/exp/mail";
import * as Pg from "../../../lib/exp/pagamento";
import { enviarJSON, adminOk, txt } from "../../../lib/exp/api";
import { excedido, limitar, falha, alertas, ALERTA_POR_HORA, LIMITE_TIPO, turnstileLigado } from "../../../lib/exp/seguranca";

export const config = { api: { bodyParser: { sizeLimit: "6mb" } } };

export default async function handler(req, res) {
  // Muitas tentativas erradas do mesmo IP: bloqueado 15 min, mesmo com a chave certa. Resposta sempre genérica.
  if (await excedido(req, "admin_falha")) return enviarJSON(res, 429, { erro: "limite" });
  if (!adminOk(req)) {
    await limitar(req, "admin_falha");
    await falha(req, "admin", "admin");
    return enviarJSON(res, 401, { erro: "token" });
  }
  const q = req.query;
  const base = Pd.base(req);

  if (req.method === "GET") {
    if (q.was === "pedidos") return enviarJSON(res, 200, await store.readJSON("pedidos/index.json", []));
    if (q.was === "pedido") {
      const p = await Pd.carregar(q.nr);
      return p ? enviarJSON(res, 200, { ...p, link: Pd.linkPedido(base, p) }) : enviarJSON(res, 404, { erro: "pedido" });
    }
    if (q.was === "disp") return enviarJSON(res, 200, await Pd.disponibilidade());
    if (q.was === "alertas") return enviarJSON(res, 200, { alertas: await alertas(), limite_por_hora: ALERTA_POR_HORA, contador: LIMITE_TIPO, turnstile: turnstileLigado() });
    if (q.was === "config") return enviarJSON(res, 200, { email: !!process.env.RESEND_API_KEY, pagamento_online: Pg.online(), armazenamento: store.tipo, interno: !!process.env.MC_MAIL_INTERNO, google: !!process.env.MC_GOOGLE_REVIEW_URL, turnstile: turnstileLigado(), contador: LIMITE_TIPO });
    return enviarJSON(res, 400, { erro: "was" });
  }
  if (req.method !== "POST") return enviarJSON(res, 405, { erro: "metodo" });
  const d = req.body || {};

  if (q.acao === "disp") {
    const semana = {};
    for (let i = 0; i < 7; i++) {
      const h = d.semana && d.semana[String(i)];
      semana[String(i)] = Array.isArray(h) && h[0] >= 0 && h[1] <= 24 && h[0] < h[1] ? [Number(h[0]), Number(h[1])] : null;
    }
    const nova = { semana, bloqueios: (d.bloqueios || []).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)).slice(0, 200),
      equipas: Math.max(1, Math.min(10, parseInt(d.equipas, 10) || 1)), antecedencia_horas: Math.max(0, Math.min(48, parseInt(d.antecedencia_horas, 10) || 0)) };
    await store.writeJSON("config/disponibilidade.json", nova);
    return enviarJSON(res, 200, await Pd.disponibilidade());
  }

  const p = await Pd.carregar(d.nr);
  if (!p) return enviarJSON(res, 404, { erro: "pedido" });
  let mail = null;
  if (q.acao === "estado") {
    if (!Pd.TODOS.includes(d.estado)) return enviarJSON(res, 400, { erro: "estado" });
    if (d.mensagem !== undefined) p.mensagem_cliente = txt(d.mensagem, 1000);
    if (Pd.mudarEstado(p, d.estado) && d.mail !== false && d.estado !== "recebido" && p.contacto.email) mail = await M.enviarRegisto(p, `cliente_${d.estado}`, p.contacto.email, M.vEstado(p, base));
  } else if (q.acao === "pago") {
    p.pagamento = { ...p.pagamento, estado: "pago", em: new Date().toISOString() };
  } else if (q.acao === "nota") {
    p.nota_interna = txt(d.nota, 2000);
  } else if (q.acao === "foto") {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(d.jpeg || ""));
    if (!m || (p.fotos || []).length >= 40) return enviarJSON(res, 400, { erro: "foto" });
    const buf = Buffer.from(m[1], "base64");
    if (buf.length > 4_500_000 || buf[0] !== 0xff || buf[1] !== 0xd8) return enviarJSON(res, 400, { erro: "foto" });
    const caminho = `fotos/${p.nr}/${Date.now()}.jpg`;
    await store.writeBuffer(caminho, buf, "image/jpeg");
    p.fotos = [...(p.fotos || []), { caminho, em: new Date().toISOString() }];
  } else return enviarJSON(res, 400, { erro: "acao" });
  await Pd.guardar(p);
  enviarJSON(res, 200, { ok: true, mail, pedido: { ...p, link: Pd.linkPedido(base, p) } });
}
