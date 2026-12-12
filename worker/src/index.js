// Eye Yoga Tracker — GitHub App OAuth helper (Cloudflare Worker)
// Does only the parts that need the client secret: code -> token exchange and token refresh.
// No secrets live in this repo. Config comes from Worker secrets (GH_CLIENT_ID / GH_CLIENT_SECRET)
// or from KV (written once by the one-time /setup manifest flow).

const PAGE_URL = "https://kelvin30708.github.io/eye-yoga-notes/";
const ALLOWED_ORIGIN = "https://kelvin30708.github.io";
const APP_NAME = "Eye Yoga Sync kelvin30708"; // GitHub App names are max 34 chars and globally unique
const STATE_RE = /^[A-Za-z0-9_-]{16,128}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const base = url.origin;
    try {
      if (request.method === "OPTIONS") return cors(request, new Response(null, { status: 204 }));
      switch (url.pathname) {
        case "/": return text("eye-yoga-auth ok\n");
        case "/status": return cors(request, json({ configured: !!(await getConfig(env)).client_id }));
        case "/login": return login(url, base, env);
        case "/callback": return callback(url, base, env);
        case "/refresh": return refresh(request, env);
        case "/setup": return setup(url, base, env);
        case "/setup-callback": return setupCallback(url, env);
      }
      return text("not found\n", 404);
    } catch (e) {
      return text("server error\n", 500);
    }
  },
};

function text(s, status = 200) { return new Response(s, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } }); }
function html(s, status = 200) { return new Response(s, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } }); }
function json(o, status = 200) { return new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
function cors(request, res) {
  const r = new Response(res.body, res);
  if (request.headers.get("Origin") === ALLOWED_ORIGIN) {
    r.headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    r.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    r.headers.set("Access-Control-Allow-Headers", "Content-Type");
    r.headers.set("Access-Control-Max-Age", "86400");
    r.headers.set("Vary", "Origin");
  }
  return r;
}
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function rand(n) { const b = crypto.getRandomValues(new Uint8Array(n || 24)); let s = ""; for (const x of b) s += x.toString(16).padStart(2, "0"); return s; }
function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i !== a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function getConfig(env) {
  const kv = env.CONFIG;
  return {
    client_id: env.GH_CLIENT_ID || (kv && (await kv.get("client_id"))) || "",
    client_secret: env.GH_CLIENT_SECRET || (kv && (await kv.get("client_secret"))) || "",
    slug: (kv && (await kv.get("slug"))) || "",
  };
}

function backToPage(params) {
  const frag = new URLSearchParams(params).toString();
  return new Response(null, { status: 302, headers: { Location: PAGE_URL + "#" + frag, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}

async function login(url, base, env) {
  const cfg = await getConfig(env);
  const state = url.searchParams.get("state") || "";
  if (!cfg.client_id) return html("<meta charset=utf-8><p>GitHub 登入尚未設定完成。</p>", 503);
  if (!STATE_RE.test(state)) return text("bad state\n", 400);
  const q = new URLSearchParams({ client_id: cfg.client_id, redirect_uri: base + "/callback", state: state });
  return new Response(null, { status: 302, headers: { Location: "https://github.com/login/oauth/authorize?" + q, "cache-control": "no-store" } });
}

async function exchange(env, body) {
  const cfg = await getConfig(env);
  // GitHub sometimes answers this endpoint with HTTP 429 {"code":"429","message":"Access to this site has been restricted..."}
  // (no "error" field), which used to surface as a bare "exchange_failed". Retry those a couple of times, then report the reason.
  const payload = JSON.stringify(Object.assign({ client_id: cfg.client_id, client_secret: cfg.client_secret }, body));
  let status = 0, raw = "", j = {};
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise(function (r) { setTimeout(r, attempt * 1500); });
    const res = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "eye-yoga-auth" },
      body: payload,
    });
    status = res.status;
    raw = await res.text();
    try { j = JSON.parse(raw); } catch (e) {
      j = {};
      if (raw.indexOf("=") > 0 && raw.indexOf("<") < 0) { const f = new URLSearchParams(raw.trim()); f.forEach(function (v, k) { j[k] = v; }); }
    }
    if (j.access_token || j.error) break;
    if (!(status === 429 || status >= 500)) break;
  }
  if (!j.access_token) {
    if (j.error) return { error: String(j.error).slice(0, 60) };
    if (status === 429) return { error: "rate_limited" };
    return { error: "exchange_failed_http_" + status };
  }
  return {
    access_token: j.access_token,
    expires_in: j.expires_in ? String(j.expires_in) : "",
    refresh_token: j.refresh_token || "",
    refresh_token_expires_in: j.refresh_token_expires_in ? String(j.refresh_token_expires_in) : "",
  };
}

async function callback(url, base, env) {
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  const err = url.searchParams.get("error");
  if (err) return backToPage({ error: err.slice(0, 60), state: state });
  if (!code || !STATE_RE.test(state)) return backToPage({ error: "bad_request", state: STATE_RE.test(state) ? state : "" });
  const r = await exchange(env, { code: code, redirect_uri: base + "/callback" });
  if (r.error) return backToPage({ error: r.error, state: state });
  return backToPage(Object.assign({}, r, { state: state }));
}

async function refresh(request, env) {
  if (request.method !== "POST") return cors(request, json({ error: "method" }, 405));
  if (request.headers.get("Origin") !== ALLOWED_ORIGIN) return json({ error: "forbidden" }, 403);
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const rt = body && typeof body.refresh_token === "string" ? body.refresh_token : "";
  if (!rt || rt.length > 200) return cors(request, json({ error: "bad_request" }, 400));
  const r = await exchange(env, { grant_type: "refresh_token", refresh_token: rt });
  if (r.error) return cors(request, json({ error: r.error }, 400));
  return cors(request, json(r));
}

// ---- One-time GitHub App registration through the manifest flow ----
function manifest(base) {
  return {
    name: APP_NAME,
    url: PAGE_URL,
    description: "Syncs the eye yoga tracker data to the private repo kelvin30708/eye-yoga-data.",
    hook_attributes: { url: base + "/webhook", active: false },
    redirect_url: base + "/setup-callback",
    callback_urls: [base + "/callback"],
    setup_url: PAGE_URL,
    public: false,
    default_permissions: { contents: "write", metadata: "read" },
    default_events: [],
  };
}

async function setup(url, base, env) {
  const cfg = await getConfig(env);
  if (cfg.client_id) return text("already configured\n", 410);
  if (!env.SETUP_KEY || !safeEq(url.searchParams.get("key") || "", env.SETUP_KEY)) return text("forbidden\n", 403);
  const state = rand(16);
  await env.CONFIG.put("setupstate:" + state, "1", { expirationTtl: 3600 });
  const m = JSON.stringify(manifest(base));
  return html('<!doctype html><meta charset="utf-8"><title>建立 GitHub App</title>' +
    '<body style="font-family:system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem">' +
    '<h1>建立 GitHub App</h1><p>按下按鈕後會前往 GitHub，確認名稱後按綠色的 <b>Create GitHub App</b>。</p>' +
    '<form id="f" method="post" action="https://github.com/settings/apps/new?state=' + esc(state) + '">' +
    '<input type="hidden" name="manifest" value="' + esc(m) + '">' +
    '<button type="submit" style="font-size:1.1rem;padding:.6rem 1rem">前往 GitHub 建立</button></form></body>');
}

async function setupCallback(url, env) {
  const cfg = await getConfig(env);
  if (cfg.client_id) return text("already configured\n", 410);
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  if (!/^[a-f0-9]{32}$/.test(state) || !/^[A-Za-z0-9]{10,80}$/.test(code)) return text("bad request\n", 400);
  if (!(await env.CONFIG.get("setupstate:" + state))) return text("state expired\n", 400);
  await env.CONFIG.delete("setupstate:" + state);
  const res = await fetch("https://api.github.com/app-manifests/" + code + "/conversions", {
    method: "POST",
    headers: { Accept: "application/vnd.github+json", "User-Agent": "eye-yoga-auth", "X-GitHub-Api-Version": "2022-11-28" },
  });
  const j = await res.json().catch(function () { return {}; });
  if (!j.client_id || !j.client_secret || !j.slug) return text("conversion failed (" + res.status + ")\n", 502);
  // Only the OAuth credentials are kept. The app's private key and webhook secret are discarded (not needed).
  await env.CONFIG.put("client_id", j.client_id);
  await env.CONFIG.put("client_secret", j.client_secret);
  await env.CONFIG.put("slug", j.slug);
  const install = "https://github.com/apps/" + encodeURIComponent(j.slug) + "/installations/new";
  return html('<!doctype html><meta charset="utf-8"><title>完成</title>' +
    '<body style="font-family:system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem">' +
    '<h1>GitHub App 已建立 ✅</h1><p>金鑰已安全存在伺服器，不會顯示在畫面上。最後一步：把它安裝到 <b>eye-yoga-data</b>。</p>' +
    '<p><a href="' + esc(install) + '" style="font-size:1.1rem">前往安裝 →</a></p>' +
    '<p>安裝時選 <b>Only select repositories</b>，只勾選 <code>eye-yoga-data</code>。</p></body>');
}
