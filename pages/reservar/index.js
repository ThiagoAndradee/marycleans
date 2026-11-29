// /reservar: landing de limpeza de alojamento local com a marcação logo no topo.
// Preço na hora (data/precos.json), horários reais (disponibilidade da Mary + pedidos já marcados),
// janela entre a saída e a chegada dos hóspedes. Pagamento online atrás de flag; por agora transferência depois.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Casca, { useLang } from "../../components/exp/Casca";
import Resumo from "../../components/exp/Resumo";
import VideoSlot from "../../components/exp/VideoSlot";
import Telefone from "../../components/exp/Telefone";
import Zona, { OUTRA } from "../../components/exp/Zona";
import SeloLegado, { MOSTRAR_LEGADO } from "../../components/exp/Selos";
import { t, dataLonga, descrever, descreverExtras } from "../../lib/exp/textos";
import { orcamento, agoraLisboa, somarDias, euro, duracao, paraMin, hm, PRECOS, extrasDe, normalizarCasa } from "../../lib/exp/calculo";
import { e164Ok } from "../../lib/exp/paises";
import { WHATSAPP } from "../../lib/negocio";
import AntiSpam, { useAntiSpam } from "../../components/AntiSpam";

// Padrão lógico de um T1 de alojamento local; tudo o resto começa em 0.
const CASA0 = { salas: 1, cozinhas: 1, quartos: 1, banhos: 1, escadas: 0, camas: { casal: 1, solteiro: 0, sofa: 0 }, roupa: "fornecida", jogos: undefined, janelas: 0, portas: 0, vidros_modo: "ambos", varandas: 0, minutos: 0 };
const UN = (k) => (PRECOS.casa.unidades[k] * PRECOS.hora_trabalho * PRECOS.pessoas_por_visita) / 60;
const CAMA = (k) => (PRECOS.casa.camas[k] * PRECOS.hora_trabalho * PRECOS.pessoas_por_visita) / 60;
const ESC = (PRECOS.escadas.min_trabalho_por_andar * PRECOS.hora_trabalho) / 60;
const DADOS0 = { nome: "", email: "", telefone: "", empresa: "", nif: "", aloj_nome: "", morada: "", acesso_tipo: "codigo", acesso_det: "", obs: "", gestor: false, pagamento: "depois", aceite: false };

function Contador({ rotulo, valor, min = 0, max = 8, onChange, mostra, sub }) {
  return (
    <div className="x-cont">
      <span style={{ fontWeight: 600 }}>{rotulo}{sub ? <span className="x-sub-item">{sub}</span> : null}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button type="button" onClick={() => onChange(Math.max(min, valor - 1))} disabled={valor <= min} aria-label={`${rotulo} -1`}>−</button>
        <output aria-live="polite">{mostra ? mostra(valor) : valor}</output>
        <button type="button" onClick={() => onChange(Math.min(max, valor + 1))} disabled={valor >= max} aria-label={`${rotulo} +1`}>+</button>
      </span>
    </div>
  );
}

function Opcao({ ativo, onClick, titulo, desc, extra, disabled, role = "radio" }) {
  return (
    <button type="button" role={role} aria-checked={ativo} className="x-opcao" onClick={onClick} disabled={disabled}>
      <span className="x-bola" aria-hidden="true" />
      <span style={{ flex: 1 }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontWeight: 700 }}>{titulo}{extra}</span>
        {desc ? <span className="x-fraco" style={{ display: "block", marginTop: 4 }}>{desc}</span> : null}
      </span>
    </button>
  );
}

export default function Reservar() {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  // A página é estática: a data de hoje só se calcula no browser (Lisboa), nunca no build.
  const [hoje, setHoje] = useState("");
  const [modo, setModo] = useState("checkout");
  const [dataAlvo, setDataAlvo] = useState("");
  const [saida, setSaida] = useState("11:00");
  const [chegada, setChegada] = useState("15:00");
  const [checkin, setCheckin] = useState("15:00");
  const [casa, setCasa] = useState(CASA0);
  const [local, setLocal] = useState("");
  const [passo, setPasso] = useState(1);
  const [disp, setDisp] = useState(null);
  const [dia, setDia] = useState(null);
  const [hora, setHora] = useState(null);
  const [diaManual, setDiaManual] = useState(false);
  const [dados, setDados] = useState(DADOS0);
  const [erros, setErros] = useState([]);
  const [msg, setMsg] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);
  const [repetir, setRepetir] = useState(null); // {nr, rt?, c?, t?, nome}
  const [comecou, setComecou] = useState(false);
  const [erroZona, setErroZona] = useState(false);
  const ancora = useRef(null);
  const anti = useAntiSpam();

  // Repetir um pedido (área de cliente ou página do pedido) e saídas lidas do calendário de reservas
  useEffect(() => {
    if (!router.isReady) return;
    const q = router.query;
    const h = agoraLisboa().data;
    setHoje(h);
    if (q.data && /^\d{4}-\d{2}-\d{2}$/.test(q.data) && q.data >= h) { setDataAlvo(q.data); setModo("checkout"); if (q.chegada && q.chegada !== q.data) setChegada(""); }
    else setDataAlvo(somarDias(h, 2));
    // Vindo da reserva rápida da home: tipologia (quartos, casas de banho) já escolhida
    if (q.quartos !== undefined && !q.de) {
      const nq = Math.max(0, Math.min(8, parseInt(q.quartos, 10) || 0));
      const nb = Math.max(1, Math.min(6, parseInt(q.banhos, 10) || 1));
      setCasa({ ...CASA0, quartos: nq, banhos: nb, camas: { casal: Math.max(nq, 1), solteiro: 0, sofa: 0 } });
      setTimeout(() => { const el = document.getElementById("cote"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); const z = document.getElementById("f-zona"); if (z) setTimeout(() => z.focus({ preventScroll: true }), 450); }, 350);
    }
    if (!q.de) return;
    const url = q.c ? `/api/exp/cliente?c=${encodeURIComponent(q.c)}&t=${encodeURIComponent(q.t)}` : `/api/exp/pedido?nr=${encodeURIComponent(q.de)}&t=${encodeURIComponent(q.t)}`;
    fetch(url).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j) return;
      const p = q.c ? (j.pedidos || []).find((x) => x.nr === q.de) : j.pedido;
      if (!p) return;
      setCasa({ ...CASA0, ...normalizarCasa(p.casa), minutos: 0 });
      setLocal(p.alojamento.bairro || "");
      setDados((d) => ({ ...d, nome: p.contacto.nome, email: p.contacto.email, telefone: p.contacto.telefone, empresa: p.contacto.empresa, nif: p.contacto.nif,
        aloj_nome: p.alojamento.nome, morada: p.alojamento.morada, acesso_tipo: p.acesso.tipo, obs: p.observacoes || "", aceite: true, gestor: !!q.c }));
      setRepetir({ nr: p.nr, rt: q.c ? null : q.t, c: q.c || null, t: q.c ? q.t : null, nome: p.alojamento.nome || p.alojamento.morada });
      setPasso(3);
      setTimeout(() => ancora.current && ancora.current.scrollIntoView({ behavior: "smooth" }), 300);
    });
  }, [router.isReady]); // eslint-disable-line react-hooks/exhaustive-deps

  const janela = useMemo(() => (modo === "checkout" ? { dia: dataAlvo, saida, chegada: chegada || null } : { dia: dataAlvo, saida: null, chegada: checkin }), [modo, dataAlvo, saida, chegada, checkin]);
  const orc = useMemo(() => orcamento({ casa, data: dia || dataAlvo, local }), [casa, dia, dataAlvo, local]);
  const subtotal = useMemo(() => Object.fromEntries(extrasDe(normalizarCasa(casa)).map((x) => [x.k, x.v])), [casa]);
  const foraZona = local === OUTRA;

  // Horários livres: recarrega quando muda o tempo na casa ou a janela entre hóspedes
  useEffect(() => {
    if (!hoje || !dataAlvo) return undefined;
    const ctl = new AbortController();
    const id = setTimeout(() => {
      const qs = new URLSearchParams({ dur: String(orc.minutos), de: hoje, dias: "21", jdia: janela.dia });
      if (janela.saida) qs.set("jde", janela.saida);
      if (janela.chegada) qs.set("jate", janela.chegada);
      fetch(`/api/exp/disponibilidade?${qs}`, { signal: ctl.signal }).then((r) => r.json()).then(setDisp).catch(() => {});
    }, 200);
    return () => { clearTimeout(id); ctl.abort(); };
  }, [orc.minutos, janela, hoje]);

  // Escolhe sozinho o dia/horário que faz sentido; respeita a escolha manual enquanto existir
  useEffect(() => {
    if (!disp) return;
    const comVaga = (d) => (disp.dias.find((x) => x.data === d) || { horarios: [] }).horarios;
    let d = dia;
    // Sem escolha manual fica sempre no dia pedido. Se a limpeza não cabe na janela entre hóspedes, não salta
    // sozinho para outro dia (podia ter acréscimo de urgência): mostra o aviso e o cliente escolhe.
    if (!diaManual) d = comVaga(dataAlvo).length ? dataAlvo : null;
    else if (!d || !comVaga(d).length) d = null;
    if (d !== dia) setDia(d);
    const hs = d ? comVaga(d) : [];
    if (!hora || !hs.includes(hora) || d !== dia) {
      // check-in: a mais tarde que ainda acaba a tempo; check-out: a primeira depois da saída
      setHora(hs.length ? (modo === "checkin" && d === dataAlvo ? hs[hs.length - 1] : hs[0]) : null);
    }
  }, [disp]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (v) => setCasa((c) => ({ ...c, [k]: v, minutos: 0 }));
  const setCama = (k) => (v) => setCasa((c) => ({ ...c, camas: { ...c.camas, [k]: v }, minutos: 0 }));
  const campo = (k) => ({ value: dados[k], onChange: (e) => setDados((d) => ({ ...d, [k]: e.target.value })), className: `x-in${erros.includes(k) ? " x-erro" : ""}`, id: `f-${k}`, "aria-invalid": erros.includes(k) || undefined });
  // O primeiro passo pede a zona: o preço já sai com a deslocação.
  const comecar = () => {
    if (!local) { setErroZona(true); const el = document.getElementById("f-zona"); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus(); } return; }
    if (local === OUTRA) return;
    ir(1);
  };
  const ir = (n) => { setComecou(true); setPasso(n); setMsg(null); setTimeout(() => ancora.current && ancora.current.scrollIntoView({ behavior: "smooth", block: "start" }), 30); };
  const fim = hora ? hm(paraMin(hora) + orc.minutos) : null;
  const prox = disp && disp.proxima;
  const proxTxt = prox ? `${prox.data === disp.hoje ? T.hoje : prox.data === somarDias(disp.hoje, 1) ? T.amanha : dataLonga(prox.data, lang)}, ${prox.hora}` : null;

  // Nome de cada campo nas mensagens de erro (o servidor devolve a lista de campos com problema)
  const nomeCampo = (k) => ({ nome: T.nome, contacto: T.err_contacto, email: T.email, telefone: T.telefone, zona: T.err_zona, morada: T.morada, nif: T.nif,
    data: T.p_quando, inicio: T.horario_t, itens: T.err_vazio, aceite: T.err_aceite }[k] || k);
  const mostrarErros = (lista) => {
    setErros(lista);
    const so = lista.filter((k) => ["contacto", "zona", "itens", "aceite"].includes(k));
    const resto = lista.filter((k) => !so.includes(k)).map(nomeCampo);
    setMsg({ tipo: "erro", txt: [...so.map(nomeCampo), resto.length ? `${T.err_campos} ${resto.join(", ")}.` : ""].filter(Boolean).join(" ") });
  };
  const mostrarErrosEIr = (lista) => {
    if (lista.includes("zona")) { setErroZona(true); const el = document.getElementById("f-zona"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
    else if (lista.includes("itens")) ir(1);
    setTimeout(() => mostrarErros(lista), 0);
  };

  async function marcar() {
    const e = [];
    const email = dados.email.trim();
    if (dados.nome.trim().length < 2) e.push("nome");
    if (!email && !dados.telefone) e.push("contacto");
    if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) e.push("email");
    if (dados.telefone && !e164Ok(dados.telefone)) e.push("telefone");
    if (!local || foraZona) e.push("zona");
    if (dados.morada.trim().length < 6) e.push("morada");
    if (dados.nif && !/^\d{9}$/.test(dados.nif.replace(/\s/g, ""))) e.push("nif");
    if (orc.vazio) e.push("itens");
    if (!dados.aceite) e.push("aceite");
    if (e.length) { mostrarErrosEIr(e); return; }
    setErros([]);
    if (!dia || !hora) { ir(3); return; }
    setAEnviar(true); setMsg(null);
    try {
      const extra = await anti.campos();
      const r = await fetch("/api/exp/reserva", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...extra,
          lang, modo, casa, local, data: dia, inicio: hora, janela,
          contacto: { nome: dados.nome, email, telefone: dados.telefone, empresa: dados.empresa, nif: dados.nif.replace(/\s/g, "") },
          alojamento: { nome: dados.aloj_nome, morada: dados.morada }, acesso: { tipo: dados.acesso_tipo, detalhe: dados.acesso_det },
          observacoes: dados.obs, gestor: dados.gestor, pagamento: disp && disp.online ? dados.pagamento : "depois", aceite: dados.aceite,
          teste: router.query.teste === "1", repetir: repetir && repetir.nr, rt: repetir && repetir.rt, c: repetir && repetir.c, t: repetir && repetir.t, do_ical: !!router.query.data,
        }),
      });
      const j = await r.json().catch(() => ({}));
      anti.reset();
      if (r.status === 409) { setMsg({ tipo: "erro", txt: T.err_horario }); setDisp(null); setHora(null); ir(3); setCasa((c) => ({ ...c })); return; }
      if (r.status === 400 && j.campos) { mostrarErrosEIr(j.campos); return; }
      if (!r.ok) { setMsg({ tipo: "erro", txt: `${T.err_rede} (${r.status})`, wa: waResumo() }); return; }
      try { if (j.cliente) sessionStorage.setItem("mc-cliente", j.cliente); else sessionStorage.removeItem("mc-cliente"); } catch {}
      if (j.checkout_url) { window.location.href = j.checkout_url; return; }
      router.push(j.obrigado.replace(/^https?:\/\/[^/]+/, ""));
    } catch {
      setMsg({ tipo: "erro", txt: T.err_rede, wa: waResumo() });
    } finally { setAEnviar(false); }
  }

  // Se a marcação online falhar (servidor ou rede), o pedido segue montado para o WhatsApp.
  function waResumo() {
    const l = lang === "en"
      ? [`Hello, I'd like to book a cleaning.`, `Date: ${dia || "-"} ${hora || ""}`, `Area: ${local || "-"}`, `Address: ${dados.morada}`, `Home: ${casa.quartos} bed, ${casa.banhos} bath`, `Total shown: ${euro(orc.total, lang)}`, `Name: ${dados.nome}`]
      : [`Olá, queria marcar uma limpeza.`, `Data: ${dia || "-"} ${hora || ""}`, `Zona: ${local || "-"}`, `Morada: ${dados.morada}`, `Casa: ${casa.quartos} quarto(s), ${casa.banhos} casa(s) de banho`, `Total indicado: ${euro(orc.total, lang)}`, `Nome: ${dados.nome}`];
    return WHATSAPP(l.join("\n"));
  }

  const passos = [T.p_casa, T.p_roupa, T.p_quando, T.p_dados];

  return (
    <Casca titulo={lang === "en" ? "Book a short-let turnover clean · Clean My Hostel" : "Marcar limpeza de alojamento local · Clean My Hostel"} descricao={T.hero_sub}>
      {/* ---------- topo: a marcação logo à mão ---------- */}
      <section className="x-wrap x-topo" style={{ paddingBottom: 24 }}>
        {/* bloco do topo em largura toda; por baixo, formulário e foto + orçamento a começar na mesma linha */}
        <div>
            <p className="x-etq">{T.hero_etq}</p>
            <h1 className="x-h1" style={{ marginTop: 16, fontSize: "clamp(2.2rem, 4.9vw, 4rem)", maxWidth: 1120 }}>{T.hero_t1}<br /><span className="x-grad">{T.hero_t2}</span></h1>
            <div className="x-topo-linha">
              <p className="x-sub" style={{ maxWidth: 720, margin: 0 }}>{T.hero_sub}</p>
              <p style={{ margin: "10px 0 0", fontWeight: 700, color: "var(--txt)" }}>{lang === "en" ? "1-bed from" : "T1 a partir de"} {euro(orcamento({ casa: CASA0 }).semIva, lang)} + {lang === "en" ? "VAT" : "IVA"} · {lang === "en" ? "Lisbon and south of the river, between check-out and check-in" : "Lisboa e Margem Sul, entre o check-out e o check-in"}</p>
              {/* fundadora: foto de perfil do LinkedIn (escolhida 26/11) e o perfil dela */}
              <a className="x-fundadora" href="https://www.linkedin.com/in/mary-andrade-5a9487452/" target="_blank" rel="noopener noreferrer" aria-label={T.fundadora_aria}>
                <img src="/media/mary-andrade.jpg" alt="" width="48" height="48" />
                <span className="x-fundadora-txt"><b>Mary Andrade</b><span>{T.fundadora}</span></span>
                <span className="x-fundadora-in" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg></span>
              </a>
            </div>
            <div className="x-disp-linha">
              <span className="x-chip v x-disp-pill">
                <span className="x-pulso" aria-hidden="true" /><span><span className="x-disp-longo">{T.prox_disp}</span><span className="x-disp-curto">{T.prox_disp_curto}</span>: {proxTxt || "…"}</span>
              </span>
              <button type="button" className="x-cote" onClick={() => { const el = document.getElementById("cote"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => { const z = document.getElementById("f-zona"); if (z) z.focus({ preventScroll: true }); }, 450); }}>
                <span>{T.cote}</span>
                <svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 3 v34 M5 26 l12 13 12 -13" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
        </div>
        <div style={{ display: "grid", gap: 28, marginTop: 26 }} className="grid-cols-1 lg:grid-cols-[1.05fr_.95fr] lg:items-start">
          <div>
            <div className="x-com-selo" id="cote" style={{ scrollMarginTop: 84 }}>
            {MOSTRAR_LEGADO ? <SeloLegado lang={lang} /> : null}
            <div className="x-card">
              <p className="x-h3">{T.modo_t}</p>
              <div style={{ marginTop: 12 }}>
                <label className="x-lbl" htmlFor="f-zona">{T.concelho}</label>
                <Zona valor={local} onChange={(v) => { setLocal(v); if (v) setErroZona(false); }} lang={lang} erro={erroZona || erros.includes("zona")} />
                {erroZona && !local ? <p className="x-erro-msg" role="alert" style={{ marginTop: 8 }}>{T.err_zona}</p> : null}
                {orc.local ? <p className="x-fraco" style={{ marginTop: 6 }}>{orc.linhas.find((l) => l.k === "deslocacao") ? `${T.l_deslocacao} ${orc.local.concelho === "Setúbal" ? "Azeitão" : orc.local.concelho}: ${euro(orc.linhas.find((l) => l.k === "deslocacao").v, lang)}` : T.deslocacao_incl}</p> : null}
                {foraZona ? (
                  <div className="x-aviso" style={{ marginTop: 8 }}>
                    {T.zona_outra_d}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                      <a href="/contacto" className="x-btn2">{T.outros_cta} →</a>
                      <a className="x-btn2" href={WHATSAPP(lang === "en" ? "Hello, I'd like a quote for a cleaning outside Lisbon." : "Olá, queria um orçamento para uma limpeza fora de Lisboa.")} target="_blank" rel="noreferrer">WhatsApp</a>
                    </div>
                  </div>
                ) : null}
              </div>
              <div style={{ display: "grid", gap: 10, marginTop: 14 }} className="grid-cols-1 sm:grid-cols-2" role="radiogroup" aria-label={T.modo_t}>
                <Opcao ativo={modo === "checkout"} onClick={() => setModo("checkout")} titulo={T.modo_checkout} desc={T.modo_checkout_d} />
                <Opcao ativo={modo === "checkin"} onClick={() => setModo("checkin")} titulo={T.modo_checkin} desc={T.modo_checkin_d} />
              </div>
              <div className={`x-quando ${modo === "checkout" ? "tres" : ""}`}>
                <div className="x-quando-data">
                  <label className="x-lbl" htmlFor="f-data">{modo === "checkout" ? T.data_saida : T.data_checkin}</label>
                  <input id="f-data" type="date" className="x-in" min={hoje} value={dataAlvo} onChange={(e) => { setDataAlvo(e.target.value && e.target.value >= hoje ? e.target.value : hoje); setDiaManual(false); }} />
                </div>
                {modo === "checkout" ? (
                  <>
                    <div><label className="x-lbl" htmlFor="f-saida">{T.hora_saida}</label><input id="f-saida" type="time" step="900" className="x-in" value={saida} onChange={(e) => setSaida(e.target.value)} /></div>
                    <div><label className="x-lbl" htmlFor="f-chegada">{T.hora_chegada}</label><input id="f-chegada" type="time" step="900" className="x-in" value={chegada} onChange={(e) => setChegada(e.target.value)} /></div>
                  </>
                ) : (
                  <div><label className="x-lbl" htmlFor="f-checkin">{T.hora_checkin}</label><input id="f-checkin" type="time" step="900" className="x-in" value={checkin} onChange={(e) => setCheckin(e.target.value)} /></div>
                )}
              </div>
              <button type="button" className="x-btn x-largo" style={{ marginTop: 16 }} disabled={foraZona} onClick={comecar}>
                {T.comecar} <span aria-hidden="true">→</span>
              </button>
              <p className="x-fraco" style={{ marginTop: 10, textAlign: "center" }}>
                {T.l_limpeza} T1 {lang === "en" ? "from" : "desde"} {euro(orcamento({ casa: CASA0 }).semIva, lang)} + {T.resumo_iva}
              </p>
            </div>
            </div>
          </div>
          {/* lado direito: casa arrumada (foto real do site) + resumo que muda com as respostas */}
          <div className="x-card hidden lg:block" style={{ padding: 14, position: "sticky", top: 88 }}>
            <div>
              <img src="/media/depois.jpg" alt={lang === "en" ? "Living room of a short-let flat, tidy and ready for the next guest" : "Sala de um alojamento local arrumada e pronta para o próximo hóspede"} className="x-foto" />
            </div>
            <div style={{ padding: "16px 8px 6px" }}>
              <p className="x-etq">{T.resumo_t}</p>
              <dl style={{ marginTop: 8, display: "grid", gap: 2 }}>
                {[
                  ...[["salas", T.salas], ["cozinhas", T.cozinhas], ["quartos", T.quartos], ["banhos", T.banhos], ["escadas", T.escadas]].filter(([k]) => casa[k] > 0).map(([k, rot]) => [rot, String(casa[k])]),
                  ...(casa.camas.casal + casa.camas.solteiro + casa.camas.sofa ? [[T.camas_t, [[casa.camas.casal, T.cama_casal], [casa.camas.solteiro, T.cama_solteiro], [casa.camas.sofa, T.cama_sofa]].filter(([n]) => n).map(([n, k]) => `${n} ${k.toLowerCase()}`).join(", ")], [T.roupa_t, T[`roupa_${casa.roupa}`]]] : []),
                  ...(descreverExtras(normalizarCasa(casa), lang) ? [[T.extras_t, descreverExtras(normalizarCasa(casa), lang)]] : []),
                  ...(orc.local ? [[T.concelho, orc.local.local]] : []),
                  [modo === "checkout" ? T.data_saida : T.data_checkin, `${dataLonga(dataAlvo, lang)} · ${modo === "checkout" ? `${saida}${chegada ? ` → ${chegada}` : ""}` : `${T.hora_checkin.toLowerCase()} ${checkin}`}`],
                  [T.tempo_t, duracao(orc.minutos)],
                ].map(([k, v]) => (
                  <div key={k} className="x-linha" style={{ padding: "7px 0", borderBottom: "1px solid var(--linha)" }}><dt>{k}</dt><dd style={{ margin: 0, fontWeight: 600, color: "var(--txt)", textAlign: "right" }}>{v}</dd></div>
                ))}
              </dl>
              <div className="x-total" style={{ borderTop: 0 }}><span style={{ fontWeight: 700 }}>{T.resumo_total} <span className="x-fraco">({lang === "en" ? "incl. VAT" : "com IVA"})</span></span><b>{euro(orc.total, lang)}</b></div>
              {orc.linhas.some((l) => l.k === "minimo") ? <p className="x-fraco">{T.minimo_nota} {euro(PRECOS.minimo_visita, lang)} ({lang === "en" ? "before VAT" : "sem IVA"})</p> : null}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- marcação em 4 passos ---------- */}
      <section className="x-wrap" id="reservar" ref={ancora} style={{ paddingTop: 16, scrollMarginTop: 80 }}>
        {repetir ? (
          <div className="x-ok" style={{ marginBottom: 14 }}>↻ {lang === "en" ? "Repeating" : "A repetir"} <b>{repetir.nome}</b> · {T.cl_repetir_d}</div>
        ) : null}
        <div style={{ display: "grid", gap: 20 }} className="grid-cols-1 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="x-card">
            <div className="x-passos" aria-hidden="true">{passos.map((p, i) => <span key={p} className={i < passo ? "on" : ""} />)}</div>
            <nav style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }} aria-label={T.passo}>
              {passos.map((p, i) => (
                <button key={p} type="button" className="x-tab" aria-selected={passo === i + 1} aria-current={passo === i + 1 ? "step" : undefined} onClick={() => ir(i + 1)}>
                  {i + 1}. {p}
                </button>
              ))}
            </nav>

            {passo === 1 && (
              <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
                <h2 className="x-h2">{T.p_casa}</h2>
                {/* Todos iguais: − N +, rótulo curto e o preço por unidade / subtotal por baixo */}
                {[["salas", T.salas, UN("salas"), 6], ["cozinhas", T.cozinhas, UN("cozinhas"), 4], ["quartos", T.quartos, UN("quartos"), 8], ["banhos", T.banhos, UN("banhos"), 6], ["escadas", T.escadas, ESC, 30]].map(([k, rot, un, max]) => (
                  <Contador key={k} rotulo={rot} valor={casa[k]} min={0} max={max}
                    onChange={k === "quartos" ? (v) => setCasa((c) => ({ ...c, quartos: v, camas: { ...c.camas, casal: Math.max(0, c.camas.casal + (v - c.quartos)) }, minutos: 0 })) : set(k)}
                    sub={casa[k] ? `${casa[k]} × ${euro(un, lang)} = ${euro(casa[k] * un, lang)}` : `${euro(un, lang)} ${T.cada_un}${k === "escadas" ? ` · ${T.escadas_d}` : k === "quartos" ? ` · ${T.ajuda_quartos}` : ""}`} />
                ))}
                <p className="x-h3" style={{ marginTop: 8 }}>{T.camas_t}</p>
                {[["casal", T.cama_casal], ["solteiro", T.cama_solteiro], ["sofa", T.cama_sofa]].map(([k, rot]) => (
                  <Contador key={k} rotulo={rot} valor={casa.camas[k]} min={0} max={k === "sofa" ? 4 : 12} onChange={setCama(k)}
                    sub={casa.camas[k] ? `${casa.camas[k]} × ${euro(CAMA(k), lang)} = ${euro(casa.camas[k] * CAMA(k), lang)}` : `${euro(CAMA(k), lang)} ${T.cada_un}`} />
                ))}
                <div style={{ marginTop: 8 }} className="x-grid2">
                  <div>
                    <p className="x-h3">{T.incluido_t}</p>
                    <ul style={{ marginTop: 8, display: "grid", gap: 6 }}>{T.incluido.map((x) => <li key={x} style={{ color: "var(--sub)" }}><span style={{ color: "var(--verde-t)" }}>✓</span> {x}</li>)}</ul>
                  </div>
                  <div>
                    <p className="x-h3">{T.nao_incluido_t}</p>
                    <ul style={{ marginTop: 8, display: "grid", gap: 6 }}>
                      {[...T.nao_incluido, ...(PRECOS.roupa.lavandaria.ativo ? [] : [T.nao_incluido_lav])].map((x) => <li key={x} style={{ color: "var(--sub)" }}><span style={{ color: "var(--vermelho-t)" }}>✕</span> {x}</li>)}
                    </ul>
                  </div>
                </div>
                {orc.vazio ? <p className="x-aviso" role="status">{T.err_vazio}</p> : null}
                {msg ? <p className={msg.tipo === "erro" ? "x-erro-msg" : "x-ok"} role="alert">{msg.txt}</p> : null}
                <button type="button" className="x-btn" style={{ marginTop: 8 }} disabled={orc.vazio || foraZona} onClick={() => ir(2)}>{T.continuar} →</button>
              </div>
            )}

            {passo === 2 && (
              <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
                <h2 className="x-h2">{T.roupa_t}</h2>
                <div role="radiogroup" aria-label={T.roupa_t} style={{ display: "grid", gap: 10 }}>
                  <Opcao ativo={casa.roupa === "fornecida"} onClick={() => set("roupa")("fornecida")} titulo={T.roupa_fornecida} desc={T.roupa_fornecida_d} />
                  {PRECOS.roupa.lavandaria.ativo && (
                    <Opcao ativo={casa.roupa === "lavandaria"} onClick={() => set("roupa")("lavandaria")} titulo={T.roupa_lavandaria} desc={T.roupa_lavandaria_d} extra={<span className="x-chip">{euro(PRECOS.roupa.lavandaria.por_jogo, lang)} {T.cada}</span>} />
                  )}
                  <Opcao ativo={casa.roupa === "nenhuma"} onClick={() => set("roupa")("nenhuma")} titulo={T.roupa_nenhuma} desc={T.roupa_nenhuma_d} />
                </div>
                {casa.roupa === "lavandaria" ? (
                  <Contador rotulo={T.jogos_t} valor={normalizarCasa(casa).jogos} min={0} max={30} onChange={set("jogos")}
                    sub={`${normalizarCasa(casa).jogos} × ${euro(PRECOS.roupa.lavandaria.por_jogo, lang)} = ${euro(normalizarCasa(casa).jogos * PRECOS.roupa.lavandaria.por_jogo, lang)}`} />
                ) : null}
                <p className="x-h3" style={{ marginTop: 8 }}>{T.extras_t}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 600 }}>{T.vidros_t}:</span>
                  <span className="x-seg" role="group" aria-label={T.vidros_t}>
                    <button type="button" aria-pressed={casa.vidros_modo === "dentro"} onClick={() => set("vidros_modo")("dentro")}>{T.vidros_dentro}</button>
                    <button type="button" aria-pressed={casa.vidros_modo !== "dentro"} onClick={() => set("vidros_modo")("ambos")}>{T.vidros_ambos}</button>
                  </span>
                </div>
                {[["janelas", T.extra_janelas, PRECOS.extras.janelas.min_trabalho[casa.vidros_modo === "dentro" ? "dentro" : "ambos"], 60],
                  ["portas", T.extra_portas, PRECOS.extras.portas_vidro.min_trabalho[casa.vidros_modo === "dentro" ? "dentro" : "ambos"], 20],
                  ["varandas", T.extra_varanda, PRECOS.extras.varandas.min_trabalho, 10]].map(([k, rot, min, max]) => {
                  const un = (min * PRECOS.hora_trabalho) / 60;
                  return (
                    <Contador key={k} rotulo={rot} valor={casa[k] || 0} min={0} max={max} onChange={set(k)}
                      sub={casa[k] ? `${casa[k]} × ${euro(un, lang)} = ${euro(subtotal[k] || 0, lang)}` : `${euro(un, lang)} ${T.cada}`} />
                  );
                })}
                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  <button type="button" className="x-btn2" onClick={() => ir(1)}>← {T.voltar}</button>
                  <button type="button" className="x-btn" style={{ flex: 1 }} disabled={orc.vazio} onClick={() => ir(3)}>{T.continuar} →</button>
                </div>
              </div>
            )}

            {passo === 3 && (
              <div style={{ marginTop: 20, display: "grid", gap: 16 }}>
                <h2 className="x-h2">{T.p_quando}</h2>
                <div className="x-cont" style={{ flexWrap: "wrap" }}>
                  <span>
                    <span style={{ fontWeight: 700, display: "block" }}>{T.tempo_t}: {duracao(orc.minutos)}</span>
                    <span className="x-fraco">{T.tempo_calc}</span>
                  </span>
                  <span style={{ display: "flex", gap: 8 }}>
                    <button type="button" aria-label={T.tempo_menos} disabled={orc.minutos <= orc.minimoMin} onClick={() => setCasa((c) => ({ ...c, minutos: orc.minutos - 15 }))}>−</button>
                    <button type="button" aria-label={T.tempo_mais} onClick={() => setCasa((c) => ({ ...c, minutos: orc.minutos + 15 }))}>+</button>
                  </span>
                </div>
                {orc.minutos < orc.estimado ? <p className="x-aviso">{T.tempo_aviso}</p> : null}
                <div>
                  <p className="x-h3">{T.calendario_t}</p>
                  {janela.chegada ? <p className="x-fraco" style={{ marginTop: 4 }}>{T.janela_info}</p> : null}
                  <div className="x-dias" style={{ marginTop: 10 }}>
                    {disp ? (() => {
                      // começa na semana do primeiro dia com vaga (sem linhas só com dias fechados); semana começa à segunda
                      const i0 = Math.max(0, disp.dias.findIndex((x) => x.horarios.length));
                      const dow0 = (new Date(disp.dias[i0].data + "T12:00:00Z").getUTCDay() + 6) % 7;
                      const ini = Math.max(0, i0 - dow0);
                      const vazios = (new Date(disp.dias[ini].data + "T12:00:00Z").getUTCDay() + 6) % 7;
                      return [
                        ...Array.from({ length: vazios }, (_, i) => <span key={`v${i}`} />),
                        ...disp.dias.slice(ini).map((d) => {
                          const dt = new Date(d.data + "T12:00:00Z");
                          return (
                            <button key={d.data} type="button" className={`x-dia${d.data === janela.dia ? " x-janela" : ""}`} disabled={!d.horarios.length} aria-pressed={dia === d.data}
                              aria-label={`${dataLonga(d.data, lang)}${d.horarios.length ? "" : " —"}`} onClick={() => { setDia(d.data); setDiaManual(true); setHora(modo === "checkin" && d.data === dataAlvo ? d.horarios[d.horarios.length - 1] : d.horarios[0]); }}>
                              <small>{T.dias_semana[dt.getUTCDay()]}</small><b>{dt.getUTCDate()}</b><i />
                            </button>
                          );
                        }),
                      ];
                    })() : <p className="x-fraco">…</p>}
                  </div>
                </div>
                {dia ? (
                  <div>
                    <p className="x-h3">{T.horario_t} · <span style={{ color: "var(--sub)", fontWeight: 600 }}>{dataLonga(dia, lang)}</span></p>
                    <div className="x-horas" style={{ marginTop: 10 }}>
                      {((disp && disp.dias.find((x) => x.data === dia)) || { horarios: [] }).horarios.map((h) => (
                        <button key={h} type="button" className="x-hora" aria-pressed={hora === h} onClick={() => setHora(h)}>
                          {h}<small>{T.fim_previsto} {hm(paraMin(h) + orc.minutos)}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : disp ? <p className="x-aviso">{T.sem_horarios}</p> : null}
                {repetir ? (
                  <button type="button" className="x-btn" onClick={() => ir(4)} disabled={!hora}>{T.continuar} →</button>
                ) : (
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="button" className="x-btn2" onClick={() => ir(2)}>← {T.voltar}</button>
                    <button type="button" className="x-btn" style={{ flex: 1 }} onClick={() => ir(4)} disabled={!hora}>{T.continuar} →</button>
                  </div>
                )}
              </div>
            )}

            {passo === 4 && (
              <form style={{ marginTop: 20, display: "grid", gap: 14 }} onSubmit={(e) => { e.preventDefault(); marcar(); }} noValidate>
                <h2 className="x-h2">{T.p_dados}</h2>
                <div className="x-grid2">
                  <div><label className="x-lbl" htmlFor="f-nome">{T.nome}</label><input autoComplete="name" {...campo("nome")} /></div>
                  <div><label className="x-lbl" htmlFor="f-telefone">{T.telefone}</label><Telefone valor={dados.telefone} onChange={(v) => setDados((d) => ({ ...d, telefone: v }))} lang={lang} erro={erros.includes("telefone") || erros.includes("contacto")} rotulo={T.telefone} /></div>
                  <div><label className="x-lbl" htmlFor="f-email">{T.email}</label><input type="email" autoComplete="email" {...campo("email")} className={`x-in${erros.includes("email") || erros.includes("contacto") ? " x-erro" : ""}`} /></div>
                  <div><label className="x-lbl" htmlFor="f-empresa">{T.empresa}</label><input autoComplete="organization" {...campo("empresa")} /></div>
                  <div><label className="x-lbl" htmlFor="f-aloj_nome">{T.aloj_nome}</label><input placeholder={T.aloj_nome_ph} {...campo("aloj_nome")} /></div>
                  <div><label className="x-lbl" htmlFor="f-nif">{T.nif}</label><input inputMode="numeric" {...campo("nif")} /></div>
                </div>
                <p className="x-fraco" style={{ marginTop: -6 }}>{T.contacto_d}</p>
                <div><label className="x-lbl" htmlFor="f-morada">{T.morada}</label><input autoComplete="street-address" placeholder={T.morada_ph} {...campo("morada")} /></div>
                <div>
                  <p className="x-lbl">{T.acesso_t}</p>
                  <div role="radiogroup" aria-label={T.acesso_t} style={{ display: "grid", gap: 8 }} className="grid-cols-1 sm:grid-cols-2">
                    {["codigo", "caixa", "mao", "depois"].map((k) => (
                      <Opcao key={k} ativo={dados.acesso_tipo === k} onClick={() => setDados((d) => ({ ...d, acesso_tipo: k }))} titulo={T[`acesso_${k}`]} />
                    ))}
                  </div>
                  {dados.acesso_tipo !== "depois" ? (
                    <div style={{ marginTop: 10 }}>
                      <label className="x-lbl" htmlFor="f-acesso_det">{T.acesso_det}</label>
                      <input placeholder={repetir && !dados.acesso_det ? (lang === "en" ? "Same as last time (leave empty)" : "Igual à última vez (deixe vazio)") : T.acesso_det_ph} {...campo("acesso_det")} />
                    </div>
                  ) : null}
                </div>
                <div><label className="x-lbl" htmlFor="f-obs">{T.obs}</label><textarea rows={2} placeholder={T.obs_ph} {...campo("obs")} /></div>
                <Opcao role="checkbox" ativo={dados.gestor} onClick={() => setDados((d) => ({ ...d, gestor: !d.gestor }))} titulo={T.gestor} desc={T.gestor_d} />
                <div>
                  <p className="x-lbl">{T.pagamento_t}</p>
                  <div role="radiogroup" aria-label={T.pagamento_t} style={{ display: "grid", gap: 8 }}>
                    <Opcao ativo={dados.pagamento === "depois"} onClick={() => setDados((d) => ({ ...d, pagamento: "depois" }))} titulo={T.pag_depois} desc={T.pag_depois_d} />
                    {/* pagamento online só aparece quando está ligado (MC_PAGAMENTO_ONLINE + chave Stripe) */}
                    {disp && disp.online ? (
                      <Opcao ativo={dados.pagamento === "online"} onClick={() => setDados((d) => ({ ...d, pagamento: "online" }))} titulo={T.pag_online} desc={T.pag_online_d} />
                    ) : null}
                  </div>
                </div>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }} className={erros.includes("aceite") ? "x-erro-msg" : ""}>
                  <input type="checkbox" checked={dados.aceite} onChange={(e) => setDados((d) => ({ ...d, aceite: e.target.checked }))} style={{ width: 22, height: 22, marginTop: 2, accentColor: "#1b7099" }} />
                  <span><Link href="/privacidade" style={{ textDecoration: "underline" }} target="_blank">{T.aceite}</Link></span>
                </label>
                {msg ? <p className={msg.tipo === "erro" ? "x-erro-msg" : "x-ok"} role="alert">{msg.txt}</p> : null}
                {msg && msg.wa ? <a className="x-btn2" href={msg.wa} target="_blank" rel="noreferrer">{lang === "en" ? "Send this booking on WhatsApp" : "Enviar esta marcação pelo WhatsApp"}</a> : null}
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="button" className="x-btn2" onClick={() => ir(3)}>← {T.voltar}</button>
                  <button type="submit" className="x-btn" style={{ flex: 1 }} disabled={aEnviar}>
                    {aEnviar ? T.reservando : `${dados.pagamento === "online" && disp && disp.online ? T.pagar_marcar : T.reservar} · ${euro(orc.total, lang)}`}
                  </button>
                </div>
                <AntiSpam anti={anti} />
              </form>
            )}
          </div>

          <aside className="x-card hidden lg:block" style={{ position: "sticky", top: 88 }}>
            <p className="x-etq">{T.resumo_t}</p>
            <div style={{ marginTop: 10 }}><Resumo orc={orc} lang={lang} data={dia} inicio={hora} fim={fim} /></div>
          </aside>
        </div>
      </section>

      {/* ---------- como funciona + vídeo ---------- */}
      <section className="x-wrap" style={{ paddingTop: 64 }}>
        <div style={{ display: "grid", gap: 24 }} className="grid-cols-1 lg:grid-cols-[1fr_340px] lg:items-center">
          <div>
            <p className="x-etq">{T.como_t}</p>
            <div style={{ display: "grid", gap: 14, marginTop: 16 }} className="grid-cols-1 md:grid-cols-3">
              {T.como.map(([a, b], i) => (
                <div key={a} className="x-card">
                  <span className="x-chip" style={{ fontSize: 16 }}>{i + 1}</span>
                  <p className="x-h3" style={{ marginTop: 14 }}>{a}</p>
                  <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>{b}</p>
                </div>
              ))}
            </div>
            <div className="x-card" style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ maxWidth: 560 }}>
                <p className="x-h3">{T.outros_t}</p>
                <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>{T.outros_d}</p>
              </div>
              <Link href="/contacto" className="x-btn2">{T.outros_cta} →</Link>
            </div>
          </div>
          <VideoSlot qual="hero" lang={lang} titulo={T.video_t} breve={T.video_breve} />
        </div>
      </section>

      {/* barra do preço no telemóvel */}
      <div className="x-barra">
        <div>
          <div style={{ fontWeight: 800, fontSize: 22 }}>{euro(orc.total, lang)}</div>
          <div className="x-fraco" style={{ fontSize: 13 }}>{duracao(orc.minutos)} · {dia && hora ? `${dataLonga(dia, lang)} ${hora}` : T.resumo_t}</div>
        </div>
        <button type="button" className="x-btn" style={{ minHeight: 48 }} disabled={aEnviar || foraZona || (comecou && orc.vazio) || (passo === 3 && !hora)} onClick={() => (!comecou ? comecar() : passo < 4 ? ir(passo + 1) : marcar())}>
          {!comecou ? T.reservar : passo < 4 ? T.continuar : T.reservar}
        </button>
      </div>
    </Casca>
  );
}
