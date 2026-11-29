// /reservar/obrigado?nr=...&t=...: depois de marcar (ou de pagar). Vídeo de próximos passos, prazo de confirmação,
// links para acompanhar, área de cliente e adicionar ao calendário.
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Casca, { useLang } from "../../components/exp/Casca";
import VideoSlot from "../../components/exp/VideoSlot";
import { t, dataLonga } from "../../lib/exp/textos";
import { euro } from "../../lib/exp/calculo";

function ics(p, lang) {
  const d = p.data.replace(/-/g, "");
  const h = (x) => x.replace(":", "") + "00";
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mary Cleans//PT", "BEGIN:VEVENT", `UID:${p.nr}@marycleans`,
    `DTSTART;TZID=Europe/Lisbon:${d}T${h(p.inicio)}`, `DTEND;TZID=Europe/Lisbon:${d}T${h(p.fim)}`,
    `SUMMARY:${lang === "en" ? "Cleaning" : "Limpeza"} Mary Cleans · ${p.alojamento.nome || p.alojamento.morada}`,
    `LOCATION:${p.alojamento.morada}, ${p.alojamento.concelho}`, `DESCRIPTION:${p.nr}`, "END:VEVENT", "END:VCALENDAR"];
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(linhas.join("\r\n"));
}

export default function Obrigado() {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  const [p, setP] = useState(null);
  const [erro, setErro] = useState(false);
  const [cliente, setCliente] = useState(null);
  useEffect(() => {
    if (!router.isReady) return;
    const { nr, t: tk } = router.query;
    fetch(`/api/exp/pedido?nr=${encodeURIComponent(nr || "")}&t=${encodeURIComponent(tk || "")}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => setP(j.pedido)).catch(() => setErro(true));
    try { setCliente(sessionStorage.getItem("mc-cliente")); } catch {}
  }, [router.isReady, router.query]);

  const conf = p && p.confirmar_ate ? `${dataLonga(p.confirmar_ate, lang)}, ${p.confirmar_ate.slice(11, 16)}` : "";
  const linkPedido = p ? `/pedido/${p.nr}?t=${encodeURIComponent(router.query.t)}${lang === "en" ? "&lang=en" : ""}` : "#";

  return (
    <Casca titulo={`${T.ob_t} · Mary Cleans`} noindex>
      <section className="x-wrap" style={{ paddingTop: 32 }}>
        {erro ? <p className="x-erro-msg">{T.ac_invalido}</p> : null}
        {p ? (
          <div style={{ display: "grid", gap: 24 }} className="grid-cols-1 lg:grid-cols-[1fr_360px]">
            <div>
              <div style={{ width: 72, height: 72, borderRadius: 24, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#4ac199,#51c7f4)", boxShadow: "0 20px 60px -20px #4ac199" }} aria-hidden="true">
                <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" stroke="#04261b" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <h1 className="x-h1" style={{ marginTop: 18, fontSize: "clamp(2.2rem,6vw,3.6rem)" }}>{T.ob_t}</h1>
              <p className="x-sub" style={{ marginTop: 8 }}>{T.ob_sub} {router.query.pago ? <span className="x-chip v">{T.pag_pago}</span> : null}</p>

              <div className="x-card" style={{ marginTop: 20 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between" }}>
                  <span className="x-chip">{T.ac_t} {p.nr}</span>
                  <span className="x-chip a">{T.ob_conf} {conf}</span>
                </div>
                <p className="x-h2" style={{ marginTop: 14 }}>{dataLonga(p.data, lang)} · {p.inicio}–{p.fim}</p>
                <p className="x-sub" style={{ marginTop: 6 }}>{p.alojamento.nome ? `${p.alojamento.nome} · ` : ""}{p.alojamento.morada}, {p.alojamento.concelho}</p>
                <p style={{ marginTop: 10, fontWeight: 800, fontSize: 22 }}>{euro(p.preco.total, lang)} <span className="x-fraco" style={{ fontWeight: 500 }}>· {p.pagamento.metodo === "online" ? T.pag_online : T.pag_depois}</span></p>
                <p className="x-fraco" style={{ marginTop: 8 }}>{T.ob_mail} {p.contacto.email}.</p>
              </div>

              <div className="x-card" style={{ marginTop: 16 }}>
                <p className="x-h3">{T.ob_prox_t}</p>
                <ol style={{ marginTop: 12, display: "grid", gap: 10 }}>
                  {T.ob_prox.map((x, i) => (
                    <li key={x} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 10, alignItems: "start", color: "var(--sub)" }}>
                      <span className="x-chip" style={{ justifyContent: "center" }}>{i + 1}</span><span style={{ paddingTop: 4 }}>{x}</span>
                    </li>
                  ))}
                </ol>
                {!p.acesso.preenchido ? <p className="x-aviso" style={{ marginTop: 14 }}>{T.ac_acesso_d}</p> : null}
              </div>

              <div style={{ display: "grid", gap: 10, marginTop: 16 }} className="grid-cols-1 sm:grid-cols-3">
                <Link href={linkPedido} className="x-btn">{T.ob_acomp}</Link>
                <a href={ics(p, lang)} download={`limpeza-${p.nr}.ics`} className="x-btn2">{T.ob_cal}</a>
                {cliente ? <a href={cliente.replace(/^https?:\/\/[^/]+/, "")} className="x-btn2">{T.ob_area}</a> : null}
              </div>
            </div>
            <VideoSlot qual="obrigado" lang={lang} titulo={T.ob_prox_t} breve={T.video_breve} passos={T.ob_prox.map((x) => x.split(".")[0])} />
          </div>
        ) : !erro ? <p className="x-fraco">…</p> : null}
      </section>
    </Casca>
  );
}
