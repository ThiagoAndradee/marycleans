// Logótipo Clean My Hostel by Mary (proposta C, "placa de porta"): a placa que se pendura
// na maçaneta do quarto, com o brilho de casa limpa. Ícone em SVG inline, nome em texto
// (Inter), para não depender de imagem nem de fonte extra.
// Proposta e alternativas: Documentos/MaryCleans/estrategia/2026-11-29_cleanmyhostel/.

export function IconeMarca({ className = "h-10 w-10", fundo = "#2b8eb4", brilho = "#ffffff" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect x="15" y="3" width="34" height="58" rx="9" fill={fundo} />
      <circle cx="32" cy="15.5" r="6" fill={brilho} />
      <path d="M32 13.3h17v4.4H32Z" fill={brilho} />
      <path
        d="M32 28.5c1.2 8.6 4.4 11.8 13 13-8.6 1.2-11.8 4.4-13 13-1.2-8.6-4.4-11.8-13-13 8.6-1.2 11.8-4.4 13-13Z"
        fill={brilho}
      />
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
