// Textos da experiência de reserva. PT-PT é o padrão; EN escrito em inglês (não tradução palavra a palavra).
// Regras: sem siglas nem jargão na tela, botões dizem a ação, erros dizem o que fazer.

const pt = {
  lang_outro: "EN", lang_outro_nome: "English",
  marca_sub: "Apartamentos, casas e hostels",
  // landing
  hero_etq: "Limpeza de alojamento local", cote: "Cote aqui", fundadora: "Fundadora", fundadora_aria: "Perfil de LinkedIn da Mary Andrade, abre noutra aba", hero_area: "Lisboa e Margem Sul, até Azeitão",
  hero_t1: "Reserve a sua limpeza online.", hero_t2: "Simples.",
  hero_sub: "Faça a sua cotação e reserve já uma limpeza única ou recorrente com os profissionais da Clean My Hostel by Mary. Somos especialistas em limpeza de alojamentos locais, hotéis e hostels. A nossa rede de profissionais treinados traz a experiência do setor para garantir que as suas reservas nunca parem.",
  prox_disp: "Próxima disponibilidade", prox_disp_curto: "Próx. disponível", prox_nenhuma: "Sem vagas nos próximos dias. Fale connosco.",
  hoje: "hoje", amanha: "amanhã",
  modo_t: "O que precisa?",
  modo_checkout: "Limpar quando o hóspede sai", modo_checkout_d: "Diga a hora de saída e, se souber, a de chegada do próximo hóspede.",
  modo_checkin: "Casa pronta para um check-in", modo_checkin_d: "Diga a hora de chegada. Marcamos antes disso.",
  data_saida: "Dia da saída", hora_saida: "O hóspede sai às", hora_chegada: "O próximo chega às", hora_chegada_opc: "O próximo chega às (opcional)",
  data_checkin: "Dia do check-in", hora_checkin: "Pronta até às",
  comecar: "Ver preço e horários",
  // passos
  passo: "Passo", de: "de",
  p_casa: "O que limpamos", p_roupa: "Roupa de cama", p_quando: "Quando", p_dados: "Os seus dados",
  salas: "Salas", cozinhas: "Cozinhas", quartos: "Quartos", quartos_0: "Estúdio", banhos: "Casas de banho", cada_un: "cada", ajuda_quartos: "Sem as camas, que vêm abaixo", zonas: "Sala e cozinha", zonas_d: "As zonas comuns da casa. Desligue se for só escadas ou divisões soltas.", escadas: "Escadas (andares)", escadas_d: "Degraus, patamar e corrimão", err_vazio: "Escolha pelo menos uma coisa para limpar.", m2: "Área (opcional)", m2_ph: "ex.: 70",
  camas_t: "Camas para fazer", cama_casal: "Casal", cama_solteiro: "Solteiro", cama_sofa: "Sofá-cama",
  roupa_t: "Roupa de cama e toalhas",
  roupa_fornecida: "Trocamos com a roupa do alojamento", roupa_fornecida_d: "Deixamos a roupa usada no sítio que indicar. Incluído.",
  roupa_lavandaria: "Lavandaria parceira", roupa_lavandaria_d: "Levamos a roupa usada e trazemos lavada e passada. Por jogo.",
  roupa_nenhuma: "Sem troca de roupa", roupa_nenhuma_d: "Só limpeza.",
  extras_t: "Também quer", extra_janelas: "Janelas", extra_portas: "Portas de varanda e vidros grandes", extra_varanda: "Varandas ou terraços", vidros_dentro: "Só por dentro", vidros_ambos: "Por dentro e por fora", vidros_t: "Vidros", jogos_t: "Jogos de roupa para a lavandaria", cada: "cada",
  incluido_t: "Está sempre incluído", nao_incluido_t: "Não incluído", nao_incluido: ["Interior de armários"], nao_incluido_lav: "Lavagem da roupa de cama",
  incluido: ["Limpeza de todas as divisões, cozinha e casas de banho", "Reposição dos consumíveis do alojamento", "Fotografias de cada divisão no fim", "Produtos e equipamento"],
  concelho: "Zona ou bairro", zona_ph: "Escreva o bairro, ex.: Arroios, Almada", zona_lisboa: "Lisboa", zona_ms: "Margem Sul", zona_outra: "Outra zona: pedir orçamento", zona_outra_d: "Por agora só marcamos online em Lisboa e na Margem Sul. Noutras zonas, peça orçamento e respondemos.", zona_nada: "Nenhum bairro com esse nome.", err_zona: "Escolha a zona ou o bairro.", deslocacao_incl: "Deslocação incluída",
  tempo_t: "Tempo de limpeza", tempo_calc: "Calculado pelo que há para limpar. Pode dar mais tempo se precisar.", tempo_menos: "Menos tempo", tempo_mais: "Mais tempo",
  tempo_aviso: "Abaixo da nossa estimativa. Se não der para acabar, avisamos antes de sair.",
  calendario_t: "Escolha o dia", horario_t: "Hora de início", sem_horarios: "Sem horários neste dia dentro da janela entre hóspedes. Escolha outro dia.",
  janela_info: "Só mostramos horários que acabam antes da chegada do próximo hóspede.",
  fim_previsto: "acaba por volta das",
  // dados
  nome: "Nome", email: "E-mail (opcional se der o telemóvel)", telefone: "Telemóvel", empresa: "Empresa (opcional)", nif: "NIF para a fatura (opcional)",
  aloj_nome: "Nome do alojamento (opcional)", aloj_nome_ph: "ex.: Alfama 2B", morada: "Morada", morada_ph: "Rua, número, andar, código postal",
  acesso_t: "Como entramos?", acesso_codigo: "Fechadura com código", acesso_caixa: "Caixa de chaves", acesso_mao: "Entrega de chaves em mão", acesso_depois: "Digo mais tarde",
  acesso_det: "Código, onde está a caixa ou com quem falamos", acesso_det_ph: "Só a equipa que vai à casa vê isto.",
  obs: "Alguma coisa que devamos saber? (opcional)", obs_ph: "ex.: o aspirador está no armário da entrada",
  gestor: "Faço a gestão de vários alojamentos", gestor_d: "Fica com uma área para ver todos os pedidos e repetir com um clique.",
  pagamento_t: "Pagamento", pag_depois: "Transferência depois da limpeza", pag_depois_d: "Enviamos a fatura com o IBAN quando a casa estiver pronta.",
  pag_online: "MB WAY ou cartão agora", pag_online_d: "Pagamento seguro. Fica tudo confirmado na hora.", pag_breve: "Em breve",
  aceite: "Li e aceito a política de privacidade.",
  reservar: "Reservar agora", reservando: "A marcar...", pagar_marcar: "Pagar e marcar",
  // resumo
  resumo_t: "O seu orçamento", resumo_sem_iva: "Sem IVA", resumo_iva: "IVA", resumo_total: "Total",
  l_limpeza: "Limpeza", l_urgencia_hoje: "Marcação para hoje", l_urgencia_amanha: "Marcação para amanhã", l_lavandaria: "Lavandaria", l_deslocacao: "Deslocação", l_minimo: "Acerto ao valor mínimo por visita",
  jogos: "jogos", na_casa: "no local", minimo_nota: "Valor mínimo por visita:", preco_fechado: "Preço fechado. Não muda no dia.",
  // erros
  err_campos: "Faltam alguns dados. Veja os campos assinalados.", err_horario: "Esse horário acabou de ficar ocupado. Escolha outro.",
  err_rede: "Não conseguimos marcar agora. Tente de novo ou fale connosco no WhatsApp.", err_aceite: "Falta aceitar a política de privacidade.", err_contacto: "Indique um telemóvel ou um e-mail para confirmarmos a marcação.", contacto_d: "Basta um dos dois: telemóvel ou e-mail.",
  continuar: "Continuar", voltar: "Voltar",
  outros_t: "Outros serviços", outros_d: "Limpeza para venda ou arrendamento, entrega de chaves e pós-obra. Fazemos, com orçamento à medida.", outros_cta: "Pedir orçamento",
  como_t: "Como funciona", como: [["Marque", "Preço e horário na hora, sem esperar por orçamento."], ["Nós confirmamos", "A confirmação chega por e-mail dentro do prazo indicado."], ["Recebe as fotografias", "Cada divisão fotografada quando a casa fica pronta."]],
  video_t: "Veja como funciona", video_breve: "Vídeo em produção",
  // obrigado
  ob_t: "Limpeza marcada", ob_sub: "Obrigado por reservar com a Clean My Hostel.", ob_conf: "Confirmamos até", ob_prox_t: "Próximos passos",
  ob_prox_tel: ["Confirmamos por telefone ou WhatsApp até à hora indicada.", "Na véspera falamos consigo sobre o acesso à casa, se ainda faltar.", "No fim, as fotografias de cada divisão ficam na página do pedido (o link abaixo)."],
  ob_prox: ["Recebe a confirmação por e-mail até à hora indicada.", "Na véspera enviamos um lembrete. Se ainda faltar, pedimos o acesso à casa.", "No fim, recebe as fotografias de cada divisão na página do pedido."],
  ob_acomp: "Acompanhar o pedido", ob_sem_mail_t: "Guarde o link do seu pedido", ob_sem_mail_d: "Sem e-mail, é por este link que acompanha a limpeza, vê as fotografias e marca a próxima. Confirmamos por telefone ou WhatsApp.", ob_copiar: "Copiar link", ob_copiado: "Link copiado", ob_area: "A minha área de cliente", ob_cal: "Adicionar ao calendário", ob_mail: "Enviámos um e-mail para",
  // acompanhamento
  ac_t: "Pedido", e_recebido: "Recebido", e_confirmado: "Confirmado", e_agendado: "Equipa marcada", e_feito: "Casa pronta", e_cancelado: "Cancelado",
  ac_quando: "Quando", ac_onde: "Onde", ac_casa: "O que limpamos", ac_preco: "Preço", ac_pag: "Pagamento", pag_pendente: "Por pagar", pag_pago: "Pago",
  ac_acesso_t: "Como entramos na casa?", ac_acesso_d: "Ainda não nos disse como entrar. Pode deixar aqui; só a equipa que vai à casa vê.", ac_acesso_ok: "Acesso recebido. Obrigado.", ac_acesso_btn: "Guardar acesso",
  ac_fotos_t: "Fotografias da casa pronta", ac_fotos_vazio: "As fotografias aparecem aqui quando a limpeza acabar.",
  ac_aval_t: "Como correu?", ac_aval_d: "A sua nota ajuda-nos a manter o mesmo nível em todas as casas.", ac_aval_btn: "Enviar avaliação", ac_aval_obrigado: "Obrigado pela avaliação.", ac_aval_google: "Deixar também no Google",
  ac_repetir: "Marcar a próxima limpeza desta casa", ac_ajuda: "Precisa de mudar alguma coisa?", ac_whatsapp: "Falar no WhatsApp",
  ac_invalido: "Não encontrámos este pedido. Confirme o link do e-mail.", ac_msg: "Mensagem da Clean My Hostel",
  // cliente
  cl_t: "Os seus alojamentos", cl_sub: "Todos os pedidos num só sítio. Repita a última limpeza de uma casa com um clique.",
  cl_repetir: "Repetir", cl_repetir_d: "Mesma casa, mesmas opções. Só escolhe o dia.", cl_nova: "Nova limpeza", cl_pedidos: "Pedidos",
  cl_ical_t: "Ligar o calendário de reservas", cl_ical_d: "Cole o link de exportação do calendário (Airbnb, Booking). Mostramos as próximas saídas de hóspedes para marcar de uma vez.",
  cl_ical_btn: "Ler saídas", cl_ical_saidas: "Próximas saídas de hóspedes", cl_marcar: "Marcar", cl_ical_erro: "Não conseguimos ler este calendário. Confirme o link.",
  cl_invalido: "Este link não é válido. Use o link do último e-mail. Se marcou sem e-mail, entre pelo link do pedido: lá pode marcar a próxima limpeza.",
  dias_semana: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
  meses: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
};

const en = {
  lang_outro: "PT", lang_outro_nome: "Português",
  marca_sub: "Apartments, homes and hostels",
  hero_etq: "Short-let cleaning", cote: "Get your quote", fundadora: "Founder", fundadora_aria: "Mary Andrade on LinkedIn, opens in a new tab", hero_area: "Lisbon and south of the river, as far as Azeitão",
  hero_t1: "Book your cleaning online.", hero_t2: "Simple.",
  hero_sub: "Get your quote and book a one-off or repeat cleaning with the Clean My Hostel by Mary professionals. We specialise in cleaning short-let apartments, hotels and hostels. Our network of trained professionals brings industry experience so your bookings never stop.",
  prox_disp: "Next available", prox_disp_curto: "Next free", prox_nenhuma: "No free slots in the next few days. Get in touch.",
  hoje: "today", amanha: "tomorrow",
  modo_t: "What do you need?",
  modo_checkout: "Clean after check-out", modo_checkout_d: "Tell us when the guest leaves and, if you know, when the next one arrives.",
  modo_checkin: "Ready for a check-in", modo_checkin_d: "Tell us the arrival time. We finish before that.",
  data_saida: "Check-out day", hora_saida: "Guest leaves at", hora_chegada: "Next guest arrives at", hora_chegada_opc: "Next guest arrives at (optional)",
  data_checkin: "Check-in day", hora_checkin: "Ready by",
  comecar: "See price and times",
  passo: "Step", de: "of",
  p_casa: "What we clean", p_roupa: "Bed linen", p_quando: "When", p_dados: "Your details",
  salas: "Living rooms", cozinhas: "Kitchens", quartos: "Bedrooms", quartos_0: "Studio", banhos: "Bathrooms", cada_un: "each", ajuda_quartos: "Beds are counted below", zonas: "Living room and kitchen", zonas_d: "The shared areas of the home. Switch off for stairs only or single rooms.", escadas: "Stairs (floors)", escadas_d: "Steps, landing and handrail", err_vazio: "Choose at least one thing to clean.", m2: "Size in m² (optional)", m2_ph: "e.g. 70",
  camas_t: "Beds to make", cama_casal: "Double", cama_solteiro: "Single", cama_sofa: "Sofa bed",
  roupa_t: "Bed linen and towels",
  roupa_fornecida: "We change it with your linen", roupa_fornecida_d: "Used linen goes where you tell us. Included.",
  roupa_lavandaria: "Partner laundry", roupa_lavandaria_d: "We take the used linen and bring it back washed and ironed. Per set.",
  roupa_nenhuma: "No linen change", roupa_nenhuma_d: "Cleaning only.",
  extras_t: "Add", extra_janelas: "Windows", extra_portas: "Balcony doors and large glass", extra_varanda: "Balconies or terraces", vidros_dentro: "Inside only", vidros_ambos: "Inside and out", vidros_t: "Glass", jogos_t: "Linen sets for the laundry", cada: "each",
  incluido_t: "Always included", nao_incluido_t: "Not included", nao_incluido: ["Inside cupboards"], nao_incluido_lav: "Washing the bed linen",
  incluido: ["Every room, kitchen and bathrooms", "Restocking the supplies you keep at the home", "Photos of every room when we finish", "Cleaning products and equipment"],
  concelho: "Area or neighbourhood", zona_ph: "Type the area, e.g. Arroios, Almada", zona_lisboa: "Lisbon", zona_ms: "South of the river", zona_outra: "Other area: ask for a quote", zona_outra_d: "For now we only take online bookings in Lisbon and south of the river. For other areas, ask for a quote and we will reply.", zona_nada: "No area with that name.", err_zona: "Choose the area or neighbourhood.", deslocacao_incl: "Travel included",
  tempo_t: "Cleaning time", tempo_calc: "Worked out from what there is to clean. Add time if it needs more.", tempo_menos: "Less time", tempo_mais: "More time",
  tempo_aviso: "That is below our estimate. If we can't finish, we'll tell you before we leave.",
  calendario_t: "Pick a day", horario_t: "Start time", sem_horarios: "No times on this day within the gap between guests. Pick another day.",
  janela_info: "We only show times that finish before the next guest arrives.",
  fim_previsto: "done around",
  nome: "Name", email: "Email (optional if you give a mobile)", telefone: "Mobile", empresa: "Company (optional)", nif: "Tax number for the invoice (optional)",
  aloj_nome: "Property name (optional)", aloj_nome_ph: "e.g. Alfama 2B", morada: "Address", morada_ph: "Street, number, floor, postcode",
  acesso_t: "How do we get in?", acesso_codigo: "Keypad lock", acesso_caixa: "Key box", acesso_mao: "Keys handed over", acesso_depois: "I'll tell you later",
  acesso_det: "Code, where the key box is, or who to call", acesso_det_ph: "Only the team going to the home sees this.",
  obs: "Anything we should know? (optional)", obs_ph: "e.g. the vacuum is in the hall cupboard",
  gestor: "I manage several properties", gestor_d: "You get a page with all your bookings, and you can repeat one in a click.",
  pagamento_t: "Payment", pag_depois: "Bank transfer after the clean", pag_depois_d: "We send the invoice with our bank details once the home is ready.",
  pag_online: "MB WAY or card now", pag_online_d: "Secure payment. Everything is confirmed straight away.", pag_breve: "Coming soon",
  aceite: "I have read and accept the privacy policy.",
  reservar: "Book now", reservando: "Booking...", pagar_marcar: "Pay and book",
  resumo_t: "Your quote", resumo_sem_iva: "Before VAT", resumo_iva: "VAT", resumo_total: "Total",
  l_limpeza: "Cleaning", l_urgencia_hoje: "Same-day booking", l_urgencia_amanha: "Next-day booking", l_lavandaria: "Laundry", l_deslocacao: "Travel", l_minimo: "Top-up to the minimum per visit",
  jogos: "sets", na_casa: "on site", minimo_nota: "Minimum per visit:", preco_fechado: "Fixed price. It won't change on the day.",
  err_campos: "Some details are missing. Check the highlighted fields.", err_horario: "That time was just taken. Pick another one.",
  err_rede: "We couldn't book right now. Try again or message us on WhatsApp.", err_aceite: "Please accept the privacy policy.", err_contacto: "Give us a mobile number or an email so we can confirm the booking.", contacto_d: "One of the two is enough: mobile or email.",
  continuar: "Continue", voltar: "Back",
  outros_t: "Other services", outros_d: "Cleaning before a sale or a new tenant, key handover and after building work. We quote each one.", outros_cta: "Ask for a quote",
  como_t: "How it works", como: [["Book", "Price and time straight away, no waiting for a quote."], ["We confirm", "The confirmation arrives by email within the time shown."], ["Get the photos", "Every room photographed when the home is ready."]],
  video_t: "See how it works", video_breve: "Video coming soon",
  ob_t: "Cleaning booked", ob_sub: "Thank you for booking with Clean My Hostel.", ob_conf: "We confirm by", ob_prox_t: "What happens next",
  ob_prox_tel: ["We confirm by phone or WhatsApp by the time shown.", "The day before, we check with you how to get in, if we still need it.", "When we finish, the photos of every room are on your booking page (link below)."],
  ob_prox: ["You get the confirmation by email by the time shown.", "The day before, we send a reminder. If we still need it, we ask how to get in.", "When we finish, the photos of every room are on your booking page."],
  ob_acomp: "Track your booking", ob_sem_mail_t: "Save the link to your booking", ob_sem_mail_d: "Without an email, this link is how you follow the cleaning, see the photos and book the next one. We confirm by phone or WhatsApp.", ob_copiar: "Copy link", ob_copiado: "Link copied", ob_area: "My client page", ob_cal: "Add to calendar", ob_mail: "We sent an email to",
  ac_t: "Booking", e_recebido: "Received", e_confirmado: "Confirmed", e_agendado: "Team booked", e_feito: "Home ready", e_cancelado: "Cancelled",
  ac_quando: "When", ac_onde: "Where", ac_casa: "What we clean", ac_preco: "Price", ac_pag: "Payment", pag_pendente: "Not paid yet", pag_pago: "Paid",
  ac_acesso_t: "How do we get in?", ac_acesso_d: "You haven't told us how to get in yet. Leave it here; only the team going to the home sees it.", ac_acesso_ok: "Access details received. Thank you.", ac_acesso_btn: "Save access details",
  ac_fotos_t: "Photos of the finished home", ac_fotos_vazio: "The photos show up here when the clean is done.",
  ac_aval_t: "How did it go?", ac_aval_d: "Your rating helps us keep the same standard in every home.", ac_aval_btn: "Send rating", ac_aval_obrigado: "Thank you for your rating.", ac_aval_google: "Leave it on Google too",
  ac_repetir: "Book the next clean for this home", ac_ajuda: "Need to change something?", ac_whatsapp: "Message us on WhatsApp",
  ac_invalido: "We couldn't find this booking. Check the link in your email.", ac_msg: "Message from Clean My Hostel",
  cl_t: "Your properties", cl_sub: "All your bookings in one place. Repeat a home's last clean in one click.",
  cl_repetir: "Repeat", cl_repetir_d: "Same home, same options. Just pick the day.", cl_nova: "New cleaning", cl_pedidos: "Bookings",
  cl_ical_t: "Connect your booking calendar", cl_ical_d: "Paste the calendar export link (Airbnb, Booking). We list the next check-outs so you can book them in one go.",
  cl_ical_btn: "Read check-outs", cl_ical_saidas: "Next check-outs", cl_marcar: "Book", cl_ical_erro: "We couldn't read this calendar. Check the link.",
  cl_invalido: "This link isn't valid. Use the link in your latest email. If you booked without an email, use your booking link: you can book the next clean from there.",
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

export function nEscadas(n, lang = "pt") {
  return lang === "en" ? `${n} floor${n === 1 ? "" : "s"} of stairs` : `escadas, ${n} andar${n === 1 ? "" : "es"}`;
}

// Descreve o que se limpa, na ordem dos contadores: "1 sala · 1 cozinha · 2 quartos · 1 casa de banho · escadas, 4 andares".
export function descrever(c, lang = "pt") {
  if (!c) return "";
  const en = lang === "en";
  const salas = c.salas === undefined ? (c.zonas === false ? 0 : 1) : c.salas;
  const cozinhas = c.cozinhas === undefined ? (c.zonas === false ? 0 : 1) : c.cozinhas;
  const p = [];
  const u = (n, a, b) => (n > 0 ? p.push(`${n} ${n === 1 ? a : b}`) : null);
  u(salas, en ? "living room" : "sala", en ? "living rooms" : "salas");
  u(cozinhas, en ? "kitchen" : "cozinha", en ? "kitchens" : "cozinhas");
  u(c.quartos, en ? "bedroom" : "quarto", en ? "bedrooms" : "quartos");
  u(c.banhos, en ? "bathroom" : "casa de banho", en ? "bathrooms" : "casas de banho");
  if (c.escadas > 0) p.push(nEscadas(c.escadas, lang));
  if (!p.length) p.push(en ? "extras only" : "só extras");
  const s = p.join(" · ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
// Nome de cada linha do orçamento (com quantidades): "Vidros · 6 janelas", "Escadas · 4 andares"...
export function linhaNome(l, lang = "pt", dur = (m) => `${m} min`) {
  const en = lang === "en";
  const T = t(lang);
  switch (l.k) {
    case "limpeza": return `${T.l_limpeza} · ${dur(l.min)}`;
    case "escadas": return en ? `Stairs · ${pl(l.n, "floor", "floors")}` : `Escadas · ${pl(l.n, "andar", "andares")}`;
    case "janelas": return en ? `Windows · ${pl(l.n, "window", "windows")}` : `Vidros · ${pl(l.n, "janela", "janelas")}`;
    case "portas": return en ? `Glass doors · ${l.n}` : `Portas de vidro · ${l.n}`;
    case "varandas": return en ? `Balconies or terraces · ${l.n}` : `Varandas ou terraços · ${l.n}`;
    case "lavandaria": return `${T.l_lavandaria} · ${pl(l.n, en ? "set" : "jogo", en ? "sets" : "jogos")}`;
    case "deslocacao": return `${T.l_deslocacao} · ${l.n}`;
    case "ajuste_tempo": return l.min > 0 ? (en ? `Extra time · ${dur(l.min)}` : `Tempo extra · ${dur(l.min)}`) : (en ? "Less time" : "Menos tempo");
    case "minimo": return T.l_minimo;
    case "urgencia_hoje": return T.l_urgencia_hoje;
    case "urgencia_amanha": return T.l_urgencia_amanha;
    default: return l.k;
  }
}

// Extras com quantidade, numa frase: "6 janelas por dentro e por fora, 1 varanda".
export function descreverExtras(c, lang = "pt") {
  if (!c) return "";
  const en = lang === "en";
  const p = [];
  const modo = c.vidros_modo === "dentro" ? (en ? "inside only" : "só por dentro") : (en ? "inside and out" : "por dentro e por fora");
  if (c.janelas > 0) p.push(`${pl(c.janelas, en ? "window" : "janela", en ? "windows" : "janelas")} ${modo}`);
  if (c.portas > 0) p.push(`${pl(c.portas, en ? "glass door" : "porta de vidro", en ? "glass doors" : "portas de vidro")}`);
  if (c.varandas > 0) p.push(`${pl(c.varandas, en ? "balcony" : "varanda", en ? "balconies" : "varandas")}`);
  return p.join(", ");
}
