// GET /api/exp/disponibilidade?dur=75&de=2026-12-01&dias=21&jde=11:00&jate=15:00
// Horários livres por dia (já sem os ocupados), dentro da janela entre hóspedes, e a próxima disponibilidade.
import { horariosDoDia, proximaDisponibilidade, agoraLisboa, somarDias, paraMin } from "../../../lib/exp/calculo";
import { ocupados, disponibilidade } from "../../../lib/exp/pedidos";
import { enviarJSON } from "../../../lib/exp/api";
import { online } from "../../../lib/exp/pagamento";
import { cortarSeExcedeu } from "../../../lib/exp/seguranca";

export default async function handler(req, res) {
  if (await cortarSeExcedeu(req, res, "leitura", "disponibilidade")) return;
  const q = req.query;
  const disp = await disponibilidade();
  const ocup = await ocupados();
  const agora = agoraLisboa();
  const dur = Math.max(30, Math.min(900, parseInt(q.dur, 10) || 60));
  const de = /^\d{4}-\d{2}-\d{2}$/.test(q.de || "") && q.de >= agora.data ? q.de : agora.data;
  const n = Math.max(1, Math.min(45, parseInt(q.dias, 10) || disp.dias_visiveis || 21));
  const janela = { de: paraMin(q.jde), ate: paraMin(q.jate) };
  // A janela só vale para o dia pedido (o dia da saída). Os outros dias mostram o horário normal.
  const dias = [];
  for (let i = 0; i < n; i++) {
    const data = somarDias(de, i);
    const j = q.jdia === data ? janela : {};
    dias.push({ data, horarios: horariosDoDia(data, { disp, ocupados: ocup, dur, janela: j, agora }) });
  }
  enviarJSON(res, 200, { online: online(), hoje: agora.data, proxima: proximaDisponibilidade({ disp, ocupados: ocup, dur: 60, agora }), dias });
}
