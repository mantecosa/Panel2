const GMAIL_AUTH_CONFIG = "ac_uqCCpBcv25m7";
const OUTLOOK_AUTH_CONFIG = "ac_UrmpokHR_rBT";

export const handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const {
      password,
      action,
      userId,
      provider = "gmail",
      pageToken = "",
      skip = 0,
      messageId,
    } = body;

    const expectedPassword = process.env.PANEL_PASSWORD || "3103";
    if (password !== expectedPassword) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: "Contraseña incorrecta" }),
      };
    }

    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: "Falta COMPOSIO_API_KEY en Netlify" }),
      };
    }

    if (action === "login") {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true }),
      };
    }

    // 1. Listar todos los usuarios conectados en Composio
    if (action === "list_users") {
      const res = await fetch(
        "https://backend.composio.dev/api/v3/connected_accounts?limit=100",
        { headers: { "x-api-key": apiKey } }
      );
      const raw = await res.text();
      if (!res.ok) {
        return { statusCode: res.status, headers, body: raw };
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

        const metaEmail =
          acc.metadata?.email ||
          acc.connectionParams?.email ||
          acc.member?.email ||
          "";

        return {
          accountId: acc.id,
          userId: acc.user_id || acc.userId || acc.entityId || acc.id,
          email: metaEmail,
          provider: detectedProvider,
          status: acc.status || "UNKNOWN",
          createdAt: acc.created_at || acc.createdAt || "",
        };
      });

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ users }),
      };
    }

    // 2. Obtener dirección de correo real del usuario conectado
    if (action === "get_profile") {
      const isOutlook = provider === "outlook";
      const toolSlug = isOutlook ? "OUTLOOK_GET_PROFILE" : "GMAIL_GET_PROFILE";

      const res = await fetch(
        `https://backend.composio.dev/api/v3/tools/execute/${toolSlug}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
          },
          body: JSON.stringify({
            user_id: userId,
            arguments: {},
          }),
        }
      );

      const raw = await res.text();
      if (!res.ok) {
        return { statusCode: 200, headers, body: JSON.stringify({ email: "" }) };
      }

      const parsed = JSON.parse(raw);
      const payload = parsed?.data || parsed?.response_data || parsed || {};
      const email =
        payload.emailAddress ||
        payload.mail ||
        payload.userPrincipalName ||
        payload.email ||
        "";

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ email }),
      };
    }

    // 3. Leer bandeja de entrada paginada
    if (action === "fetch_inbox") {
      const isOutlook = provider === "outlook";
      const toolSlug = isOutlook ? "OUTLOOK_LIST_MESSAGES" : "GMAIL_FETCH_EMAILS";
      const toolArgs = isOutlook
        ? { top: 15, skip: Number(skip) || 0 }
        : {
            max_results: 15,
            label_ids: ["INBOX"],
            ...(pageToken ? { page_token: pageToken } : {}),
          };

      const res = await fetch(
        `https://backend.composio.dev/api/v3/tools/execute/${toolSlug}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
          },
          body: JSON.stringify({
            user_id: userId,
            arguments: toolArgs,
          }),
        }
      );

      const raw = await res.text();
      return {
        statusCode: res.status,
        headers,
        body: raw,
      };
    }

    // 4. Eliminar mensaje (solo Gmail)
    if (action === "delete_email") {
      if (provider !== "gmail") {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "Outlook está configurado en solo lectura" }),
        };
      }

      const res = await fetch(
        "https://backend.composio.dev/api/v3/tools/execute/GMAIL_MOVE_TO_TRASH",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
          },
          body: JSON.stringify({
            user_id: userId,
            arguments: { message_id: messageId },
          }),
        }
      );

      const raw = await res.text();
      return {
        statusCode: res.status,
        headers,
        body: raw,
      };
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Acción inválida" }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || "Error interno" }),
    };
  }
};
