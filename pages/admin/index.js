// /admin: painel da Mary. Quadro por estado, semana em calendário, disponibilidade editável e a tabela de preços.
// Entra com a chave do painel (MC_ADMIN_SECRET), guardada só nesta sessão do browser.
import { useCallback, useEffect, useMemo, useState } from "react";
import Casca from "../../components/exp/Casca";
import { dataLonga, descrever, descreverExtras } from "../../lib/exp/textos";
import { euro, duracao, agoraLisboa, somarDias, paraMin, PRECOS } from "../../lib/exp/calculo";

// cor da bolinha/bloco (fundo claro, texto escuro por cima)
const COLUNAS = [["recebido", "Novos", "#cfeaf6"], ["confirmado", "Confirmados", "#fdebb5"], ["agendado", "Equipa marcada", "#e3dcff"], ["feito", "Feitos", "#cdeee0"]];
const PONTO = { recebido: "#2b8eb4", confirmado: "#d99a00", agendado: "#7563c2", feito: "#1f9e74" };
const PROXIMO = { recebido: ["confirmado", "Confirmar"], confirmado: ["agendado", "Marcar equipa"], agendado: ["feito", "Casa pronta"] };
const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const ROUPA = { fornecida: "troca com a roupa do alojamento", lavandaria: "lavandaria parceira", nenhuma: "sem troca" };
const MAIL_TIPO = { interno_novo: "aviso de pedido novo", cliente_confirmacao: "confirmação ao cliente", cliente_confirmado: "pedido confirmado", cliente_agendado: "equipa marcada", cliente_feito: "casa pronta", cliente_cancelado: "cancelamento", lembrete: "lembrete da véspera", avaliacao: "pedido de avaliação" };
const MAIL_ESTADO = { enviado: "enviado", sem_chave: "não enviado, e-mail desligado" };
const ACESSO = { codigo: "Fechadura com código", caixa: "Caixa de chaves", mao: "Entrega em mão", depois: "Ainda não disse" };

function reduzir(file) {
  return new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      ok(cv.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = falha;
    img.src = URL.createObjectURL(file);
  });
}

export default function Admin() {
  const [chave, setChave] = useState("");
  const [entrou, setEntrou] = useState(false);
  const [erroLogin, setErroLogin] = useState(false);
  const [aba, setAba] = useState("quadro");
  const [lista, setLista] = useState([]);
  const [cfg, setCfg] = useState(null);
  const [aberto, setAberto] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [msgCliente, setMsgCliente] = useState("");
  const [comMail, setComMail] = useState(true);
  const [aviso, setAviso] = useState(null);
  const [disp, setDisp] = useState(null);
  // semana de segunda a domingo; ao domingo já mostra a semana seguinte
  const [semana0, setSemana0] = useState(() => { const h = agoraLisboa().data; const d = new Date(h + "T12:00:00Z").getUTCDay(); return d === 0 ? somarDias(h, 1) : somarDias(h, -((d + 6) % 7)); });
  const [verTestes, setVerTestes] = useState(true);

  const api = useCallback(async (q, corpo) => {
    const r = await fetch(`/api/exp/admin?${q}`, { method: corpo ? "POST" : "GET", headers: { Authorization: `Bearer ${chave}`, ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
    if (r.status === 401) { setEntrou(false); throw new Error("401"); }
    return r.json();
  }, [chave]);

  const carregar = useCallback(async () => {
    setLista(await api("was=pedidos"));
    setCfg(await api("was=config"));
    setDisp(await api("was=disp"));
  }, [api]);

  useEffect(() => { try { const k = sessionStorage.getItem("mc-admin"); if (k) { setChave(k); setEntrou(true); } } catch {} }, []);
  useEffect(() => { if (entrou && chave) carregar().catch(() => {}); }, [entrou, chave, carregar]);
  useEffect(() => {
    if (!entrou || typeof window === "undefined") return;
    const nr = window.location.hash.slice(1);
    if (nr) abrir(nr);
  }, [entrou]); // eslint-disable-line react-hooks/exhaustive-deps

  async function entrar(e) {
    e.preventDefault();
    const r = await fetch("/api/exp/admin?was=config", { headers: { Authorization: `Bearer ${chave}` } });
    if (r.ok) { try { sessionStorage.setItem("mc-admin", chave); } catch {} setEntrou(true); setErroLogin(false); } else setErroLogin(true);
  }

  async function abrir(nr) {
    const p = await api(`was=pedido&nr=${encodeURIComponent(nr)}`);
    if (p.erro) return;
    setAberto(p); setMsgCliente(p.mensagem_cliente || ""); setAviso(null);
    fotos.forEach((u) => URL.revokeObjectURL(u));
    const urls = [];
    for (let i = 0; i < (p.fotos || []).length; i++) {
      const r = await fetch(`/api/exp/foto?nr=${p.nr}&i=${i}`, { headers: { Authorization: `Bearer ${chave}` } });
      if (r.ok) urls.push(URL.createObjectURL(await r.blob()));
    }
    setFotos(urls);
    try { history.replaceState(null, "", `#${nr}`); } catch {}
  }
  function fechar() { setAberto(null); try { history.replaceState(null, "", " "); } catch {} }

  async function acao(q, corpo, texto) {
    const j = await api(q, corpo);
    if (j.pedido) setAberto(j.pedido);
    setAviso(j.mail ? `${texto}. E-mail ao cliente: ${j.mail === "enviado" ? "enviado" : j.mail === "sem_chave" ? "não enviado (e-mail ainda não ligado)" : j.mail}` : texto);
    setLista(await api("was=pedidos"));
  }

  async function juntarFotos(files) {
    for (const f of files) {
      const jpeg = await reduzir(f);
      await api("acao=foto", { nr: aberto.nr, jpeg });
    }
    await abrir(aberto.nr);
    setAviso(`${files.length} fotografia(s) juntada(s). O cliente já as vê na página do pedido.`);
  }

  const visiveis = useMemo(() => lista.filter((x) => verTestes || !x.teste).sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio)), [lista, verTestes]);

  if (!entrou) {
    return (
      <Casca titulo="Painel · Clean My Hostel" noindex admin semRodape>
        <section className="x-wrap" style={{ paddingTop: 60, maxWidth: 460 }}>
          <form className="x-card" onSubmit={entrar}>
            <h1 className="x-h2">Painel da Clean My Hostel</h1>
            <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>Pedidos, agenda e disponibilidade.</p>
            <label className="x-lbl" htmlFor="f-chave" style={{ marginTop: 16 }}>Chave do painel</label>
            <input id="f-chave" type="password" autoComplete="current-password" className={`x-in${erroLogin ? " x-erro" : ""}`} value={chave} onChange={(e) => setChave(e.target.value)} />
            {erroLogin ? <p className="x-erro-msg" style={{ marginTop: 10 }}>Chave errada. Confirme e tente de novo.</p> : null}
            <button className="x-btn x-largo" style={{ marginTop: 14 }}>Entrar</button>
          </form>
        </section>
      </Casca>
    );
  }

  const hoje = agoraLisboa().data;
  const deHoje = visiveis.filter((x) => x.data === hoje && x.estado !== "cancelado");
  const semAcesso = visiveis.filter((x) => !x.acesso && ["recebido", "confirmado", "agendado"].includes(x.estado));

  return (
    <Casca titulo="Painel · Clean My Hostel" noindex admin semRodape>
      <section className="x-wrap" style={{ paddingTop: 20, paddingBottom: 60 }}>
        <div style={{ display: "grid", gap: 10 }} className="grid-cols-2 sm:grid-cols-4">
          {[["Novos para confirmar", visiveis.filter((x) => x.estado === "recebido").length, "var(--azul-t)"], ["Limpezas hoje", deHoje.length, "var(--verde-t)"], ["Sem acesso à casa", semAcesso.length, "var(--amarelo-t)"],
            ["Por receber", euro(visiveis.filter((x) => !x.pago && x.estado === "feito").reduce((s, x) => s + x.total, 0)), "var(--vermelho-t)"]].map(([a, b, cor]) => (
            <div key={a} className="x-card" style={{ padding: 16 }}>
              <p className="x-fraco">{a}</p>
              <p style={{ fontSize: 30, fontWeight: 800, color: cor }}>{b}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 18, alignItems: "center" }}>
          <div className="x-tabs" role="tablist">
            {[["quadro", "Quadro"], ["calendario", "Calendário"], ["disp", "Disponibilidade"], ["precos", "Preços"]].map(([k, n]) => (
              <button key={k} role="tab" className="x-tab" aria-selected={aba === k} onClick={() => setAba(k)}>{n}</button>
            ))}
          </div>
          <label className="x-fraco" style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" checked={verTestes} onChange={(e) => setVerTestes(e.target.checked)} /> mostrar testes</label>
        </div>
        {cfg ? (
          <p className="x-fraco" style={{ marginTop: 10 }}>
            E-mails: {cfg.email ? "ligados" : "desligados (falta a chave do Resend)"} · Pagamento online: {cfg.pagamento_online ? "ligado" : "desligado"} · Armazenamento: {cfg.armazenamento === "blob" ? "Vercel" : "local (teste)"}
          </p>
        ) : null}

        {aba === "quadro" && (
          <div className="x-kanban" style={{ marginTop: 14 }}>
            {COLUNAS.map(([k, nome, cor]) => {
              const itens = visiveis.filter((x) => x.estado === k);
              return (
                <div key={k} className="x-col">
                  <p style={{ fontWeight: 800, display: "flex", justifyContent: "space-between" }}><span><span style={{ color: PONTO[k] }}>●</span> {nome}</span><span className="x-fraco">{itens.length}</span></p>
                  {itens.map((x) => (
                    <button key={x.nr} type="button" className="x-kcard" onClick={() => abrir(x.nr)}>
                      <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b>{dataLonga(x.data)} · {x.inicio}</b><b>{euro(x.total)}</b></span>
                      <span className="x-fraco" style={{ display: "block", marginTop: 4 }}>{x.alojamento} · {x.bairro || x.concelho}</span>
                      <span className="x-fraco" style={{ display: "block" }}>{x.empresa || x.nome} · {x.resumo || `T${x.quartos}`}</span>
                      <span style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                        {x.teste ? <span className="x-chip r">teste</span> : null}
                        {!x.acesso ? <span className="x-chip a">sem acesso</span> : null}
                        {x.sem_email ? <span className="x-chip">contactar por telefone</span> : null}
                        {x.pago ? <span className="x-chip v">pago</span> : null}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {aba === "calendario" && (
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
              <button className="x-btn2" onClick={() => setSemana0(somarDias(semana0, -7))}>←</button>
              <b>{dataLonga(semana0)} a {dataLonga(somarDias(semana0, 6))}</b>
              <button className="x-btn2" onClick={() => setSemana0(somarDias(semana0, 7))}>→</button>
            </div>
            <div className="x-semana" style={{ height: 13 * 48 + 40 }}>
              <div style={{ borderLeft: 0 }}>
                {Array.from({ length: 13 }, (_, i) => <div key={i} className="x-fraco" style={{ position: "absolute", top: 40 + i * 48, fontSize: 11, paddingLeft: 6 }}>{8 + i}:00</div>)}
              </div>
              {Array.from({ length: 7 }, (_, i) => {
                const d = somarDias(semana0, i);
                const dow = new Date(d + "T12:00:00Z").getUTCDay();
                const h = disp && disp.semana[String(dow)];
                const fechado = !h || (disp.bloqueios || []).includes(d);
                return (
                  <div key={d} style={{ background: fechado ? "repeating-linear-gradient(45deg,#f1f5f7 0 8px,#fff 8px 16px)" : d === hoje ? "rgba(81,199,244,.05)" : undefined }}>
                    <div style={{ height: 40, padding: "6px 8px", borderBottom: "1px solid var(--linha)", fontWeight: 700, fontSize: 13 }}>{dataLonga(d).split(",")[0]} {d.slice(8)}</div>
                    {visiveis.filter((x) => x.data === d && x.estado !== "cancelado").map((x) => {
                      const a = paraMin(x.inicio), b = paraMin(x.fim);
                      const cor = (COLUNAS.find((c) => c[0] === x.estado) || [])[2] || "#cfeaf6";
                      return (
                        <button key={x.nr} className="x-bloco" style={{ top: 40 + ((a - 480) / 60) * 48, height: Math.max(26, ((b - a) / 60) * 48 - 2), background: cor }} onClick={() => abrir(x.nr)}>
                          <b>{x.inicio}–{x.fim}</b><br />{x.alojamento}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {aba === "disp" && disp && (
          <div className="x-card" style={{ marginTop: 14, maxWidth: 640 }}>
            <p className="x-h3">Quando trabalhamos</p>
            <p className="x-fraco" style={{ marginTop: 4 }}>O site só mostra horários dentro disto e sem sobrepor limpezas já marcadas.</p>
            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {[1, 2, 3, 4, 5, 6, 0].map((i) => {
                const h = disp.semana[String(i)];
                const mudar = (v) => setDisp((d) => ({ ...d, semana: { ...d.semana, [String(i)]: v } }));
                return (
                  <div key={i} className="x-cont">
                    <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
                      <input type="checkbox" checked={!!h} onChange={(e) => mudar(e.target.checked ? [8, 20] : null)} /> {DIAS[i]}
                    </label>
                    {h ? (
                      <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <select className="x-in" style={{ minHeight: 40, width: 90 }} value={h[0]} onChange={(e) => mudar([+e.target.value, h[1]])} aria-label={`${DIAS[i]} início`}>{Array.from({ length: 17 }, (_, k) => <option key={k} value={k + 6}>{k + 6}:00</option>)}</select>
                        <span>às</span>
                        <select className="x-in" style={{ minHeight: 40, width: 90 }} value={h[1]} onChange={(e) => mudar([h[0], +e.target.value])} aria-label={`${DIAS[i]} fim`}>{Array.from({ length: 17 }, (_, k) => <option key={k} value={k + 8}>{k + 8}:00</option>)}</select>
                      </span>
                    ) : <span className="x-fraco">folga</span>}
                  </div>
                );
              })}
            </div>
            <div className="x-grid2" style={{ marginTop: 14 }}>
              <div>
                <label className="x-lbl" htmlFor="f-eq">Equipas ao mesmo tempo</label>
                <input id="f-eq" type="number" min="1" max="10" className="x-in" value={disp.equipas} onChange={(e) => setDisp((d) => ({ ...d, equipas: e.target.value }))} />
              </div>
              <div>
                <label className="x-lbl" htmlFor="f-ant">Antecedência mínima (horas)</label>
                <input id="f-ant" type="number" min="0" max="48" className="x-in" value={disp.antecedencia_horas} onChange={(e) => setDisp((d) => ({ ...d, antecedencia_horas: e.target.value }))} />
              </div>
            </div>
            <label className="x-lbl" htmlFor="f-bloq" style={{ marginTop: 14 }}>Dias fechados (um por linha, ex.: 2026-12-25)</label>
            <textarea id="f-bloq" className="x-in" rows={3} value={(disp.bloqueios || []).join("\n")} onChange={(e) => setDisp((d) => ({ ...d, bloqueios: e.target.value.split(/\s+/).filter(Boolean) }))} />
            <button className="x-btn" style={{ marginTop: 14 }} onClick={async () => { setDisp(await api("acao=disp", disp)); setAviso("Disponibilidade guardada."); }}>Guardar disponibilidade</button>
            {aviso ? <p className="x-ok" style={{ marginTop: 10 }}>{aviso}</p> : null}
          </div>
        )}

        {aba === "precos" && (
          <div className="x-card" style={{ marginTop: 14 }}>
            <p className="x-h3">Tabela atual ({PRECOS.atualizado})</p>
            <p className="x-fraco" style={{ marginTop: 4 }}>{PRECOS.hora_trabalho} € por hora de trabalho · mínimo {euro(PRECOS.minimo_visita)} · valores sem IVA. Ficheiro: data/precos.json</p>
            <div style={{ overflowX: "auto", marginTop: 12 }}>
              <table style={{ color: "var(--sub)" }}>
                <thead><tr><th style={{ color: "var(--fraco)" }}>Por unidade</th><th style={{ color: "var(--fraco)" }}>Minutos no local</th><th style={{ color: "var(--fraco)" }}>Preço</th></tr></thead>
                <tbody>{[["Sala", PRECOS.casa.unidades.salas], ["Cozinha", PRECOS.casa.unidades.cozinhas], ["Quarto", PRECOS.casa.unidades.quartos], ["Casa de banho", PRECOS.casa.unidades.banhos],
                  ["Cama de casal ou solteiro (troca de roupa)", PRECOS.casa.camas.casal], ["Sofá-cama", PRECOS.casa.camas.sofa]].map(([n, m]) => (
                  <tr key={n}><td style={{ borderColor: "var(--linha)" }}>{n}</td><td style={{ borderColor: "var(--linha)" }}>{m} min</td><td style={{ borderColor: "var(--linha)" }}>{euro((m * PRECOS.hora_trabalho * PRECOS.pessoas_por_visita) / 60)}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <p className="x-fraco" style={{ marginTop: 8 }}>Exemplos (1 sala, 1 cozinha, camas de casal): T0 32,50 €, T1 40 €, T2 50 €, T3 com 2 casas de banho 67,50 €, T4 com 2 casas de banho 77,50 €.</p>
            <p className="x-h3" style={{ marginTop: 18 }}>A validar com a Mary</p>
            <ul style={{ marginTop: 8, display: "grid", gap: 6, color: "var(--sub)" }}>
              <li>• Minutos por sala, cozinha, quarto, casa de banho e cama (tabela acima)</li>
              <li>• Escadas: {euro(PRECOS.escadas.min_trabalho_por_andar * PRECOS.hora_trabalho / 60)} por andar</li>
              <li>• Janelas: {euro(PRECOS.extras.janelas.min_trabalho.dentro / 4)} só por dentro, {euro(PRECOS.extras.janelas.min_trabalho.ambos / 4)} por dentro e por fora · portas de vidro: {euro(PRECOS.extras.portas_vidro.min_trabalho.dentro / 4)} / {euro(PRECOS.extras.portas_vidro.min_trabalho.ambos / 4)} · varanda: {euro(PRECOS.extras.varandas.min_trabalho / 4)} cada</li>
              <li>• Lavandaria parceira: {euro(PRECOS.roupa.lavandaria.por_jogo)} por jogo (hoje a Mary não lava)</li>
              <li>• Deslocação: Lisboa incluída · Almada e Seixal {euro(PRECOS.deslocacao.zonas.almada)} · Barreiro e Moita {euro(PRECOS.deslocacao.zonas.barreiro)} · Quinta do Conde e Azeitão {euro(PRECOS.deslocacao.zonas.azeitao)}</li>
              <li>• Valor mínimo por visita: {euro(PRECOS.minimo_visita)}</li>
              <li>• Marcação para amanhã +{PRECOS.urgencia.amanha * 100}% · para hoje +{PRECOS.urgencia.hoje * 100}%</li>
              <li>• Confirmar cada pedido em até {PRECOS.confirmacao.horas} horas (8h às 20h) · IVA 23%</li>
            </ul>
          </div>
        )}
      </section>

      {aberto && (
        <div className="x-gaveta" onClick={(e) => e.target === e.currentTarget && fechar()} role="dialog" aria-modal="true" aria-label={`Pedido ${aberto.nr}`}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div>
                <p className="x-etq">{aberto.nr}{aberto.teste ? " · TESTE" : ""}</p>
                <h2 className="x-h2" style={{ marginTop: 6, fontSize: "1.6rem" }}>{dataLonga(aberto.data)} · {aberto.inicio}–{aberto.fim}</h2>
              </div>
              <button className="x-btn2" onClick={fechar} aria-label="Fechar">✕</button>
            </div>
            <p style={{ marginTop: 6 }}><span className="x-chip">{(COLUNAS.find((c) => c[0] === aberto.estado) || [0, "Cancelado"])[1]}</span></p>

            <div className="x-card" style={{ marginTop: 14, padding: 16, lineHeight: 1.6 }}>
              <b>{aberto.alojamento.nome || "Alojamento"}</b><br />
              <span className="x-fraco">{aberto.alojamento.morada}, {aberto.alojamento.bairro || aberto.alojamento.concelho}{aberto.alojamento.bairro && aberto.alojamento.concelho !== aberto.alojamento.bairro ? ` (${aberto.alojamento.concelho})` : ""}</span><br />
              <a href={`https://maps.google.com/?q=${encodeURIComponent(aberto.alojamento.morada + ", " + aberto.alojamento.concelho)}`} target="_blank" rel="noreferrer" style={{ color: "var(--azul)" }}>Abrir no mapa</a>
              <hr style={{ borderColor: "var(--linha)", margin: "10px 0" }} />
              <b>{aberto.contacto.nome}</b>{aberto.contacto.empresa ? ` · ${aberto.contacto.empresa}` : ""}<br />
              {aberto.contacto.telefone ? <><a href={`tel:${aberto.contacto.telefone}`} style={{ color: "var(--azul-t)" }}>{aberto.contacto.telefone}</a> · <a href={`https://wa.me/${aberto.contacto.telefone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" style={{ color: "var(--azul-t)" }}>WhatsApp</a></> : "sem telemóvel"} · {aberto.contacto.email || <b>sem e-mail: confirmar por telefone ou WhatsApp</b>}{aberto.contacto.nif ? ` · NIF ${aberto.contacto.nif}` : ""}
              <hr style={{ borderColor: "var(--linha)", margin: "10px 0" }} />
              {descrever(aberto.casa)} · camas: {aberto.casa.camas.casal} casal, {aberto.casa.camas.solteiro} solteiro, {aberto.casa.camas.sofa} sofá-cama<br />
              Roupa: {ROUPA[aberto.casa.roupa]}{descreverExtras(aberto.casa) ? ` · ${descreverExtras(aberto.casa)}` : ""}<br />
              Tempo no local: {duracao(aberto.preco.minutos)}{aberto.janela && aberto.janela.chegada ? ` · próximo hóspede chega às ${aberto.janela.chegada}` : ""}
              {aberto.observacoes ? <><br />Obs.: {aberto.observacoes}</> : null}
            </div>

            <div className={aberto.acesso.tipo === "depois" ? "x-aviso" : "x-ok"} style={{ marginTop: 12 }}>
              <b>Acesso:</b> {ACESSO[aberto.acesso.tipo]}{aberto.acesso.detalhe ? ` · ${aberto.acesso.detalhe}` : ""}
            </div>

            <div className="x-card" style={{ marginTop: 12, padding: 16 }}>
              <p style={{ display: "flex", justifyContent: "space-between" }}><b>Total</b><b>{euro(aberto.preco.total)}</b></p>
              <p className="x-fraco">{aberto.pagamento.metodo === "online" ? "Pagamento online" : "Transferência depois da limpeza"} · {aberto.pagamento.estado === "pago" ? "pago" : "por pagar"}</p>
              {aberto.pagamento.estado !== "pago" ? <button className="x-btn2" style={{ marginTop: 10 }} onClick={() => acao("acao=pago", { nr: aberto.nr }, "Marcado como pago")}>Marcar como pago</button> : null}
            </div>

            <div className="x-card" style={{ marginTop: 12, padding: 16 }}>
              <label className="x-lbl" htmlFor="f-msg">Mensagem para o cliente (vai no e-mail e na página do pedido)</label>
              <textarea id="f-msg" className="x-in" rows={2} value={msgCliente} onChange={(e) => setMsgCliente(e.target.value)} />
              <label className="x-fraco" style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 8 }}><input type="checkbox" checked={comMail} onChange={(e) => setComMail(e.target.checked)} /> avisar o cliente por e-mail</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                {PROXIMO[aberto.estado] ? (
                  <button className="x-btn" onClick={() => acao("acao=estado", { nr: aberto.nr, estado: PROXIMO[aberto.estado][0], mensagem: msgCliente, mail: comMail }, PROXIMO[aberto.estado][1])}>{PROXIMO[aberto.estado][1]} →</button>
                ) : null}
                {aberto.estado !== "cancelado" && aberto.estado !== "feito" ? (
                  <button className="x-btn2" onClick={() => { if (confirm("Cancelar esta limpeza? O cliente recebe um e-mail.")) acao("acao=estado", { nr: aberto.nr, estado: "cancelado", mensagem: msgCliente, mail: comMail }, "Cancelado"); }}>Cancelar limpeza</button>
                ) : null}
              </div>
            </div>

            <div className="x-card" style={{ marginTop: 12, padding: 16 }}>
              <p style={{ fontWeight: 700 }}>Fotografias do resultado</p>
              <p className="x-fraco">Tire no telemóvel e junte aqui. O cliente vê-as logo na página do pedido.</p>
              {fotos.length ? <div className="x-fotos" style={{ marginTop: 10 }}>{fotos.map((u, i) => <img key={u} src={u} alt={`Foto ${i + 1}`} />)}</div> : null}
              <label className="x-btn2" style={{ marginTop: 10 }}>
                + Juntar fotografias
                <input type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files.length && juntarFotos([...e.target.files])} />
              </label>
            </div>

            {aberto.avaliacao ? <div className="x-ok" style={{ marginTop: 12 }}>Avaliação: {"★".repeat(aberto.avaliacao.nota)} {aberto.avaliacao.comentario}</div> : null}
            {aviso ? <p className="x-ok" style={{ marginTop: 12 }} role="status">{aviso}</p> : null}
            <p className="x-fraco" style={{ marginTop: 14 }}><a href={aberto.link} target="_blank" rel="noreferrer" style={{ color: "var(--azul)" }}>Ver como o cliente vê</a> · E-mails: {(aberto.mails || []).map((m) => `${MAIL_TIPO[m.tipo] || m.tipo} (${MAIL_ESTADO[m.estado] || "falhou"})`).join(" · ") || "nenhum"}</p>
          </div>
        </div>
      )}
    </Casca>
  );
}
