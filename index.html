<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Panel de Administración</title>
  <style>
    :root {
      --bg: #0b0e14;
      --card: #131823;
      --border: #222a3a;
      --text: #e6edf7;
      --muted: #8b9bb4;
      --accent: #3b82f6;
      --danger: #ef4444;
      --gmail: #ea4335;
      --outlook: #0078d4;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    .container { max-width: 960px; margin: 0 auto; padding: 20px; }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 16px;
    }
    h1, h2, h3 { margin: 0 0 12px; }
    input, button {
      font: inherit;
      border-radius: 8px;
      border: 1px solid var(--border);
      padding: 10px 14px;
    }
    input {
      background: #0d1119;
      color: var(--text);
      width: 100%;
    }
    button {
      background: var(--accent);
      color: #fff;
      border: none;
      cursor: pointer;
      font-weight: 600;
    }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    button.secondary { background: #1e2636; border: 1px solid var(--border); }
    button.danger { background: var(--danger); }
    .row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .between { justify-content: space-between; }
    .badge {
      font-size: 12px;
      padding: 3px 8px;
      border-radius: 999px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge.gmail { background: rgba(234,67,53,0.18); color: #ff8a80; }
    .badge.outlook { background: rgba(0,120,212,0.22); color: #64b5f6; }
    .user-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border-bottom: 1px solid var(--border);
      gap: 10px;
    }
    .user-item:last-child { border-bottom: none; }
    .mail-item {
      padding: 14px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      transition: background 0.15s;
      border-radius: 8px;
    }
    .mail-item:hover { background: #1a2130; }
    .mail-item:last-child { border-bottom: none; }
    .muted { color: var(--muted); font-size: 13px; }
    .error { color: #f87171; font-size: 14px; margin-top: 8px; }
    .hidden { display: none !important; }

    /* Modal visor completo */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.78);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      z-index: 1000;
    }
    .modal-box {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      width: 100%;
      max-width: 820px;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .modal-header {
      padding: 16px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .modal-meta {
      padding: 10px 18px;
      background: #0f141e;
      border-bottom: 1px solid var(--border);
      font-size: 13px;
      color: var(--muted);
      line-height: 1.5;
    }
    .modal-body {
      flex: 1;
      overflow: auto;
      background: #ffffff;
      color: #111827;
      min-height: 360px;
    }
    .modal-body iframe {
      width: 100%;
      height: 62vh;
      border: none;
      display: block;
      background: #ffffff;
    }
    .plain-text-view {
      padding: 18px;
      white-space: pre-wrap;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      line-height: 1.6;
      color: #111827;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Login -->
    <div id="loginView" class="card" style="max-width:420px; margin:80px auto;">
      <h2>Acceso al Panel</h2>
      <p class="muted">Ingresá la contraseña de administrador.</p>
      <div class="row" style="margin-top:12px;">
        <input id="passInput" type="password" placeholder="Contraseña" />
        <button id="loginBtn" style="width:100%;">Entrar</button>
      </div>
      <div id="loginError" class="error"></div>
    </div>

    <!-- Dashboard -->
    <div id="appView" class="hidden">
      <div class="row between" style="margin-bottom:16px;">
        <h1>Usuarios Conectados</h1>
        <div class="row">
          <button id="refreshBtn" class="secondary">Actualizar</button>
          <button id="logoutBtn" class="secondary">Salir</button>
        </div>
      </div>

      <div id="usersCard" class="card">
        <div id="usersList" class="muted">Cargando cuentas...</div>
      </div>

      <!-- Bandeja -->
      <div id="inboxCard" class="card hidden">
        <div class="row between" style="margin-bottom:12px;">
          <div>
            <h2 id="inboxTitle" style="margin:0;">Bandeja</h2>
            <div id="inboxSubtitle" class="muted"></div>
          </div>
          <button id="closeInboxBtn" class="secondary">Cerrar bandeja</button>
        </div>
        <div id="inboxStatus" class="muted"></div>
        <div id="messagesList"></div>
        <div class="row between" style="margin-top:14px;">
          <button id="prevPageBtn" class="secondary hidden">Anterior</button>
          <button id="nextPageBtn" class="secondary hidden">Siguiente</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal Lector Completo -->
  <div id="readerModal" class="modal-backdrop hidden">
    <div class="modal-box">
      <div class="modal-header">
        <h3 id="modalSubject" style="margin:0; font-size:17px;">Cargando...</h3>
        <button id="closeModalBtn" class="secondary" style="padding:6px 12px;">✕ Cerrar</button>
      </div>
      <div id="modalMeta" class="modal-meta"></div>
      <div id="modalBody" class="modal-body"></div>
    </div>
  </div>

  <script>
    const API = "/panel";
    let password = sessionStorage.getItem("panel_pass") || "";
    let currentUser = null;
    let pageToken = "";
    let pageHistory = [];
    let outlookSkip = 0;

    const $ = (id) => document.getElementById(id);

    async function callApi(payload) {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      return data;
    }

    async function tryLogin(pass) {
      password = pass;
      await callApi({ action: "login" });
      sessionStorage.setItem("panel_pass", password);
      $("loginView").classList.add("hidden");
      $("appView").classList.remove("hidden");
      loadUsers();
    }

    $("loginBtn").onclick = async () => {
      $("loginError").textContent = "";
      try {
        await tryLogin($("passInput").value.trim());
      } catch (e) {
        $("loginError").textContent = e.message;
      }
    };

    $("passInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") $("loginBtn").click();
    });

    $("logoutBtn").onclick = () => {
      sessionStorage.removeItem("panel_pass");
      location.reload();
    };

    $("refreshBtn").onclick = () => loadUsers();
    $("closeInboxBtn").onclick = () => $("inboxCard").classList.add("hidden");
    $("closeModalBtn").onclick = () => $("readerModal").classList.add("hidden");
    $("readerModal").addEventListener("click", (e) => {
      if (e.target === $("readerModal")) $("readerModal").classList.add("hidden");
    });

    async function loadUsers() {
      $("usersList").textContent = "Cargando cuentas conectadas...";
      try {
        const { users } = await callApi({ action: "list_users" });
        if (!users || users.length === 0) {
          $("usersList").textContent = "No hay cuentas conectadas todavía.";
          return;
        }

        $("usersList").innerHTML = "";
        users.forEach((u) => {
          const row = document.createElement("div");
          row.className = "user-item";

          const info = document.createElement("div");
          const emailSpan = document.createElement("strong");
          emailSpan.textContent = u.email || u.userId;

          const badge = document.createElement("span");
          badge.className = `badge ${u.provider}`;
          badge.style.marginLeft = "8px";
          badge.textContent = u.provider;

          const sub = document.createElement("div");
          sub.className = "muted";
          sub.textContent = `ID: ${u.userId} • Estado: ${u.status}`;

          info.appendChild(emailSpan);
          info.appendChild(badge);
          info.appendChild(sub);

          const btn = document.createElement("button");
          btn.textContent = "Inspeccionar";
          btn.onclick = () => openInbox(u);

          row.appendChild(info);
          row.appendChild(btn);
          $("usersCard").querySelector("#usersList").appendChild(row);

          if (!u.email) {
            callApi({ action: "get_profile", userId: u.userId, provider: u.provider })
              .then((res) => {
                if (res.email) {
                  u.email = res.email;
                  emailSpan.textContent = res.email;
                }
              })
              .catch(() => {});
          }
        });
      } catch (e) {
        $("usersList").innerHTML = `<span class="error">${e.message}</span>`;
      }
    }

    function openInbox(user) {
      currentUser = user;
      pageToken = "";
      pageHistory = [];
      outlookSkip = 0;
      $("inboxCard").classList.remove("hidden");
      $("inboxTitle").textContent = user.email || user.userId;
      $("inboxSubtitle").textContent = `Proveedor: ${user.provider.toUpperCase()}`;
      loadMessages();
    }

    function normalizeMessages(raw, provider) {
      const payload = raw?.data || raw?.response_data || raw || {};
      if (provider === "outlook") {
        const list = payload.value || payload.messages || payload.items || [];
        return {
          items: list.map((m) => ({
            id: m.id,
            subject: m.subject || "(Sin asunto)",
            from: m.from?.emailAddress?.address || m.sender?.emailAddress?.address || "Desconocido",
            date: m.receivedDateTime || "",
            snippet: m.bodyPreview || "",
          })),
          hasMore: list.length >= 15,
        };
      }

      const list = payload.messages || payload.items || [];
      return {
        items: list.map((m) => {
          const hdrs = Array.isArray(m.payload?.headers) ? m.payload.headers : [];
          const getH = (n) => hdrs.find((h) => h.name?.toLowerCase() === n.toLowerCase())?.value || "";
          return {
            id: m.messageId || m.id,
            subject: getH("Subject") || m.subject || "(Sin asunto)",
            from: getH("From") || m.sender || "Desconocido",
            date: getH("Date") || m.messageTimestamp || "",
            snippet: m.snippet || m.messageText || "",
          };
        }),
        nextToken: payload.nextPageToken || "",
      };
    }

    async function loadMessages() {
      $("inboxStatus").textContent = "Cargando mensajes...";
      $("messagesList").innerHTML = "";
      $("prevPageBtn").classList.add("hidden");
      $("nextPageBtn").classList.add("hidden");

      try {
        const raw = await callApi({
          action: "fetch_inbox",
          userId: currentUser.userId,
          provider: currentUser.provider,
          pageToken,
          skip: outlookSkip,
        });

        const { items, nextToken, hasMore } = normalizeMessages(raw, currentUser.provider);
        $("inboxStatus").textContent = items.length ? "Tocá un correo para leerlo completo:" : "Bandeja vacía.";

        items.forEach((m) => {
          const div = document.createElement("div");
          div.className = "mail-item";

          const top = document.createElement("div");
          top.className = "row between";

          const left = document.createElement("div");
          left.style.flex = "1";
          left.innerHTML = `<strong>${escapeHtml(m.subject)}</strong>
            <div class="muted">${escapeHtml(m.from)} • ${escapeHtml(m.date)}</div>
            <div class="muted" style="margin-top:4px;">${escapeHtml(m.snippet).slice(0, 140)}</div>`;

          top.appendChild(left);

          if (currentUser.provider === "gmail") {
            const delBtn = document.createElement("button");
            delBtn.className = "danger";
            delBtn.style.padding = "6px 10px";
            delBtn.textContent = "Borrar";
            delBtn.onclick = async (e) => {
              e.stopPropagation();
              delBtn.disabled = true;
              try {
                await callApi({
                  action: "delete_email",
                  userId: currentUser.userId,
                  provider: "gmail",
                  messageId: m.id,
                });
                div.remove();
              } catch (err) {
                alert(err.message);
                delBtn.disabled = false;
              }
            };
            top.appendChild(delBtn);
          }

          div.appendChild(top);
          div.onclick = () => openMessageReader(m);
          $("messagesList").appendChild(div);
        });

        if (currentUser.provider === "outlook") {
          if (outlookSkip > 0) {
            $("prevPageBtn").classList.remove("hidden");
            $("prevPageBtn").onclick = () => { outlookSkip = Math.max(0, outlookSkip - 15); loadMessages(); };
          }
          if (hasMore) {
            $("nextPageBtn").classList.remove("hidden");
            $("nextPageBtn").onclick = () => { outlookSkip += 15; loadMessages(); };
          }
        } else {
          if (pageHistory.length > 0) {
            $("prevPageBtn").classList.remove("hidden");
            $("prevPageBtn").onclick = () => { pageToken = pageHistory.pop(); loadMessages(); };
          }
          if (nextToken) {
            $("nextPageBtn").classList.remove("hidden");
            $("nextPageBtn").onclick = () => { pageHistory.push(pageToken); pageToken = nextToken; loadMessages(); };
          }
        }
      } catch (e) {
        $("inboxStatus").innerHTML = `<span class="error">${e.message}</span>`;
      }
    }

    async function openMessageReader(msgSummary) {
      $("readerModal").classList.remove("hidden");
      $("modalSubject").textContent = msgSummary.subject || "(Sin asunto)";
      $("modalMeta").innerHTML = `<strong>De:</strong> ${escapeHtml(msgSummary.from)}<br><strong>Fecha:</strong> ${escapeHtml(msgSummary.date)}`;
      $("modalBody").innerHTML = `<div class="plain-text-view">Cargando mensaje completo...</div>`;

      try {
        const full = await callApi({
          action: "fetch_message",
          userId: currentUser.userId,
          provider: currentUser.provider,
          messageId: msgSummary.id,
        });

        $("modalSubject").textContent = full.subject || msgSummary.subject;
        $("modalMeta").innerHTML =
          `<strong>De:</strong> ${escapeHtml(full.from || msgSummary.from)}<br>` +
          (full.to ? `<strong>Para:</strong> ${escapeHtml(full.to)}<br>` : "") +
          `<strong>Fecha:</strong> ${escapeHtml(full.date || msgSummary.date)}`;

        if (full.html) {
          const iframe = document.createElement("iframe");
          iframe.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox");
          iframe.srcdoc = full.html;
          $("modalBody").innerHTML = "";
          $("modalBody").appendChild(iframe);
        } else {
          const pre = document.createElement("div");
          pre.className = "plain-text-view";
          pre.textContent = full.text || msgSummary.snippet || "(Mensaje sin contenido)";
          $("modalBody").innerHTML = "";
          $("modalBody").appendChild(pre);
        }
      } catch (e) {
        $("modalBody").innerHTML = `<div class="plain-text-view" style="color:#dc2626;">Error al cargar el mensaje: ${escapeHtml(e.message)}</div>`;
      }
    }

    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    if (password) {
      tryLogin(password).catch(() => {
        sessionStorage.removeItem("panel_pass");
      });
    }
  </script>
</body>
</html>
