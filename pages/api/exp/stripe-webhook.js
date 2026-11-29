// POST /api/exp/stripe-webhook: Stripe avisa que o pagamento online foi feito. DESLIGADO sem STRIPE_WEBHOOK_SECRET.
// Marca o pedido como pago e manda a confirmação ao cliente (no pagamento online ela só sai aqui).
import * as Pd from "../../../lib/exp/pedidos";
import * as M from "../../../lib/exp/mail";
import { assinaturaOk } from "../../../lib/exp/pagamento";

export const config = { api: { bodyParser: false } };

async function corpoBruto(req) {
  const partes = [];
  for await (const c of req) partes.push(c);
  return Buffer.concat(partes).toString("utf8");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const corpo = await corpoBruto(req);
  if (!assinaturaOk(corpo, req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET)) return res.status(400).json({ erro: "assinatura" });
  const ev = JSON.parse(corpo);
  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    const s = ev.data.object;
    const p = await Pd.carregar(s.metadata && s.metadata.nr);
    if (p && s.payment_status === "paid" && p.pagamento.estado !== "pago") {
      p.pagamento = { ...p.pagamento, estado: "pago", em: new Date().toISOString(), sessao: s.id };
      const cl = await Pd.carregarCliente(p.cliente, null);
      if (p.contacto.email) await M.enviarRegisto(p, "cliente_confirmacao", p.contacto.email, M.vConfirmacao(p, Pd.base(req), cl));
      await Pd.guardar(p);
    }
  }
  res.status(200).json({ recebido: true });
}
