import Link from "next/link";
import Revela from "./Revela";
import { IconeMarca } from "../Marca";
import { EMPRESA, WHATSAPP } from "../../lib/negocio";
import { precoDesdeT1 } from "./preco";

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

export default function HeroCMH() {
  const desde = precoDesdeT1();
  return (
    <section className="relative overflow-hidden bg-creme">
      <div className="secao pt-10 sm:pt-14">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-marca-800">
          <span className="h-1.5 w-1.5 rounded-full bg-[#f2994a]" aria-hidden="true" />
          Limpeza de alojamento local
        </p>
        <h1 className="mt-5 max-w-5xl text-[2.6rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-tinta-900 sm:text-6xl lg:text-[5.4rem]">
          Reserve a sua limpeza online. <span className="text-marca-600">Simples.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-tinta-600 sm:text-xl">
          Faça a sua cotação e reserve já uma limpeza única ou recorrente com os profissionais da {EMPRESA.marca}.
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
                <span className="absolute left-2 top-14 grid h-24 w-24 place-items-center rounded-full border-2 border-dashed border-marca-300 bg-white text-center text-[11px] font-bold uppercase leading-tight tracking-wider text-marca-800 shadow-md" style={{ transform: "rotate(-10deg)" }}>
                  Lisboa<br />e<br />Margem Sul
                </span>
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
