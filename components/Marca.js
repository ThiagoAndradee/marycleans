// Logótipo Clean My Hostel by Mary (proposta C, "placa de porta"): a placa que se pendura
// na maçaneta do quarto, com o brilho de casa limpa. Ícone em SVG inline, nome em texto
// (Inter), para não depender de imagem nem de fonte extra.
// Proposta e alternativas: Documentos/MaryCleans/estrategia/2026-11-29_cleanmyhostel/.

export function IconeMarca({ className = "h-10 w-10", fundo = "#2b8eb4", brilho = "#ffffff" }) {
  // Versão final (29/11/2026), a partir da geração no Higgsfield e redesenhada em vetor.
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M19 16A13 13 0 0 1 45 16V54A7 7 0 0 1 38 61H26A7 7 0 0 1 19 54Z" fill={fundo} />
      <circle cx="32" cy="15.8" r="6" fill={brilho} />
      <path d="M32 13.6H45.2V15.8H32Z" fill={brilho} />
      <path d="M32 29.4Q34.7 37.9 40.9 40.6Q34.7 43.3 32 51.8Q29.3 43.3 23.1 40.6Q29.3 37.9 32 29.4Z" fill={brilho} />
      <path d="M37.9 44.4Q38.65 47.05 40.9 47.8Q38.65 48.55 37.9 51.2Q37.15 48.55 34.9 47.8Q37.15 47.05 37.9 44.4Z" fill={brilho} />
    </svg>
  );
}

// tom="claro": fundo claro (texto escuro). tom="escuro": cabeçalho azul-escuro (texto branco).
export default function Marca({ tom = "claro", className = "", icone = "h-10 w-10" }) {
  const escuro = tom === "escuro";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <IconeMarca className={icone} fundo={escuro ? "#ffffff" : "#2b8eb4"} brilho={escuro ? "#0d2a38" : "#ffffff"} />
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap text-[1.05rem] font-bold tracking-[-0.02em] ${escuro ? "text-white" : "text-tinta-900"}`}>
          Clean My <span className={escuro ? "text-marca-200" : "text-marca-600"}>Hostel</span>
        </span>
        <span className={`mt-1 whitespace-nowrap font-serif text-[0.8rem] italic ${escuro ? "text-white/70" : "text-tinta-500"}`}>
          by Mary
        </span>
      </span>
    </span>
  );
}
