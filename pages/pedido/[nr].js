// /pedido/<nr>?t=<token>: acompanhamento do pedido (recebido → confirmado → equipa marcada → casa pronta).
// Depois da compra: pedir o acesso se faltar, fotografias do resultado, avaliação e repetir a próxima limpeza.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Casca, { useLang } from "../../components/exp/Casca";
import Resumo from "../../components/exp/Resumo";
import { t, dataLonga, descrever, descreverExtras } from "../../lib/exp/textos";
import { duracao } from "../../lib/exp/calculo";
import { WHATSAPP } from "../../lib/negocio";

const ESTADOS = ["recebido", "confirmado", "agendado", "feito"];

export default function Pedido() {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  const { nr, t: tk } = router.query;
  const [p, setP] = useState(null);
  const [google, setGoogle] = useState(null);
  const [erro, setErro] = useState(false);
  const [acesso, setAcesso] = useState({ tipo: "codigo", detalhe: "" });
  const [nota, setNota] = useState(0);
  const [coment, setComent] = useState("");
  const [ok, setOk] = useState(null);

  const api = `/api/exp/pedido?nr=${encodeURIComponent(nr || "")}&t=${encodeURIComponent(tk || "")}`;
  const carregar = useCallback(() => fetch(api).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setP(j.pedido); setGoogle(j.google); }).catch(() => setErro(true)), [api]);
  useEffect(() => { if (router.isReady) carregar(); }, [router.isReady, carregar]);

  async function enviar(corpo, msgOk) {
    const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    if (r.ok) { const j = await r.json(); setP(j.pedido); setGoogle(j.google); setOk(msgOk); }
  }

  if (erro) return <Casca titulo="Clean My Hostel" noindex><section className="x-wrap" style={{ paddingTop: 40 }}><p className="x-erro-msg">{T.ac_invalido}</p></section></Casca>;
  if (!p) return <Casca titulo="Clean My Hostel" noindex><section className="x-wrap" style={{ paddingTop: 40 }}><p className="x-fraco">…</p></section></Casca>;

  const idx = p.estado === "cancelado" ? -1 : ESTADOS.indexOf(p.estado);
  const quando = (e) => (p.historico.find((h) => h.estado === e) || {}).em;
  const fotos = Array.from({ length: p.fotos }, (_, i) => `/api/exp/foto?nr=${p.nr}&t=${encodeURIComponent(tk)}&i=${i}`);
  const c = p.casa;

  return (
    <Casca titulo={`${T.ac_t} ${p.nr} · Clean My Hostel`} noindex>
      <section className="x-wrap" style={{ paddingTop: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p className="x-etq">{T.ac_t} {p.nr}{p.teste ? " · TESTE" : ""}</p>
            <h1 className="x-h2" style={{ marginTop: 8 }}>{dataLonga(p.data, lang)} · {p.inicio}–{p.fim}</h1>
            <p className="x-sub">{p.alojamento.nome ? `${p.alojamento.nome} · ` : ""}{p.alojamento.morada}{p.alojamento.bairro ? `, ${p.alojamento.bairro}` : ""}{p.alojamento.concelho && p.alojamento.concelho !== p.alojamento.bairro ? `, ${p.alojamento.concelho}` : ""}</p>
          </div>
          <span className={`x-chip ${p.estado === "feito" ? "v" : p.estado === "cancelado" ? "r" : ""}`} style={{ fontSize: 16, padding: "10px 16px" }}>{T[`e_${p.estado}`]}</span>
        </div>

        <div style={{ display: "grid", gap: 16, marginTop: 20 }} className="grid-cols-1 lg:grid-cols-[1fr_380px] lg:items-start">
          <div style={{ display: "grid", gap: 16 }}>
            <div className="x-card">
              {p.estado === "cancelado" ? <p className="x-erro-msg">{T.e_cancelado}</p> : (
                <div className="x-estados">
                  {ESTADOS.map((e, i) => (
                    <div key={e} className={`x-estado ${i < idx || p.estado === "feito" ? "ok" : i === idx ? "agora" : ""}`}>
                      <span className="b">{i < idx || p.estado === "feito" ? "✓" : i + 1}</span>
                      <span style={{ paddingTop: 5 }}>
                        <b>{T[`e_${e}`]}</b>
                        {quando(e) ? <span className="x-fraco"> · {dataLonga(quando(e), lang)}, {new Date(quando(e)).toLocaleTimeString(lang === "en" ? "en-GB" : "pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon" })}</span> : null}
                        {e === "recebido" && p.estado === "recebido" ? <span className="x-fraco" style={{ display: "block" }}>{T.ob_conf} {dataLonga(p.confirmar_ate, lang)}, {p.confirmar_ate.slice(11, 16)}</span> : null}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {p.mensagem ? <div className="x-ok" style={{ marginTop: 6 }}><b>{T.ac_msg}:</b> {p.mensagem}</div> : null}
            </div>

            {!p.acesso.preenchido && !["feito", "cancelado"].includes(p.estado) ? (
              <form className="x-card" style={{ borderColor: "rgba(250,182,10,.5)" }} onSubmit={(e) => { e.preventDefault(); enviar({ acao: "acesso", ...acesso }, T.ac_acesso_ok); }}>
                <p className="x-h3">🔑 {T.ac_acesso_t}</p>
                <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>{T.ac_acesso_d}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                  {["codigo", "caixa", "mao"].map((k) => (
                    <button key={k} type="button" className="x-tab" aria-selected={acesso.tipo === k} onClick={() => setAcesso((a) => ({ ...a, tipo: k }))}>{T[`acesso_${k}`]}</button>
                  ))}
                </div>
                <label className="x-lbl" htmlFor="f-acc" style={{ marginTop: 12 }}>{T.acesso_det}</label>
                <input id="f-acc" className="x-in" value={acesso.detalhe} placeholder={T.acesso_det_ph} onChange={(e) => setAcesso((a) => ({ ...a, detalhe: e.target.value }))} />
                <button className="x-btn" style={{ marginTop: 12 }} disabled={acesso.detalhe.trim().length < 2}>{T.ac_acesso_btn}</button>
              </form>
            ) : null}
            {ok ? <p className="x-ok" role="status">{ok}</p> : null}

            <div className="x-card">
              <p className="x-h3">📷 {T.ac_fotos_t}</p>
              {fotos.length ? (
                <div className="x-fotos" style={{ marginTop: 12 }}>{fotos.map((f, i) => <a key={f} href={f} target="_blank" rel="noreferrer"><img src={f} alt={`${i + 1}`} loading="lazy" /></a>)}</div>
              ) : <p className="x-fraco" style={{ marginTop: 8 }}>{T.ac_fotos_vazio}</p>}
            </div>

            {p.estado === "feito" ? (
              <div className="x-card" id="avaliar">
                <p className="x-h3">{T.ac_aval_t}</p>
                {p.avaliacao ? (
                  <>
                    <p className="x-ok" style={{ marginTop: 10 }}>{"★".repeat(p.avaliacao.nota)} {T.ac_aval_obrigado}</p>
                    {google ? <a className="x-btn2" style={{ marginTop: 10 }} href={google} target="_blank" rel="noreferrer">{T.ac_aval_google}</a> : null}
                  </>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); if (nota) enviar({ acao: "avaliacao", nota, comentario: coment }, T.ac_aval_obrigado); }}>
                    <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>{T.ac_aval_d}</p>
                    <div role="radiogroup" aria-label={T.ac_aval_t} style={{ marginTop: 6 }}>
                      {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={nota === n} aria-label={`${n}`} className={`x-estrela${n <= nota ? " on" : ""}`} onClick={() => setNota(n)}>★</button>)}
                    </div>
                    <textarea className="x-in" rows={2} value={coment} onChange={(e) => setComent(e.target.value)} aria-label={T.obs} />
                    <button className="x-btn" style={{ marginTop: 10 }} disabled={!nota}>{T.ac_aval_btn}</button>
                  </form>
                )}
              </div>
            ) : null}

            <div style={{ display: "grid", gap: 10 }} className="grid-cols-1 sm:grid-cols-2">
              <Link className="x-btn" href={`/reservar?de=${p.nr}&t=${encodeURIComponent(tk)}${lang === "en" ? "&lang=en" : ""}`}>↻ {T.ac_repetir}</Link>
              <a className="x-btn2" href={WHATSAPP(`${p.nr}: `)} target="_blank" rel="noreferrer">{T.ac_whatsapp}</a>
            </div>
          </div>

          <aside className="x-card">
            <p className="x-etq">{T.ac_casa}</p>
            <p style={{ marginTop: 8, color: "var(--sub)", lineHeight: 1.6 }}>
              {descrever(c, lang)}<br />
              {c.camas.casal + c.camas.solteiro + c.camas.sofa ? <>{T.camas_t}: {c.camas.casal} {T.cama_casal.toLowerCase()}, {c.camas.solteiro} {T.cama_solteiro.toLowerCase()}{c.camas.sofa ? `, ${c.camas.sofa} ${T.cama_sofa.toLowerCase()}` : ""}</> : null}<br />
              {T[`roupa_${c.roupa}`]}{descreverExtras(c, lang) ? ` · ${descreverExtras(c, lang)}` : ""}<br />
              {T.tempo_t}: {duracao(p.preco.minutos)}
            </p>
            <p className="x-etq" style={{ marginTop: 18 }}>{T.ac_preco}</p>
            <div style={{ marginTop: 6 }}><Resumo orc={p.preco} lang={lang} /></div>
            <p style={{ marginTop: 10 }}>{T.ac_pag}: <span className={`x-chip ${p.pagamento.estado === "pago" ? "v" : "a"}`}>{p.pagamento.estado === "pago" ? T.pag_pago : T.pag_pendente}</span></p>
          </aside>
        </div>
      </section>
    </Casca>
  );
}
