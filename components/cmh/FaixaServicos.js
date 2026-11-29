import { SERVICOS } from "../../lib/negocio";

// Faixa azul com os serviços reais, a correr devagar (estilo Beabstracto).
export default function FaixaServicos() {
  const itens = [...SERVICOS.map((s) => s.nome), "Troca de roupa de cama", "Reposição de consumíveis", "Relatório fotográfico"];
  const lista = [...itens, ...itens];
  return (
    <div className="overflow-hidden bg-marca-600 py-3.5 text-white" aria-label="Serviços">
      <div className="cmh-marquee flex w-max gap-10 whitespace-nowrap text-sm font-semibold">
        {lista.map((x, i) => (
          <span key={i} className={i % 2 ? "text-white/75" : "text-white"} aria-hidden={i >= itens.length || undefined}>{x}</span>
        ))}
      </div>
    </div>
  );
}
