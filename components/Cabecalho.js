import { useState } from "react";
import Link from "next/link";
import Marca from "./Marca";
import { EMPRESA, VERTICAIS } from "../lib/negocio";

// Cabeçalho claro (29/11/2026): fundo creme translúcido, lockup claro e "Reservar agora" como ação principal.
const LINKS = [
  ...VERTICAIS.map((v) => ({ nome: v.nome, href: `/servicos/${v.slug}` })),
  { nome: "Serviços", href: "/servicos" },
  { nome: "Zonas", href: "/zonas" },
  { nome: "Blog", href: "/blog" },
  { nome: "Contacto", href: "/contacto" },
];

function Seta() {
  return (
    <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15" aria-hidden="true">
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
    </span>
  );
}

export default function Cabecalho() {
  const [aberto, setAberto] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-tinta-200/70 bg-creme/90 text-tinta-900 backdrop-blur-md">
      <div className="secao flex h-20 items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label={EMPRESA.marca}>
          <Marca tom="claro" icone="h-12 w-12 sm:h-14 sm:w-14" />
        </Link>

        <nav className="hidden min-w-0 items-center gap-5 xl:flex" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap text-sm font-medium text-tinta-600 transition-colors hover:text-tinta-900">
              {l.nome}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 whitespace-nowrap xl:flex">
          <Link href="/reservar" className="inline-flex items-center gap-3 rounded-full bg-marca-900 py-2 pl-5 pr-2 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(13,42,56,0.7)] transition hover:bg-marca-800">
            Reservar agora <Seta />
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <Link href="/reservar" className="hidden rounded-full bg-marca-900 px-4 py-2 text-sm font-semibold text-white sm:inline-flex">
            Reservar
          </Link>
          <button
            type="button"
            onClick={() => setAberto(!aberto)}
            className="rounded-full border border-tinta-300 bg-white px-3 py-2 text-sm font-semibold text-tinta-800"
            aria-expanded={aberto}
          >
            {aberto ? "Fechar" : "Menu"}
          </button>
        </div>
      </div>

      {aberto ? (
        <div className="border-t border-tinta-200 bg-creme xl:hidden">
          <nav className="secao flex flex-col py-2" aria-label="Principal, telemóvel">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setAberto(false)} className="border-b border-tinta-200 py-3 text-sm font-medium text-tinta-700">
                {l.nome}
              </Link>
            ))}
            <div className="flex flex-col gap-3 py-4">
              <Link href="/reservar" className="botao rounded-full" onClick={() => setAberto(false)}>
                Reservar agora
              </Link>
              <a href={`tel:${EMPRESA.telefoneDigitos}`} className="botao-secundario rounded-full">
                {EMPRESA.telefone}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
