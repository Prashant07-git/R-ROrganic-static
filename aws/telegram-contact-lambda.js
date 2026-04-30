const TELEGRAM_API = "https://api.telegram.org";

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "https://rrorganic.online",
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "OPTIONS,POST",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.requestContext?.http?.method === "OPTIONS" || event.httpMethod === "OPTIONS") {
    return json(204, {});
  }

  if ((event.requestContext?.http?.method || event.httpMethod) !== "POST") {
    return json(405, { error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return json(500, { error: "Telegram is not configured" });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (error) {
    return json(400, { error: "Invalid JSON" });
  }

  const name = String(payload.name || "").trim().slice(0, 120);
  const phone = String(payload.phone || "").trim().slice(0, 80);
  const message = String(payload.message || "").trim().slice(0, 1000);

  if (!name || !phone || !message) {
    return json(400, { error: "Name, phone, and message are required" });
  }

  const text = [
    "New R-R Organic inquiry",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Message: ${message}`,
    `Source: ${process.env.SITE_URL || "rrorganic.online"}`,
  ].join("\n");

  const response = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  });

  if (!response.ok) {
    return json(502, { error: "Telegram delivery failed" });
  }

  return json(200, { ok: true });
};
