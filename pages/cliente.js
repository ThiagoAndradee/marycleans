// /cliente?c=<id>&t=<token>: área do gestor de AL. Alojamentos, pedidos, repetir com um clique e
// calendário de reservas (iCal do Airbnb/Booking) para marcar as próximas saídas de hóspedes.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Casca, { useLang } from "../components/exp/Casca";
import { t, dataLonga } from "../lib/exp/textos";
import { euro } from "../lib/exp/calculo";

export default function Cliente() {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  const { c, t: tk } = router.query;
  const [d, setD] = useState(null);
  const [erro, setErro] = useState(false);
  const [ical, setIcal] = useState({});
  const [icalErro, setIcalErro] = useState({});
  const [saidas, setSaidas] = useState({});
  const q = `c=${encodeURIComponent(c || "")}&t=${encodeURIComponent(tk || "")}`;
  const L = lang === "en" ? "&lang=en" : "";

  const carregar = useCallback(() => fetch(`/api/exp/cliente?${q}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setD(j); setSaidas(j.saidas || {}); }).catch(() => setErro(true)), [q]);
  useEffect(() => { if (router.isReady) carregar(); }, [router.isReady, carregar]);

  async function lerIcal(id) {
    setIcalErro((e) => ({ ...e, [id]: false }));
    const r = await fetch(`/api/exp/cliente?${q}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "ical", alojamento: id, url: ical[id] || "" }) });
    const j = await r.json();
    if (r.ok) setSaidas((s) => ({ ...s, [id]: j.saidas })); else setIcalErro((e) => ({ ...e, [id]: true }));
  }

  if (erro) return <Casca titulo="Mary Cleans" noindex><section className="x-wrap" style={{ paddingTop: 40 }}><p className="x-erro-msg">{T.cl_invalido}</p></section></Casca>;
  if (!d) return <Casca titulo="Mary Cleans" noindex><section className="x-wrap" style={{ paddingTop: 40 }}><p className="x-fraco">…</p></section></Casca>;

  return (
    <Casca titulo={`${T.cl_t} · Mary Cleans`} noindex>
      <section className="x-wrap" style={{ paddingTop: 28 }}>
        <p className="x-etq">{d.cliente.empresa || d.cliente.nome}</p>
        <h1 className="x-h2" style={{ marginTop: 8 }}>{T.cl_t}</h1>
        <p className="x-sub" style={{ marginTop: 6 }}>{T.cl_sub}</p>

        <div style={{ display: "grid", gap: 16, marginTop: 20 }} className="grid-cols-1 md:grid-cols-2">
          {d.alojamentos.map((a) => {
            const ult = d.pedidos.find((p) => p.nr === a.ultimo);
            const s = saidas[a.id];
            return (
              <div key={a.id} className="x-card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <div>
                    <p className="x-h3">{a.nome || a.morada}</p>
                    <p className="x-fraco">{a.nome ? `${a.morada}, ` : ""}{a.concelho} · T{a.casa.quartos} · {a.casa.banhos} {T.banhos.toLowerCase()}</p>
                  </div>
                  {ult ? <span className="x-chip" style={{ flex: "none", alignSelf: "flex-start", whiteSpace: "nowrap" }}>{euro(ult.preco.total, lang)}</span> : null}
                </div>
                {ult ? (
                  <Link className="x-btn x-largo" style={{ marginTop: 14 }} href={`/reservar?de=${ult.nr}&${q}${L}`}>↻ {T.cl_repetir}</Link>
                ) : null}
                <p className="x-fraco" style={{ marginTop: 8 }}>{T.cl_repetir_d}</p>

                <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--linha)" }}>
                  {s && s.length ? (
                    <>
                      <p style={{ fontWeight: 700 }}>{T.cl_ical_saidas}</p>
                      <ul style={{ display: "grid", gap: 8, marginTop: 8 }}>
                        {s.slice(0, 6).map((x) => (
                          <li key={x.data} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                            <span>{dataLonga(x.data, lang)}{x.proxima_chegada === x.data ? <span className="x-chip a" style={{ marginLeft: 8 }}>{lang === "en" ? "same-day check-in" : "check-in no mesmo dia"}</span> : null}</span>
                            <Link className="x-btn2" style={{ minHeight: 40 }} href={`/reservar?de=${a.ultimo}&${q}&data=${x.data}${x.proxima_chegada ? `&chegada=${x.proxima_chegada}` : ""}${L}`}>{T.cl_marcar}</Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <p style={{ fontWeight: 700 }}>{T.cl_ical_t}</p>
                      <p className="x-fraco" style={{ marginTop: 4 }}>{T.cl_ical_d}</p>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <input className={`x-in${icalErro[a.id] ? " x-erro" : ""}`} placeholder="https://www.airbnb.pt/calendar/ical/....ics" value={ical[a.id] || ""} onChange={(e) => setIcal((v) => ({ ...v, [a.id]: e.target.value }))} aria-label={T.cl_ical_t} />
                        <button type="button" className="x-btn2" onClick={() => lerIcal(a.id)}>{T.cl_ical_btn}</button>
                      </div>
                      {icalErro[a.id] ? <p className="x-erro-msg" style={{ marginTop: 8 }}>{T.cl_ical_erro}</p> : null}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="x-card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <p className="x-h3">{T.cl_pedidos}</p>
            <Link className="x-btn2" href={`/reservar${lang === "en" ? "?lang=en" : ""}`}>+ {T.cl_nova}</Link>
          </div>
          <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
            {d.pedidos.map((p) => (
              <Link key={p.nr} href={`/pedido/${p.nr}?t=${encodeURIComponent(p.token)}${L}`} className="x-kcard" style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <span><b>{dataLonga(p.data, lang)} · {p.inicio}</b><br /><span className="x-fraco">{p.alojamento.nome || p.alojamento.morada} · {p.nr}</span></span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className={`x-chip ${p.estado === "feito" ? "v" : p.estado === "cancelado" ? "r" : ""}`}>{T[`e_${p.estado}`]}</span>
                  <b>{euro(p.preco.total, lang)}</b>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Casca>
  );
}
