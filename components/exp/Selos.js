// Selo de legado: medalha dourada com louros, estrelas e fita, desenhada em SVG (sem imagens de banco).
// Vai à esquerda do formulário "O que precisa?" (por cima dele no telemóvel). "+30 anos" está A CONFIRMAR com a Mary:
// em 29/11/2026 não havia fonte nos docs (Documentos/MaryCleans) nem no site. Para tirar: MOSTRAR_LEGADO = false.
import { useId } from "react";

export const MOSTRAR_LEGADO = true;

const TXT = {
  pt: { topo: "LEGADO DE", num: "+30", anos: "ANOS", fita: "EM LIMPEZA", aria: "Legado de +30 anos em limpeza" },
  en: { topo: "A LEGACY OF", num: "30+", anos: "YEARS", fita: "IN CLEANING", aria: "A legacy of 30+ years in cleaning" },
};

function Louros({ lado }) {
  const folhas = [];
  for (let i = 0; i < 8; i++) {
    const a = ((lado < 0 ? 210 - i * 16 : -30 + i * 16) * Math.PI) / 180;
    const x = +(80 + 44 * Math.cos(a)).toFixed(2), y = +(80 + 44 * Math.sin(a)).toFixed(2);
    const rot = +((a * 180) / Math.PI + (lado < 0 ? 30 : 150)).toFixed(2);
    folhas.push(<ellipse key={i} cx={x} cy={y} rx="6.4" ry="2.7" transform={`rotate(${rot} ${x} ${y})`} />);
  }
  return <g fill="#b9892a">{folhas}</g>;
}

const Estrela = ({ x, y, r }) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(2)},${(y + rr * Math.sin(a)).toFixed(2)}`); }
  return <polygon points={p.join(" ")} fill="#a87814" />;
};

export default function SeloLegado({ lang = "pt", tamanho = 150, style }) {
  const id = useId().replace(/:/g, "");
  const t = TXT[lang] || TXT.pt;
  return (
    <svg className="x-selo" viewBox="0 0 160 190" width={tamanho} height={(tamanho * 190) / 160} role="img" aria-label={t.aria} style={style}>
      <defs>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdeaa6" /><stop offset=".5" stopColor="#e6bb4c" /><stop offset="1" stopColor="#b98317" /></linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff8e4" /><stop offset="1" stopColor="#fbeec8" /></linearGradient>
      </defs>
      {/* fitas */}
      <path d="M56 122 L40 182 L56 172 L66 186 L78 132z" fill="#c9962b" />
      <path d="M104 122 L120 182 L104 172 L94 186 L82 132z" fill="#b5821c" />
      {/* medalha */}
      <circle cx="80" cy="80" r="66" fill={`url(#o${id})`} />
      <circle cx="80" cy="80" r="66" fill="none" stroke="#fbe08a" strokeWidth="5" strokeDasharray="2.8 2.6" />
      <circle cx="80" cy="80" r="55" fill={`url(#b${id})`} stroke="#cf9f34" strokeWidth="2" />
      <circle cx="80" cy="80" r="51" fill="none" stroke="#e8c467" strokeWidth=".8" />
      <Louros lado={-1} />
      <Louros lado={1} />
      <Estrela x={68} y={42} r={3.4} /><Estrela x={80} y={38} r={4.4} /><Estrela x={92} y={42} r={3.4} />
      <g textAnchor="middle" fill="#6e4a00" style={{ fontFamily: "inherit" }}>
        <text x="80" y="63" fontSize="8.5" fontWeight="800" letterSpacing="1.6">{t.topo}</text>
        <text x="80" y="92" fontSize="30" fontWeight="800" letterSpacing="-1">{t.num}</text>
        <text x="80" y="107" fontSize="11" fontWeight="800" letterSpacing="2.5">{t.anos}</text>
      </g>
      {/* faixa por cima */}
      <path d="M24 120 h112 l-9 10 l9 10 h-112 l9 -10z" fill="#1b7099" />
      <text x="80" y="134" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="2" fill="#fff" style={{ fontFamily: "inherit" }}>{t.fita}</text>
    </svg>
  );
}
