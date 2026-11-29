// Textos da experiência de reserva. PT-PT é o padrão; EN escrito em inglês (não tradução palavra a palavra).
// Regras: sem siglas nem jargão na tela, botões dizem a ação, erros dizem o que fazer.

const pt = {
  lang_outro: "EN", lang_outro_nome: "English",
  marca_sub: "Limpeza de alojamento local",
  // landing
  hero_etq: "Alojamento local em Lisboa, Cascais, Oeiras, Sintra e Amadora",
  hero_t1: "O hóspede sai.", hero_t2: "A casa fica pronta.",
  hero_sub: "Marque a limpeza entre hóspedes em dois minutos. Vê o preço na hora, escolhe o horário que cabe entre a saída e a chegada, e recebe as fotografias de cada divisão no fim.",
  prox_disp: "Próxima disponibilidade", prox_nenhuma: "Sem vagas nos próximos dias. Fale connosco.",
  hoje: "hoje", amanha: "amanhã",
  modo_t: "O que precisa?",
  modo_checkout: "Limpar quando o hóspede sai", modo_checkout_d: "Diga a hora de saída e, se souber, a de chegada do próximo hóspede.",
  modo_checkin: "Casa pronta para um check-in", modo_checkin_d: "Diga a hora de chegada. Marcamos antes disso.",
  data_saida: "Dia da saída", hora_saida: "O hóspede sai às", hora_chegada: "O próximo chega às", hora_chegada_opc: "O próximo chega às (opcional)",
  data_checkin: "Dia do check-in", hora_checkin: "Pronta até às",
  comecar: "Ver preço e horários",
  // passos
  passo: "Passo", de: "de",
  p_casa: "A casa", p_roupa: "Roupa de cama", p_quando: "Quando", p_dados: "Os seus dados",
  quartos: "Quartos", quartos_0: "Estúdio (T0)", banhos: "Casas de banho", m2: "Área (opcional)", m2_ph: "ex.: 70",
  camas_t: "Camas para fazer", cama_casal: "Casal", cama_solteiro: "Solteiro", cama_sofa: "Sofá-cama",
  roupa_t: "Roupa de cama e toalhas",
  roupa_fornecida: "Trocamos com a roupa do alojamento", roupa_fornecida_d: "Deixamos a roupa usada no sítio que indicar. Incluído.",
  roupa_lavandaria: "Lavandaria parceira", roupa_lavandaria_d: "Levamos a roupa usada e trazemos lavada e passada. Por jogo.",
  roupa_nenhuma: "Sem troca de roupa", roupa_nenhuma_d: "Só limpeza.",
  extras_t: "Também quer", extra_janelas: "Vidros por dentro e por fora", extra_varanda: "Varanda ou terraço",
  incluido_t: "Está sempre incluído",
  incluido: ["Limpeza de todas as divisões, cozinha e casas de banho", "Reposição dos consumíveis do alojamento", "Fotografias de cada divisão no fim", "Produtos e equipamento"],
  concelho: "Concelho",
  tempo_t: "Tempo na casa", tempo_calc: "Calculado pelo tamanho da casa. Pode dar mais tempo se a casa precisar.", tempo_menos: "Menos tempo", tempo_mais: "Mais tempo",
  tempo_aviso: "Abaixo da nossa estimativa. Se não der para acabar, avisamos antes de sair.",
  calendario_t: "Escolha o dia", horario_t: "Hora de início", sem_horarios: "Sem horários neste dia dentro da janela entre hóspedes. Escolha outro dia.",
  janela_info: "Só mostramos horários que acabam antes da chegada do próximo hóspede.",
  fim_previsto: "acaba por volta das",
  // dados
  nome: "Nome", email: "E-mail", telefone: "Telemóvel", empresa: "Empresa (opcional)", nif: "NIF para a fatura (opcional)",
  aloj_nome: "Nome do alojamento (opcional)", aloj_nome_ph: "ex.: Alfama 2B", morada: "Morada do alojamento", morada_ph: "Rua, número, andar, código postal",
  acesso_t: "Como entramos?", acesso_codigo: "Fechadura com código", acesso_caixa: "Caixa de chaves", acesso_mao: "Entrega de chaves em mão", acesso_depois: "Digo mais tarde",
  acesso_det: "Código, onde está a caixa ou com quem falamos", acesso_det_ph: "Só a equipa que vai à casa vê isto.",
  obs: "Alguma coisa que devamos saber? (opcional)", obs_ph: "ex.: o aspirador está no armário da entrada",
  gestor: "Faço a gestão de vários alojamentos", gestor_d: "Fica com uma área para ver todos os pedidos e repetir com um clique.",
  pagamento_t: "Pagamento", pag_depois: "Transferência depois da limpeza", pag_depois_d: "Enviamos a fatura com o IBAN quando a casa estiver pronta.",
  pag_online: "MB WAY ou cartão agora", pag_online_d: "Pagamento seguro. Fica tudo confirmado na hora.", pag_breve: "Em breve",
  aceite: "Li e aceito a política de privacidade.",
  reservar: "Marcar limpeza", reservando: "A marcar...", pagar_marcar: "Pagar e marcar",
  // resumo
  resumo_t: "O seu orçamento", resumo_sem_iva: "Sem IVA", resumo_iva: "IVA", resumo_total: "Total",
  l_limpeza: "Limpeza", l_urgencia_hoje: "Marcação para hoje", l_urgencia_amanha: "Marcação para amanhã", l_lavandaria: "Lavandaria", l_deslocacao: "Deslocação fora da zona",
  jogos: "jogos", na_casa: "na casa", preco_fechado: "Preço fechado. Não muda no dia.",
  // erros
  err_campos: "Faltam alguns dados. Veja os campos assinalados.", err_horario: "Esse horário acabou de ficar ocupado. Escolha outro.",
  err_rede: "Não conseguimos marcar agora. Tente de novo ou fale connosco no WhatsApp.", err_aceite: "Falta aceitar a política de privacidade.",
  continuar: "Continuar", voltar: "Voltar",
  outros_t: "Outros serviços", outros_d: "Limpeza para venda ou arrendamento, entrega de chaves e pós-obra. Fazemos, com orçamento à medida.", outros_cta: "Pedir orçamento",
  como_t: "Como funciona", como: [["Marque", "Preço e horário na hora, sem esperar por orçamento."], ["Nós confirmamos", "A confirmação chega por e-mail dentro do prazo indicado."], ["Recebe as fotografias", "Cada divisão fotografada quando a casa fica pronta."]],
  video_t: "Veja como funciona", video_breve: "Vídeo em produção",
  // obrigado
  ob_t: "Limpeza marcada", ob_sub: "Obrigado por reservar com a Mary Cleans.", ob_conf: "Confirmamos até", ob_prox_t: "Próximos passos",
  ob_prox: ["Recebe a confirmação por e-mail até à hora indicada.", "Na véspera enviamos um lembrete. Se ainda faltar, pedimos o acesso à casa.", "No fim, recebe as fotografias de cada divisão na página do pedido."],
  ob_acomp: "Acompanhar o pedido", ob_area: "A minha área de cliente", ob_cal: "Adicionar ao calendário", ob_mail: "Enviámos um e-mail para",
  // acompanhamento
  ac_t: "Pedido", e_recebido: "Recebido", e_confirmado: "Confirmado", e_agendado: "Equipa marcada", e_feito: "Casa pronta", e_cancelado: "Cancelado",
  ac_quando: "Quando", ac_onde: "Onde", ac_casa: "A casa", ac_preco: "Preço", ac_pag: "Pagamento", pag_pendente: "Por pagar", pag_pago: "Pago",
  ac_acesso_t: "Como entramos na casa?", ac_acesso_d: "Ainda não nos disse como entrar. Pode deixar aqui; só a equipa que vai à casa vê.", ac_acesso_ok: "Acesso recebido. Obrigado.", ac_acesso_btn: "Guardar acesso",
  ac_fotos_t: "Fotografias da casa pronta", ac_fotos_vazio: "As fotografias aparecem aqui quando a limpeza acabar.",
  ac_aval_t: "Como correu?", ac_aval_d: "A sua nota ajuda-nos a manter o mesmo nível em todas as casas.", ac_aval_btn: "Enviar avaliação", ac_aval_obrigado: "Obrigado pela avaliação.", ac_aval_google: "Deixar também no Google",
  ac_repetir: "Marcar a próxima limpeza desta casa", ac_ajuda: "Precisa de mudar alguma coisa?", ac_whatsapp: "Falar no WhatsApp",
  ac_invalido: "Não encontrámos este pedido. Confirme o link do e-mail.", ac_msg: "Mensagem da Mary Cleans",
  // cliente
  cl_t: "Os seus alojamentos", cl_sub: "Todos os pedidos num só sítio. Repita a última limpeza de uma casa com um clique.",
  cl_repetir: "Repetir", cl_repetir_d: "Mesma casa, mesmas opções. Só escolhe o dia.", cl_nova: "Nova limpeza", cl_pedidos: "Pedidos",
  cl_ical_t: "Ligar o calendário de reservas", cl_ical_d: "Cole o link de exportação do calendário (Airbnb, Booking). Mostramos as próximas saídas de hóspedes para marcar de uma vez.",
  cl_ical_btn: "Ler saídas", cl_ical_saidas: "Próximas saídas de hóspedes", cl_marcar: "Marcar", cl_ical_erro: "Não conseguimos ler este calendário. Confirme o link.",
  cl_invalido: "Este link não é válido. Use o link do último e-mail.",
  dias_semana: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
  meses: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
};

const en = {
  lang_outro: "PT", lang_outro_nome: "Português",
  marca_sub: "Short-let cleaning",
  hero_etq: "Short-let homes in Lisbon, Cascais, Oeiras, Sintra and Amadora",
  hero_t1: "Your guest checks out.", hero_t2: "The home is ready.",
  hero_sub: "Book the turnover clean in two minutes. See the price straight away, pick a time that fits between check-out and check-in, and get photos of every room when we finish.",
  prox_disp: "Next available", prox_nenhuma: "No free slots in the next few days. Get in touch.",
  hoje: "today", amanha: "tomorrow",
  modo_t: "What do you need?",
  modo_checkout: "Clean after check-out", modo_checkout_d: "Tell us when the guest leaves and, if you know, when the next one arrives.",
  modo_checkin: "Ready for a check-in", modo_checkin_d: "Tell us the arrival time. We finish before that.",
  data_saida: "Check-out day", hora_saida: "Guest leaves at", hora_chegada: "Next guest arrives at", hora_chegada_opc: "Next guest arrives at (optional)",
  data_checkin: "Check-in day", hora_checkin: "Ready by",
  comecar: "See price and times",
  passo: "Step", de: "of",
  p_casa: "The home", p_roupa: "Bed linen", p_quando: "When", p_dados: "Your details",
  quartos: "Bedrooms", quartos_0: "Studio", banhos: "Bathrooms", m2: "Size in m² (optional)", m2_ph: "e.g. 70",
  camas_t: "Beds to make", cama_casal: "Double", cama_solteiro: "Single", cama_sofa: "Sofa bed",
  roupa_t: "Bed linen and towels",
  roupa_fornecida: "We change it with your linen", roupa_fornecida_d: "Used linen goes where you tell us. Included.",
  roupa_lavandaria: "Partner laundry", roupa_lavandaria_d: "We take the used linen and bring it back washed and ironed. Per set.",
  roupa_nenhuma: "No linen change", roupa_nenhuma_d: "Cleaning only.",
  extras_t: "Add", extra_janelas: "Windows inside and out", extra_varanda: "Balcony or terrace",
  incluido_t: "Always included",
  incluido: ["Every room, kitchen and bathrooms", "Restocking the supplies you keep at the home", "Photos of every room when we finish", "Cleaning products and equipment"],
  concelho: "Area",
  tempo_t: "Time at the home", tempo_calc: "Worked out from the size of the home. Add time if it needs more.", tempo_menos: "Less time", tempo_mais: "More time",
  tempo_aviso: "That is below our estimate. If we can't finish, we'll tell you before we leave.",
  calendario_t: "Pick a day", horario_t: "Start time", sem_horarios: "No times on this day within the gap between guests. Pick another day.",
  janela_info: "We only show times that finish before the next guest arrives.",
  fim_previsto: "done around",
  nome: "Name", email: "Email", telefone: "Mobile", empresa: "Company (optional)", nif: "Tax number for the invoice (optional)",
  aloj_nome: "Property name (optional)", aloj_nome_ph: "e.g. Alfama 2B", morada: "Property address", morada_ph: "Street, number, floor, postcode",
  acesso_t: "How do we get in?", acesso_codigo: "Keypad lock", acesso_caixa: "Key box", acesso_mao: "Keys handed over", acesso_depois: "I'll tell you later",
  acesso_det: "Code, where the key box is, or who to call", acesso_det_ph: "Only the team going to the home sees this.",
  obs: "Anything we should know? (optional)", obs_ph: "e.g. the vacuum is in the hall cupboard",
  gestor: "I manage several properties", gestor_d: "You get a page with all your bookings, and you can repeat one in a click.",
  pagamento_t: "Payment", pag_depois: "Bank transfer after the clean", pag_depois_d: "We send the invoice with our bank details once the home is ready.",
  pag_online: "MB WAY or card now", pag_online_d: "Secure payment. Everything is confirmed straight away.", pag_breve: "Coming soon",
  aceite: "I have read and accept the privacy policy.",
  reservar: "Book cleaning", reservando: "Booking...", pagar_marcar: "Pay and book",
  resumo_t: "Your quote", resumo_sem_iva: "Before VAT", resumo_iva: "VAT", resumo_total: "Total",
  l_limpeza: "Cleaning", l_urgencia_hoje: "Same-day booking", l_urgencia_amanha: "Next-day booking", l_lavandaria: "Laundry", l_deslocacao: "Travel outside our area",
  jogos: "sets", na_casa: "at the home", preco_fechado: "Fixed price. It won't change on the day.",
  err_campos: "Some details are missing. Check the highlighted fields.", err_horario: "That time was just taken. Pick another one.",
  err_rede: "We couldn't book right now. Try again or message us on WhatsApp.", err_aceite: "Please accept the privacy policy.",
  continuar: "Continue", voltar: "Back",
  outros_t: "Other services", outros_d: "Cleaning before a sale or a new tenant, key handover and after building work. We quote each one.", outros_cta: "Ask for a quote",
  como_t: "How it works", como: [["Book", "Price and time straight away, no waiting for a quote."], ["We confirm", "The confirmation arrives by email within the time shown."], ["Get the photos", "Every room photographed when the home is ready."]],
  video_t: "See how it works", video_breve: "Video coming soon",
  ob_t: "Cleaning booked", ob_sub: "Thank you for booking with Mary Cleans.", ob_conf: "We confirm by", ob_prox_t: "What happens next",
  ob_prox: ["You get the confirmation by email by the time shown.", "The day before, we send a reminder. If we still need it, we ask how to get in.", "When we finish, the photos of every room are on your booking page."],
  ob_acomp: "Track your booking", ob_area: "My client page", ob_cal: "Add to calendar", ob_mail: "We sent an email to",
  ac_t: "Booking", e_recebido: "Received", e_confirmado: "Confirmed", e_agendado: "Team booked", e_feito: "Home ready", e_cancelado: "Cancelled",
  ac_quando: "When", ac_onde: "Where", ac_casa: "The home", ac_preco: "Price", ac_pag: "Payment", pag_pendente: "Not paid yet", pag_pago: "Paid",
  ac_acesso_t: "How do we get in?", ac_acesso_d: "You haven't told us how to get in yet. Leave it here; only the team going to the home sees it.", ac_acesso_ok: "Access details received. Thank you.", ac_acesso_btn: "Save access details",
  ac_fotos_t: "Photos of the finished home", ac_fotos_vazio: "The photos show up here when the clean is done.",
  ac_aval_t: "How did it go?", ac_aval_d: "Your rating helps us keep the same standard in every home.", ac_aval_btn: "Send rating", ac_aval_obrigado: "Thank you for your rating.", ac_aval_google: "Leave it on Google too",
  ac_repetir: "Book the next clean for this home", ac_ajuda: "Need to change something?", ac_whatsapp: "Message us on WhatsApp",
  ac_invalido: "We couldn't find this booking. Check the link in your email.", ac_msg: "Message from Mary Cleans",
  cl_t: "Your properties", cl_sub: "All your bookings in one place. Repeat a home's last clean in one click.",
  cl_repetir: "Repeat", cl_repetir_d: "Same home, same options. Just pick the day.", cl_nova: "New cleaning", cl_pedidos: "Bookings",
  cl_ical_t: "Connect your booking calendar", cl_ical_d: "Paste the calendar export link (Airbnb, Booking). We list the next check-outs so you can book them in one go.",
  cl_ical_btn: "Read check-outs", cl_ical_saidas: "Next check-outs", cl_marcar: "Book", cl_ical_erro: "We couldn't read this calendar. Check the link.",
  cl_invalido: "This link isn't valid. Use the link in your latest email.",
  dias_semana: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  meses: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

export const TEXTOS = { pt, en };
export const t = (lang) => (lang === "en" ? en : pt);

export function dataLonga(iso, lang = "pt") {
  if (!iso) return "";
  const T = t(lang);
  const d = new Date(iso.slice(0, 10) + "T12:00:00Z");
  const dia = T.dias_semana[d.getUTCDay()];
  return lang === "en" ? `${dia} ${d.getUTCDate()} ${T.meses[d.getUTCMonth()]}` : `${dia}, ${d.getUTCDate()} de ${T.meses[d.getUTCMonth()]}`;
}

// "1 quarto" / "2 quartos", "1 casa de banho" / "2 casas de banho" (e em inglês).
export function nQuartos(n, lang = "pt") {
  if (n === 0) return t(lang).quartos_0;
  return lang === "en" ? `${n} bedroom${n === 1 ? "" : "s"}` : `${n} quarto${n === 1 ? "" : "s"}`;
}
export function nBanhos(n, lang = "pt") {
  return lang === "en" ? `${n} bathroom${n === 1 ? "" : "s"}` : `${n} casa${n === 1 ? "" : "s"} de banho`;
}
