// Logótipo Clean My Hostel by Mary: ícone 3D (placa de porta na maçaneta) + nome em texto (Inter).
// Proposta e alternativas: Documentos/MaryCleans/estrategia/2026-11-29_cleanmyhostel/.

export function IconeMarca({ className = "h-10 w-10" }) {
  // Ícone 3D (29/11/2026): placa de porta numa maçaneta, gerada no Higgsfield (opção A).
  // Alternativa B (porta entreaberta) e prancha: Documentos/MaryCleans/estrategia/2026-11-29_cleanmyhostel/.
  return (
    <img
      src="/marca/icone-3d.png"
      alt=""
      width="256"
      height="256"
      className={`${className} shrink-0 rounded-[22%] shadow-[0_6px_14px_-6px_rgba(15,39,51,0.35)]`}
    />
  );
}

// tom="claro": fundo claro (texto escuro). tom="escuro": cabeçalho azul-escuro (texto branco).
export default function Marca({ tom = "claro", className = "", icone = "h-10 w-10" }) {
  const escuro = tom === "escuro";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <IconeMarca className={icone} />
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
