// POST /api/exp/reserva: cria o pedido. O preço e o horário são recalculados aqui (o browser só mostra).
// Pagamento: "depois" (transferência) sempre; "online" (Stripe: MB WAY e cartão) só com MC_PAGAMENTO_ONLINE=1 e chave.
import PRECOS from "../../../data/precos.json";
import { orcamento, horariosDoDia, agoraLisboa, hm, paraMin, normalizarCasa, acharLocal, temAlgo } from "../../../lib/exp/calculo";
import { e164Ok } from "../../../lib/exp/paises";
import * as Pd from "../../../lib/exp/pedidos";
import * as M from "../../../lib/exp/mail";
import * as Pg from "../../../lib/exp/pagamento";
import { enviarJSON, emailOk, txt } from "../../../lib/exp/api";
import { cortarSeExcedeu, antiSpam, responderSpam } from "../../../lib/exp/seguranca";

const ACESSOS = ["codigo", "caixa", "mao", "depois"];

export default async function handler(req, res) {
  if (req.method !== "POST") return enviarJSON(res, 405, { erro: "metodo" });
  if (await cortarSeExcedeu(req, res, "escrita", "reserva")) return;
  const d = req.body || {};
  const spam = await antiSpam(req, d, "reserva");
  if (!spam.ok) return responderSpam(res, spam);
  const lang = d.lang === "en" ? "en" : "pt";
  const agora = agoraLisboa();

  // Cliente recorrente a repetir (link da área de cliente)
  const clienteAuth = d.c ? await Pd.carregarCliente(d.c, d.t) : null;

  // Contacto: telemóvel (E.164) OU e-mail, pelo menos um.
  const contacto = { nome: txt(d.contacto?.nome, 120), email: txt(d.contacto?.email, 200).toLowerCase(), telefone: txt(d.contacto?.telefone, 20).replace(/[^\d+]/g, ""), empresa: txt(d.contacto?.empresa, 120), nif: txt(d.contacto?.nif, 20).replace(/\s/g, "") };
  // Zona: só Lisboa e Margem Sul (data/zonas.json). Fora da lista não se marca online.
  const loc = acharLocal(d.local);
  const alojamento = { nome: txt(d.alojamento?.nome, 80), morada: txt(d.alojamento?.morada, 240), bairro: loc ? loc.local : "", concelho: loc ? loc.concelho : "", zona: loc ? loc.zona : "" };
  const acesso = { tipo: ACESSOS.includes(d.acesso?.tipo) ? d.acesso.tipo : "depois", detalhe: txt(d.acesso?.detalhe, 500) };
  const campos = [];
  if (contacto.nome.length < 2) campos.push("nome");
  if (!contacto.email && !contacto.telefone) campos.push("contacto");
  if (contacto.email && !emailOk(contacto.email)) campos.push("email");
  if (contacto.telefone && !e164Ok(contacto.telefone)) campos.push("telefone");
  if (!loc) campos.push("zona");
  if (alojamento.morada.length < 6) campos.push("morada");
  if (contacto.nif && !/^\d{9}$/.test(contacto.nif)) campos.push("nif");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data || "") || d.data < agora.data) campos.push("data");
  if (paraMin(d.inicio) == null) campos.push("inicio");
  if (!temAlgo(normalizarCasa(d.casa))) campos.push("itens");
  if (!d.aceite) campos.push("aceite");
  if (campos.length) return enviarJSON(res, 400, { erro: "campos", campos });

  let anterior = null;
  // Repetir: o detalhe do acesso (código, caixa) não volta ao browser; copiamos do pedido anterior se for o mesmo tipo.
  if (d.repetir && !acesso.detalhe) {
    const ant = (anterior = await Pd.carregar(d.repetir));
    const autorizado = ant && ((clienteAuth && ant.cliente === clienteAuth.id) || Pd.tokenOk(ant.token, d.rt));
    if (autorizado && ant.acesso.tipo === acesso.tipo) acesso.detalhe = ant.acesso.detalhe || "";
  }

  const casa = normalizarCasa(d.casa);
  const preco = orcamento({ casa, data: d.data, local: loc.local }, PRECOS, agora);

  // O horário ainda está livre? (com a janela entre hóspedes, se houver)
  const janela = d.janela?.dia === d.data ? { de: paraMin(d.janela?.saida), ate: paraMin(d.janela?.chegada) } : {};
  const livres = horariosDoDia(d.data, { disp: await Pd.disponibilidade(), ocupados: await Pd.ocupados(), dur: preco.minutos, janela, agora });
  if (!livres.includes(d.inicio)) return enviarJSON(res, 409, { erro: "horario" });

  if (d.repetir && !anterior) anterior = await Pd.carregar(d.repetir);
  const teste = d.teste === true || !!(anterior && anterior.teste);
  const querOnline = d.pagamento === "online" && Pg.online();
  const nr = await Pd.novoNumero(teste);
  const ini = paraMin(d.inicio);
  const p = {
    nr, token: Pd.novoToken(), estado: "recebido", teste, lang, criado: new Date().toISOString(),
    modo: d.modo === "checkin" ? "checkin" : "checkout", janela: { dia: d.janela?.dia || null, saida: d.janela?.saida || null, chegada: d.janela?.chegada || null },
    data: d.data, inicio: d.inicio, fim: hm(ini + preco.minutos),
    casa, alojamento, contacto, acesso, observacoes: txt(d.observacoes, 1000), gestor: !!d.gestor,
    preco: { linhas: preco.linhas, minutos: preco.minutos, estimado: preco.estimado, urgencia: preco.urgencia, sem_iva: preco.semIva, iva: preco.iva, total: preco.total, tabela: PRECOS.atualizado },
    pagamento: { metodo: querOnline ? "online" : "transferencia", estado: "pendente" },
    confirmar_ate: Pd.prazoConfirmacao(PRECOS, await Pd.disponibilidade()), historico: [{ estado: "recebido", em: new Date().toISOString() }], mails: [], fotos: [],
    origem: { repetido_de: txt(d.repetir, 30) || null, ical: !!d.do_ical },
  };

  // Cliente: anexar pelo e-mail. O link da área só aparece na página se o cliente for novo ou vier autenticado.
  // Sem e-mail não há área de cliente (o acesso é pelo link do pedido) e a Mary confirma por telefone/WhatsApp.
  const cl = clienteAuth || (contacto.email ? await Pd.clientePorEmail(contacto.email, contacto) : null);
  const eraNovo = !clienteAuth && cl && cl.pedidos.length === 0;
  p.cliente = cl ? cl.id : null;
  p.contactar_por = contacto.email ? "email" : "telefone";
  if (cl) { Pd.registarAlojamento(cl, p); await Pd.guardarCliente(cl); }
  await Pd.guardar(p);

  const base = Pd.base(req);
  let checkout = null;
  if (querOnline) {
    try {
      const s = await Pg.sessaoCheckout(p, { sucesso: Pd.linkObrigado(base, p) + "&pago=1", cancelar: Pd.linkPedido(base, p) });
      p.pagamento.sessao = s.id; checkout = s.url;
    } catch (e) { console.error("stripe", e.message); p.pagamento.metodo = "transferencia"; p.pagamento.erro = "sessao"; }
  }
  // Mary sabe sempre na hora. Cliente: já, se não for pagar online (aí vai com o webhook).
  await M.enviarRegisto(p, "interno_novo", process.env.MC_MAIL_INTERNO || "contact@beabstracto.com", M.vInterno(p, base));
  if (!checkout && contacto.email) await M.enviarRegisto(p, "cliente_confirmacao", contacto.email, M.vConfirmacao(p, base, cl));
  await Pd.guardar(p);

  enviarJSON(res, 200, {
    nr: p.nr, token: p.token, checkout_url: checkout, obrigado: Pd.linkObrigado(base, p),
    cliente: cl && (eraNovo || clienteAuth) ? Pd.linkCliente(base, cl, lang) : null,
  });
}
