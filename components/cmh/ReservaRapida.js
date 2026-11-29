import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { orcamento, euro, agoraLisboa, somarDias } from "../../lib/exp/calculo";

// Primeiro passo da marcação, embutido nas páginas: tipologia e dia.
// "Continuar" abre o /reservar já com isto escolhido (quartos, banhos, data).
const BASE = { salas: 1, cozinhas: 1, escadas: 0, roupa: "fornecida", janelas: 0, portas: 0, vidros_modo: "ambos", varandas: 0, minutos: 0 };
const TIPOS = [
  { id: "T0", q: 0, b: 1, d: "Estúdio · 1 casa de banho" },
  { id: "T1", q: 1, b: 1, d: "1 quarto · 1 casa de banho" },
  { id: "T2", q: 2, b: 1, d: "2 quartos · 1 casa de banho" },
  { id: "T3", q: 3, b: 2, d: "3 quartos · 2 casas de banho" },
  { id: "T4", q: 4, b: 2, d: "4 quartos ou mais · 2 casas de banho", mais: true },
];
const precoDe = (t) => euro(orcamento({ casa: { ...BASE, quartos: t.q, banhos: t.b, camas: { casal: Math.max(t.q, 1), solteiro: 0, sofa: 0 } } }).semIva, "pt");
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const rotuloDia = (iso, i) => {
  const d = new Date(iso + "T12:00:00Z");
  return { cima: i === 0 ? "Amanhã" : DIAS[d.getUTCDay()], baixo: `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}` };
};

function Visto() {
  return (
    <span className="grid h-6 w-6 place-items-center rounded-full bg-marca-700 text-white" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
    </span>
  );
}

export default function ReservaRapida({ id = "orcamento", etiqueta = "Reservar", titulo = "Escolha a casa e o dia.", fundo = "bg-ceu-50" }) {
  const router = useRouter();
  const [tipo, setTipo] = useState("T1");
  const [hoje, setHoje] = useState(null);
  const [data, setData] = useState("");
  const [outra, setOutra] = useState(false);
  const precos = useMemo(() => Object.fromEntries(TIPOS.map((t) => [t.id, precoDe(t)])), []);

  useEffect(() => {
    const h = agoraLisboa().data;
    setHoje(h);
    setData(somarDias(h, 1));
  }, []);

  const dias = hoje ? Array.from({ length: 6 }, (_, i) => somarDias(hoje, i + 1)) : [];
  const escolhido = TIPOS.find((t) => t.id === tipo) || TIPOS[1];
  const href = `/reservar?quartos=${escolhido.q}&banhos=${escolhido.b}${data ? `&data=${data}` : ""}`;

  return (
    <section id={id} className={`${fundo} scroll-mt-20`}>
      <div className="secao secao-espaco">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-800">{etiqueta}</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-tinta-900 sm:text-5xl">{titulo}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-tinta-600">Preço fechado na hora, sem visita prévia. Lisboa e Margem Sul, até Azeitão. No passo seguinte escolhe a hora entre o check-out e o check-in.</p>

        <div className="mt-8 rounded-[2rem] bg-white p-4 shadow-[0_30px_80px_-50px_rgba(13,42,56,0.6)] sm:p-8">
          <fieldset>
            <legend className="text-lg font-bold tracking-tight text-tinta-900">1. Tipologia</legend>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {TIPOS.map((t) => {
                const ativo = t.id === tipo;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => setTipo(t.id)}
                    className={`relative flex min-h-[7.5rem] flex-col items-start rounded-2xl border-2 p-3.5 text-left transition sm:min-h-[8.5rem] sm:p-4 ${t.mais ? "col-span-2 sm:col-span-1" : ""} ${ativo ? "border-marca-600 bg-ceu-50" : "border-tinta-200 bg-white hover:-translate-y-0.5 hover:border-tinta-300"}`}
                  >
                    {ativo ? <span className="absolute right-3 top-3"><Visto /></span> : null}
                    <span className="text-3xl font-extrabold leading-none tracking-tight text-tinta-900 sm:text-4xl">{t.id}{t.mais ? "+" : ""}</span>
                    <span className="mt-2 text-[0.8rem] leading-5 text-tinta-600 sm:text-sm">{t.d}</span>
                    <span className="mt-auto pt-2 text-xs text-tinta-500 sm:pt-3">a partir de <b className="block whitespace-nowrap text-base font-bold text-marca-800 sm:inline sm:text-sm">{precos[t.id]}</b></span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="text-lg font-bold tracking-tight text-tinta-900">2. Dia da limpeza</legend>
            <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
              {dias.map((d, i) => {
                const r = rotuloDia(d, i);
                const ativo = !outra && d === data;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => { setOutra(false); setData(d); }}
                    className={`flex min-h-[4rem] min-w-[4.6rem] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2 transition sm:min-h-[4.5rem] sm:min-w-[5.5rem] sm:px-4 ${ativo ? "border-marca-600 bg-ceu-50" : "border-tinta-200 bg-white hover:border-tinta-300"}`}
                  >
                    <span className="text-sm font-semibold capitalize text-tinta-600">{r.cima}</span>
                    <span className="text-lg font-bold text-tinta-900">{r.baixo}</span>
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={outra}
                onClick={() => setOutra(true)}
                className={`flex min-h-[4rem] min-w-[4.6rem] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2 transition sm:min-h-[4.5rem] sm:min-w-[5.5rem] sm:px-4 ${outra ? "border-marca-600 bg-ceu-50" : "border-dashed border-tinta-300 bg-white hover:border-tinta-400"}`}
              >
                <span className="text-sm font-semibold text-tinta-600">Outra</span>
                <span className="text-lg font-bold text-tinta-900">data</span>
              </button>
            </div>
            {outra ? (
              <div className="mt-4">
                <label htmlFor={`${id}-data`} className="rotulo">Escolha o dia</label>
                <input id={`${id}-data`} type="date" className="campo max-w-xs" min={hoje || undefined} value={data} onChange={(e) => setData(e.target.value)} />
              </div>
            ) : null}
          </fieldset>

          <div className="mt-8 flex flex-col gap-4 border-t border-tinta-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-tinta-700">
              <b className="text-tinta-900">{escolhido.id}{escolhido.mais ? "+" : ""}</b> a partir de <b className="text-tinta-900">{precos[escolhido.id]}</b> + IVA
            </p>
            <button
              type="button"
              onClick={() => router.push(href)}
              className="cmh-brilho inline-flex items-center justify-center gap-3 rounded-full bg-marca-900 py-3 pl-7 pr-3 text-base font-semibold text-white shadow-[0_18px_40px_-18px_rgba(13,42,56,0.8)] transition hover:bg-marca-800"
            >
              Continuar
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-base text-tinta-600">
          Muitos imóveis ou contrato mensal?{" "}
          <Link href="/contrato-limpeza-alojamento-local#proposta" className="font-semibold text-marca-800 underline decoration-ceu-200 decoration-2 underline-offset-4 hover:decoration-marca-600">
            Peça uma proposta
          </Link>
        </p>
      </div>
    </section>
  );
}
