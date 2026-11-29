import Link from "next/link";
import Revela from "./Revela";

const PASSOS = [
  { n: "1", t: "Diga como é a casa", d: "Quartos, casas de banho, camas e se fornece a roupa de cama." },
  { n: "2", t: "Escolha o dia e a hora", d: "Entre a saída de um hóspede e a chegada do seguinte." },
  { n: "3", t: "Veja o preço e reserve", d: "Preço fechado na hora. Depois, repete com um clique." },
];

export default function ComoReservar() {
  return (
    <section className="bg-ceu-50">
      <div className="secao secao-espaco">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-800">Como reservar</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-tinta-900 sm:text-5xl">
          Três passos. Dois minutos.
        </h2>
        <Revela className="mt-10 grid gap-5 lg:grid-cols-3">
          {PASSOS.map((p) => (
            <div key={p.n} className="cmh-brilho rounded-[1.8rem] bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,42,56,0.55)] transition hover:-translate-y-1">
              <span className="text-6xl font-extrabold leading-none tracking-tight text-ceu-200">{p.n}</span>
              <h3 className="mt-4 text-2xl font-bold tracking-tight text-tinta-900">{p.t}</h3>
              <p className="mt-2 text-base leading-7 text-tinta-600">{p.d}</p>
            </div>
          ))}
        </Revela>
        <div className="mt-10">
          <Link href="/reservar" className="cmh-brilho inline-flex items-center gap-3 rounded-full bg-marca-900 px-7 py-3.5 text-base font-semibold text-white hover:bg-marca-800">
            Reservar agora →
          </Link>
        </div>
      </div>
    </section>
  );
}
