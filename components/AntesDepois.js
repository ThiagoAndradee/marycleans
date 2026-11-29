import { useState } from "react";

// Comparador antes e depois. As duas imagens são ilustrativas (geradas por IA) até haver
// fotografias reais de uma limpeza, tiradas com autorização do proprietário.

export default function AntesDepois() {
  const [pos, setPos] = useState(50);

  return (
    <section className="bg-creme text-tinta-900">
      <div className="secao py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-800">
              Entre um hóspede e o seguinte
            </p>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-tinta-900 sm:text-5xl">
              O que o hóspede deixa, e o que o próximo encontra.
            </h2>
            <p className="mt-4 text-base leading-7 text-tinta-600">
              Arraste para comparar. No fim de cada limpeza recebe fotografias como estas, de cada
              divisão, para saber como a casa ficou sem lá ir.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.8rem] border-8 border-white shadow-[0_40px_90px_-40px_rgba(13,42,56,0.45)]">
              <img
                src="/media/depois.jpg"
                alt="Sala de alojamento local arrumada e limpa, pronta para o próximo hóspede"
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                <img
                  src="/media/antes.jpg"
                  alt="A mesma sala logo após a saída dos hóspedes, por arrumar"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                style={{ left: `${pos}%` }}
                aria-hidden="true"
              >
                <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-marca-950 shadow-lg">
                  ⇆
                </span>
              </div>
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                Antes
              </span>
              <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-marca-950 backdrop-blur">
                Depois
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={pos}
                onChange={(e) => setPos(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                aria-label="Comparar antes e depois da limpeza"
              />
            </div>
            <p className="mt-3 text-right text-[11px] text-tinta-400">Imagens ilustrativas</p>
          </div>
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="grid grid-cols-5 gap-3">
              <div className="col-span-3 overflow-hidden rounded-[1.8rem] border-8 border-white shadow-[0_40px_90px_-40px_rgba(13,42,56,0.45)]">
                <img src="/media/quarto-pronto.jpg" alt="Quarto de alojamento local pronto para o check-in, com a cama feita e toalhas dobradas" className="aspect-[4/5] h-full w-full object-cover sm:aspect-auto" loading="lazy" />
              </div>
              <div className="col-span-2 overflow-hidden rounded-[1.8rem] border-8 border-white shadow-[0_40px_90px_-40px_rgba(13,42,56,0.45)]">
                <img src="/media/casa-de-banho.jpg" alt="Casa de banho arrumada, com toalhas lavadas e lavatório limpo" className="aspect-[4/5] h-full w-full object-cover sm:aspect-auto" loading="lazy" />
              </div>
            </div>
            <p className="mt-3 text-right text-[11px] text-tinta-400">Imagens ilustrativas</p>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-800">
              Quem entra na sua casa
            </p>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-tinta-900 sm:text-5xl">
              Sempre a mesma equipa. A casa pronta para o próximo hóspede.
            </h2>
            <p className="mt-4 text-base leading-7 text-tinta-600">
              Não mandamos pessoas diferentes a cada semana. Quem limpa a sua casa conhece a casa,
              sabe onde fica cada coisa e tem o número da Mary no telemóvel.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
