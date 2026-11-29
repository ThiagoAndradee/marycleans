import { euro, duracao } from "../../lib/exp/calculo";
import { t, dataLonga, linhaNome } from "../../lib/exp/textos";
import { PRECOS } from "../../lib/exp/calculo";

// Caixa do preço: linhas, IVA e total. Usada no orçamento e no acompanhamento.
export default function Resumo({ orc, lang, data, inicio, fim, extra }) {
  const T = t(lang);
  if (!orc) return null;
  const nome = (l) => linhaNome(l, lang, duracao);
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
      {orc.linhas.some((l) => l.k === "minimo") ? <p className="x-fraco" style={{ marginTop: 8 }}>{T.minimo_nota} {euro(PRECOS.minimo_visita, lang)} ({lang === "en" ? "before VAT" : "sem IVA"})</p> : null}
      <p className="x-fraco" style={{ marginTop: 8 }}>{T.preco_fechado}</p>
      {extra}
    </div>
  );
}
