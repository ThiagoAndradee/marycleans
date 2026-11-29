// Espaço para vídeo vertical. Quando o vídeo existir, basta pôr o caminho em VIDEOS (public/media/video/...).
// Roteiros: Documentos/MaryCleans/produto/2026-11-29_experiencia/roteiros.md
export const VIDEOS = {
  hero: { pt: null, en: null, poster: null },
  obrigado: { pt: null, en: null, poster: null },
};

export default function VideoSlot({ qual, lang, titulo, breve, passos }) {
  const v = VIDEOS[qual] || {};
  const src = v[lang] || v.pt;
  return (
    <div className="x-video">
      {src ? (
        <video src={src} poster={v.poster || undefined} controls playsInline preload="metadata" aria-label={titulo} />
      ) : (
        <div style={{ textAlign: "center", padding: 24 }}>
          <div className="x-play" style={{ margin: "0 auto" }} aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
          </div>
          <p style={{ fontWeight: 800, marginTop: 16, fontSize: 18 }}>{titulo}</p>
          {passos ? (
            <ol style={{ textAlign: "left", margin: "16px auto 0", maxWidth: 260, color: "var(--sub)", lineHeight: 1.5, paddingLeft: 18, listStyle: "decimal" }}>
              {passos.map((p) => <li key={p} style={{ marginBottom: 6 }}>{p}</li>)}
            </ol>
          ) : null}
          <span className="x-chip a" style={{ marginTop: 16 }}>{breve}</span>
        </div>
      )}
    </div>
  );
}
