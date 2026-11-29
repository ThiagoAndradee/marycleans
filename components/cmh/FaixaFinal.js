import Link from "next/link";
import { EMPRESA, WHATSAPP } from "../../lib/negocio";
import { precoDesdeT1 } from "./preco";

// Bloco escuro de contraste no fim da página: a única área azul-escura.
export default function FaixaFinal() {
  return (
    <section className="secao pb-16">
      <div className="relative overflow-hidden rounded-[2.2rem] bg-marca-950 px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-marca-600/30 blur-3xl" aria-hidden="true" />
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-200">Limpeza de alojamento local</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-white sm:text-5xl">
          Reserve a sua limpeza online. <span className="text-marca-200">Simples.</span>
        </h2>
        <p className="mt-4 text-white/75">T1 a partir de {precoDesdeT1()} + IVA · Lisboa e Margem Sul</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/reservar" className="cmh-brilho inline-flex items-center rounded-full bg-white px-7 py-3.5 text-base font-semibold text-marca-950 hover:bg-marca-50">Reservar agora →</Link>
          <a href={WHATSAPP("Olá. Tenho uma pergunta sobre uma limpeza.")} target="_blank" rel="noreferrer noopener" className="inline-flex items-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10">WhatsApp {EMPRESA.telefone}</a>
        </div>
      </div>
    </section>
  );
}
