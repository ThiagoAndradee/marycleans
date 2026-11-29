// Utilitários das rotas /api/exp/* (só servidor).
import crypto from "crypto";

export const enviarJSON = (res, status, corpo) => { res.status(status).setHeader("Cache-Control", "no-store"); res.json(corpo); };
export const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(String(e || "").trim());
export const txt = (s, n) => String(s ?? "").trim().slice(0, n);

export function adminOk(req) {
  const s = process.env.MC_ADMIN_SECRET;
  const h = String(req.headers.authorization || "");
  if (!s || !h.startsWith("Bearer ")) return false;
  const a = Buffer.from(h.slice(7)), b = Buffer.from(s);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Calendário de reservas (iCal do Airbnb/Booking): só https e só anfitriões conhecidos.
const HOSTS = /(^|\.)(airbnb\.[a-z.]+|booking\.com|vrbo\.com|homeaway\.[a-z.]+|abritel\.fr|hostaway\.com|smoobu\.com|guesty\.com|lodgify\.com|avantio\.com|hostify\.com)$/i;
export function icalPermitido(u) {
  try {
    const x = new URL(u);
    if (process.env.NODE_ENV !== "production" && x.hostname === "localhost") return true;
    return x.protocol === "https:" && HOSTS.test(x.hostname);
  } catch { return false; }
}

// Lê os eventos (reservas) e devolve as saídas de hóspedes: dia da saída e, se houver, a hora/dia da próxima chegada.
export function saidasDoIcal(texto, hoje, max = 10) {
  const evs = [];
  const linhas = String(texto).replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  let e = null;
  for (const l of linhas) {
    if (l === "BEGIN:VEVENT") e = {};
    else if (l === "END:VEVENT") { if (e && e.ini && e.fim) evs.push(e); e = null; }
    else if (e) {
      const m = /^(DTSTART|DTEND)[^:]*:(\d{4})(\d{2})(\d{2})/.exec(l);
      if (m) e[m[1] === "DTSTART" ? "ini" : "fim"] = `${m[2]}-${m[3]}-${m[4]}`;
      if (/^SUMMARY:/.test(l)) e.resumo = l.slice(8);
    }
  }
  const reservas = evs.filter((x) => !/not available|blocked|indispon/i.test(x.resumo || "")).sort((a, b) => a.ini.localeCompare(b.ini));
  return reservas
    .filter((r) => r.fim >= hoje)
    .slice(0, max)
    .map((r) => ({ data: r.fim, proxima_chegada: (reservas.find((x) => x.ini >= r.fim) || {}).ini || null }));
}
