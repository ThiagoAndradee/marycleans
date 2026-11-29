// Pagamento online (Stripe Checkout: cartão e MB WAY). DESLIGADO enquanto não houver chave e flag:
//   MC_PAGAMENTO_ONLINE=1 e STRIPE_SECRET_KEY (e STRIPE_WEBHOOK_SECRET para o webhook).
// Sem isso, o site só oferece "transferência depois da limpeza".
// Fala com a API do Stripe por fetch (sem SDK). MB WAY tem de estar ativo na conta Stripe (Definições > Métodos de pagamento).
import crypto from "crypto";
import PRECOS from "../../data/precos.json";

export const online = () => process.env.MC_PAGAMENTO_ONLINE === "1" && !!process.env.STRIPE_SECRET_KEY;

export async function sessaoCheckout(p, { sucesso, cancelar }) {
  const f = new URLSearchParams();
  f.append("mode", "payment");
  f.append("success_url", sucesso);
  f.append("cancel_url", cancelar);
  f.append("customer_email", p.contacto.email);
  f.append("client_reference_id", p.nr);
  f.append("metadata[nr]", p.nr);
  f.append("locale", p.lang === "en" ? "en" : "pt");
  (PRECOS.pagamento.metodos_online || ["card"]).forEach((m, i) => f.append(`payment_method_types[${i}]`, m));
  f.append("line_items[0][quantity]", "1");
  f.append("line_items[0][price_data][currency]", "eur");
  f.append("line_items[0][price_data][unit_amount]", String(Math.round(p.preco.total * 100)));
  f.append("line_items[0][price_data][product_data][name]", `Clean My Hostel · ${p.nr}`);
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || "stripe");
  return { id: j.id, url: j.url };
}

// Verifica a assinatura do webhook (cabeçalho Stripe-Signature: t=...,v1=...).
export function assinaturaOk(corpo, cabecalho, segredo, tolerancia = 300) {
  if (!segredo || !cabecalho) return false;
  const partes = Object.fromEntries(String(cabecalho).split(",").map((x) => x.split("=")));
  if (!partes.t || !partes.v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(partes.t)) > tolerancia) return false;
  const esperado = crypto.createHmac("sha256", segredo).update(`${partes.t}.${corpo}`).digest("hex");
  const a = Buffer.from(esperado), b = Buffer.from(partes.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
