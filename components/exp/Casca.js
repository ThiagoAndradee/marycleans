import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { IconeMarca } from "../Marca";
import { t } from "../../lib/exp/textos";
import { EMPRESA, WHATSAPP } from "../../lib/negocio";

// Moldura escura das páginas da experiência: cabeçalho com logo, troca de língua e WhatsApp.
export function useLang() {
  const r = useRouter();
  return r.query.lang === "en" ? "en" : "pt";
}

export default function Casca({ titulo, descricao, children, semRodape, noindex, admin }) {
  const router = useRouter();
  const lang = useLang();
  const T = t(lang);
  const outra = { ...router.query, lang: lang === "en" ? undefined : "en" };
  if (!outra.lang) delete outra.lang;
  return (
    <div className="exp">
      <Head>
        <title>{titulo}</title>
        {descricao ? <meta name="description" content={descricao} /> : null}
        {noindex ? <meta name="robots" content="noindex,nofollow" /> : null}
        <meta name="theme-color" content="#ffffff" />
      </Head>
      <header className="x-top">
        <div className="x-wrap">
          <Link href={admin ? "/admin" : { pathname: "/reservar", query: lang === "en" ? { lang: "en" } : {} }} className="x-logo">
            <IconeMarca className="x-logo-icone" />
            <span>Clean My <span style={{ color: "var(--azul-t)" }}>Hostel</span><small className="x-logo-by">{admin ? "Painel" : "by Mary"}</small></span>
          </Link>
          <nav style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {!admin && (
              <Link href={{ pathname: router.pathname, query: outra }} className="x-pill" lang={lang === "en" ? "pt-PT" : "en"} aria-label={T.lang_outro_nome}>
                {T.lang_outro}
              </Link>
            )}
            {!admin && (
              <a className="x-pill" href={WHATSAPP(lang === "en" ? "Hello, I have a question about a cleaning." : "Olá, tenho uma pergunta sobre uma limpeza.")} target="_blank" rel="noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4ac199" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.6-.3.4c.1.2.6 1 1.3 1.7.9.8 1.7 1 1.9 1.1.2.1.4.1.5-.1l.7-.9c.2-.2.4-.2.6-.1l1.9.9c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z"/></svg>
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      {!semRodape && (
        <footer className="x-wrap" style={{ padding: "48px 16px 120px", color: "var(--fraco)", fontSize: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between" }}>
            <span>{EMPRESA.marca} · {EMPRESA.telefone}</span>
            <span style={{ display: "flex", gap: 16 }}>
              <Link href="/privacidade">{lang === "en" ? "Privacy" : "Privacidade"}</Link>
              <Link href="/">{lang === "en" ? "Main site" : "Site principal"}</Link>
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}
