// Vídeos curtos por grupo de páginas (HyperFrames + imagens do Higgsfield, 26/11/2026).
// Cada vídeo tem versão leve em MP4 (H.264) e WebM (AV1), até 1,5 MB, e um poster em WebP.
// Só entra no site o grupo que tem entrada aqui. Sem entrada, a página mostra só o poster ou nada.
// Regra do Thiago (29/11): mostrar o resultado (quarto pronto, cozinha, casa de banho), nunca pessoas a limpar
// nem uniforme.

const V = (nome) => ({
  mp4: `/media/video/${nome}-web.mp4`,
  webm: `/media/video/${nome}-web.webm`,
  poster: `/media/video/${nome}-poster.webp`,
});

// 29/11/2026: o Thiago pediu para tirar as imagens de equipa de uniforme ("não prometa uniforme").
// Todos os vídeos mostravam a equipa de uniforme, por isso saem do site até haver vídeos só do resultado.
export const VIDEOS = {};

export function videoDoGrupo(grupo) {
  return VIDEOS[grupo] || null;
}
