// Área do cliente recorrente (gestor de AL). Acesso pelo link do e-mail: ?c=<id>&t=<token>.
// GET  -> alojamentos e pedidos
// POST { acao: "ical", alojamento, url } -> guarda o link do calendário e devolve as próximas saídas de hóspedes
import * as Pd from "../../../lib/exp/pedidos";
import { enviarJSON, icalPermitido, saidasDoIcal } from "../../../lib/exp/api";
import { cortarSeExcedeu } from "../../../lib/exp/seguranca";
import { agoraLisboa } from "../../../lib/exp/calculo";

async function lerIcal(url) {
  const r = await fetch(url, { headers: { "User-Agent": "CleanMyHostel-calendario/1" }, redirect: "error", signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error("ical");
  const texto = (await r.text()).slice(0, 2_000_000);
  if (!texto.includes("BEGIN:VCALENDAR")) throw new Error("ical");
  return saidasDoIcal(texto, agoraLisboa().data);
}

export default async function handler(req, res) {
  if (await cortarSeExcedeu(req, res, req.method === "POST" ? "escrita" : "leitura", "cliente")) return;
  const cl = await Pd.carregarCliente(req.query.c, req.query.t);
  if (!cl) return enviarJSON(res, 404, { erro: "cliente" });

  if (req.method === "POST") {
    const d = req.body || {};
    const a = cl.alojamentos.find((x) => x.id === d.alojamento);
    if (d.acao !== "ical" || !a) return enviarJSON(res, 400, { erro: "acao" });
    const url = String(d.url || "").trim();
    if (!icalPermitido(url)) return enviarJSON(res, 400, { erro: "ical_link" });
    try {
      const saidas = await lerIcal(url);
      a.ical = url;
      await Pd.guardarCliente(cl);
      return enviarJSON(res, 200, { saidas });
    } catch {
      return enviarJSON(res, 400, { erro: "ical" });
    }
  }

  const pedidos = [];
  for (const nr of cl.pedidos.slice(-60).reverse()) {
    const p = await Pd.carregar(nr);
    if (p) pedidos.push({ ...Pd.publico(p), token: p.token, alojamento_id: (cl.alojamentos.find((a) => a.ultimo === p.nr || a.chave === String(p.alojamento.morada).trim().toLowerCase()) || {}).id });
  }
  const saidas = {};
  for (const a of cl.alojamentos.filter((x) => x.ical)) {
    try { saidas[a.id] = await lerIcal(a.ical); } catch { saidas[a.id] = null; }
  }
  enviarJSON(res, 200, {
    cliente: { nome: cl.nome, empresa: cl.empresa, email: cl.email, telefone: cl.telefone, nif: cl.nif },
    alojamentos: cl.alojamentos.map(({ chave, ...a }) => ({ ...a, tem_ical: !!a.ical, ical: undefined })),
    pedidos, saidas,
  });
}
