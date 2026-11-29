import Revela from "./Revela";

// Do check-out ao check-in: o que acontece entre um hóspede e o seguinte. Horas de exemplo.
const PASSOS = [
  { h: "11:00", t: "Check-out", d: "O hóspede sai. Entramos com o acesso combinado para esta casa." },
  { h: "11:30", t: "Limpeza", d: "Todas as divisões, roupa de cama trocada, consumíveis repostos." },
  { h: "14:00", t: "Fotografias", d: "Cada divisão fotografada e enviada para si." },
  { h: "15:00", t: "Check-in", d: "O próximo hóspede chega a uma casa pronta." },
];

export default function Timeline() {
  return (
    <section className="secao secao-espaco">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-marca-800">Um dia de rotação</p>
      <h2 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-tinta-900 sm:text-5xl">
        Do check-out ao check-in, sem stress.
      </h2>
      <p className="mt-3 text-sm text-tinta-500">Horas de exemplo. A janela é a do seu anúncio.</p>
      <Revela className="relative mt-12">
        <div className="absolute left-0 right-0 top-[22px] hidden h-1 rounded-full bg-ceu-200 lg:block" aria-hidden="true">
          <div className="cmh-linha h-1 rounded-full bg-marca-600" />
        </div>
        <ol className="grid gap-5 lg:grid-cols-4">
          {PASSOS.map((p, i) => (
            <li key={p.t} className="relative" style={{ transitionDelay: `${i * 120}ms` }}>
              <span className={`relative z-10 inline-grid h-11 min-w-[4.5rem] place-items-center rounded-full px-4 text-sm font-extrabold ${i === 3 ? "bg-marca-900 text-white" : "bg-white text-marca-800 ring-2 ring-ceu-200"}`}>{p.h}</span>
              <div className="mt-4 rounded-[1.4rem] bg-white p-6 shadow-[0_20px_50px_-35px_rgba(13,42,56,0.5)]">
                <h3 className="text-xl font-bold text-tinta-900">{p.t}</h3>
                <p className="mt-2 text-sm leading-6 text-tinta-600">{p.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Revela>
    </section>
  );
}
