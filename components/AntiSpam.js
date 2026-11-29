// Anti-spam dos formulários: campo isco escondido, hora em que o formulário abriu e Cloudflare Turnstile.
// O Turnstile só carrega com NEXT_PUBLIC_TURNSTILE_SITE_KEY; no modo "interaction-only" quase nunca aparece:
// só mostra a caixa quando a Cloudflare desconfia do visitante.
// Uso:
//   const anti = useAntiSpam();
//   <AntiSpam anti={anti} />            (dentro do formulário, perto do botão)
//   const extra = await anti.campos();  (no envio: { website, t0, cf }) e anti.reset() depois de enviar
import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function carregarScript() {
  if (typeof window === "undefined") return Promise.reject();
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!window.__cmhTurnstile) {
    window.__cmhTurnstile = new Promise((ok, falha) => {
      const s = document.createElement("script");
      s.src = SCRIPT; s.async = true; s.defer = true;
      s.onload = () => ok(window.turnstile);
      s.onerror = falha;
      document.head.appendChild(s);
    });
  }
  return window.__cmhTurnstile;
}

export function useAntiSpam() {
  const [t0, setT0] = useState(0);
  const isco = useRef(null);
  const caixa = useRef(null);
  const widget = useRef(null);
  const token = useRef("");
  useEffect(() => setT0(Date.now()), []);

  const montar = useCallback((el) => {
    caixa.current = el;
    if (!el) {
      // o formulário saiu do ecrã (ex.: voltar um passo): tira o widget para montar de novo depois
      try { if (window.turnstile && widget.current !== null) window.turnstile.remove(widget.current); } catch {}
      widget.current = null; token.current = "";
      return;
    }
    if (!SITE_KEY || widget.current !== null) return;
    carregarScript().then((ts) => {
      if (!caixa.current || widget.current !== null) return;
      widget.current = ts.render(caixa.current, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        callback: (t) => { token.current = t; },
        "expired-callback": () => { token.current = ""; },
        "error-callback": () => { token.current = ""; },
      });
    }).catch(() => {});
  }, []);

  // Espera pelo token até 6 s (normalmente já está pronto quando a pessoa chega ao botão).
  const campos = useCallback(async () => {
    if (SITE_KEY) for (let i = 0; i < 30 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    return { website: isco.current ? isco.current.value : "", t0, cf: token.current };
  }, [t0]);

  const reset = useCallback(() => {
    token.current = "";
    try { if (window.turnstile && widget.current !== null) window.turnstile.reset(widget.current); } catch {}
  }, []);

  return { isco, montar, campos, reset };
}

export default function AntiSpam({ anti, nome = "cmh_nao_preencher" }) {
  return (
    <>
      {/* isco: pessoas não veem nem chegam lá com o teclado; robôs que preenchem tudo caem aqui */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Não preencher
          <input ref={anti.isco} type="text" name={nome} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {SITE_KEY ? <div ref={anti.montar} className="cmh-turnstile" style={{ marginTop: 8 }} /> : null}
    </>
  );
}
