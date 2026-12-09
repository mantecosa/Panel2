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

async function executeComposioTool(apiKey, toolSlug, userId, args) {
  return fetch(
    `https://backend.composio.dev/api/v3/tools/execute/${toolSlug}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        user_id: userId,
        arguments: args,
      }),
    }
  );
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
      provider = "gmail",
      pageToken = "",
      skip = 0,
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

      return new Response(JSON.stringify({ users }), { status: 200, headers });
    }

    if (action === "get_profile") {
      const isOutlook = provider === "outlook";
      const toolSlug = isOutlook
        ? await resolveOutlookToolSlug(
            apiKey,
            ["PROFILE"],
            ["OUTLOOK_OUTLOOK_GET_PROFILE", "OUTLOOK_GET_PROFILE"]
          )
        : "GMAIL_GET_PROFILE";

      const res = await executeComposioTool(apiKey, toolSlug, userId, {});
      const raw = await res.text();
      if (!res.ok) {
        return new Response(JSON.stringify({ email: "" }), { status: 200, headers });
      }

      const parsed = JSON.parse(raw);
      const payload = parsed?.data || parsed?.response_data || parsed || {};
      const email =
        payload.emailAddress ||
        payload.mail ||
        payload.userPrincipalName ||
        payload.email ||
        "";

      return new Response(JSON.stringify({ email }), { status: 200, headers });
    }

    if (action === "fetch_inbox") {
      const isOutlook = provider === "outlook";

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
          ])
        );

        let lastRes = null;
        let lastRaw = "";
        for (const slug of candidates) {
          const res = await executeComposioTool(apiKey, slug, userId, {
            top: 15,
            skip: Number(skip) || 0,
          });
          const raw = await res.text();
          lastRes = res;
          lastRaw = raw;
          if (res.ok) {
            return new Response(raw, { status: 200, headers });
          }
          if (!raw.toLowerCase().includes("not found")) {
            return new Response(raw, { status: res.status, headers });
          }
        }

        return new Response(lastRaw, {
          status: lastRes ? lastRes.status : 404,
          headers,
        });
      }

      const res = await executeComposioTool(apiKey, "GMAIL_FETCH_EMAILS", userId, {
        max_results: 15,
        label_ids: ["INBOX"],
        ...(pageToken ? { page_token: pageToken } : {}),
      });

      const raw = await res.text();
      return new Response(raw, { status: res.status, headers });
    }

    if (action === "delete_email") {
      if (provider !== "gmail") {
        return new Response(
          JSON.stringify({ error: "Outlook está configurado en solo lectura" }),
          { status: 400, headers }
        );
      }

      const res = await executeComposioTool(apiKey, "GMAIL_MOVE_TO_TRASH", userId, {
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
