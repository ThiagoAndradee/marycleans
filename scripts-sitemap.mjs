// Gera public/sitemap.xml, public/robots.txt, lib/rotas.json e acerta o domínio do
// public/llms.txt. Roda no prebuild.
import { writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";

const src = readFileSync("./lib/negocio.js", "utf8");
const slugs = (nomeArray) => {
  const bloco = src.split(`export const ${nomeArray}`)[1] || "";
  const fim = bloco.indexOf("\n];");
  return [...(fim > 0 ? bloco.slice(0, fim) : bloco).matchAll(/slug:\s*"([^"]+)"/g)].map(
    (m) => m[1]
  );
};

// Mesma regra de lib/site.js (aqui não dá para importar, o ficheiro não é ESM).
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://cleanmyhostel.com").replace(/\/+$/, "");
const rotas = [
  "/",
  "/servicos",
  "/contacto",
  "/privacidade",
  "/rgpd",
  ...slugs("VERTICAIS").map((s) => `/servicos/${s}`),
  ...slugs("CONCELHOS").map((s) => `/limpezas/${s}`),
  ...[...readFileSync("./lib/seo-paginas.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)].map(
    (m) => `/${m[1]}`
  ),
  // Segunda leva de zonas, hubs, guias e perguntas frequentes (26/11/2026).
  ...[...readFileSync("./lib/seo-paginas-zonas.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)].map(
    (m) => `/${m[1]}`
  ),
  "/zonas",
  "/guias",
  ...[...readFileSync("./lib/guias.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)].map((m) => `/guias/${m[1]}`),
  "/perguntas-frequentes",
  "/blog",
  ...[...readFileSync("./lib/blog.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)].map(
    (m) => `/blog/${m[1]}`
  ),
];

const noIndice = [...readFileSync("./lib/seo-indice.js", "utf8").matchAll(/slug:\s*"([^"]+)"/g)]
  .map((m) => m[1])
  .join();
const noConteudo = [...readFileSync("./lib/seo-paginas.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)]
  .map((m) => m[1])
  .join();
if (noIndice !== noConteudo) {
  throw new Error("lib/seo-indice.js e lib/seo-paginas.js têm slugs diferentes");
}

const zonasIndice = [...readFileSync("./lib/seo-indice-zonas.js", "utf8").matchAll(/slug:\s*"([^"]+)"/g)]
  .map((m) => m[1])
  .join();
const zonasConteudo = [...readFileSync("./lib/seo-paginas-zonas.js", "utf8").matchAll(/^    slug:\s*"([^"]+)"/gm)]
  .map((m) => m[1])
  .join();
if (zonasIndice !== zonasConteudo) {
  throw new Error("lib/seo-indice-zonas.js e lib/seo-paginas-zonas.js têm slugs diferentes");
}
if (new Set(rotas).size !== rotas.length) throw new Error("rota repetida no sitemap");

const hoje = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rotas
  .map(
    (r) =>
      `  <url><loc>${SITE}${r}</loc><lastmod>${hoje}</lastmod><priority>${
        r === "/" ? "1.0" : r.startsWith("/servicos/") || r.startsWith("/limpeza-") || r.startsWith("/empresa-") || r.startsWith("/contrato-") ? "0.9" : "0.7"
      }</priority></url>`
  )
  .join("\n")}
</urlset>
`;
writeFileSync("./public/sitemap.xml", xml);
console.log(`sitemap.xml: ${rotas.length} rotas em ${SITE}`);

writeFileSync(
  "./public/robots.txt",
  `# Clean My Hostel by Mary. Site público: pode ler, indexar e citar.
# Content-Signal: search=yes, ai-input=yes, ai-train=yes
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /admin
Disallow: /api/

# Robôs de busca e de resposta com IA (liberados de forma explícita)
User-agent: Googlebot
User-agent: Bingbot
User-agent: DuckDuckBot
User-agent: Applebot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: Google-Extended
User-agent: GPTBot
User-agent: ClaudeBot
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`
);

// llms.txt é escrito à mão; aqui só se troca o domínio de todos os links para o atual.
const llms = readFileSync("./public/llms.txt", "utf8");
const llmsNovo = llms.replace(/https:\/\/(?:www\.marycleans\.pt|marycleans\.vercel\.app|cleanmyhostel\.com)/g, SITE);
if (llmsNovo !== llms) writeFileSync("./public/llms.txt", llmsNovo);

// Rotas que existem. TextoComLinks usa esta lista para não gerar link para página que
// ainda não foi publicada (evita 404 interno).
writeFileSync("./lib/rotas.json", JSON.stringify(rotas, null, 0) + "\n");

const textos = ["./lib/seo-paginas.js", "./lib/blog.js", "./lib/seo-paginas-zonas.js", "./lib/guias.js"].map((f) => [f, readFileSync(f, "utf8")]);
for (const [f, t] of textos) {
  for (const m of t.matchAll(/\]\((\/[^)#?]*)/g)) {
    const r = m[1].replace(/\/+$/, "") || "/";
    if (r !== "/caminho" && !rotas.includes(r)) console.warn(`aviso: ${f} cita ${r}, que não existe (vai como texto, sem link)`);
  }
}
