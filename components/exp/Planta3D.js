// Planta isométrica da casa (SVG, sem bibliotecas): as divisões acendem conforme quartos e casas de banho.
// Serve de "objeto do produto" no topo: o cliente vê a casa dele a montar-se enquanto responde.
const CORES = {
  sala: ["#fab60a", "#c98f05", "#a77604"],
  cozinha: ["#ff7a6b", "#d85a4c", "#b8473b"],
  quarto: ["#51c7f4", "#2b9fcc", "#1f7fa6"],
  banho: ["#4ac199", "#33a07c", "#278063"],
  varanda: ["#b9a6ff", "#8f7be0", "#7563c2"],
};

function caixa(x, y, w, h, alt, cor, chave, atraso) {
  // topo (losango) + lado esquerdo + lado direito
  const topo = `M${x},${y} L${x + w},${y + h} L${x},${y + 2 * h} L${x - w},${y + h} Z`;
  const esq = `M${x - w},${y + h} L${x},${y + 2 * h} L${x},${y + 2 * h + alt} L${x - w},${y + h + alt} Z`;
  const dir = `M${x + w},${y + h} L${x},${y + 2 * h} L${x},${y + 2 * h + alt} L${x + w},${y + h + alt} Z`;
  return (
    <g key={chave} style={{ animation: `xsobe .5s ${atraso}s both` }}>
      <path d={esq} fill={cor[1]} />
      <path d={dir} fill={cor[2]} />
      <path d={topo} fill={cor[0]} opacity=".95" />
      <path d={topo} fill="url(#brilho)" />
    </g>
  );
}

export default function Planta3D({ quartos = 1, banhos = 1, varanda = false, label }) {
  const divisoes = [["sala", 2], ["cozinha", 1]];
  for (let i = 0; i < Math.max(0, quartos); i++) divisoes.push(["quarto", 1]);
  for (let i = 0; i < banhos; i++) divisoes.push(["banho", 1]);
  if (varanda) divisoes.push(["varanda", 1]);
  // distribui em linhas de 3 células
  const cel = [];
  let c = 0, r = 0;
  for (const [tipo, n] of divisoes) {
    for (let k = 0; k < n; k++) {
      cel.push({ tipo, c, r });
      c++;
      if (c >= 3) { c = 0; r++; }
    }
  }
  const W = 54, H = 31, ALT = 18;
  const linhas = r + (c ? 1 : 0);
  const ox = 210 + (linhas - 3) * W * 0.5, oy = 60 - Math.max(0, linhas - 3) * H;
  const ordenadas = [...cel].sort((a, b) => a.r + a.c - (b.r + b.c));
  return (
    <svg viewBox="0 0 420 330" role="img" aria-label={label} style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <radialGradient id="chao" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#51c7f4" stopOpacity=".35" /><stop offset="1" stopColor="#51c7f4" stopOpacity="0" /></radialGradient>
        <linearGradient id="brilho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <style>{`@keyframes xsobe{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}`}</style>
      </defs>
      <ellipse cx="210" cy="215" rx="200" ry="90" fill="url(#chao)" />
      {/* laje */}
      {(() => {
        // laje em paralelogramo à medida da grelha (3 colunas x linhas), com margem
        const R = Math.max(1, linhas), m = 0.35, y0 = oy + 8;
        const P = (c, r) => [ox + (c - r) * W, y0 + (c + r) * H];
        const [tx, ty] = P(-m, -m), [rx, ry] = P(3 + m, -m), [bx, by] = P(3 + m, R + m), [lx, ly] = P(-m, R + m);
        const e = 12;
        return (
          <g>
            <path d={`M${lx},${ly} L${bx},${by} L${bx},${by + e} L${lx},${ly + e} Z`} fill="#0f2735" />
            <path d={`M${bx},${by} L${rx},${ry} L${rx},${ry + e} L${bx},${by + e} Z`} fill="#0b1e29" />
            <path d={`M${tx},${ty} L${rx},${ry} L${bx},${by} L${lx},${ly} Z`} fill="#18384a" stroke="#2f5568" />
          </g>
        );
      })()}
      {ordenadas.map((p, i) => caixa(ox + (p.c - p.r) * W, oy + 8 + (p.c + p.r) * H, W - 4, H - 2.3, ALT, CORES[p.tipo], `${p.tipo}-${p.c}-${p.r}-${quartos}-${banhos}`, i * 0.04))}
    </svg>
  );
}
