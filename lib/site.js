// URL base do site, num só lugar. Canonical, og:url, sitemap, robots.txt, llms.txt e
// schema saem daqui. O domínio próprio é cleanmyhostel.com (comprado a 29/11/2026).
// NEXT_PUBLIC_SITE_URL no projeto da Vercel sobrepõe este valor, se for preciso.
export const SITE_PADRAO = "https://cleanmyhostel.com";

// Endereço antigo. Fica só para o redirecionamento 301 (next.config.mjs) e para o
// Search Console, onde se faz a "mudança de endereço".
export const SITE_ANTIGO = "https://marycleans.vercel.app";

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || SITE_PADRAO).replace(/\/+$/, "");

// Verificação de propriedade. O token vem do Search Console (meta tag, propriedade
// "prefixo de URL") e do Bing Webmaster Tools. Sem env definida, a meta não é gerada.
export const VERIFICACAO = {
  google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
  bing: process.env.NEXT_PUBLIC_BING_VERIFICATION || "",
};
