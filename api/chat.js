const RATE = new Map();
const WHATSAPP = "https://wa.me/5521984957009";

function answer(message) {
  const text = message.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  if (/^(oi|ola|opa|bom dia|boa tarde|boa noite|e ai|tudo bem)[!.? ]*$/.test(text))
    return "Olá! 😊 Sou o assistente virtual da TECKING.DEV. Posso ajudar com bots para Discord, sites e sistemas sob medida. O que você está pensando em desenvolver?";
  if (/\b(preco|precos|valor|valores|quanto custa|orcamento|desconto|promocao)\b/.test(text))
    return `Os valores são tratados diretamente no orçamento, pelo WhatsApp. Me conte um pouco sobre o que você precisa e nossa equipe continua por lá: ${WHATSAPP}`;
  if (/\b(prazo|demora|quando fica pronto|tempo de entrega|entrega)\b/.test(text))
    return `O prazo é definido junto com o orçamento, depois que entendermos o que o projeto precisa. Para combinar os detalhes, fale com a equipe pelo WhatsApp: ${WHATSAPP}`;
  if (/\b(pagamento|pagar|pix|cartao|parcel|garantia|reembolso|devolucao|suporte|horario|funcionamento)\b/.test(text))
    return `Essas condições precisam ser confirmadas diretamente pela equipe para não te passar uma informação incorreta. Chame pelo WhatsApp: ${WHATSAPP}`;
  if (/\b(hosped|servidor|online|24 horas|24h)\b/.test(text) && /\b(bot|discord)\b/.test(text))
    return "Para funcionar continuamente, um bot de Discord precisa ficar hospedado em um servidor. As opções e os detalhes de hospedagem são combinados no orçamento.";
  if (/\b(bot|discord|ticket|chamado|moderacao|loja|pedido|cargo|comando)\b/.test(text))
    return "Desenvolvemos bots personalizados para Discord. Podemos conversar sobre atendimento, chamados, loja, pedidos, moderação, avisos e outras funções para sua comunidade. O que você gostaria que o bot fizesse?";
  if (/\b(site|pagina|landing page|portfolio|portifolio|institucional|loja virtual)\b/.test(text))
    return "Criamos sites institucionais, páginas de apresentação, landing pages e portfólios, adaptados para celular. Você precisa apresentar um negócio, divulgar um serviço ou vender algo?";
  if (/\b(sistema|painel|dashboard|estoque|clientes|automacao|integracao|ferramenta)\b/.test(text))
    return "Desenvolvemos sistemas e ferramentas sob medida, como painéis e fluxos para organizar clientes, pedidos, estoque e tarefas. Qual processo você gostaria de facilitar?";
  if (/\b(pessoa|humano|atendente|falar com alguem|whatsapp|contato)\b/.test(text))
    return `Claro! Você pode falar diretamente com a equipe pelo WhatsApp: ${WHATSAPP}`;
  if (/\b(quem e voce|voce e uma ia|voce e robo|assistente)\b/.test(text))
    return "Sou o assistente virtual da TECKING.DEV. Neste momento estou operando em modo simplificado para orientar sobre os serviços e encaminhar seu pedido ao atendimento humano.";
  return "Posso te orientar sobre bots para Discord, criação de sites e sistemas sob medida. Me conta qual é sua ideia e o que você gostaria que ela fizesse.";
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(JSON.stringify(data));
}

export default function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Método não permitido." });
  const origin = req.headers.origin;
  const host = String(req.headers.host || "").toLowerCase();
  let sameOrigin = false;
  try { const parsed = new URL(origin); sameOrigin = parsed.host.toLowerCase() === host && parsed.protocol === "https:"; } catch {}
  if (!sameOrigin) return send(res, 403, { error: "Origem não permitida." });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { return send(res, 400, { error: "JSON inválido." }); } }
  if (!body || typeof body.message !== "string") return send(res, 400, { error: "Mensagem inválida." });
  const message = body.message.trim();
  if (!message) return send(res, 400, { error: "Escreva uma mensagem." });
  if (Buffer.byteLength(message, "utf8") > 1000) return send(res, 413, { error: "Use no máximo 1.000 caracteres." });
  const ip = String(req.headers["x-real-ip"] || req.headers["x-vercel-forwarded-for"] || "desconhecido").split(",")[0];
  const now = Date.now();
  const window = RATE.get(ip);
  if (window && now - window.start < 60_000 && window.count >= 12) return send(res, 429, { error: "Você enviou muitas mensagens. Aguarde um minuto e tente novamente." });
  if (!window || now - window.start >= 60_000) RATE.set(ip, { start: now, count: 1 });
  else window.count += 1;
  if (RATE.size > 2000) RATE.clear();
  return send(res, 200, { reply: answer(message), mode: "simplificado" });
}
