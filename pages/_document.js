import Document, { Html, Head, Main, NextScript } from "next/document";
import { SCRIPT_PROMO } from "../lib/promo";

// O Google Tag Manager (GTM-54MKRFTG) foi retirado: carregava sem consentimento e sem
// banner de cookies. Volta quando houver decisao sobre medicao e um pedido de consentimento.

class MyDocument extends Document {
  render() {
    return (
      <Html lang="pt-PT">
        <Head>
          <meta charSet="utf-8" />
          <meta name="google-site-verification" content="9uQBtD8k6Lt7o0PkMtOYsxQcIZXys77Uv5arjmSI_Ao" />
          <script dangerouslySetInnerHTML={{ __html: SCRIPT_PROMO }} />
          <style>{`html[data-promo="off"] .promo-bf{display:none!important}`}</style>
          <link rel="icon" href="/favicon.ico" />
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
