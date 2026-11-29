import { orcamento, euro } from "../../lib/exp/calculo";

// Preço "a partir de" calculado pelo mesmo motor da marcação (T1: sala, cozinha, quarto, casa de banho, cama de casal).
const T1 = { salas: 1, cozinhas: 1, quartos: 1, banhos: 1, escadas: 0, camas: { casal: 1, solteiro: 0, sofa: 0 }, roupa: "fornecida", janelas: 0, portas: 0, vidros_modo: "ambos", varandas: 0, minutos: 0 };
export const precoDesdeT1 = () => euro(orcamento({ casa: T1 }).semIva, "pt");
