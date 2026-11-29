/** @type {import('next').NextConfig} */

// Troca de domínio (29/11/2026): marycleans.vercel.app -> cleanmyhostel.com.
// O 301 do endereço antigo só liga com REDIRECIONAR_DOMINIO_ANTIGO=1 no projeto da Vercel
// (Production), depois de cleanmyhostel.com estar a abrir com HTTPS. Sem a variável, o
// endereço antigo continua a servir o site como hoje.
const DOMINIO_NOVO = "https://cleanmyhostel.com";
const HOST_ANTIGO = "marycleans.vercel.app";
const REDIRECIONAR = process.env.REDIRECIONAR_DOMINIO_ANTIGO === "1";

// Deploys que não são produção (preview de branch, mesmo com domínio próprio ligado ao
// branch) não entram no Google.
const NAO_INDEXAR = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    const regras = [
      { source: "/contato", destination: "/contacto", permanent: true },
      // www -> sem www (a Vercel também o faz no domínio; isto cobre o caso de faltar lá).
      {
        source: "/:caminho*",
        has: [{ type: "host", value: "www.cleanmyhostel.com" }],
        destination: `${DOMINIO_NOVO}/:caminho*`,
        permanent: true,
      },
    ];
    if (REDIRECIONAR) {
      regras.push({
        source: "/:caminho*",
        has: [{ type: "host", value: HOST_ANTIGO }],
        destination: `${DOMINIO_NOVO}/:caminho*`,
        permanent: true,
      });
    }
    return regras;
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ];
    if (NAO_INDEXAR) base.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/:caminho*", headers: base }];
  },
};

export default nextConfig;
