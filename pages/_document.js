import Document, { Html, Head, Main, NextScript } from "next/document";
import { SCRIPT_PROMO } from "../lib/promo";
import { SCRIPT_CONSENTIMENTO } from "../lib/medicao";

// O Google Tag Manager (GTM-54MKRFTG) foi retirado: carregava sem consentimento e sem
// banner de cookies. A medição agora está em lib/medicao.js: consentimento NEGADO por omissão,
// banner em components/Consentimento.js e scripts de terceiros só depois de "Aceitar".

class MyDocument extends Document {
  render() {
    return (
      <Html lang="pt-PT">
        <Head>
          <meta charSet="utf-8" />
          <meta name="google-site-verification" content="9uQBtD8k6Lt7o0PkMtOYsxQcIZXys77Uv5arjmSI_Ao" />
          <script dangerouslySetInnerHTML={{ __html: SCRIPT_CONSENTIMENTO }} />
          <script dangerouslySetInnerHTML={{ __html: SCRIPT_PROMO }} />
          <style>{`html[data-promo="off"] .promo-bf{display:none!important}`}</style>
          <link rel="icon" href="/favicon.ico" sizes="32x32" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
