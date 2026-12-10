const GMAIL_AUTH_CONFIG = "ac_uqCCpBcv25m7";
const OUTLOOK_AUTH_CONFIG = "ac_UrmpokHR_rBT";

async function resolveOutlookToolSlug(apiKey, keywords, fallbackSlugs) {
  try {
    const res = await fetch(
      "https://backend.composio.dev/api/v3/tools?toolkit_slug=outlook&limit=100",
      { headers: { "x-api-key": apiKey } }
    );
    if (res.ok) {
      const data = await res.json();
      const items = Array.isArray(data.items) ? data.items : [];
      const found = items.find((tool) => {
        const slug = String(tool.slug || tool.name || "").toUpperCase();
        return keywords.every((kw) => slug.includes(kw));
      });
      if (found?.slug) return found.slug;
    }
  } catch {
    // Continuar con fallbacks
  }
  return fallbackSlugs[0];
}

async function executeComposioTool(apiKey, toolSlug, userId, connectedAccountId, args) {
  const payload = {
    user_id: userId,
    arguments: args,
  };
  if (connectedAccountId) {
    payload.connected_account_id = connectedAccountId;
  }
  return fetch(
    `https://backend.composio.dev/api/v3/tools/execute/${toolSlug}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    }
  );
}

function decodeBase64Url(str) {
  try {
    const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return "";
  }
}

function extractGmailBodies(payload, acc = { html: "", text: "" }) {
  if (!payload) return acc;
  const mime = (payload.mimeType || "").toLowerCase();
  if (payload.body?.data) {
    const decoded = decodeBase64Url(payload.body.data);
    if (mime === "text/html") acc.html += decoded;
    else if (mime === "text/plain") acc.text += decoded;
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      extractGmailBodies(part, acc);
    }
  }
  return acc;
}

function extractEmailAddress(str) {
  if (!str) return "";
  const match = String(str).match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : "";
}

function findMessageArrayDeep(obj, depth = 0) {
  if (!obj || depth > 5) return null;
  if (Array.isArray(obj)) {
    if (obj.length === 0) return [];
    const first = obj[0];
    if (first && typeof first === "object" && ("subject" in first || "bodyPreview" in first || "from" in first || "id" in first)) {
      return obj;
    }
    return null;
  }
  if (typeof obj === "object") {
    for (const key of ["value", "messages", "items", "emails", "data", "response_data", "result"]) {
      if (key in obj) {
        const found = findMessageArrayDeep(obj[key], depth + 1);
        if (found && found.length > 0) return found;
      }
    }
    for (const val of Object.values(obj)) {
      const found = findMessageArrayDeep(val, depth + 1);
      if (found && found.length > 0) return found;
    }
  }
  return null;
}

async function handlePanelApi(request, env) {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response("", { status: 204, headers });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const {
      password,
      action,
      userId,
      accountId = "",
      provider = "gmail",
      pageToken = "",
      skip = 0,
      searchQuery = "",
      messageId,
    } = body;

    const expectedPassword = env.PANEL_PASSWORD || "3103";
    if (password !== expectedPassword) {
      return new Response(JSON.stringify({ error: "Contraseña incorrecta" }), {
        status: 401,
        headers,
      });
    }

    const apiKey = env.COMPOSIO_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Falta COMPOSIO_API_KEY en Cloudflare" }),
        { status: 500, headers }
      );
    }

    if (action === "login") {
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
    }

    if (action === "list_users") {
      const res = await fetch(
        "https://backend.composio.dev/api/v3/connected_accounts?limit=100",
        { headers: { "x-api-key": apiKey } }
      );
      const raw = await res.text();
      if (!res.ok) {
        return new Response(raw, { status: res.status, headers });
      }

      const data = JSON.parse(raw);
      const items = Array.isArray(data.items) ? data.items : [];

      const users = items.map((acc) => {
        const authId = acc.auth_config?.id || acc.authConfigId || "";
        const appName = (acc.toolkit?.slug || acc.appName || "").toLowerCase();
        const detectedProvider =
          authId === OUTLOOK_AUTH_CONFIG || appName.includes("outlook")
            ? "outlook"
            : "gmail";

        const rawUserId = acc.user_id || acc.userId || acc.entityId || acc.id;
        const metaEmail =
          extractEmailAddress(acc.metadata?.email) ||
          extractEmailAddress(acc.connectionParams?.email) ||
          extractEmailAddress(acc.member?.email) ||
          extractEmailAddress(rawUserId);

        return {
          accountId: acc.id,
          userId: rawUserId,
          email: metaEmail,
          provider: detectedProvider,
          status: acc.status || "UNKNOWN",
          createdAt: acc.created_at || acc.createdAt || "",
        };
      });

      return new Response(JSON.stringify({ users }), { status: 200, headers });
    }

    if (action === "get_profile") {
      const isOutlook = provider === "outlook";

      if (isOutlook) {
        const profileSlug = await resolveOutlookToolSlug(
          apiKey,
          ["PROFILE"],
          ["OUTLOOK_OUTLOOK_GET_PROFILE", "OUTLOOK_GET_PROFILE"]
        );
        const res = await executeComposioTool(apiKey, profileSlug, userId, accountId, {});
        if (res.ok) {
          const parsed = await res.json().catch(() => ({}));
          const payload = parsed?.data || parsed?.response_data || parsed || {};
          const email =
            extractEmailAddress(payload.mail) ||
            extractEmailAddress(payload.userPrincipalName) ||
            extractEmailAddress(payload.emailAddress) ||
            extractEmailAddress(payload.email);
          if (email) {
            return new Response(JSON.stringify({ email }), { status: 200, headers });
          }
        }

        const listSlug = await resolveOutlookToolSlug(
          apiKey,
          ["LIST", "MESSAGES"],
          ["OUTLOOK_OUTLOOK_LIST_MESSAGES", "OUTLOOK_LIST_MESSAGES"]
        );
        const listRes = await executeComposioTool(apiKey, listSlug, userId, accountId, {
          top: 1,
          skip: 0,
        });
        if (listRes.ok) {
          const parsedList = await listRes.json().catch(() => ({}));
          const msgs = findMessageArrayDeep(parsedList) || [];
          const first = msgs[0];
          const recipient = first?.toRecipients?.[0]?.emailAddress?.address || "";
          const email = extractEmailAddress(recipient);
          if (email) {
            return new Response(JSON.stringify({ email }), { status: 200, headers });
          }
        }

        return new Response(JSON.stringify({ email: "" }), { status: 200, headers });
      }

      const res = await executeComposioTool(apiKey, "GMAIL_GET_PROFILE", userId, accountId, {});
      if (res.ok) {
        const parsed = await res.json().catch(() => ({}));
        const payload = parsed?.data || parsed?.response_data || parsed || {};
        const email =
          extractEmailAddress(payload.emailAddress) ||
          extractEmailAddress(payload.email);
        if (email) {
          return new Response(JSON.stringify({ email }), { status: 200, headers });
        }
      }

      const mailRes = await executeComposioTool(apiKey, "GMAIL_FETCH_EMAILS", userId, accountId, {
        max_results: 1,
        label_ids: ["INBOX"],
      });
      if (mailRes.ok) {
        const parsedMail = await mailRes.json().catch(() => ({}));
        const payload = parsedMail?.data || parsedMail?.response_data || parsedMail || {};
        const first = (payload.messages || payload.items || [])[0];
        const hdrs = Array.isArray(first?.payload?.headers) ? first.payload.headers : [];
        const delivered = hdrs.find((h) => h.name?.toLowerCase() === "delivered-to")?.value;
        const toHeader = hdrs.find((h) => h.name?.toLowerCase() === "to")?.value;
        const email =
          extractEmailAddress(delivered) ||
          extractEmailAddress(toHeader) ||
          extractEmailAddress(first?.to);
        if (email) {
          return new Response(JSON.stringify({ email }), { status: 200, headers });
        }
      }

      return new Response(JSON.stringify({ email: "" }), { status: 200, headers });
    }

    if (action === "fetch_inbox") {
      const isOutlook = provider === "outlook";
      const cleanQuery = String(searchQuery || "").trim();

      if (isOutlook) {
        const primarySlug = await resolveOutlookToolSlug(
          apiKey,
          ["LIST", "MESSAGES"],
          ["OUTLOOK_OUTLOOK_LIST_MESSAGES", "OUTLOOK_LIST_MESSAGES"]
        );
        const candidates = Array.from(
          new Set([
            primarySlug,
            "OUTLOOK_OUTLOOK_LIST_MESSAGES",
            "OUTLOOK_LIST_MESSAGES",
            "OUTLOOK_GET_MESSAGES",
          ])
        );

        let lastRaw = "";
        let lastSlug = "";
        for (const slug of candidates) {
          lastSlug = slug;
          // Microsoft Graph no admite $skip combinado con $search; en búsqueda pedimos hasta 50 coincidencias directas
          const args = cleanQuery
            ? {
                top: 50,
                search: `"${cleanQuery.replace(/"/g, "")}"`,
              }
            : {
                top: 25,
                skip: Number(skip) || 0,
              };

          const res = await executeComposioTool(apiKey, slug, userId, accountId, args);
          const raw = await res.text();
          lastRaw = raw;
          if (res.ok) {
            const parsed = JSON.parse(raw);
            const foundArray = findMessageArrayDeep(parsed);
            if (foundArray && foundArray.length > 0) {
              return new Response(
                JSON.stringify({ normalizedOutlook: foundArray }),
                { status: 200, headers }
              );
            }
          }
        }

        return new Response(
          JSON.stringify({
            normalizedOutlook: [],
            debugInfo: cleanQuery
              ? `Sin resultados en Outlook para "${cleanQuery}".`
              : `Slug: ${lastSlug} | Respuesta: ${lastRaw.slice(0, 350)}`,
          }),
          { status: 200, headers }
        );
      }

      // En Gmail: si hay palabra clave, omitir label_ids: ["INBOX"] para buscar en toda la cuenta (incluyendo correos viejos/archivados)
      const gmailArgs = cleanQuery
        ? {
            max_results: 50,
            q: cleanQuery,
            query: cleanQuery,
            ...(pageToken ? { page_token: pageToken } : {}),
          }
        : {
            max_results: 25,
            label_ids: ["INBOX"],
            ...(pageToken ? { page_token: pageToken } : {}),
          };

      const res = await executeComposioTool(
        apiKey,
        "GMAIL_FETCH_EMAILS",
        userId,
        accountId,
        gmailArgs
      );

      const raw = await res.text();
      return new Response(raw, { status: res.status, headers });
    }

    if (action === "fetch_message") {
      const isOutlook = provider === "outlook";

      if (isOutlook) {
        const primarySlug = await resolveOutlookToolSlug(
          apiKey,
          ["GET", "MESSAGE"],
          ["OUTLOOK_OUTLOOK_GET_MESSAGE", "OUTLOOK_GET_MESSAGE"]
        );
        const candidates = Array.from(
          new Set([
            primarySlug,
            "OUTLOOK_OUTLOOK_GET_MESSAGE",
            "OUTLOOK_GET_MESSAGE",
          ])
        );

        let lastRaw = "";
        for (const slug of candidates) {
          const res = await executeComposioTool(apiKey, slug, userId, accountId, {
            message_id: messageId,
            id: messageId,
          });
          const raw = await res.text();
          lastRaw = raw;
          if (res.ok) {
            const parsed = JSON.parse(raw);
            const msg = parsed?.data || parsed?.response_data || parsed || {};
            const html =
              msg.body?.contentType?.toLowerCase() === "html"
                ? msg.body.content
                : "";
            const text =
              msg.body?.contentType?.toLowerCase() !== "html"
                ? msg.body?.content || msg.bodyPreview || ""
                : msg.bodyPreview || "";

            return new Response(
              JSON.stringify({
                subject: msg.subject || "(Sin asunto)",
                from:
                  msg.from?.emailAddress?.address ||
                  msg.sender?.emailAddress?.address ||
                  "",
                to: (msg.toRecipients || [])
                  .map((r) => r.emailAddress?.address)
                  .filter(Boolean)
                  .join(", "),
                date: msg.receivedDateTime || msg.sentDateTime || "",
                html,
                text,
              }),
              { status: 200, headers }
            );
          }
        }

        return new Response(
          lastRaw || JSON.stringify({ error: "No se pudo leer el correo" }),
          { status: 400, headers }
        );
      }

      const res = await executeComposioTool(
        apiKey,
        "GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID",
        userId,
        accountId,
        { message_id: messageId }
      );
      const raw = await res.text();
      if (!res.ok) {
        return new Response(raw, { status: res.status, headers });
      }

      const parsed = JSON.parse(raw);
      const msg = parsed?.data || parsed?.response_data || parsed || {};
      const hdrs = Array.isArray(msg.payload?.headers) ? msg.payload.headers : [];
      const getHeader = (name) =>
        hdrs.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

      const bodies = extractGmailBodies(msg.payload);
      const directHtml =
        msg.messageText && /<[a-z][\s\S]*>/i.test(msg.messageText)
          ? msg.messageText
          : "";

      return new Response(
        JSON.stringify({
          subject: getHeader("Subject") || msg.subject || "(Sin asunto)",
          from: getHeader("From") || msg.sender || "",
          to: getHeader("To") || msg.to || "",
          date: getHeader("Date") || msg.messageTimestamp || "",
          html: bodies.html || directHtml,
          text: bodies.text || msg.messageText || msg.snippet || "",
        }),
        { status: 200, headers }
      );
    }

    if (action === "delete_email") {
      if (provider !== "gmail") {
        return new Response(
          JSON.stringify({ error: "Outlook está configurado en solo lectura" }),
          { status: 400, headers }
        );
      }

      const res = await executeComposioTool(apiKey, "GMAIL_MOVE_TO_TRASH", userId, accountId, {
        message_id: messageId,
      });

      const raw = await res.text();
      return new Response(raw, { status: res.status, headers });
    }

    return new Response(JSON.stringify({ error: "Acción inválida" }), {
      status: 400,
      headers,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Error interno" }),
      { status: 500, headers }
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/panel") {
      return handlePanelApi(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
