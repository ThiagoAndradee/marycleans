// /reservar/obrigado?nr=...&t=...: depois de marcar (ou de pagar). Vídeo de próximos passos, prazo de confirmação,
// links para acompanhar, área de cliente e adicionar ao calendário.
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Casca, { useLang } from "../../components/exp/Casca";
import VideoSlot from "../../components/exp/VideoSlot";
import { t, dataLonga } from "../../lib/exp/textos";
import { euro, PRECOS } from "../../lib/exp/calculo";
import { conversao } from "../../lib/medicao";

function ics(p, lang) {
  const d = p.data.replace(/-/g, "");
  const h = (x) => x.replace(":", "") + "00";
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Clean My Hostel//PT", "BEGIN:VEVENT", `UID:${p.nr}@cleanmyhostel.com`,
    `DTSTART;TZID=Europe/Lisbon:${d}T${h(p.inicio)}`, `DTEND;TZID=Europe/Lisbon:${d}T${h(p.fim)}`,
    `SUMMARY:${lang === "en" ? "Cleaning" : "Limpeza"} Clean My Hostel · ${p.alojamento.nome || p.alojamento.morada}`,
    `LOCATION:${p.alojamento.morada}, ${p.alojamento.bairro || p.alojamento.concelho}`, `DESCRIPTION:${p.nr}`, "END:VEVENT", "END:VCALENDAR"];
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(linhas.join("\r\n"));
}

export default function Obrigado() {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  const [p, setP] = useState(null);
  const [erro, setErro] = useState(false);
  const [cliente, setCliente] = useState(null);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    if (!router.isReady) return;
    const { nr, t: tk } = router.query;
    fetch(`/api/exp/pedido?nr=${encodeURIComponent(nr || "")}&t=${encodeURIComponent(tk || "")}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => {
      setP(j.pedido);
      // Conversão "reserva" (Google Ads/GA4/Meta só com consentimento), uma vez por pedido.
      try {
        const k = `mc-conv-${j.pedido.nr}`;
        if (!j.pedido.teste && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); conversao("reserva", { value: j.pedido.preco && j.pedido.preco.total, currency: "EUR", nr: j.pedido.nr }); }
      } catch {}
    }).catch(() => setErro(true));
    try { setCliente(sessionStorage.getItem("mc-cliente")); } catch {}
  }, [router.isReady, router.query]);

  const conf = p && p.confirmar_ate ? `${dataLonga(p.confirmar_ate, lang)}, ${p.confirmar_ate.slice(11, 16)}` : "";
  const linkPedido = p ? `/pedido/${p.nr}?t=${encodeURIComponent(router.query.t)}${lang === "en" ? "&lang=en" : ""}` : "#";

  return (
    <Casca titulo={`${T.ob_t} · Clean My Hostel`} noindex>
      <section className="x-wrap" style={{ paddingTop: 32 }}>
        {erro ? <p className="x-erro-msg">{T.ac_invalido}</p> : null}
        {p ? (
          <div style={{ display: "grid", gap: 24 }} className="grid-cols-1 lg:grid-cols-[1fr_360px]">
            <div>
              <div style={{ width: 72, height: 72, borderRadius: 24, display: "grid", placeItems: "center", background: "#1f9e74", boxShadow: "0 14px 34px -16px rgba(31,158,116,.8)" }} aria-hidden="true">
                <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <h1 className="x-h1" style={{ marginTop: 18, fontSize: "clamp(2.2rem,6vw,3.6rem)" }}>{T.ob_t}</h1>
              <p className="x-sub" style={{ marginTop: 8 }}>{T.ob_sub} {router.query.pago ? <span className="x-chip v">{T.pag_pago}</span> : null}</p>

              <div className="x-card" style={{ marginTop: 20 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between" }}>
                  <span className="x-chip">{T.ac_t} {p.nr}</span>
                  <span className="x-chip a">{T.ob_conf} {conf}</span>
                </div>
                <p className="x-h2" style={{ marginTop: 14 }}>{dataLonga(p.data, lang)} · {p.inicio}–{p.fim}</p>
                <p className="x-sub" style={{ marginTop: 6 }}>{p.alojamento.nome ? `${p.alojamento.nome} · ` : ""}{p.alojamento.morada}{p.alojamento.bairro ? `, ${p.alojamento.bairro}` : ""}{p.alojamento.concelho && p.alojamento.concelho !== p.alojamento.bairro ? `, ${p.alojamento.concelho}` : ""}</p>
                <p style={{ marginTop: 10, fontWeight: 800, fontSize: 22 }}>{euro(p.preco.total, lang)} <span className="x-fraco" style={{ fontWeight: 500 }}>· {p.pagamento.metodo === "online" ? T.pag_online : T.pag_depois}</span></p>
                {p.contacto.email ? <p className="x-fraco" style={{ marginTop: 8 }}>{T.ob_mail} {p.contacto.email}.</p> : null}
              </div>

              <div className="x-card" style={{ marginTop: 16 }}>
                <p className="x-h3">{T.ob_prox_t}</p>
                <ol style={{ marginTop: 12, display: "grid", gap: 10 }}>
                  {(p.contacto.email ? T.ob_prox : T.ob_prox_tel).map((x, i) => (
                    <li key={x} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 10, alignItems: "start", color: "var(--sub)" }}>
                      <span className="x-chip" style={{ justifyContent: "center" }}>{i + 1}</span><span style={{ paddingTop: 4 }}>{x}</span>
                    </li>
                  ))}
                </ol>
                {!p.acesso.preenchido ? <p className="x-aviso" style={{ marginTop: 14 }}>{T.ac_acesso_d}</p> : null}
                <p className="x-fraco" style={{ marginTop: 14 }}><span style={{ color: "var(--vermelho-t)" }}>✕</span> {T.nao_incluido_t}: {[...T.nao_incluido, ...(PRECOS.roupa.lavandaria.ativo ? [] : [T.nao_incluido_lav])].join(", ").toLowerCase()}.</p>
              </div>

              {!p.contacto.email ? (
                <div className="x-card" style={{ marginTop: 16, borderColor: "var(--azul)" }}>
                  <p className="x-h3">{T.ob_sem_mail_t}</p>
                  <p className="x-sub" style={{ marginTop: 6, fontSize: "1rem" }}>{T.ob_sem_mail_d}</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    <input className="x-in" readOnly value={typeof window !== "undefined" ? window.location.origin + linkPedido : linkPedido} aria-label={T.ob_acomp} style={{ flex: "1 1 260px" }} onFocus={(e) => e.target.select()} />
                    <button type="button" className="x-btn2" onClick={() => { try { navigator.clipboard.writeText(window.location.origin + linkPedido); setCopiado(true); } catch {} }}>{copiado ? T.ob_copiado : T.ob_copiar}</button>
                  </div>
                </div>
              ) : null}
              <div style={{ display: "grid", gap: 10, marginTop: 16 }} className="grid-cols-1 sm:grid-cols-3">
                <Link href={linkPedido} className="x-btn">{T.ob_acomp}</Link>
                <a href={ics(p, lang)} download={`limpeza-${p.nr}.ics`} className="x-btn2">{T.ob_cal}</a>
                {cliente ? <a href={cliente.replace(/^https?:\/\/[^/]+/, "")} className="x-btn2">{T.ob_area}</a> : null}
              </div>
            </div>
            <VideoSlot qual="obrigado" lang={lang} titulo={T.ob_prox_t} breve={T.video_breve} passos={(p.contacto.email ? T.ob_prox : T.ob_prox_tel).map((x) => x.split(".")[0])} />
          </div>
        ) : !erro ? <p className="x-fraco">…</p> : null}
      </section>
    </Casca>
  );
}
