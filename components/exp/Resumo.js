import { euro, duracao } from "../../lib/exp/calculo";
import { t, dataLonga } from "../../lib/exp/textos";

// Caixa do preço: linhas, IVA e total. Usada no orçamento e no acompanhamento.
export default function Resumo({ orc, lang, data, inicio, fim, extra }) {
  const T = t(lang);
  if (!orc) return null;
  const nome = (l) => (l.k === "limpeza" ? `${T.l_limpeza} · ${duracao(l.min)} ${T.na_casa}` : l.k === "lavandaria" ? `${T.l_lavandaria} · ${l.n} ${T.jogos}` : T[`l_${l.k}`] || l.k);
  return (
    <div aria-live="polite">
      {data ? (
        <p style={{ fontWeight: 700, marginBottom: 8 }}>
          {dataLonga(data, lang)}{inicio ? ` · ${inicio}${fim ? `–${fim}` : ""}` : ""}
        </p>
      ) : null}
      {orc.linhas.map((l) => (
        <div className="x-linha" key={l.k}><span>{nome(l)}</span><b>{euro(l.v, lang)}</b></div>
      ))}
      <div className="x-linha"><span>{T.resumo_sem_iva}</span><b>{euro(orc.semIva ?? orc.sem_iva, lang)}</b></div>
      <div className="x-linha"><span>{T.resumo_iva} 23%</span><b>{euro(orc.iva, lang)}</b></div>
      <div className="x-total"><span style={{ fontWeight: 700 }}>{T.resumo_total}</span><b>{euro(orc.total, lang)}</b></div>
      <p className="x-fraco" style={{ marginTop: 8 }}>{T.preco_fechado}</p>
      {extra}
    </div>
  );
}
