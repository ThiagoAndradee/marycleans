// GET /api/exp/lembretes: corre uma vez por dia (Vercel Cron, vercel.json) ou à mão pelo admin.
// - véspera da limpeza: lembrete ao cliente (e pedido de acesso, se ainda faltar)
// - limpeza feita há mais de 2 horas: pedido de avaliação (uma vez)
// Autorização: Bearer CRON_SECRET (a Vercel manda sozinha) ou Bearer MC_ADMIN_SECRET.
import crypto from "crypto";
import store from "../../../lib/exp/store";
import * as Pd from "../../../lib/exp/pedidos";
import * as M from "../../../lib/exp/mail";
import { agoraLisboa, somarDias } from "../../../lib/exp/calculo";
import { enviarJSON, adminOk } from "../../../lib/exp/api";

function cronOk(req) {
  const s = process.env.CRON_SECRET;
  if (!s) return false;
  const a = Buffer.from(String(req.headers.authorization || "")), b = Buffer.from(`Bearer ${s}`);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const jaMandou = (p, tipo) => (p.mails || []).some((m) => m.tipo === tipo);

export default async function handler(req, res) {
  if (!cronOk(req) && !adminOk(req)) return enviarJSON(res, 401, { erro: "token" });
  const base = Pd.base(req);
  const amanha = somarDias(agoraLisboa().data, 1);
  const idx = await store.readJSON("pedidos/index.json", []);
  const feito = [];
  for (const e of idx) {
    const p = await Pd.carregar(e.nr);
    if (!p) continue;
    if (p.contacto.email && ["confirmado", "agendado", "recebido"].includes(p.estado) && p.data === amanha && !jaMandou(p, "lembrete")) {
      feito.push({ nr: p.nr, tipo: "lembrete", estado: await M.enviarRegisto(p, "lembrete", p.contacto.email, M.vLembrete(p, base)) });
      await Pd.guardar(p);
    }
    const quando = (p.historico.find((h) => h.estado === "feito") || {}).em;
    if (p.contacto.email && p.estado === "feito" && !p.avaliacao && quando && Date.now() - Date.parse(quando) > 2 * 3600e3 && !jaMandou(p, "avaliacao")) {
      feito.push({ nr: p.nr, tipo: "avaliacao", estado: await M.enviarRegisto(p, "avaliacao", p.contacto.email, M.vAvaliacao(p, base)) });
      await Pd.guardar(p);
    }
  }
  enviarJSON(res, 200, { amanha, feito });
}
