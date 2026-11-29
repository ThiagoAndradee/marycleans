// E-mails automáticos (Resend). Sem RESEND_API_KEY nada sai: o estado fica "sem_chave" no pedido.
// Env: RESEND_API_KEY, MC_MAIL_FROM (ex.: "Clean My Hostel by Mary <reservas@cleanmyhostel.com>", só depois de validar o domínio no Resend),
//      MC_MAIL_INTERNO (para onde vai o aviso de pedido novo), MC_GOOGLE_REVIEW_URL (link de avaliação no Google).
import { t, dataLonga, descrever, descreverExtras } from "./textos";
import { euro, duracao } from "./calculo";
import { linkPedido, linkCliente } from "./pedidos";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function moldura(titulo, corpo, botao) {
  return `<!doctype html><html><body style="margin:0;background:#f6f9fb;font-family:Inter,Arial,sans-serif;color:#0f2733">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="font-weight:800;font-size:18px;color:#0f2733">Clean My <span style="color:#17698e">Hostel</span> <span style="font-family:Georgia,serif;font-style:italic;font-weight:400;font-size:14px;color:#5d7381">by Mary</span></div>
<div style="margin-top:20px;background:#ffffff;border:1px solid #e1e9ee;border-radius:20px;padding:28px">
<h1 style="margin:0 0 12px;font-size:24px;color:#0f2733">${esc(titulo)}</h1>${corpo}
${botao ? `<p style="margin:24px 0 0"><a href="${esc(botao[1])}" style="display:inline-block;background:#1b7099;color:#ffffff;font-weight:700;text-decoration:none;padding:14px 22px;border-radius:12px">${esc(botao[0])}</a></p>` : ""}
</div><p style="font-size:12px;color:#5d7381;margin-top:18px">Clean My Hostel by Mary · Lisboa · +351 911 872 282 · cleanmyhostel.com</p></div></body></html>`;
}

function resumo(p) {
  const T = t(p.lang);
  return `<p style="margin:0;line-height:1.6;color:#46606e"><b>${esc(dataLonga(p.data, p.lang))}</b>, ${p.inicio} a ${p.fim} (${duracao(p.preco.minutos)} ${T.na_casa})<br>
${esc(p.alojamento.nome ? p.alojamento.nome + " · " : "")}${esc(p.alojamento.morada)}, ${esc(p.alojamento.bairro || p.alojamento.concelho)}<br>
${T.resumo_total}: <b>${euro(p.preco.total, p.lang)}</b> · ${T.ac_t} ${p.nr}</p>`;
}

export function vConfirmacao(p, base, cliente) {
  const T = t(p.lang);
  const corpo = `<p style="color:#46606e">${T.ob_sub}</p>${resumo(p)}
<h3 style="color:#0f2733;margin:22px 0 8px">${T.ob_prox_t}</h3><ol style="color:#46606e;line-height:1.6;padding-left:18px">${T.ob_prox.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
${cliente ? `<p style="color:#46606e"><a style="color:#17698e" href="${esc(linkCliente(base, cliente, p.lang))}">${T.ob_area}</a></p>` : ""}`;
  return { assunto: `${T.ob_t}: ${dataLonga(p.data, p.lang)} · ${p.nr}`, html: moldura(T.ob_t, corpo, [T.ob_acomp, linkPedido(base, p)]) };
}

const ASSUNTO_ESTADO = {
  pt: { confirmado: "Limpeza confirmada", agendado: "Equipa marcada para a sua limpeza", feito: "A casa está pronta", cancelado: "Limpeza cancelada" },
  en: { confirmado: "Cleaning confirmed", agendado: "Team booked for your cleaning", feito: "The home is ready", cancelado: "Cleaning cancelled" },
};
export function vEstado(p, base) {
  const T = t(p.lang);
  const tit = ASSUNTO_ESTADO[p.lang === "en" ? "en" : "pt"][p.estado] || T.ac_t;
  const extra = p.estado === "feito" ? `<p style="color:#46606e">${p.lang === "en" ? "The photos of every room are on your booking page." : "As fotografias de cada divisão estão na página do pedido."}</p>` : "";
  const msg = p.mensagem_cliente ? `<p style="color:#46606e;border-left:3px solid #2b8eb4;padding-left:12px">${esc(p.mensagem_cliente)}</p>` : "";
  return { assunto: `${tit} · ${p.nr}`, html: moldura(tit, resumo(p) + msg + extra, [T.ob_acomp, linkPedido(base, p)]) };
}

export function vLembrete(p, base) {
  const T = t(p.lang);
  const semAcesso = p.acesso.tipo === "depois";
  const tit = p.lang === "en" ? "Your cleaning is tomorrow" : "A sua limpeza é amanhã";
  const pedido = semAcesso ? `<p style="color:#7a5000">${T.ac_acesso_d}</p>` : "";
  return { assunto: `${tit} · ${p.nr}`, html: moldura(tit, resumo(p) + pedido, [semAcesso ? T.ac_acesso_btn : T.ob_acomp, linkPedido(base, p)]) };
}

export function vAvaliacao(p, base) {
  const T = t(p.lang);
  return { assunto: `${T.ac_aval_t} · ${p.nr}`, html: moldura(T.ac_aval_t, `<p style="color:#46606e">${T.ac_aval_d}</p>`, [T.ac_aval_btn, linkPedido(base, p) + "#avaliar"]) };
}

export function vInterno(p, base) {
  const c = p.contacto;
  const linhas = [
    `${p.nr}${p.teste ? " (TESTE)" : ""}`, `${dataLonga(p.data)} ${p.inicio}-${p.fim} · ${duracao(p.preco.minutos)} na casa`,
    `${c.nome}${c.empresa ? " · " + c.empresa : ""} · ${c.telefone || "sem telemóvel"} · ${c.email || "SEM E-MAIL: confirmar por telefone/WhatsApp"}`, `${p.alojamento.morada}, ${p.alojamento.bairro} (${p.alojamento.concelho})`,
    `${descrever(p.casa)} · camas ${p.casa.camas.casal}/${p.casa.camas.solteiro}/${p.casa.camas.sofa} · roupa: ${p.casa.roupa}${descreverExtras(p.casa) ? " · " + descreverExtras(p.casa) : ""}`,
    `Acesso: ${p.acesso.tipo}${p.acesso.detalhe ? " · " + p.acesso.detalhe : ""}`, `Total ${euro(p.preco.total)} · ${p.pagamento.metodo}`,
    p.observacoes ? `Obs.: ${p.observacoes}` : "",
  ].filter(Boolean);
  return { assunto: `Pedido novo ${p.nr}: ${dataLonga(p.data)} ${p.inicio}`, html: moldura("Pedido novo", `<pre style="white-space:pre-wrap;color:#46606e;font-family:inherit">${esc(linhas.join("\n"))}</pre>`, ["Abrir no painel", `${base}/admin#${p.nr}`]) };
}

export async function enviar(para, { assunto, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { estado: "sem_chave" };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MC_MAIL_FROM || "Clean My Hostel by Mary <onboarding@resend.dev>", to: [para], subject: assunto, html }),
    });
    return { estado: r.ok ? "enviado" : `erro_${r.status}` };
  } catch (e) {
    return { estado: "erro" };
  }
}

// Envia e regista no pedido (p.mails).
export async function enviarRegisto(p, tipo, para, v) {
  const r = await enviar(para, v);
  p.mails = p.mails || [];
  p.mails.push({ tipo, estado: r.estado, em: new Date().toISOString() });
  return r.estado;
}
