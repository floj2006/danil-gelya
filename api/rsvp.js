const DEFAULT_CHAT_ID = "@urlifeuselessugonnatilldie";
const ALLOWED_ANSWERS = new Set([
  "Буду с радостью",
  "Буду с парой",
  "К сожалению, не получится"
]);

async function readJsonBody(request) {
  if (request.body && typeof request.body === "object") {
    return request.body;
  }

  if (typeof request.body === "string") {
    return JSON.parse(request.body || "{}");
  }

  const chunks = [];
  for await (const chunk of request) {
    chunks.push(Buffer.from(chunk));
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function createMessage(guest, answer, note = "") {
  const lines = [
    "Новый ответ на свадьбу Данила и Ангелины",
    "",
    `Гость: ${guest}`,
    `Ответ: ${answer}`,
    "Дата: 27 июля 2027"
  ];

  if (note) {
    lines.splice(4, 0, `Комментарий: ${note}`);
  }

  return lines.join("\n");
}

export default async function handler(request, response) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");

  if (request.method === "OPTIONS") {
    response.setHeader("Allow", "POST, OPTIONS");
    return response.status(204).end();
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST, OPTIONS");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID || DEFAULT_CHAT_ID;

  if (!token) {
    return response.status(500).json({
      message: "TELEGRAM_BOT_TOKEN is not configured"
    });
  }

  let payload;
  try {
    payload = await readJsonBody(request);
  } catch {
    return response.status(400).json({ message: "Invalid JSON body" });
  }

  const guest = String(payload.guest || "").trim().slice(0, 120);
  const answer = String(payload.answer || "").trim();
  const note = String(payload.note || "").trim().slice(0, 500);

  if (!guest) {
    return response.status(400).json({ message: "Guest name is required" });
  }

  if (!ALLOWED_ANSWERS.has(answer)) {
    return response.status(400).json({ message: "Invalid RSVP answer" });
  }

  const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: createMessage(guest, answer, note),
      disable_web_page_preview: true
    })
  });

  if (!telegramResponse.ok) {
    const details = await telegramResponse.json().catch(() => ({}));
    return response.status(502).json({
      message: details.description || "Telegram request failed"
    });
  }

  return response.status(200).json({ ok: true });
}
