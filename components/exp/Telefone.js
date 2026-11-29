// Telemóvel com seletor de país (bandeira + indicativo). Portugal por defeito. Guarda em E.164 (+351912345678).
// Lista com busca: popover no desktop, folha de baixo no telemóvel. Teclado: setas, Enter, Esc.
import { useEffect, useMemo, useRef, useState } from "react";
import { PAISES, bandeira, formatar, valido, partir } from "../../lib/exp/paises";

const tirarAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Telefone({ valor, onChange, lang = "pt", erro, id = "f-telefone", rotulo }) {
  const ini = useMemo(() => partir(valor), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [pais, setPais] = useState(ini.pais);
  const [dig, setDig] = useState(ini.digitos);
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [ativo, setAtivo] = useState(0);
  const caixa = useRef(null), buscaRef = useRef(null), botao = useRef(null);

  // valor vindo de fora (repetir pedido)
  useEffect(() => {
    const p = partir(valor);
    if (valor && `+${pais.cod}${dig}` !== valor) { setPais(p.pais); setDig(p.digitos); }
  }, [valor]); // eslint-disable-line react-hooks/exhaustive-deps

  const lista = useMemo(() => {
    const q = tirarAcentos(busca.trim().replace(/^\+/, ""));
    if (!q) return PAISES;
    return PAISES.filter((p) => tirarAcentos(p.pt).includes(q) || tirarAcentos(p.en).includes(q) || p.cod.startsWith(q) || p.iso.toLowerCase() === q);
  }, [busca]);

  useEffect(() => { if (aberto) { setTimeout(() => buscaRef.current && buscaRef.current.focus(), 20); setAtivo(0); } }, [aberto]);
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => { if (caixa.current && !caixa.current.contains(e.target)) setAberto(false); };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  const emitir = (p, d) => onChange(d ? `+${p.cod}${d}` : "");
  const escolher = (p) => { setPais(p); setAberto(false); setBusca(""); emitir(p, dig); setTimeout(() => botao.current && botao.current.focus(), 10); };
  const nome = (p) => (lang === "en" ? p.en : p.pt);
  const ok = valido(dig, pais.regra);

  function teclas(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setAtivo((a) => Math.min(lista.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (lista[ativo]) escolher(lista[ativo]); }
    else if (e.key === "Escape") { setAberto(false); botao.current && botao.current.focus(); }
  }
  useEffect(() => { const el = document.getElementById(`${id}-op-${ativo}`); if (el) el.scrollIntoView({ block: "nearest" }); }, [ativo, id]);

  return (
    <div ref={caixa} className="x-tel" data-erro={erro ? "1" : undefined}>
      <button ref={botao} type="button" className="x-tel-pais" aria-haspopup="listbox" aria-expanded={aberto} aria-label={`${lang === "en" ? "Country code" : "Indicativo do país"}: ${nome(pais)} +${pais.cod}`} onClick={() => setAberto(!aberto)}>
        <span aria-hidden="true" style={{ fontSize: 20 }}>{bandeira(pais.iso)}</span>
        <span>+{pais.cod}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
      </button>
      <input id={id} type="tel" inputMode="numeric" autoComplete="tel-national" className="x-tel-num" placeholder={formatar("9".padEnd(pais.regra.n[0], "x").replace(/x/g, "x"), pais.regra).replace(/^9/, pais.iso === "PT" ? "9" : "x")}
        value={formatar(dig, pais.regra)} aria-invalid={erro || undefined} aria-label={rotulo}
        onChange={(e) => { let d = e.target.value.replace(/\D/g, ""); if (d.startsWith(pais.cod) && d.length > pais.regra.n[1]) d = d.slice(pais.cod.length); d = d.slice(0, pais.regra.n[1]); setDig(d); emitir(pais, d); }} />
      {dig && ok ? <span className="x-tel-ok" aria-hidden="true">✓</span> : null}
      {aberto && (
        <>
          <div className="x-tel-fundo" onClick={() => setAberto(false)} aria-hidden="true" />
          <div className="x-tel-lista" role="dialog" aria-label={lang === "en" ? "Choose country" : "Escolher país"}>
            <span className="x-tel-pega" aria-hidden="true" />
            <input ref={buscaRef} className="x-in" placeholder={lang === "en" ? "Search country or code" : "Procurar país ou indicativo"} value={busca}
              onChange={(e) => { setBusca(e.target.value); setAtivo(0); }} onKeyDown={teclas}
              role="combobox" aria-expanded="true" aria-controls={`${id}-lista`} aria-activedescendant={lista[ativo] ? `${id}-op-${ativo}` : undefined} />
            <ul id={`${id}-lista`} role="listbox" aria-label={lang === "en" ? "Countries" : "Países"}>
              {lista.map((p, i) => (
                <li key={p.iso} id={`${id}-op-${i}`} role="option" aria-selected={p.iso === pais.iso} className={i === ativo ? "ativo" : ""}
                  onMouseEnter={() => setAtivo(i)} onClick={() => escolher(p)}>
                  <span aria-hidden="true" style={{ fontSize: 20 }}>{bandeira(p.iso)}</span>
                  <span style={{ flex: 1 }}>{nome(p)}</span>
                  <span className="x-fraco">+{p.cod}</span>
                </li>
              ))}
              {!lista.length ? <li className="x-fraco" style={{ cursor: "default" }}>{lang === "en" ? "No country found." : "Nenhum país encontrado."}</li> : null}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
