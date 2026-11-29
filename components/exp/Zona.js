// Campo de zona/bairro com busca, agrupado por Lisboa e Margem Sul, e a saída "Outra zona: pedir orçamento".
// Combobox acessível: escreve-se para filtrar (sem acentos), setas, Enter, Esc.
import { useEffect, useMemo, useRef, useState } from "react";
import { ZONAS } from "../../lib/exp/calculo";
import { t } from "../../lib/exp/textos";

const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const OUTRA = "__outra__";

export default function Zona({ valor, onChange, lang = "pt", erro, id = "f-zona" }) {
  const T = t(lang);
  const [texto, setTexto] = useState(valor && valor !== OUTRA ? valor : "");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const caixa = useRef(null);
  useEffect(() => { setTexto(valor && valor !== OUTRA ? valor : valor === OUTRA ? T.zona_outra : ""); }, [valor]); // eslint-disable-line react-hooks/exhaustive-deps

  const opcoes = useMemo(() => {
    const q = semAcento(texto.trim());
    const escolhido = valor && valor !== OUTRA && texto === valor;
    const out = [];
    for (const g of ZONAS.grupos) {
      const locais = g.locais.filter((l) => escolhido || !q || semAcento(l).includes(q) || semAcento(g.concelho).includes(q));
      if (!locais.length) continue;
      const grupo = g.grupo === "Lisboa" ? T.zona_lisboa : `${T.zona_ms} · ${g.concelho === "Setúbal" ? "Azeitão" : g.concelho}`;
      locais.forEach((l) => out.push({ v: l, grupo, concelho: g.concelho }));
    }
    out.push({ v: OUTRA, grupo: "", rotulo: T.zona_outra });
    return out;
  }, [texto, valor, T]);

  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => { if (caixa.current && !caixa.current.contains(e.target)) setAberto(false); };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);
  useEffect(() => { const el = document.getElementById(`${id}-op-${ativo}`); if (el && aberto) el.scrollIntoView({ block: "nearest" }); }, [ativo, aberto, id]);

  const escolher = (o) => { onChange(o.v); setTexto(o.v === OUTRA ? T.zona_outra : o.v); setAberto(false); };
  function teclas(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setAberto(true); setAtivo((a) => Math.min(opcoes.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter" && aberto) { e.preventDefault(); if (opcoes[ativo]) escolher(opcoes[ativo]); }
    else if (e.key === "Escape") setAberto(false);
  }

  let grupoAnt = null;
  return (
    <div ref={caixa} style={{ position: "relative" }}>
      <input id={id} className={`x-in${erro ? " x-erro" : ""}`} role="combobox" aria-expanded={aberto} aria-controls={`${id}-lista`} aria-autocomplete="list"
        aria-activedescendant={aberto && opcoes[ativo] ? `${id}-op-${ativo}` : undefined} autoComplete="off" placeholder={T.zona_ph} value={texto}
        onFocus={() => setAberto(true)} onKeyDown={teclas}
        onChange={(e) => { setTexto(e.target.value); setAberto(true); setAtivo(0); if (valor) onChange(""); }} />
      <span aria-hidden="true" style={{ position: "absolute", right: 14, top: 16, color: "var(--fraco)", pointerEvents: "none" }}>⌄</span>
      {aberto && (
        <ul id={`${id}-lista`} role="listbox" aria-label={T.concelho} className="x-zona-lista">
          {opcoes.map((o, i) => {
            const cab = o.grupo && o.grupo !== grupoAnt ? o.grupo : null;
            grupoAnt = o.grupo || grupoAnt;
            return [
              cab ? <li key={`g-${cab}`} role="presentation" className="x-zona-grupo">{cab}</li> : null,
              <li key={o.v} id={`${id}-op-${i}`} role="option" aria-selected={valor === o.v} className={`${i === ativo ? "ativo" : ""}${o.v === OUTRA ? " outra" : ""}`}
                onMouseEnter={() => setAtivo(i)} onMouseDown={(e) => { e.preventDefault(); escolher(o); }}>
                {o.v === OUTRA ? o.rotulo : o.v}
                {o.v !== OUTRA && o.concelho !== "Lisboa" && o.concelho !== o.v ? <span className="x-fraco"> · {o.concelho}</span> : null}
              </li>,
            ];
          })}
        </ul>
      )}
    </div>
  );
}
