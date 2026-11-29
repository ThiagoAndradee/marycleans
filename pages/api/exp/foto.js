// GET /api/exp/foto?nr=...&t=...&i=0  fotografia do resultado (cliente com o token do pedido, ou admin com Bearer).
import store from "../../../lib/exp/store";
import * as Pd from "../../../lib/exp/pedidos";
import { adminOk } from "../../../lib/exp/api";
import { cortarSeExcedeu } from "../../../lib/exp/seguranca";

export default async function handler(req, res) {
  if (await cortarSeExcedeu(req, res, "leitura", "foto")) return;
  const { nr, t } = req.query;
  const i = parseInt(req.query.i, 10);
  const p = await Pd.carregar(nr);
  if (!p || !(adminOk(req) || Pd.tokenOk(p.token, t)) || !(i >= 0 && i < (p.fotos || []).length)) return res.status(404).end();
  const buf = await store.readBuffer(p.fotos[i].caminho);
  if (!buf) return res.status(404).end();
  res.setHeader("Content-Type", "image/jpeg");
  res.setHeader("Cache-Control", "private, max-age=3600");
  res.end(buf);
}
