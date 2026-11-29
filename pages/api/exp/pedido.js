// GET  /api/exp/pedido?nr=MC-...&t=token          o pedido como o cliente o vê
// POST /api/exp/pedido?nr=...&t=...  { acao: "acesso", tipo, detalhe }       cliente diz como se entra na casa
//                                    { acao: "avaliacao", nota: 1-5, comentario }
import * as Pd from "../../../lib/exp/pedidos";
import { enviarJSON, txt } from "../../../lib/exp/api";
import { cortarSeExcedeu } from "../../../lib/exp/seguranca";

export default async function handler(req, res) {
  if (await cortarSeExcedeu(req, res, req.method === "POST" ? "escrita" : "leitura", "pedido")) return;
  const { nr, t } = req.query;
  const p = await Pd.carregar(nr);
  if (!p || !Pd.tokenOk(p.token, t)) return enviarJSON(res, 404, { erro: "pedido" });

  if (req.method === "POST") {
    const d = req.body || {};
    if (d.acao === "acesso") {
      if (!["codigo", "caixa", "mao"].includes(d.tipo) || txt(d.detalhe, 500).length < 2) return enviarJSON(res, 400, { erro: "campos" });
      p.acesso = { tipo: d.tipo, detalhe: txt(d.detalhe, 500), em: new Date().toISOString() };
      p.historico.push({ estado: p.estado, em: new Date().toISOString(), nota: "acesso recebido" });
    } else if (d.acao === "avaliacao") {
      const nota = parseInt(d.nota, 10);
      if (p.estado !== "feito" || !(nota >= 1 && nota <= 5)) return enviarJSON(res, 400, { erro: "campos" });
      p.avaliacao = { nota, comentario: txt(d.comentario, 1000), em: new Date().toISOString() };
    } else return enviarJSON(res, 400, { erro: "acao" });
    await Pd.guardar(p);
  }
  enviarJSON(res, 200, { pedido: Pd.publico(p), google: p.avaliacao && p.avaliacao.nota >= 4 ? process.env.MC_GOOGLE_REVIEW_URL || null : null });
}
