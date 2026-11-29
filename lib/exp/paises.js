// Países para o telemóvel: Portugal primeiro, depois os mais prováveis, depois o resto por ordem alfabética.
// [ISO, nome PT, nome EN, indicativo, regra]  regra = { n: [min,max] dígitos nacionais, g: grupos para formatar, re: início válido }
const R = (min, max, g, re) => ({ n: [min, max], g, re });
const BASE = [
  ["PT", "Portugal", "Portugal", "351", R(9, 9, [3, 3, 3], /^[29]/)],
  ["ES", "Espanha", "Spain", "34", R(9, 9, [3, 3, 3], /^[6789]/)],
  ["FR", "França", "France", "33", R(9, 9, [1, 2, 2, 2, 2], /^[1-9]/)],
  ["GB", "Reino Unido", "United Kingdom", "44", R(10, 10, [4, 6], /^[1-9]/)],
  ["DE", "Alemanha", "Germany", "49", R(7, 12, [3, 4, 5], /^[1-9]/)],
  ["BR", "Brasil", "Brazil", "55", R(10, 11, [2, 5, 4], /^[1-9]/)],
];
const RESTO = [
  ["ZA", "África do Sul", "South Africa", "27"], ["AO", "Angola", "Angola", "244"], ["SA", "Arábia Saudita", "Saudi Arabia", "966"],
  ["AR", "Argentina", "Argentina", "54"], ["AU", "Austrália", "Australia", "61"], ["AT", "Áustria", "Austria", "43"],
  ["BE", "Bélgica", "Belgium", "32"], ["BG", "Bulgária", "Bulgaria", "359"], ["CV", "Cabo Verde", "Cape Verde", "238"],
  ["CA", "Canadá", "Canada", "1"], ["CL", "Chile", "Chile", "56"], ["CN", "China", "China", "86"], ["CY", "Chipre", "Cyprus", "357"],
  ["CO", "Colômbia", "Colombia", "57"], ["KR", "Coreia do Sul", "South Korea", "82"], ["HR", "Croácia", "Croatia", "385"],
  ["DK", "Dinamarca", "Denmark", "45"], ["AE", "Emirados Árabes Unidos", "United Arab Emirates", "971"], ["SK", "Eslováquia", "Slovakia", "421"],
  ["SI", "Eslovénia", "Slovenia", "386"], ["US", "Estados Unidos", "United States", "1"], ["EE", "Estónia", "Estonia", "372"],
  ["FI", "Finlândia", "Finland", "358"], ["GR", "Grécia", "Greece", "30"], ["GW", "Guiné-Bissau", "Guinea-Bissau", "245"],
  ["NL", "Países Baixos", "Netherlands", "31"], ["HU", "Hungria", "Hungary", "36"], ["IN", "Índia", "India", "91"],
  ["IE", "Irlanda", "Ireland", "353"], ["IS", "Islândia", "Iceland", "354"], ["IL", "Israel", "Israel", "972"], ["IT", "Itália", "Italy", "39"],
  ["JP", "Japão", "Japan", "81"], ["LV", "Letónia", "Latvia", "371"], ["LT", "Lituânia", "Lithuania", "370"], ["LU", "Luxemburgo", "Luxembourg", "352"],
  ["MT", "Malta", "Malta", "356"], ["MA", "Marrocos", "Morocco", "212"], ["MX", "México", "Mexico", "52"], ["MZ", "Moçambique", "Mozambique", "258"],
  ["NO", "Noruega", "Norway", "47"], ["NZ", "Nova Zelândia", "New Zealand", "64"], ["PE", "Peru", "Peru", "51"], ["PL", "Polónia", "Poland", "48"],
  ["CZ", "República Checa", "Czechia", "420"], ["RO", "Roménia", "Romania", "40"], ["ST", "São Tomé e Príncipe", "São Tomé and Príncipe", "239"],
  ["SE", "Suécia", "Sweden", "46"], ["CH", "Suíça", "Switzerland", "41"], ["TL", "Timor-Leste", "Timor-Leste", "670"], ["TR", "Turquia", "Turkey", "90"],
  ["UA", "Ucrânia", "Ukraine", "380"], ["UY", "Uruguai", "Uruguay", "598"], ["VE", "Venezuela", "Venezuela", "58"],
];
const GEN = R(6, 12, [3, 3, 3, 3], /^\d/);

export const PAISES = [...BASE, ...RESTO.sort((a, b) => a[1].localeCompare(b[1], "pt")).map((p) => [...p, GEN])].map(([iso, pt, en, cod, regra]) => ({ iso, pt, en, cod, regra }));

export const bandeira = (iso) => String.fromCodePoint(...[...iso].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

export function formatar(digitos, regra) {
  const out = [];
  let i = 0;
  for (const g of regra.g) { if (i >= digitos.length) break; out.push(digitos.slice(i, i + g)); i += g; }
  if (i < digitos.length) out.push(digitos.slice(i));
  return out.join(" ");
}

export function valido(digitos, regra) {
  return digitos.length >= regra.n[0] && digitos.length <= regra.n[1] && regra.re.test(digitos);
}

// "+351912345678" -> { pais, digitos }  (indicativo mais comprido que encaixa)
export function partir(e164) {
  const s = String(e164 || "").replace(/[^\d+]/g, "");
  if (!s.startsWith("+")) return { pais: PAISES[0], digitos: s.replace(/\D/g, "").replace(/^351/, "") };
  const d = s.slice(1);
  const p = [...PAISES].sort((a, b) => b.cod.length - a.cod.length).find((x) => d.startsWith(x.cod)) || PAISES[0];
  return { pais: p, digitos: d.slice(p.cod.length) };
}

// Validação no servidor: E.164 e, para Portugal, 9 dígitos a começar por 9 ou 2.
export function e164Ok(s) {
  if (!/^\+\d{8,15}$/.test(String(s || ""))) return false;
  const { pais, digitos } = partir(s);
  return valido(digitos, pais.regra);
}
