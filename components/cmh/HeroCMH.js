import Link from "next/link";
import Revela from "./Revela";
import { IconeMarca } from "../Marca";
import { EMPRESA, WHATSAPP } from "../../lib/negocio";
import { precoDesdeT1 } from "./preco";
import SeloLegado, { MOSTRAR_LEGADO } from "../exp/Selos";

// Hero claro (29/11/2026). Estrutura inspirada na Berg Blick (painel colorido grande, cartão de ações,
// selo e etiqueta) e na Beabstracto (tipografia grande, faixa de serviços). Textos próprios.
const MSG_WA = "Olá. Queria marcar uma limpeza de alojamento local em ";

function Seta({ escura = false }) {
  return (
    <span className={`grid h-8 w-8 place-items-center rounded-full ${escura ? "bg-white/15" : "bg-marca-50 text-marca-800"}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
    </span>
  );
}

// Cartão da fundadora: a mesma foto e o mesmo perfil de LinkedIn usados na marcação (escolhidos a 26/11).
function CartaoMary({ className = "" }) {
  return (
    <a href="https://www.linkedin.com/in/mary-andrade-5a9487452/" target="_blank" rel="noopener noreferrer" aria-label="Perfil de LinkedIn da Mary Andrade, abre noutra aba" className={`group inline-flex min-w-[17rem] items-center gap-4 rounded-[1.4rem] border border-white bg-white p-3 pr-3 shadow-[0_20px_45px_-28px_rgba(13,42,56,0.55)] transition hover:-translate-y-0.5 ${className}`}>
      <img src="/media/mary-andrade.jpg" alt="" width="64" height="64" className="h-16 w-16 rounded-full object-cover ring-4 ring-ceu-100" />
      <span className="flex flex-col">
        <b className="text-base font-bold text-tinta-900">Mary Andrade</b>
        <span className="text-sm text-tinta-500">Fundadora</span>
      </span>
      <span className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-xl text-marca-600 transition-colors group-hover:bg-ceu-50 group-hover:text-marca-800" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>
      </span>
    </a>
  );
}

export default function HeroCMH() {
  const desde = precoDesdeT1();
  return (
    <section className="relative overflow-hidden bg-creme">
      <div className="secao grid gap-8 pt-10 sm:pt-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-marca-800">
          <svg className="h-4 w-4 text-marca-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z" />
            <path d="M19 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" opacity=".7" />
          </svg>
          Limpeza de alojamento local
        </p>
        <h1 className="mt-5 max-w-5xl text-[2.6rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-tinta-900 sm:text-6xl lg:text-[5.4rem]">
          Reserve a sua limpeza online. <span className="text-marca-600">Simples.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-tinta-600 sm:text-xl">
          Faça a sua cotação e reserve já uma limpeza única ou recorrente com os profissionais da {EMPRESA.marca}. Somos especialistas em limpeza de alojamentos locais, hotéis e hostels. A nossa rede de profissionais treinados traz a experiência do setor para garantir que as suas reservas nunca parem.
        </p>
        <p className="mt-3 text-sm font-semibold text-tinta-800">
          T1 a partir de {desde} + IVA · Lisboa e Margem Sul · entre o check-out e o check-in
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/reservar" className="cmh-brilho inline-flex items-center gap-3 rounded-full bg-marca-900 py-2.5 pl-6 pr-2.5 text-base font-semibold text-white shadow-[0_18px_40px_-18px_rgba(13,42,56,0.8)] transition hover:bg-marca-800">
            Reservar agora <Seta escura />
          </Link>
          <a href={WHATSAPP(MSG_WA)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full border border-tinta-300 bg-white px-5 py-3 text-sm font-semibold text-tinta-800 hover:border-tinta-400">
            WhatsApp {EMPRESA.telefone}
          </a>
        </div>
        <p className="mt-3 text-xs text-tinta-500">
          Muitos quartos ou contrato mensal?{" "}
          <Link href="/limpeza-alojamento-local-lisboa#proposta" className="font-semibold text-marca-700 underline underline-offset-2">Pedir proposta</Link>
        </p>
        </div>
        <aside className="flex items-center gap-5 lg:col-span-4 lg:flex-col lg:items-end">
          {MOSTRAR_LEGADO ? <SeloLegado tamanho={150} style={{ filter: "drop-shadow(0 18px 24px rgba(110,74,0,.25))", transform: "rotate(-6deg)" }} /> : null}
          <CartaoMary />
        </aside>
      </div>

      {/* Painel grande azul-claro com a foto, a placa 3D, um selo e o cartão de ações */}
      <Revela className="secao pb-14 pt-10 sm:pb-20">
        <div className="relative rounded-[2.2rem] bg-ceu-100 p-4 sm:p-6 lg:p-8">
          <div className="grid items-stretch gap-5 lg:grid-cols-12">
            <div className="relative overflow-hidden rounded-[1.6rem] lg:col-span-8">
              <img src="/media/depois.jpg" alt="Sala de um alojamento local em Lisboa, limpa e arrumada, pronta para o próximo hóspede" className="h-[260px] w-full object-cover sm:h-[380px] lg:h-[460px]" />
              <span className="cmh-flutua absolute left-4 top-4 rounded-xl bg-white px-4 py-2 text-sm font-bold text-tinta-900 shadow-lg sm:left-6 sm:top-6" style={{ "--r": "-4deg" }}>
                Casa pronta antes do check-in
              </span>
            </div>
            <div className="flex flex-col justify-between gap-5 lg:col-span-4">
              <div className="relative hidden h-44 lg:block">
                <IconeMarca className="cmh-flutua absolute left-1/2 top-0 h-44 w-44 -translate-x-1/2 drop-shadow-[0_20px_30px_rgba(13,42,56,0.25)]" />
              </div>
              <div className="rounded-[1.4rem] border border-white bg-white/90 p-5 shadow-[0_24px_50px_-30px_rgba(13,42,56,0.5)]">
                <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-marca-800">{EMPRESA.marca}</p>
                <p className="mt-1 text-center text-sm text-tinta-500">Cotação na hora</p>
                <div className="mt-4 grid gap-2.5">
                  <Link href="/reservar" className="flex items-center justify-between rounded-full bg-marca-900 py-2 pl-5 pr-2 text-sm font-semibold text-white hover:bg-marca-800">
                    Reservar agora <Seta escura />
                  </Link>
                  <Link href="/reservar" className="flex items-center justify-between rounded-full border border-tinta-200 bg-white py-2 pl-5 pr-2 text-sm font-semibold text-tinta-800 hover:border-tinta-300">
                    Limpeza recorrente <Seta />
                  </Link>
                  <Link href="/limpeza-alojamento-local-lisboa#proposta" className="flex items-center justify-between rounded-full border border-tinta-200 bg-white py-2 pl-5 pr-2 text-sm font-semibold text-tinta-800 hover:border-tinta-300">
                    Muitos quartos? Proposta <Seta />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Revela>
    </section>
  );
}
