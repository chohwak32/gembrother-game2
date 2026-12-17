const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token"
};

// Publicly readable tables exposed through the unauthenticated /api/d1/:table GET endpoint.
const PUBLIC_READ_TABLES = new Set([
  "games",
  "game_thumbnails",
  "game_comments",
  "board_posts",
  "game_titles"
]);

// Sensitive tables. These are never exposed without a verified admin token.
const ADMIN_ONLY_TABLES = new Set([
  "users",
  "app_settings"
]);

const NON_ROM_TABLES = new Set([
  ...PUBLIC_READ_TABLES,
  ...ADMIN_ONLY_TABLES
]);

const BOARD_REQUEST_STATUSES = ["pending", "in_progress", "completed"];

// request / free: anyone may read and post (guests with a nickname).
// notice: official announcements, written and deleted by the admin only, readable by all.
const BOARD_NAMES = ["request", "free", "notice"];
const BOARD_NOTICE = "notice";
const BOARD_TITLE_MAX = 120;
const BOARD_CONTENT_MAX = 2000;

function normalizeBoardName(value) {
  const name = String(value || "").toLowerCase().trim();
  return BOARD_NAMES.indexOf(name) >= 0 ? name : "";
}

function json(data, status) {
  return new Response(JSON.stringify(data, null, 2), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS_HEADERS)
  });
}

function htmlFallback() {
  return new Response(
    `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GemBrother</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 40px auto; max-width: 780px; padding: 0 16px; line-height: 1.6; background: #0f1115; color: #f3f4f6; }
    code { background: #1c2029; padding: 2px 6px; border-radius: 6px; color: #fbbf24; }
    a { color: #f87171; }
  </style>
</head>
<body>
  <h1>GemBrother</h1>
  <p>정적 빌드 에셋(<code>dist/index.html</code>)이 아직 연결되지 않았습니다. Cloudflare 빌드 명령을 <code>npm install && npm run build</code>로 설정한 뒤 다시 배포해 주세요.</p>
  <p>ROM 바이너리는 R2(<code>gembrother-rom-storage</code>), ROM 외 데이터는 D1(<code>gembrother-rom-db</code> / <code>gembrother-rom-db2</code>)로 분리되어 있습니다.</p>
  <p><a href="/api/d1/status">/api/d1/status</a></p>
</body>
</html>`,
    {
      status: 200,
      headers: Object.assign({ "Content-Type": "text/html; charset=utf-8" }, CORS_HEADERS)
    }
  );
}

function inferCoreFromKey(key, platform) {
  const lower = String(key || "").toLowerCase();
  const ext = lower.includes(".") ? lower.split(".").pop() : "";
  const mapByExt = {
    nes: "nes", fds: "nes",
    smc: "snes", sfc: "snes",
    gb: "gb", gbc: "gbc",
    gba: "gba",
    n64: "n64", z64: "n64", v64: "n64",
    md: "segaMD", gen: "segaMD", bin: "segaMD",
    sms: "segaMS", gg: "segaGG",
    pce: "pce",
    ngp: "ngp", ngc: "ngp",
    ws: "ws", wsc: "ws",
    a26: "atari2600", a78: "atari7800", lnx: "lynx",
    nds: "nds",
    psx: "psx", chd: "psx", cue: "psx",
    zip: "arcade", "7z": "arcade"
  };
  if (ext && mapByExt[ext]) return mapByExt[ext];
  const p = String(platform || "").toLowerCase();
  if (p.includes("snes") || p.includes("super")) return "snes";
  if (p.includes("gbc")) return "gbc";
  if (p.includes("gba")) return "gba";
  if (p.includes("gb")) return "gb";
  if (p.includes("n64")) return "n64";
  if (p.includes("md") || p.includes("genesis") || p.includes("mega")) return "segaMD";
  if (p.includes("arcade") || p.includes("mame") || p.includes("cps")) return "arcade";
  return "nes";
}

function inferPlatformFromKey(key) {
  const lower = String(key || "").toLowerCase();
  const segments = lower.split("/").slice(0, -1);
  const folderMap = {
    nes: "NES", fc: "FC", famicom: "FC",
    snes: "SNES", sfc: "SFC",
    gb: "GB", gbc: "GBC", gba: "GBA",
    n64: "N64", md: "MD", genesis: "MD", megadrive: "MD", sega: "MD",
    arcade: "ARCADE", mame: "MAME", cps1: "CPS1", cps2: "CPS2", neogeo: "ARCADE", fba: "ARCADE", fbneo: "ARCADE",
    psx: "PSX", ps1: "PSX", playstation: "PSX", nds: "NDS", pce: "PCE", sms: "SMS", gg: "GG"
  };
  for (const seg of segments) {
    if (folderMap[seg]) return folderMap[seg];
  }
  if (lower.endsWith(".smc") || lower.endsWith(".sfc")) return "SNES";
  if (lower.endsWith(".gba")) return "GBA";
  if (lower.endsWith(".gbc")) return "GBC";
  if (lower.endsWith(".gb")) return "GB";
  if (lower.endsWith(".z64") || lower.endsWith(".n64") || lower.endsWith(".v64")) return "N64";
  if (lower.endsWith(".nds")) return "NDS";
  if (lower.endsWith(".md") || lower.endsWith(".gen")) return "MD";
  if (lower.endsWith(".pce") || lower.endsWith(".sgx")) return "PCE";
  if (lower.endsWith(".chd") || lower.endsWith(".cue") || lower.endsWith(".pbp") || lower.endsWith(".iso")) return "PSX";
  if (lower.endsWith(".zip") || lower.endsWith(".7z")) return "ARCADE";
  return "NES";
}


async function sha256Hex(text) {
  const buf = new TextEncoder().encode(String(text || ""));
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map(function (b) {
    return b.toString(16).padStart(2, "0");
  }).join("");
}

/* ------------------------------------------------------------------ *
 * Session / admin tokens (HMAC-SHA256 signed, no unsigned fallback)  *
 * ------------------------------------------------------------------ */

const USER_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const HMAC_KEY_CACHE = new Map();
let AUTH_SECRET_CACHE = "";

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes)).map(function (b) {
    return b.toString(16).padStart(2, "0");
  }).join("");
}

function b64urlEncodeUtf8(text) {
  const bytes = new TextEncoder().encode(String(text));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecodeUtf8(text) {
  const norm = String(text || "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = norm.length % 4 === 0 ? norm : norm + "=".repeat(4 - (norm.length % 4));
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function timingSafeEqualHex(a, b) {
  const left = String(a || "");
  const right = String(b || "");
  if (left.length !== right.length || left.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

async function getHmacKey(secret) {
  const material = String(secret);
  const cached = HMAC_KEY_CACHE.get(material);
  if (cached) return cached;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(material),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  HMAC_KEY_CACHE.set(material, key);
  return key;
}

async function hmacHex(secret, message) {
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(message)));
  return bytesToHex(sig);
}

// Secret resolution order: explicit Wrangler secret, then a random secret that is
// generated once and stored in D1 app_settings. When neither is available the caller
// fails closed: no token can be signed or verified.
async function resolveAuthSecret(env) {
  const fromEnv = env && (env.AUTH_SECRET || env.ADMIN_TOKEN || env.ADMIN_PASSWORD);
  if (fromEnv && String(fromEnv).trim()) return "env:" + String(fromEnv).trim();
  if (AUTH_SECRET_CACHE) return AUTH_SECRET_CACHE;
  const db = pickDb(env);
  if (!db) return "";
  try {
    await ensureSettingsTable(db);
    const row = await db
      .prepare('SELECT value FROM "app_settings" WHERE key = ?')
      .bind("AUTH_SECRET")
      .first();
    if (row && row.value && String(row.value).trim().length >= 32) {
      AUTH_SECRET_CACHE = "d1:" + String(row.value).trim();
      return AUTH_SECRET_CACHE;
    }
    const generated = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    await db
      .prepare('INSERT OR REPLACE INTO "app_settings" (key, value, updated_at) VALUES (?, ?, ?)')
      .bind("AUTH_SECRET", generated, Date.now())
      .run();
    AUTH_SECRET_CACHE = "d1:" + generated;
    return AUTH_SECRET_CACHE;
  } catch (e) {
    return "";
  }
}

async function signToken(payload, env) {
  const secret = await resolveAuthSecret(env);
  if (!secret) return "";
  const body = b64urlEncodeUtf8(JSON.stringify(payload));
  const signature = await hmacHex(secret, body);
  return "gb." + body + "." + signature;
}

async function verifyToken(token, env) {
  const raw = String(token || "").trim();
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3 || parts[0] !== "gb") return null;
  const secret = await resolveAuthSecret(env);
  if (!secret) return null;
  const expected = await hmacHex(secret, parts[1]);
  if (!timingSafeEqualHex(expected, parts[2])) return null;
  let payload = null;
  try {
    payload = JSON.parse(b64urlDecodeUtf8(parts[1]));
  } catch (e) {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  const exp = Number(payload.exp || 0);
  if (!exp || exp <= Date.now()) return null;
  return payload;
}

async function makeUserToken(user, env) {
  return signToken(
    {
      typ: "user",
      sub: String(user.id || ""),
      username: String(user.username || ""),
      nick: String(user.nickname || user.username || ""),
      role: user.role === "admin" ? "admin" : "user",
      exp: Date.now() + USER_TOKEN_TTL_MS
    },
    env
  );
}

async function makeAdminToken(env) {
  return signToken(
    {
      typ: "admin",
      sub: "admin-root",
      username: "admin",
      nick: "admin",
      role: "admin",
      exp: Date.now() + ADMIN_TOKEN_TTL_MS
    },
    env
  );
}

async function readAuth(request, env) {
  const headers = request.headers;
  let token = "";
  const authHeader = headers.get("authorization") || "";
  const bearer = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearer) token = bearer[1].trim();
  if (!token) token = String(headers.get("x-admin-token") || "").trim();
  if (!token) return null;
  return await verifyToken(token, env);
}

function isAdminAuth(auth) {
  return Boolean(auth && (auth.typ === "admin" || auth.role === "admin"));
}

async function requireAdminAuth(request, env) {
  const auth = await readAuth(request, env);
  if (!auth) {
    return {
      auth: null,
      response: json({ ok: false, error: "관리자 인증이 필요합니다. 다시 로그인해 주세요." }, 401)
    };
  }
  if (!isAdminAuth(auth)) {
    return { auth: auth, response: json({ ok: false, error: "관리자 권한이 없습니다." }, 403) };
  }
  return { auth: auth, response: null };
}

async function getTableColumns(db, table) {
  const safeTable = String(table || "").replace(/"/g, "");
  const res = await db.prepare('PRAGMA table_info("' + safeTable + '")').all();
  const rows = res && Array.isArray(res.results) ? res.results : [];
  return new Set(
    rows.map(function (r) {
      return String(r && r.name ? r.name : "");
    }).filter(Boolean)
  );
}

// Adds a column when the live D1 table does not have it yet, then verifies it really
// exists. A failure that leaves the column missing is raised instead of swallowed.
async function addColumnIfMissing(db, table, column, type) {
  let cols = await getTableColumns(db, table);
  if (!cols.size) return cols;
  if (cols.has(column)) return cols;
  let alterError = null;
  try {
    await db.prepare('ALTER TABLE "' + table + '" ADD COLUMN "' + column + '" ' + type).run();
  } catch (e) {
    alterError = e;
  }
  cols = await getTableColumns(db, table);
  if (!cols.has(column)) {
    throw new Error(
      '"' + table + '" 테이블에 "' + column + '" 컬럼을 추가하지 못했습니다: ' +
        (alterError && alterError.message ? alterError.message : "unknown error")
    );
  }
  return cols;
}

// Live D1 uses board_type / author_nickname / updated_at; older local databases used
// board / user_id. Both shapes are handled by inspecting PRAGMA table_info.
async function ensureBoardPostsTable(db) {
  let cols = await getTableColumns(db, "board_posts");
  if (!cols.size) {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS "board_posts" (id TEXT PRIMARY KEY, board_type TEXT NOT NULL, author_nickname TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL, platform TEXT, request_status TEXT DEFAULT \'pending\', author_id TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)'
      )
      .run();
    cols = await getTableColumns(db, "board_posts");
  }
  const optionalColumns = [
    ["board_type", "TEXT"],
    ["author_nickname", "TEXT"],
    ["platform", "TEXT"],
    ["request_status", "TEXT DEFAULT 'pending'"],
    ["author_id", "TEXT"],
    ["updated_at", "INTEGER"]
  ];
  for (const pair of optionalColumns) {
    cols = await addColumnIfMissing(db, "board_posts", pair[0], pair[1]);
  }
  return cols;
}

async function ensureGameCommentsTable(db) {
  let cols = await getTableColumns(db, "game_comments");
  if (!cols.size) {
    await db
      .prepare(
        'CREATE TABLE IF NOT EXISTS "game_comments" (id TEXT PRIMARY KEY, game_id TEXT NOT NULL, author_nickname TEXT, content TEXT NOT NULL, created_at INTEGER NOT NULL)'
      )
      .run();
    cols = await getTableColumns(db, "game_comments");
  }
  cols = await addColumnIfMissing(db, "game_comments", "author_nickname", "TEXT");
  return cols;
}

function mapBoardPostRow(row, boardFallback) {
  const r = row || {};
  const rawStatus = String(r.request_status || "pending");
  const status = BOARD_REQUEST_STATUSES.indexOf(rawStatus) >= 0 ? rawStatus : "pending";
  return {
    id: r.id,
    boardType: r.board_type || r.board || boardFallback || "free",
    title: r.title || "",
    content: r.content || "",
    platform: r.platform || undefined,
    requestStatus: status,
    authorId: r.author_id || r.user_id || undefined,
    authorNickname: r.author_nickname || r.user_id || "익명",
    likesCount: 0,
    createdAt: r.created_at ? new Date(Number(r.created_at)).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(Number(r.updated_at)).toISOString() : undefined
  };
}

function mapCommentRow(row, gameIdFallback) {
  const r = row || {};
  const author = r.author_nickname || r.user_id || "익명";
  return {
    id: r.id,
    gameId: r.game_id || gameIdFallback || "",
    author: author,
    authorNickname: author,
    content: r.content || "",
    createdAt: r.created_at ? new Date(Number(r.created_at)).toISOString() : new Date().toISOString()
  };
}

async function ensureUsersTable(db) {
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS "users" (id TEXT PRIMARY KEY, username TEXT UNIQUE, email TEXT, nickname TEXT, password_hash TEXT, role TEXT DEFAULT \'user\', status TEXT DEFAULT \'active\', created_at INTEGER NOT NULL, last_login_at INTEGER)'
  ).run().catch(function () {});
  const columns = [
    ["username", "TEXT"],
    ["nickname", "TEXT"],
    ["password_hash", "TEXT"],
    ["status", "TEXT DEFAULT 'active'"],
    ["last_login_at", "INTEGER"],
    ["role", "TEXT DEFAULT 'user'"]
  ];
  for (const pair of columns) {
    await addColumnIfMissing(db, "users", pair[0], pair[1]);
  }
}

async function ensureSettingsTable(db) {
  if (!db) return;
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS "app_settings" (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)'
  ).run().catch(function () {});
}

async function getMailConfig(env) {
  let apiKey = env && (env.RESEND_API_KEY || env.RESEND_KEY || env.MAIL_API_KEY)
    ? String(env.RESEND_API_KEY || env.RESEND_KEY || env.MAIL_API_KEY).trim()
    : "";
  let fromAddr = (env && (env.MAIL_FROM || env.RESEND_FROM))
    ? String(env.MAIL_FROM || env.RESEND_FROM).trim()
    : "";
  const source = { apiKey: apiKey ? "worker_env" : "none", fromAddr: fromAddr ? "worker_env" : "default" };
  const db = pickDb(env);
  if (db) {
    await ensureSettingsTable(db);
    if (!apiKey) {
      const row = await db.prepare('SELECT value FROM "app_settings" WHERE key = ?').bind("RESEND_API_KEY").first().catch(function () { return null; });
      if (row && row.value) {
        apiKey = String(row.value).trim();
        source.apiKey = "d1_settings";
      }
    }
    if (!fromAddr) {
      const frow = await db.prepare('SELECT value FROM "app_settings" WHERE key = ?').bind("MAIL_FROM").first().catch(function () { return null; });
      if (frow && frow.value) {
        fromAddr = String(frow.value).trim();
        source.fromAddr = "d1_settings";
      }
    }
  }
  if (!fromAddr) {
    fromAddr = "GemBrother <onboarding@resend.dev>";
  }
  return { apiKey: apiKey, fromAddr: fromAddr, source: source };
}

async function sendTransactionalEmail(env, toEmail, subject, htmlBody, textBody) {
  const cfg = await getMailConfig(env);
  const apiKey = cfg.apiKey;
  const fromAddr = cfg.fromAddr;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY가 설정되지 않았습니다. Cloudflare Worker Secret 또는 관리자 페이지의 Resend 메일 설정에서 API 키를 입력해 주세요." };
  }
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromAddr,
      to: [toEmail],
      subject: subject,
      html: htmlBody,
      text: textBody
    })
  });
  const data = await resp.json().catch(function () { return {}; });
  if (!resp.ok) {
    const errText = data.message || data.error || ("Resend HTTP " + resp.status);
    const isUnverifiedDomain = /not verified|verify your domain/i.test(String(errText));
    if (isUnverifiedDomain && fromAddr !== "GemBrother <onboarding@resend.dev>") {
      const retryResp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "GemBrother <onboarding@resend.dev>",
          to: [toEmail],
          subject: subject,
          html: htmlBody,
          text: textBody
        })
      });
      const retryData = await retryResp.json().catch(function () { return {}; });
      if (retryResp.ok) {
        return {
          sent: true,
          id: retryData.id || null,
          fallbackFrom: "onboarding@resend.dev",
          warning: "도메인 미인증으로 onboarding@resend.dev로 대체 발송됨"
        };
      }
      const retryErr = retryData.message || retryData.error || errText;
      const sandboxMatch = String(retryErr).match(/own email address \(([^)]+)\)/i);
      const ownerEmail = sandboxMatch ? sandboxMatch[1] : "";
      if (ownerEmail && toEmail.toLowerCase() !== ownerEmail.toLowerCase()) {
        const ownerResp = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: "GemBrother <onboarding@resend.dev>",
            to: [ownerEmail],
            subject: "[Sandbox 알림 - 원래 수신자: " + toEmail + "] " + subject,
            html: "<p>원래 수신자 <strong>" + toEmail + "</strong>로 발송하려 했으나 Resend 샌드박스 제한으로 소유자 메일로 대체 전달되었습니다.</p><hr/>" + htmlBody,
            text: "원래 수신자: " + toEmail + "\n" + textBody
          })
        });
        const ownerData = await ownerResp.json().catch(function () { return {}; });
        if (ownerResp.ok) {
          return {
            sent: true,
            sandboxRedirected: true,
            redirectedTo: ownerEmail,
            id: ownerData.id || null,
            warning: "Resend 도메인 미인증 샌드박스 제한으로 " + ownerEmail + " 주소로 대체 발송되었습니다. 외부 수신자 발송은 resend.com/domains에서 도메인 인증 후 MAIL_FROM을 변경하세요."
          };
        }
      }
      return {
        sent: false,
        sandboxBlocked: true,
        ownerEmail: ownerEmail,
        reason: retryErr + " (Resend 무료/미인증 샌드박스에서는 소유자 메일 외 발송이 차단됩니다. resend.com/domains에서 도메인을 인증하세요.)"
      };
    }
    return { sent: false, reason: errText };
  }
  return { sent: true, id: data.id || null };
}


function normalizeScreenshotUrl(env, rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s) return "";
  if (s.startsWith("r2://screenshots/")) {
    const key = decodeURIComponent(s.slice(5));
    return "/api/screenshots/file?key=" + encodeURIComponent(key);
  }
  if (s.startsWith("screenshots/")) {
    return "/api/screenshots/file?key=" + encodeURIComponent(s);
  }
  return s;
}

function parseDataUrl(dataUrl) {
  const m = String(dataUrl || "").match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!m) return null;
  const mime = m[1].trim().toLowerCase() || "image/png";
  const b64 = m[2].replace(/\s+/g, "");
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg"
    : mime.includes("webp") ? "webp"
    : mime.includes("gif") ? "gif"
    : mime.includes("svg") ? "svg"
    : "png";
  return { mime: mime, bytes: bytes, ext: ext };
}

function safeScreenshotKey(gameId, ext) {
  const cleanId = String(gameId || "game")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120) || "game";
  return "screenshots/" + cleanId + "." + (ext || "png");
}


async function ensureGameThumbnailsTable(db) {
  if (!db) return;
  await db
    .prepare('CREATE TABLE IF NOT EXISTS "game_thumbnails" (game_id TEXT PRIMARY KEY, url TEXT NOT NULL, updated_at INTEGER)')
    .run()
    .catch(function () {});
}

async function saveThumbnailToAllD1(env, gameIds, thumbUrl) {
  const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
  const cleanIds = Array.from(new Set((gameIds || []).map(function (v) { return String(v || "").trim(); }).filter(Boolean)));
  let savedCount = 0;
  for (const db of targets) {
    await ensureGameThumbnailsTable(db);
    for (const gid of cleanIds) {
      if (thumbUrl) {
        let res = await db
          .prepare('INSERT OR REPLACE INTO "game_thumbnails" (game_id, url, updated_at) VALUES (?, ?, ?)')
          .bind(gid, thumbUrl, Date.now())
          .run()
          .catch(function () { return null; });
        if (!res || res.success === false) {
          res = await db
            .prepare('INSERT OR REPLACE INTO "game_thumbnails" (game_id, url) VALUES (?, ?)')
            .bind(gid, thumbUrl)
            .run()
            .catch(function () { return null; });
        }
        if (res && res.success !== false) savedCount += 1;
      } else {
        await db
          .prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?')
          .bind(gid)
          .run()
          .catch(function () {});
      }
    }
  }
  return savedCount;
}

function getD1Targets(env) {
  return [
    { name: "gembrother-rom-db", binding: "DB_PRIMARY", db: env && env.DB_PRIMARY },
    { name: "gembrother-rom-db2", binding: "DB_SECONDARY", db: env && env.DB_SECONDARY }
  ].filter(function (t) {
    return t.db && typeof t.db.prepare === "function";
  });
}

function pickDb(env, requestedDb) {
  if (requestedDb === "secondary" || requestedDb === "gembrother-rom-db2") {
    return (env && env.DB_SECONDARY) || (env && env.DB_PRIMARY);
  }
  return (env && env.DB_PRIMARY) || (env && env.DB_SECONDARY);
}

function assertNonRomTable(table) {
  if (!NON_ROM_TABLES.has(table)) {
    throw new Error("Disallowed table for D1: " + table);
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (request.method === "GET" && path === "/api/d1/status") {
        const targets = getD1Targets(env);
        const statuses = [];
        for (const t of targets) {
          const tablesRes = await t.db
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'")
            .all();
          const tables = (tablesRes && tablesRes.results ? tablesRes.results : []).map(function (r) {
            return r.name;
          });
          const counts = {};
          for (const table of tables) {
            const c = await t.db.prepare('SELECT COUNT(*) AS cnt FROM "' + table + '"').first();
            counts[table] = Number(c && c.cnt ? c.cnt : 0);
          }
          statuses.push({ binding: t.binding, db: t.name, tables: tables, counts: counts });
        }
        return json({ ok: true, d1Targets: statuses, r2Bucket: "gembrother-rom-storage" });
      }

      // Compatibility endpoint for legacy frontend /api/db/games
      if (request.method === "GET" && path === "/api/db/games") {
        const explicitDb = url.searchParams.get("db");
        const targets = explicitDb
          ? [pickDb(env, explicitDb)].filter(Boolean)
          : getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        if (!targets.length) {
          return json({ ok: true, games: [], customThumbnails: {} });
        }
        const customThumbnails = {};
        const gameMap = new Map();
        for (const db of targets) {
          const gamesRes = await db.prepare('SELECT * FROM "games" LIMIT 500').all().catch(function () { return { results: [] }; });
          const thumbsRes = await db.prepare('SELECT * FROM "game_thumbnails" LIMIT 2000').all().catch(function () { return { results: [] }; });
          const titlesRes = await db.prepare('SELECT * FROM "game_titles" LIMIT 2000').all().catch(function () { return { results: [] }; });
          const titleOverrideMap = {};
          for (const tr of (titlesRes && titlesRes.results ? titlesRes.results : [])) {
            if (tr.game_id && tr.title) titleOverrideMap[String(tr.game_id)] = String(tr.title);
          }
          for (const tr of (thumbsRes && thumbsRes.results ? thumbsRes.results : [])) {
            if (tr.game_id && tr.url) {
              const k = String(tr.game_id);
              const normUrl = normalizeScreenshotUrl(env, tr.url);
              customThumbnails[k] = normUrl;
              if (k.startsWith("r2://")) {
                const rawKey = decodeURIComponent(k.slice(5));
                const safeId = "r2-" + encodeURIComponent(rawKey).replace(/[^a-zA-Z0-9_-]/g, "_");
                if (!customThumbnails[safeId]) customThumbnails[safeId] = normUrl;
              }
            }
          }
          for (const r of (gamesRes && gamesRes.results ? gamesRes.results : [])) {
            if (!r || !r.id) continue;
            const r2Key = r.r2_key ? String(r.r2_key) : "";
            const fileName = r.file_name || (r.title ? (r.title + ".bin") : (r.id + ".bin"));
            const mapped = {
              id: r.id,
              title: titleOverrideMap[String(r.id)] || (r2Key && titleOverrideMap["r2://" + r2Key]) || r.title || fileName,
              platform: r.platform || inferPlatformFromKey(r2Key || fileName),
              category: r.category || "",
              pageUrl: "db://" + encodeURIComponent(fileName) + "#" + r.id,
              thumbnail: customThumbnails[r.id],
              fallbackImage: "/screenshots/arcade.png",
              createdAt: r.created_at ? new Date(Number(r.created_at)).toISOString() : undefined,
              localRom: r2Key
                ? {
                    romUrl: "/api/roms/download?key=" + encodeURIComponent(r2Key),
                    r2Key: r2Key,
                    core: inferCoreFromKey(r2Key || fileName, r.platform),
                    fileName: fileName,
                    fileSize: Number(r.file_size || 0)
                  }
                : undefined
            };
            const prev = gameMap.get(r.id);
            if (!prev || (!prev.localRom && mapped.localRom)) {
              gameMap.set(r.id, mapped);
            }
          }
        }
        const mergedTitleOverrides = {};
        const mergedLocalizedOverrides = {};
        for (const db of targets) {
          const tRes = await db.prepare('SELECT * FROM "game_titles" LIMIT 2000').all().catch(function () { return { results: [] }; });
          for (const row of (tRes && tRes.results ? tRes.results : [])) {
            if (row.game_id && row.title) {
              const gid = String(row.game_id);
              mergedTitleOverrides[gid] = String(row.title);
              if (row.localized_titles) {
                try {
                  const parsed = JSON.parse(String(row.localized_titles));
                  if (parsed && typeof parsed === "object") {
                    mergedLocalizedOverrides[gid] = parsed;
                  }
                } catch {}
              }
            }
          }
        }
        const games = Array.from(gameMap.values()).map(function (g) {
          const loc = mergedLocalizedOverrides[g.id] || (g.localRom && g.localRom.r2Key ? mergedLocalizedOverrides["r2://" + g.localRom.r2Key] : undefined);
          return loc ? Object.assign({}, g, { localizedTitles: loc }) : g;
        });
        return json({
          ok: true,
          games: games,
          customThumbnails: customThumbnails,
          customTitles: mergedTitleOverrides,
          customLocalizedTitles: mergedLocalizedOverrides
        });
      }

      const thumbMatch = path.match(/^\/api\/db\/games\/([^/]+)\/thumbnail$/i);
      const titleMatch = path.match(/^\/api\/db\/games\/([^/]+)\/title$/i);
      if (request.method === "PATCH" && titleMatch) {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const gameId = decodeURIComponent(titleMatch[1]);
        const body = await request.json().catch(function () { return {}; });
        const rawLocalized = body && body.localizedTitles && typeof body.localizedTitles === "object" ? body.localizedTitles : null;
        const cleanLocalized = {};
        if (rawLocalized) {
          for (const lang of ["ko", "en", "ja", "zh"]) {
            if (typeof rawLocalized[lang] === "string" && rawLocalized[lang].trim()) {
              cleanLocalized[lang] = rawLocalized[lang].trim();
            }
          }
        }
        const nextTitle =
          (body && typeof body.title === "string" ? body.title.trim() : "") ||
          cleanLocalized.ko ||
          cleanLocalized.en ||
          cleanLocalized.ja ||
          cleanLocalized.zh ||
          "";
        if (nextTitle && !cleanLocalized.ko && !rawLocalized) {
          cleanLocalized.ko = nextTitle;
        }
        const localizedJson = Object.keys(cleanLocalized).length > 0 ? JSON.stringify(cleanLocalized) : null;
        const r2Key = body && typeof body.r2Key === "string" ? body.r2Key.trim() : "";
        const pageUrl = body && typeof body.pageUrl === "string" ? body.pageUrl.trim() : "";
        const platform = body && typeof body.platform === "string" && body.platform.trim() ? body.platform.trim() : "ARCADE";
        const category = body && typeof body.category === "string" ? body.category.trim() : "";
        const fileName = body && typeof body.fileName === "string" ? body.fileName.trim() : "";
        const fileSize = Number(body && body.fileSize ? body.fileSize : 0);
        if (!nextTitle) {
          return json({ ok: false, error: "Title is required." }, 400);
        }
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        let updatedCount = 0;
        let resolvedR2Key = r2Key;
        const aliasKeys = [gameId];
        if (pageUrl) aliasKeys.push(pageUrl);
        if (resolvedR2Key) aliasKeys.push("r2://" + resolvedR2Key);

        for (const db of targets) {
          await db
            .prepare('CREATE TABLE IF NOT EXISTS "game_titles" (game_id TEXT PRIMARY KEY, title TEXT NOT NULL, localized_titles TEXT, updated_at INTEGER)')
            .run()
            .catch(function () {});
          await db
            .prepare('ALTER TABLE "game_titles" ADD COLUMN localized_titles TEXT')
            .run()
            .catch(function () {});
          for (const ak of aliasKeys) {
            let saved = await db
              .prepare('INSERT OR REPLACE INTO "game_titles" (game_id, title, localized_titles, updated_at) VALUES (?, ?, ?, ?)')
              .bind(ak, nextTitle, localizedJson, Date.now())
              .run()
              .catch(function () { return null; });
            if (!saved || saved.success === false) {
              await db
                .prepare('INSERT OR REPLACE INTO "game_titles" (game_id, title, updated_at) VALUES (?, ?, ?)')
                .bind(ak, nextTitle, Date.now())
                .run()
                .catch(function () {});
            }
          }

          let upd = await db
            .prepare('UPDATE "games" SET title = ? WHERE id = ?')
            .bind(nextTitle, gameId)
            .run()
            .catch(function () { return null; });
          let changes = upd && upd.meta && typeof upd.meta.changes === "number" ? upd.meta.changes : 0;
          if (changes === 0 && resolvedR2Key) {
            const updByKey = await db
              .prepare('UPDATE "games" SET title = ? WHERE r2_key = ?')
              .bind(nextTitle, resolvedR2Key)
              .run()
              .catch(function () { return null; });
            changes = updByKey && updByKey.meta && typeof updByKey.meta.changes === "number" ? updByKey.meta.changes : 0;
          }
          updatedCount += changes;
          if (!resolvedR2Key) {
            const row = await db.prepare('SELECT r2_key FROM "games" WHERE id = ? LIMIT 1').bind(gameId).first().catch(function () { return null; });
            if (row && row.r2_key) resolvedR2Key = String(row.r2_key);
          }
          if (changes === 0) {
            const ins = await db
              .prepare('INSERT OR REPLACE INTO "games" (id, platform, category, title, r2_key, file_name, file_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(gameId, platform, category || null, nextTitle, resolvedR2Key || null, fileName || null, fileSize, Date.now())
              .run()
              .catch(function () { return null; });
            if (ins && ins.success !== false) updatedCount += 1;
          }
        }
        if (resolvedR2Key && env && env.ROM_BUCKET) {
          const obj = await env.ROM_BUCKET.get(resolvedR2Key).catch(function () { return null; });
          if (obj) {
            const bytes = await obj.arrayBuffer();
            const prevMeta = obj.customMetadata || {};
            const extMatch = resolvedR2Key.match(/(\.[^.]+)$/);
            const ext = extMatch ? extMatch[1] : ".bin";
            await env.ROM_BUCKET.put(resolvedR2Key, bytes, {
              httpMetadata: obj.httpMetadata,
              customMetadata: Object.assign({}, prevMeta, { originalName: nextTitle + ext, title: nextTitle })
            }).catch(function () {});
          }
        }
        return json({ ok: true, gameId: gameId, title: nextTitle, r2Key: resolvedR2Key || null, updatedCount: updatedCount });
      }

      if (request.method === "PATCH" && thumbMatch) {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const gameId = decodeURIComponent(thumbMatch[1]);
        const body = await request.json().catch(function () { return {}; });
        const thumbUrl = body && typeof body.thumbnail === "string" ? body.thumbnail : "";
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        for (const db of targets) {
          if (thumbUrl) {
            await db
              .prepare('INSERT OR REPLACE INTO "game_thumbnails" (game_id, url, updated_at) VALUES (?, ?, ?)')
              .bind(gameId, thumbUrl, Date.now())
              .run()
              .catch(function () {});
          } else {
            await db
              .prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?')
              .bind(gameId)
              .run()
              .catch(function () {});
          }
        }
        return json({ ok: true, gameId: gameId, thumbnail: thumbUrl || null });
      }

      // Compatibility endpoint for legacy frontend /api/retrogames/catalog
      if (request.method === "GET" && path === "/api/retrogames/catalog") {
        return json({ ok: true, games: [] });
      }

      // Community boards -> D1 board_posts (live schema: board_type, author_nickname, updated_at)
      const boardMatch = path.match(/^\/api\/boards\/([a-z0-9_-]+)\/posts$/i);
      const boardStatusMatch = path.match(/^\/api\/boards\/([a-z0-9_-]+)\/posts\/([^/]+)\/status$/i);
      const boardPostMatch = path.match(/^\/api\/boards\/([a-z0-9_-]+)\/posts\/([^/]+)$/i);

      if (boardMatch) {
        const board = boardMatch[1];
        const boardName = normalizeBoardName(board);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);

        if (request.method === "GET") {
          const cols = await ensureBoardPostsTable(db);
          const hasBoardType = cols.has("board_type");
          const hasBoard = cols.has("board");
          const whereClause =
            hasBoardType && hasBoard
              ? 'WHERE ("board_type" = ? OR "board" = ?)'
              : 'WHERE "' + (hasBoardType ? "board_type" : "board") + '" = ?';
          const filtered = db.prepare(
            'SELECT * FROM "board_posts" ' + whereClause + " ORDER BY created_at DESC LIMIT 100"
          );
          const res = hasBoardType && hasBoard
            ? await filtered.bind(board, board).all()
            : await filtered.bind(board).all();
          const posts = (res && res.results ? res.results : []).map(function (r) {
            return mapBoardPostRow(r, board);
          });
          return json({ ok: true, posts: posts });
        }

        if (request.method === "POST") {
          if (!boardName) {
            return json({ ok: false, error: "지원하지 않는 게시판입니다." }, 400);
          }
          const body = await request.json().catch(function () { return {}; });
          const title = String(body.title || "").trim();
          const content = String(body.content || "").trim();
          if (!title || !content) {
            return json({ ok: false, error: "제목과 내용을 모두 입력해 주세요." }, 400);
          }
          if (title.length > BOARD_TITLE_MAX) {
            return json({ ok: false, error: "제목은 " + BOARD_TITLE_MAX + "자 이내로 입력해 주세요." }, 400);
          }
          if (content.length > BOARD_CONTENT_MAX) {
            return json({ ok: false, error: "내용은 " + BOARD_CONTENT_MAX + "자 이내로 입력해 주세요." }, 400);
          }
          // Guests may post on the request and free boards; notices stay admin-only.
          // A stale/expired token must not block a guest post, so treat it as anonymous.
          const auth = await readAuth(request, env).catch(function () { return null; });
          if (boardName === BOARD_NOTICE && !(auth && isAdminAuth(auth))) {
            return json({ ok: false, error: "공지사항은 관리자만 작성할 수 있습니다." }, 403);
          }
          const cols = await ensureBoardPostsTable(db);
          const authorId = auth ? String(auth.sub || "") : "";
          const authorNickname = auth
            ? String(body.authorNickname || auth.nick || auth.username || "").trim().slice(0, 40) ||
              (isAdminAuth(auth) ? "관리자" : "회원")
            : String(body.authorNickname || "").trim().slice(0, 40) || "비회원";
          const now = Date.now();
          const id = "post-" + now + "-" + Math.random().toString(36).slice(2, 7);
          const insertCols = [];
          const insertValues = [];
          const push = function (column, value) {
            if (cols.has(column)) {
              insertCols.push(column);
              insertValues.push(value);
            }
          };
          push("id", id);
          // 과거 스키마(board) 와 운영 스키마(board_type) 컬럼이 둘 다 있으면 양쪽에 같은 값을 넣는다.
          push("board_type", boardName);
          push("board", boardName);
          push("author_nickname", authorNickname);
          push("author_id", authorId);
          push("user_id", authorId);
          push("title", title);
          push("content", content);
          push("platform", boardName === "request" ? String(body.platform || "").trim().slice(0, 60) || null : null);
          push("request_status", "pending");
          push("created_at", now);
          push("updated_at", now);
          const sql =
            'INSERT INTO "board_posts" (' +
            insertCols.map(function (c) { return '"' + c + '"'; }).join(", ") +
            ") VALUES (" +
            insertCols.map(function () { return "?"; }).join(", ") +
            ")";
          try {
            const stmt = db.prepare(sql);
            await stmt.bind.apply(stmt, insertValues).run();
          } catch (e) {
            return json(
              {
                ok: false,
                error: "게시글 저장 실패: " + (e && e.message ? e.message : String(e))
              },
              500
            );
          }
          const saved = await db.prepare('SELECT * FROM "board_posts" WHERE id = ? LIMIT 1').bind(id).first();
          const post = saved
            ? mapBoardPostRow(saved, boardName)
            : {
                id: id,
                boardType: boardName,
                title: title,
                content: content,
                platform: boardName === "request" ? String(body.platform || "") : undefined,
                requestStatus: "pending",
                authorId: authorId || undefined,
                authorNickname: authorNickname,
                likesCount: 0,
                createdAt: new Date(now).toISOString(),
                updatedAt: new Date(now).toISOString()
              };
          return json({ ok: true, post: post }, 201);
        }

        return json({ ok: false, error: "Method not allowed" }, 405);
      }

      if (boardStatusMatch && request.method === "PATCH") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const board = boardStatusMatch[1];
        const postId = decodeURIComponent(boardStatusMatch[2]);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);
        const body = await request.json().catch(function () { return {}; });
        const nextStatus = String(body.requestStatus || "");
        if (BOARD_REQUEST_STATUSES.indexOf(nextStatus) < 0) {
          return json({ ok: false, error: "허용되지 않은 처리 상태입니다." }, 400);
        }
        await ensureBoardPostsTable(db);
        const res = await db
          .prepare('UPDATE "board_posts" SET request_status = ?, updated_at = ? WHERE id = ?')
          .bind(nextStatus, Date.now(), postId)
          .run();
        const changes = res && res.meta ? Number(res.meta.changes || 0) : 0;
        if (!changes) {
          return json({ ok: false, error: "게시글을 찾을 수 없습니다." }, 404);
        }
        const saved = await db.prepare('SELECT * FROM "board_posts" WHERE id = ? LIMIT 1').bind(postId).first();
        return json({
          ok: true,
          post: saved ? mapBoardPostRow(saved, board) : { id: postId, requestStatus: nextStatus }
        });
      }

      if (boardPostMatch && request.method === "DELETE") {
        const auth = await readAuth(request, env);
        if (!auth) {
          return json({ ok: false, error: "로그인이 필요합니다." }, 401);
        }
        const board = boardPostMatch[1];
        if (normalizeBoardName(board) === BOARD_NOTICE && !isAdminAuth(auth)) {
          return json({ ok: false, error: "공지사항은 관리자만 삭제할 수 있습니다." }, 403);
        }
        const postId = decodeURIComponent(boardPostMatch[2]);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);
        await ensureBoardPostsTable(db);
        const row = await db.prepare('SELECT * FROM "board_posts" WHERE id = ? LIMIT 1').bind(postId).first();
        if (!row) {
          return json({ ok: false, error: "게시글을 찾을 수 없습니다." }, 404);
        }
        const ownerId = String(row.author_id || row.user_id || "");
        if (!isAdminAuth(auth) && (!ownerId || ownerId !== String(auth.sub || ""))) {
          return json({ ok: false, error: "본인이 작성한 게시글이나 관리자만 삭제할 수 있습니다." }, 403);
        }
        const res = await db.prepare('DELETE FROM "board_posts" WHERE id = ?').bind(postId).run();
        const changes = res && res.meta ? Number(res.meta.changes || 0) : 0;
        if (!changes) {
          return json({ ok: false, error: "게시글을 삭제하지 못했습니다." }, 500);
        }
        return json({ ok: true, deletedId: postId, boardType: board });
      }

      // Compatibility endpoint: /api/games/:gameId/comments -> D1 game_comments
      const commentMatch = path.match(/^\/api\/games\/([^/]+)\/comments$/i);
      const commentOneMatch = path.match(/^\/api\/games\/([^/]+)\/comments\/([^/]+)$/i);
      if (commentMatch) {
        const gameId = decodeURIComponent(commentMatch[1]);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);
        if (request.method === "GET") {
          await ensureGameCommentsTable(db);
          const res = await db
            .prepare('SELECT * FROM "game_comments" WHERE game_id = ? ORDER BY created_at DESC LIMIT 100')
            .bind(gameId)
            .all();
          const comments = (res && res.results ? res.results : []).map(function (r) {
            return mapCommentRow(r, gameId);
          });
          return json({ ok: true, comments: comments });
        }
        if (request.method === "POST") {
          const body = await request.json().catch(function () { return {}; });
          const auth = await readAuth(request, env);
          const content = String(body.content || "").trim();
          if (!content) {
            return json({ ok: false, error: "댓글 내용을 입력해 주세요." }, 400);
          }
          const cols = await ensureGameCommentsTable(db);
          const authorNickname =
            String(body.author || body.authorNickname || (auth && (auth.nick || auth.username)) || "").trim().slice(0, 40) ||
            "익명";
          const now = Date.now();
          const id = "cmt-" + now + "-" + Math.random().toString(36).slice(2, 7);
          const insertCols = [];
          const insertValues = [];
          const push = function (column, value) {
            if (cols.has(column)) {
              insertCols.push(column);
              insertValues.push(value);
            }
          };
          push("id", id);
          push("game_id", gameId);
          push("author_nickname", authorNickname);
          push("user_id", auth && auth.sub ? String(auth.sub) : null);
          push("content", content.slice(0, 2000));
          push("created_at", now);
          const sql =
            'INSERT INTO "game_comments" (' +
            insertCols.map(function (c) { return '"' + c + '"'; }).join(", ") +
            ") VALUES (" +
            insertCols.map(function () { return "?"; }).join(", ") +
            ")";
          try {
            const stmt = db.prepare(sql);
            await stmt.bind.apply(stmt, insertValues).run();
          } catch (e) {
            return json(
              { ok: false, error: "댓글 저장 실패: " + (e && e.message ? e.message : String(e)) },
              500
            );
          }
          const saved = await db.prepare('SELECT * FROM "game_comments" WHERE id = ? LIMIT 1').bind(id).first();
          return json(
            {
              ok: true,
              comment: saved
                ? mapCommentRow(saved, gameId)
                : { id: id, gameId: gameId, author: authorNickname, authorNickname: authorNickname, content: content, createdAt: new Date(now).toISOString() }
            },
            201
          );
        }
        return json({ ok: false, error: "Method not allowed" }, 405);
      }

      if (commentOneMatch && request.method === "DELETE") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const commentId = decodeURIComponent(commentOneMatch[2]);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);
        await ensureGameCommentsTable(db);
        const res = await db.prepare('DELETE FROM "game_comments" WHERE id = ?').bind(commentId).run();
        const changes = res && res.meta ? Number(res.meta.changes || 0) : 0;
        if (!changes) {
          return json({ ok: false, error: "댓글을 찾을 수 없습니다." }, 404);
        }
        return json({ ok: true, deletedId: commentId });
      }

      const d1Match = path.match(/^\/api\/d1\/([a-z0-9_]+)$/i);
      if (d1Match) {
        const table = d1Match[1];
        assertNonRomTable(table);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) {
          return json({ ok: false, error: "D1 binding is missing." }, 500);
        }
        if (request.method === "GET") {
          // users / app_settings 를 포함한 모든 비공개 테이블은 관리자 토큰이 있어야만 읽을 수 있다.
          if (ADMIN_ONLY_TABLES.has(table)) {
            const guard = await requireAdminAuth(request, env);
            if (guard.response) return guard.response;
          }
          const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || "50")));
          const res = await db.prepare('SELECT * FROM "' + table + '" LIMIT ?').bind(limit).all();
          const rows = res && res.results ? res.results : [];
          if (table === "users") {
            await ensureUsersTable(db);
            const safeRows = rows.map(function (row) {
              const copy = Object.assign({}, row);
              delete copy.password_hash;
              return copy;
            });
            return json({ ok: true, table: table, count: safeRows.length, rows: safeRows });
          }
          return json({ ok: true, table: table, count: rows.length, rows: rows });
        }
        // 쓰기(POST/DELETE)는 관리자 토큰 없이는 허용하지 않는다.
        const writeGuard = await requireAdminAuth(request, env);
        if (writeGuard.response) return writeGuard.response;
        if (request.method === "POST") {
          const body = await request.json();
          const record = body && typeof body === "object" ? body : {};
          if (table === "game_thumbnails" && record.game_id && record.url) {
            const extraIds = Array.isArray(record.alias_ids) ? record.alias_ids : [];
            const savedCount = await saveThumbnailToAllD1(env, [record.game_id].concat(extraIds), String(record.url));
            return json({ ok: true, table: table, savedCount: savedCount }, 201);
          }
          const keys = Object.keys(record).filter(function (k) {
            return k !== "rom_bytes" && k !== "rom_chunks";
          });
          if (keys.length === 0) {
            return json({ ok: false, error: "Empty payload." }, 400);
          }
          const cols = keys.map(function (k) { return '"' + k.replace(/"/g, '""') + '"'; }).join(", ");
          const placeholders = keys.map(function () { return "?"; }).join(", ");
          const values = keys.map(function (k) { return record[k]; });
          const sql = 'INSERT OR REPLACE INTO "' + table + '" (' + cols + ") VALUES (" + placeholders + ")";
          try {
            const stmt = db.prepare(sql);
            await stmt.bind.apply(stmt, values).run();
            return json({ ok: true, table: table, savedKeys: keys }, 201);
          } catch (e) {
            if (table === "games" && record.category !== undefined) {
              const fallbackKeys = keys.filter(function (k) { return k !== "category"; });
              const fCols = fallbackKeys.map(function (k) { return '"' + k.replace(/"/g, '""') + '"'; }).join(", ");
              const fPlaceholders = fallbackKeys.map(function () { return "?"; }).join(", ");
              const fValues = fallbackKeys.map(function (k) { return record[k]; });
              const fSql = 'INSERT OR REPLACE INTO "games" (' + fCols + ") VALUES (" + fPlaceholders + ")";
              const fStmt = db.prepare(fSql);
              await fStmt.bind.apply(fStmt, fValues).run();
              return json({ ok: true, table: table, savedKeys: fallbackKeys, warning: "category column missing in D1; saved without category" }, 201);
            }
            throw e;
          }
        }
        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          const gameId = url.searchParams.get("game_id");
          if (id) {
            await db.prepare('DELETE FROM "' + table + '" WHERE id = ?').bind(id).run();
            return json({ ok: true, table: table, deletedId: id });
          }
          if (gameId && table === "game_thumbnails") {
            await saveThumbnailToAllD1(env, [gameId], "");
            return json({ ok: true, table: table, deletedGameId: gameId });
          }
          return json({ ok: false, error: "id query param is required." }, 400);
        }
        return json({ ok: false, error: "Method not allowed" }, 405);
      }

      if (request.method === "POST" && path === "/api/auth/register") {
        const body = await request.json().catch(function () { return {}; });
        const username = String(body.username || "").trim().toLowerCase();
        const email = String(body.email || "").trim().toLowerCase();
        const nickname = String(body.nickname || username).trim();
        const password = String(body.password || "");
        if (!username || username.length < 3) {
          return json({ ok: false, error: "아이디는 3자 이상이어야 합니다." }, 400);
        }
        if (username === "admin") {
          return json({ ok: false, error: "admin 아이디는 사용할 수 없습니다." }, 400);
        }
        if (!password || password.length < 4) {
          return json({ ok: false, error: "비밀번호는 4자 이상이어야 합니다." }, 400);
        }
        if (!email || email.indexOf("@") === -1) {
          return json({ ok: false, error: "올바른 이메일 주소를 입력해 주세요." }, 400);
        }
        const db = pickDb(env, body.db);
        if (!db) {
          return json({ ok: false, error: "D1 바인딩(DB_PRIMARY)이 연결되지 않았습니다." }, 500);
        }
        await ensureUsersTable(db);
        const dup = await db
          .prepare('SELECT id, username FROM "users" WHERE lower(username) = ? LIMIT 1')
          .bind(username)
          .first()
          .catch(function () { return null; });
        if (dup) {
          return json({ ok: false, error: "이미 사용 중인 아이디입니다." }, 409);
        }
        const now = Date.now();
        const id = "usr-" + now + "-" + Math.random().toString(36).slice(2, 7);
        const pwHash = await sha256Hex(password);
        await db
          .prepare('INSERT INTO "users" (id, username, email, nickname, password_hash, role, status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, \'user\', \'active\', ?, ?)')
          .bind(id, username, email, nickname, pwHash, now, now)
          .run();
        const userObj = {
          id: id,
          username: username,
          email: email,
          nickname: nickname,
          role: "user",
          status: "active",
          createdAt: new Date(now).toISOString(),
          lastLoginAt: new Date(now).toISOString()
        };
        const mailResult = await sendTransactionalEmail(
          env,
          email,
          "[GemBrother] 회원가입을 환영합니다",
          "<p>안녕하세요 <strong>" + nickname + "</strong>님, GemBrother 회원가입이 완료되었습니다.</p><p>아이디: <strong>" + username + "</strong></p>",
          "GemBrother 회원가입이 완료되었습니다. 아이디: " + username
        );
        return json({
          ok: true,
          user: userObj,
          token: await makeUserToken(userObj, env),
          emailSent: mailResult.sent,
          emailWarning: mailResult.sent ? undefined : mailResult.reason
        }, 201);
      }

      if (request.method === "POST" && path === "/api/auth/change-password") {
        const body = await request.json().catch(function () { return {}; });
        const username = String(body.username || "").trim().toLowerCase();
        const currentPassword = String(body.currentPassword || "");
        const newPassword = String(body.newPassword || "");
        if (!username || !currentPassword || !newPassword) {
          return json({ ok: false, error: "아이디, 현재 비밀번호, 새 비밀번호를 모두 입력해 주세요." }, 400);
        }
        if (newPassword.length < 4) {
          return json({ ok: false, error: "새 비밀번호는 4자 이상으로 입력해 주세요." }, 400);
        }
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        if (!targets.length) {
          return json({ ok: false, error: "D1 바인딩이 연결되지 않았습니다." }, 500);
        }
        let matchedRow = null;
        for (const db of targets) {
          await ensureUsersTable(db);
          const row = await db
            .prepare('SELECT * FROM "users" WHERE lower(username) = ? LIMIT 1')
            .bind(username)
            .first()
            .catch(function () { return null; });
          if (row) {
            matchedRow = row;
            break;
          }
        }
        if (!matchedRow) {
          return json({ ok: false, error: "계정을 찾을 수 없습니다." }, 404);
        }
        const curHash = await sha256Hex(currentPassword);
        if (!matchedRow.password_hash || matchedRow.password_hash !== curHash) {
          return json({ ok: false, error: "현재(임시) 비밀번호가 일치하지 않습니다." }, 401);
        }
        const nextHash = await sha256Hex(newPassword);
        for (const db of targets) {
          await db
            .prepare('UPDATE "users" SET password_hash = ? WHERE lower(username) = ?')
            .bind(nextHash, username)
            .run()
            .catch(function () {});
        }
        return json({ ok: true, message: "비밀번호가 변경되었습니다." });
      }

      if (request.method === "POST" && path === "/api/auth/login") {
        const body = await request.json().catch(function () { return {}; });
        const username = String(body.username || "").trim().toLowerCase();
        const password = String(body.password || "");
        if (!username || !password) {
          return json({ ok: false, error: "아이디와 비밀번호를 입력해 주세요." }, 400);
        }
        const db = pickDb(env, body.db);
        if (!db) {
          return json({ ok: false, error: "D1 바인딩(DB_PRIMARY)이 연결되지 않았습니다." }, 500);
        }
        await ensureUsersTable(db);
        const row = await db
          .prepare('SELECT * FROM "users" WHERE lower(username) = ? LIMIT 1')
          .bind(username)
          .first()
          .catch(function () { return null; });
        if (!row) {
          return json({ ok: false, error: "아이디 또는 비밀번호가 일치하지 않습니다." }, 401);
        }
        if (row.status === "suspended") {
          return json({ ok: false, error: "정지된 계정입니다." }, 403);
        }
        const pwHash = await sha256Hex(password);
        if (!row.password_hash || row.password_hash !== pwHash) {
          return json({ ok: false, error: "아이디 또는 비밀번호가 일치하지 않습니다." }, 401);
        }
        const now = Date.now();
        await db
          .prepare('UPDATE "users" SET last_login_at = ? WHERE id = ?')
          .bind(now, row.id)
          .run()
          .catch(function () {});
        const userObj = {
          id: row.id,
          username: row.username || username,
          email: row.email || "",
          nickname: row.nickname || row.username || username,
          role: row.role || "user",
          status: row.status || "active",
          createdAt: row.created_at ? new Date(Number(row.created_at)).toISOString() : new Date(now).toISOString(),
          lastLoginAt: new Date(now).toISOString()
        };
        return json({ ok: true, user: userObj, token: await makeUserToken(userObj, env) });
      }

      if (request.method === "POST" && path === "/api/auth/forgot-password") {
        const body = await request.json().catch(function () { return {}; });
        const username = String(body.username || "").trim().toLowerCase();
        const email = String(body.email || "").trim().toLowerCase();
        if (!username || !email) {
          return json({ ok: false, error: "아이디와 이메일을 모두 입력해 주세요." }, 400);
        }
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        let matchedUser = null;
        let tempPassword = "";
        for (const db of targets) {
          await ensureUsersTable(db);
          const row = await db
            .prepare('SELECT * FROM "users" WHERE lower(username) = ? AND lower(email) = ? LIMIT 1')
            .bind(username, email)
            .first()
            .catch(function () { return null; });
          if (row) {
            matchedUser = { db: db, row: row };
            break;
          }
        }
        if (!matchedUser && targets.length > 0) {
          for (const db of targets) {
            const rowByUser = await db
              .prepare('SELECT * FROM "users" WHERE lower(username) = ? LIMIT 1')
              .bind(username)
              .first()
              .catch(function () { return null; });
            if (rowByUser) {
              const registeredEmail = String(rowByUser.email || "").trim().toLowerCase();
              if (!registeredEmail) {
                // 등록된 이메일이 없는 계정은 메일로 재설정할 수 없다(관리자 재설정 사용).
                matchedUser = null;
                break;
              }
              if (registeredEmail !== email) {
                // 입력한 주소로는 발송하지 않는다. 임시 비밀번호는 응답으로 절대 반환하지 않는다.
                return json({
                  ok: true,
                  message:
                    "등록된 계정과 이메일이 일치하는 경우에만 안내 메일이 발송됩니다. 메일함을 확인해 주세요."
                });
              }
              matchedUser = { db: db, row: rowByUser };
              break;
            }
          }
        }
        if (!matchedUser) {
          // 계정 존재 여부나 등록 이메일을 응답으로 노출하지 않는다.
          return json({
            ok: true,
            message:
              "등록된 계정과 이메일이 일치하는 경우에만 안내 메일이 발송됩니다. 메일함을 확인해 주세요."
          });
        }
        tempPassword = "GB-" + bytesToHex(crypto.getRandomValues(new Uint8Array(4))).toUpperCase();
        // 메일 발송이 확인된 뒤에만 비밀번호를 변경한다. 실패하면 기존 비밀번호를 유지한다(fail closed).
        const mailCfg = await getMailConfig(env);
        const mailResult = await sendTransactionalEmail(
          env,
          email,
          "[GemBrother] 임시 비밀번호 안내",
          "<p>요청하신 <strong>" + username + "</strong> 계정의 비밀번호 재설정 안내입니다.</p><p>임시 비밀번호: <strong>" + tempPassword + "</strong></p><p>로그인 후 반드시 비밀번호를 변경해 주세요.</p>",
          "GemBrother 비밀번호 재설정 안내 - 임시 비밀번호: " + tempPassword
        );
        if (!mailResult.sent) {
          const reasonText = String(mailResult.reason || "");
          return json({
            ok: false,
            mailConfigured: Boolean(mailCfg.apiKey),
            error:
              "메일 발송에 실패하여 비밀번호가 변경되지 않았습니다. 관리자에게 문의해 주세요. (" +
              reasonText +
              ")"
          }, 502);
        }
        const tempHash = await sha256Hex(tempPassword);
        for (const db of targets) {
          await db
            .prepare('UPDATE "users" SET password_hash = ? WHERE lower(username) = ?')
            .bind(tempHash, username)
            .run();
        }
        return json({
          ok: true,
          message: email + " 주소로 임시 비밀번호 안내 메일을 발송했습니다. 로그인 후 비밀번호를 변경해 주세요.",
          warning: mailResult.warning || undefined
        });
      }

      if (request.method === "POST" && path === "/api/admin/login") {
        const body = await request.json().catch(function () { return {}; });
        const password = String(body.password || "");
        const expected = env && env.ADMIN_PASSWORD ? String(env.ADMIN_PASSWORD) : "";
        if (!expected) {
          return json({
            ok: false,
            error:
              "서버에 관리자 비밀번호(ADMIN_PASSWORD)가 설정되어 있지 않습니다. wrangler secret put ADMIN_PASSWORD 로 설정한 뒤 다시 시도해 주세요."
          }, 503);
        }
        const givenHash = await sha256Hex(password);
        const expectedHash = await sha256Hex(expected);
        if (password && timingSafeEqualHex(givenHash, expectedHash)) {
          const token = await makeAdminToken(env);
          if (!token) {
            return json(
              { ok: false, error: "서버 서명 키(AUTH_SECRET)를 준비하지 못했습니다. 관리자에게 문의해 주세요." },
              500
            );
          }
          return json({
            ok: true,
            token: token,
            admin: { id: "admin-root", username: "admin", nickname: "admin", role: "admin" }
          });
        }
        return json({ ok: false, error: "관리자 비밀번호가 올바르지 않습니다." }, 401);
      }

      if (path === "/api/admin/settings") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        if (request.method === "GET") {
          const cfg = await getMailConfig(env);
          const masked = cfg.apiKey
            ? (cfg.apiKey.slice(0, 6) + "..." + cfg.apiKey.slice(-4))
            : "";
          return json({
            ok: true,
            hasApiKey: Boolean(cfg.apiKey),
            maskedApiKey: masked,
            apiKeySource: cfg.source.apiKey,
            mailFrom: cfg.fromAddr,
            mailFromSource: cfg.source.fromAddr
          });
        }
        if (request.method === "POST") {
          const body = await request.json().catch(function () { return {}; });
          const newKey = typeof body.resendApiKey === "string" ? body.resendApiKey.trim() : "";
          const newFrom = typeof body.mailFrom === "string" ? body.mailFrom.trim() : "";
          const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
          if (!targets.length) {
            return json({ ok: false, error: "D1 바인딩(DB_PRIMARY)이 연결되지 않았습니다." }, 500);
          }
          const now = Date.now();
          for (const db of targets) {
            await ensureSettingsTable(db);
            if (newKey) {
              await db
                .prepare('INSERT OR REPLACE INTO "app_settings" (key, value, updated_at) VALUES (?, ?, ?)')
                .bind("RESEND_API_KEY", newKey, now)
                .run();
            }
            if (newFrom) {
              await db
                .prepare('INSERT OR REPLACE INTO "app_settings" (key, value, updated_at) VALUES (?, ?, ?)')
                .bind("MAIL_FROM", newFrom, now)
                .run();
            }
          }
          const cfg = await getMailConfig(env);
          return json({
            ok: true,
            hasApiKey: Boolean(cfg.apiKey),
            maskedApiKey: cfg.apiKey ? (cfg.apiKey.slice(0, 6) + "..." + cfg.apiKey.slice(-4)) : "",
            apiKeySource: cfg.source.apiKey,
            mailFrom: cfg.fromAddr
          });
        }
      }

      if (request.method === "POST" && path === "/api/admin/test-email") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const body = await request.json().catch(function () { return {}; });
        const toEmail = String(body.to || "").trim();
        if (!toEmail || toEmail.indexOf("@") === -1) {
          return json({ ok: false, error: "테스트 수신 이메일 주소를 입력해 주세요." }, 400);
        }
        const res = await sendTransactionalEmail(
          env,
          toEmail,
          "[GemBrother] Resend 메일 발송 테스트",
          "<p>GemBrother Worker에서 Resend 메일 발송이 정상 연결되었습니다.</p>",
          "GemBrother Worker에서 Resend 메일 발송이 정상 연결되었습니다."
        );
        if (!res.sent) {
          return json({ ok: false, error: res.reason }, 502);
        }
        return json({ ok: true, message: toEmail + " 주소로 테스트 메일을 발송했습니다.", id: res.id });
      }

      // Admin user management (D1 users table) - admin token required on every action.
      const isAdminUsersList = path === "/api/admin/users";
      const adminUserMatch = path.match(/^\/api\/admin\/users\/([^/]+)$/i);
      const adminUserResetMatch = path.match(/^\/api\/admin\/users\/([^/]+)\/reset-password$/i);
      if (isAdminUsersList || adminUserMatch || adminUserResetMatch) {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        if (!targets.length) {
          return json({ ok: false, error: "D1 바인딩(DB_PRIMARY)이 연결되지 않았습니다." }, 500);
        }

        if (isAdminUsersList && request.method === "GET") {
          const merged = new Map();
          for (const db of targets) {
            await ensureUsersTable(db);
            const res = await db.prepare('SELECT * FROM "users" LIMIT 2000').all().catch(function () { return { results: [] }; });
            for (const row of (res && res.results ? res.results : [])) {
              if (!row) continue;
              const dedupeKey = String(row.username || row.email || row.id || "").trim().toLowerCase();
              if (!dedupeKey) continue;
              const prev = merged.get(dedupeKey);
              const nextItem = {
                id: (prev && prev.id) || row.id || dedupeKey,
                username: row.username || (prev && prev.username) || "",
                nickname: row.nickname || row.username || (prev && prev.nickname) || "",
                email: row.email || (prev && prev.email) || "",
                role: (prev && prev.role === "admin") || row.role === "admin" ? "admin" : "user",
                status: (prev && prev.status === "suspended") || row.status === "suspended" ? "suspended" : "active",
                createdAt: (prev && prev.createdAt) || (row.created_at ? new Date(Number(row.created_at) || String(row.created_at)).toISOString() : new Date().toISOString()),
                lastLoginAt: row.last_login_at
                  ? new Date(Number(row.last_login_at) || String(row.last_login_at)).toISOString()
                  : (prev && prev.lastLoginAt) || undefined
              };
              merged.set(dedupeKey, nextItem);
            }
          }
          const users = Array.from(merged.values()).sort(function (a, b) {
            return String(b.createdAt).localeCompare(String(a.createdAt));
          });
          return json({ ok: true, users: users });
        }

        if (adminUserResetMatch && request.method === "POST") {
          const userId = decodeURIComponent(adminUserResetMatch[1]);
          const body = await request.json().catch(function () { return {}; });
          const tempPassword = String(body.tempPassword || "").trim();
          const targetEmail = String(body.email || "").trim();
          if (!tempPassword || tempPassword.length < 4) {
            return json({ ok: false, error: "임시 비밀번호가 필요합니다." }, 400);
          }
          const pwHash = await sha256Hex(tempPassword);
          let matched = false;
          for (const db of targets) {
            await ensureUsersTable(db);
            const res = await db
              .prepare('UPDATE "users" SET password_hash = ? WHERE id = ?')
              .bind(pwHash, userId)
              .run();
            const changes = res && res.meta ? Number(res.meta.changes || 0) : 0;
            if (changes > 0) matched = true;
            if (targetEmail) {
              await db.prepare('UPDATE "users" SET email = ? WHERE id = ?').bind(targetEmail, userId).run();
            }
          }
          if (!matched) {
            return json({ ok: false, error: "해당 회원을 찾을 수 없습니다." }, 404);
          }
          const mailResult = targetEmail
            ? await sendTransactionalEmail(
                env,
                targetEmail,
                "[GemBrother] 초기 비밀번호 안내",
                "<p>GemBrother 관리자에 의해 비밀번호가 초기화되었습니다.</p><p>초기 비밀번호: <strong>" + tempPassword + "</strong></p><p>로그인 후 반드시 비밀번호를 변경해 주세요.</p>",
                "GemBrother 초기 비밀번호: " + tempPassword
              )
            : { sent: false, reason: "수신 이메일이 없습니다." };
          return json({
            ok: true,
            emailSent: Boolean(mailResult.sent),
            emailWarning: mailResult.sent ? undefined : mailResult.reason,
            tempPassword: tempPassword,
            message: mailResult.sent
              ? targetEmail + " 주소로 초기 비밀번호를 발송했습니다."
              : "비밀번호를 초기화했습니다. 메일 발송은 실패했습니다: " + (mailResult.reason || "") + " (초기 비밀번호: " + tempPassword + ")"
          });
        }

        if (adminUserMatch) {
          const userId = decodeURIComponent(adminUserMatch[1]);
          if (request.method === "PATCH") {
            const body = await request.json().catch(function () { return {}; });
            const nextStatus = body.status === "suspended" || body.status === "active" ? body.status : null;
            const nextRole = body.role === "admin" || body.role === "user" ? body.role : null;
            const nextNickname = typeof body.nickname === "string" && body.nickname.trim() ? body.nickname.trim().slice(0, 20) : null;
            if (!nextStatus && !nextRole && !nextNickname) {
              return json({ ok: false, error: "변경할 값(status, role, nickname)이 필요합니다." }, 400);
            }
            let changes = 0;
            for (const db of targets) {
              await ensureUsersTable(db);
              if (nextStatus) {
                const r = await db.prepare('UPDATE "users" SET status = ? WHERE id = ?').bind(nextStatus, userId).run();
                changes += r && r.meta ? Number(r.meta.changes || 0) : 0;
              }
              if (nextRole) {
                const r = await db.prepare('UPDATE "users" SET role = ? WHERE id = ?').bind(nextRole, userId).run();
                changes += r && r.meta ? Number(r.meta.changes || 0) : 0;
              }
              if (nextNickname) {
                const r = await db.prepare('UPDATE "users" SET nickname = ? WHERE id = ?').bind(nextNickname, userId).run();
                changes += r && r.meta ? Number(r.meta.changes || 0) : 0;
              }
            }
            if (!changes) {
              return json({ ok: false, error: "해당 회원을 찾을 수 없습니다." }, 404);
            }
            return json({ ok: true, userId: userId, status: nextStatus || undefined, role: nextRole || undefined, nickname: nextNickname || undefined });
          }
          if (request.method === "DELETE") {
            let changes = 0;
            for (const db of targets) {
              await ensureUsersTable(db);
              const r = await db.prepare('DELETE FROM "users" WHERE id = ?').bind(userId).run();
              changes += r && r.meta ? Number(r.meta.changes || 0) : 0;
            }
            if (!changes) {
              return json({ ok: false, error: "해당 회원을 찾을 수 없습니다." }, 404);
            }
            return json({ ok: true, deletedUserId: userId });
          }
        }

        return json({ ok: false, error: "Method not allowed" }, 405);
      }

      if ((request.method === "GET" || request.method === "HEAD") && path === "/api/screenshots/file") {
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const rawKey = url.searchParams.get("key") || "";
        const key = rawKey.replace(/^\/+/, "");
        if (!key || !key.startsWith("screenshots/")) {
          return json({ ok: false, error: "Invalid screenshot key." }, 400);
        }
        const obj = await env.ROM_BUCKET.get(key);
        if (!obj) {
          return json({ ok: false, error: "Screenshot not found in R2." }, 404);
        }
        const headers = new Headers(CORS_HEADERS);
        obj.writeHttpMetadata(headers);
        headers.set("etag", obj.httpEtag);
        headers.set("cache-control", "public, max-age=3600");
        headers.set("cross-origin-resource-policy", "cross-origin");
        headers.set("x-content-type-options", "nosniff");
        if (!headers.get("content-type")) {
          headers.set("content-type", "image/png");
        }
        return new Response(request.method === "HEAD" ? null : obj.body, { status: 200, headers: headers });
      }

      if (request.method === "GET" && path === "/api/screenshots/list") {
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const listed = await env.ROM_BUCKET.list({ prefix: "screenshots/", limit: 1000 });
        const items = (listed && Array.isArray(listed.objects) ? listed.objects : []).map(function (o) {
          return {
            key: o.key,
            size: Number(o.size || 0),
            uploaded: o.uploaded ? new Date(o.uploaded).toISOString() : undefined,
            url: "/api/screenshots/file?key=" + encodeURIComponent(o.key)
          };
        });
        return json({ ok: true, count: items.length, screenshots: items });
      }

      if (request.method === "POST" && path === "/api/screenshots/upload") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const ct = request.headers.get("content-type") || "";
        let gameId = "";
        let bytes = null;
        let mime = "image/png";
        let ext = "png";
        let sourceUrl = "";

        if (ct.includes("multipart/form-data")) {
          const fd = await request.formData();
          gameId = String(fd.get("gameId") || fd.get("game_id") || "game").trim();
          const file = fd.get("file");
          if (!file || typeof file === "string") {
            return json({ ok: false, error: "Image file is required." }, 400);
          }
          mime = file.type || "image/png";
          ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg"
            : mime.includes("webp") ? "webp"
            : mime.includes("gif") ? "gif"
            : mime.includes("svg") ? "svg"
            : "png";
          bytes = new Uint8Array(await file.arrayBuffer());
        } else {
          const body = await request.json().catch(function () { return {}; });
          gameId = String(body.gameId || body.game_id || "game").trim();
          const raw = String(body.dataUrl || body.url || "").trim();
          if (!raw) {
            return json({ ok: false, error: "dataUrl or url is required." }, 400);
          }
          if (raw.startsWith("data:")) {
            const parsed = parseDataUrl(raw);
            if (!parsed) {
              return json({ ok: false, error: "Invalid base64 image dataUrl." }, 400);
            }
            bytes = parsed.bytes;
            mime = parsed.mime;
            ext = parsed.ext;
          } else if (/^https?:\/\//i.test(raw)) {
            sourceUrl = raw;
            const imgResp = await fetch(raw, { headers: { "User-Agent": "GemBrother-R2-Migrator/1.0" } });
            if (!imgResp.ok) {
              return json({ ok: false, error: "Failed to fetch external image: HTTP " + imgResp.status }, 502);
            }
            mime = imgResp.headers.get("content-type") || "image/png";
            if (!mime.startsWith("image/")) mime = "image/png";
            ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg"
              : mime.includes("webp") ? "webp"
              : mime.includes("gif") ? "gif"
              : mime.includes("svg") ? "svg"
              : "png";
            bytes = new Uint8Array(await imgResp.arrayBuffer());
          } else {
            return json({ ok: false, error: "Unsupported image source." }, 400);
          }
        }

        const key = safeScreenshotKey(gameId, ext);
        await env.ROM_BUCKET.put(key, bytes, {
          httpMetadata: { contentType: mime },
          customMetadata: { gameId: gameId, sourceUrl: sourceUrl }
        });
        const urlOut = "/api/screenshots/file?key=" + encodeURIComponent(key) + "&v=" + Date.now();

        const r2KeyAlias = String((ct.includes("multipart/form-data") ? "" : "") || "").trim();
        const storedUrl = "/api/screenshots/file?key=" + encodeURIComponent(key);
        const aliasIds = [gameId];
        if (gameId.startsWith("r2-")) {
          aliasIds.push(gameId.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_").slice(0, 120));
        }
        const savedD1 = await saveThumbnailToAllD1(env, aliasIds, storedUrl);

        return json({ ok: true, key: key, url: urlOut, storedUrl: storedUrl, savedD1: savedD1 }, 201);
      }

      if (request.method === "POST" && path === "/api/screenshots/migrate") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const body = await request.json().catch(function () { return {}; });
        const extraItems = Array.isArray(body.items) ? body.items : [];
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        let migrated = 0;
        let skipped = 0;
        let failed = 0;
        const details = [];

        const workMap = new Map();
        for (const it of extraItems) {
          if (it && it.gameId && it.url) workMap.set(String(it.gameId), String(it.url));
        }

        for (const db of targets) {
          const rowsRes = await db.prepare('SELECT * FROM "game_thumbnails" LIMIT 2000').all().catch(function () { return { results: [] }; });
          const rows = rowsRes && Array.isArray(rowsRes.results) ? rowsRes.results : [];
          for (const r of rows) {
            if (r && r.game_id && r.url && !workMap.has(String(r.game_id))) {
              workMap.set(String(r.game_id), String(r.url));
            }
          }
        }

        for (const [gameId, rawUrl] of workMap.entries()) {
          const trimmed = String(rawUrl || "").trim();
          if (!trimmed || trimmed.startsWith("/api/screenshots/file") || trimmed.startsWith("screenshots/")) {
            skipped += 1;
            continue;
          }
          try {
            let bytes = null;
            let mime = "image/png";
            let ext = "png";
            if (trimmed.startsWith("data:")) {
              const parsed = parseDataUrl(trimmed);
              if (!parsed) { failed += 1; continue; }
              bytes = parsed.bytes;
              mime = parsed.mime;
              ext = parsed.ext;
            } else if (/^https?:\/\//i.test(trimmed)) {
              const resp = await fetch(trimmed, { headers: { "User-Agent": "GemBrother-R2-Migrator/1.0" } });
              if (!resp.ok) { failed += 1; details.push({ gameId, error: "HTTP " + resp.status }); continue; }
              mime = resp.headers.get("content-type") || "image/png";
              if (!mime.startsWith("image/")) mime = "image/png";
              ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg"
                : mime.includes("webp") ? "webp"
                : mime.includes("gif") ? "gif"
                : mime.includes("svg") ? "svg"
                : "png";
              bytes = new Uint8Array(await resp.arrayBuffer());
            } else {
              skipped += 1;
              continue;
            }

            const key = safeScreenshotKey(gameId, ext);
            await env.ROM_BUCKET.put(key, bytes, {
              httpMetadata: { contentType: mime },
              customMetadata: { gameId: gameId, migratedFrom: trimmed.slice(0, 200) }
            });
            const r2Url = "/api/screenshots/file?key=" + encodeURIComponent(key);
            for (const db of targets) {
              await db
                .prepare('INSERT OR REPLACE INTO "game_thumbnails" (game_id, url, updated_at) VALUES (?, ?, ?)')
                .bind(gameId, r2Url, Date.now())
                .run()
                .catch(function () {});
            }
            migrated += 1;
            details.push({ gameId, key, url: r2Url });
          } catch (e) {
            failed += 1;
            details.push({ gameId, error: e && e.message ? e.message : String(e) });
          }
        }

        return json({ ok: true, migrated: migrated, skipped: skipped, failed: failed, details: details.slice(0, 100) });
      }

      const delGameMatch = path.match(/^\/api\/db\/games\/([^/]+)$/i);
      if (request.method === "DELETE" && delGameMatch) {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const gameId = decodeURIComponent(delGameMatch[1]);
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        let foundR2Key = "";
        for (const db of targets) {
          const row = await db.prepare('SELECT r2_key FROM "games" WHERE id = ? LIMIT 1').bind(gameId).first().catch(function () { return null; });
          if (row && row.r2_key && !foundR2Key) foundR2Key = String(row.r2_key);
          await db.prepare('DELETE FROM "games" WHERE id = ?').bind(gameId).run().catch(function () {});
          await db.prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?').bind(gameId).run().catch(function () {});
        }
        if (!foundR2Key && gameId.startsWith("r2-")) {
          // Try matching R2 object key from r2- encoded id
          if (env && env.ROM_BUCKET) {
            const listed = await env.ROM_BUCKET.list({ limit: 1000 }).catch(function () { return null; });
            const objs = listed && Array.isArray(listed.objects) ? listed.objects : [];
            for (const o of objs) {
              const sid = "r2-" + encodeURIComponent(o.key).replace(/[^a-zA-Z0-9_-]/g, "_");
              if (sid === gameId) {
                foundR2Key = o.key;
                break;
              }
            }
          }
        }
        if (foundR2Key && env && env.ROM_BUCKET) {
          await env.ROM_BUCKET.delete(foundR2Key).catch(function () {});
          for (const db of targets) {
            await db.prepare('DELETE FROM "games" WHERE r2_key = ?').bind(foundR2Key).run().catch(function () {});
            await db.prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?').bind("r2://" + foundR2Key).run().catch(function () {});
          }
        }
        return json({ ok: true, deletedGameId: gameId, deletedR2Key: foundR2Key || null });
      }

      if (request.method === "DELETE" && path === "/api/roms/delete") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        const body = await request.json().catch(function () { return {}; });
        const rawKey = url.searchParams.get("key") || (body && body.r2Key) || "";
        const gameId = url.searchParams.get("gameId") || (body && body.gameId) || "";
        const key = String(rawKey || "").replace(/^\/+/, "");
        if (!key && !gameId) {
          return json({ ok: false, error: "key or gameId is required." }, 400);
        }
        if (env && env.ROM_BUCKET) {
          if (key) {
            await env.ROM_BUCKET.delete(key).catch(function () {});
          }
          if (gameId) {
            const cleanId = String(gameId).replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_").slice(0, 120);
            for (const ext of ["png", "jpg", "jpeg", "webp", "gif", "svg"]) {
              await env.ROM_BUCKET.delete("screenshots/" + cleanId + "." + ext).catch(function () {});
            }
          }
        }
        const targets = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        for (const db of targets) {
          if (gameId) {
            await db.prepare('DELETE FROM "games" WHERE id = ?').bind(gameId).run().catch(function () {});
            await db.prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?').bind(gameId).run().catch(function () {});
          }
          if (key) {
            await db.prepare('DELETE FROM "games" WHERE r2_key = ?').bind(key).run().catch(function () {});
            await db.prepare('DELETE FROM "game_thumbnails" WHERE game_id = ?').bind("r2://" + key).run().catch(function () {});
          }
        }
        return json({ ok: true, deletedKey: key || null, deletedGameId: gameId || null });
      }

      if (request.method === "POST" && path === "/api/roms/upload") {
        const guard = await requireAdminAuth(request, env);
        if (guard.response) return guard.response;
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const formData = await request.formData();
        const file = formData.get("file");
        const platform = (formData.get("platform") ? String(formData.get("platform")) : "MISC").trim().toUpperCase();
        const gameId = (formData.get("gameId") ? String(formData.get("gameId")) : crypto.randomUUID()).trim();
        if (!file || typeof file === "string") {
          return json({ ok: false, error: "ROM file is required." }, 400);
        }
        const safeName = String(file.name || "rom.bin").replace(/[^a-zA-Z0-9._-]/g, "_");
        const r2Key = "roms/" + platform.toLowerCase().replace(/[^a-z0-9_-]/g, "_") + "/" + gameId + "_" + safeName;
        await env.ROM_BUCKET.put(r2Key, file.stream(), {
          httpMetadata: { contentType: file.type || "application/octet-stream" },
          customMetadata: { platform: platform, gameId: gameId, originalName: String(file.name || "") }
        });
        const db = pickDb(env, formData.get("db") ? String(formData.get("db")) : "");
        if (db) {
          await db
            .prepare("UPDATE games SET r2_key = ?, file_name = ?, file_size = ? WHERE id = ?")
            .bind(r2Key, file.name, file.size, gameId)
            .run()
            .catch(function () {});
        }
        return json({ ok: true, storage: "R2", bucket: "gembrother-rom-storage", r2Key: r2Key, size: file.size }, 201);
      }

      if (request.method === "GET" && path === "/api/roms/list") {
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const rawPrefix = url.searchParams.get("prefix");
        const prefix = rawPrefix !== null ? rawPrefix : "roms/";
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 500), 1), 1000);
        const allObjects = [];
        let cursor = url.searchParams.get("cursor") || undefined;
        let truncated = false;
        let usedPrefix = prefix;
        let pages = 0;
        do {
          const listed = await env.ROM_BUCKET.list({
            prefix: prefix || undefined,
            limit: Math.min(limit, 1000),
            cursor: cursor
          });
          const batch = listed && Array.isArray(listed.objects) ? listed.objects : [];
          for (const item of batch) allObjects.push(item);
          truncated = Boolean(listed && listed.truncated);
          cursor = listed && listed.truncated ? listed.cursor : undefined;
          pages += 1;
        } while (cursor && pages < 10 && allObjects.length < limit);

        if (rawPrefix === null && allObjects.length === 0) {
          usedPrefix = "";
          cursor = undefined;
          pages = 0;
          do {
            const listed = await env.ROM_BUCKET.list({
              limit: Math.min(limit, 1000),
              cursor: cursor
            });
            const batch = listed && Array.isArray(listed.objects) ? listed.objects : [];
            for (const item of batch) allObjects.push(item);
            truncated = Boolean(listed && listed.truncated);
            cursor = listed && listed.truncated ? listed.cursor : undefined;
            pages += 1;
          } while (cursor && pages < 10 && allObjects.length < limit);
        }

        const objects = allObjects.map(function (obj) {
          const key = obj.key || "";
          const baseName = key.split("/").pop() || key;
          const customMeta = obj.customMetadata || {};
          const platform = customMeta.platform || inferPlatformFromKey(key);
          const cleanTitle = (customMeta.originalName || baseName)
            .replace(/^[a-z0-9_-]+_/i, "")
            .replace(/\.[^.]+$/, "")
            .replace(/[_-]+/g, " ")
            .trim() || baseName;
          return {
            key: key,
            size: Number(obj.size || 0),
            uploaded: obj.uploaded ? new Date(obj.uploaded).toISOString() : undefined,
            fileName: customMeta.originalName || baseName,
            platform: platform,
            core: inferCoreFromKey(key, platform),
            title: cleanTitle,
            romUrl: "/api/roms/download?key=" + encodeURIComponent(key)
          };
        });
        const titleMap = {};
        const d1List = getD1Targets(env).map(function (t) { return t.db; }).filter(Boolean);
        for (const db of d1List) {
          const tRows = await db.prepare('SELECT * FROM "game_titles" LIMIT 2000').all().catch(function () { return { results: [] }; });
          for (const tr of (tRows && tRows.results ? tRows.results : [])) {
            if (tr.game_id && tr.title) titleMap[String(tr.game_id)] = String(tr.title);
          }
        }
        const finalObjects = objects.map(function (o) {
          const safeId = "r2-" + encodeURIComponent(o.key).replace(/[^a-zA-Z0-9_-]/g, "_");
          const override = titleMap[safeId] || titleMap["r2://" + o.key];
          return override ? Object.assign({}, o, { title: override }) : o;
        });
        return json({
          ok: true,
          bucket: "gembrother-rom-storage",
          prefix: usedPrefix,
          truncated: truncated,
          count: finalObjects.length,
          objects: finalObjects
        });
      }

      if ((request.method === "GET" || request.method === "HEAD") && path === "/api/roms/download") {
        if (!env || !env.ROM_BUCKET) {
          return json({ ok: false, error: "ROM_BUCKET binding is missing." }, 500);
        }
        const rawKey = url.searchParams.get("key");
        if (!rawKey) {
          return json({ ok: false, error: "key query param is required." }, 400);
        }
        const key = rawKey.replace(/^\/+/, "");
        const obj = await env.ROM_BUCKET.get(key);
        if (!obj) {
          return json({ ok: false, error: "ROM not found in R2." }, 404);
        }
        const headers = new Headers(CORS_HEADERS);
        obj.writeHttpMetadata(headers);
        headers.set("etag", obj.httpEtag);
        headers.set("accept-ranges", "bytes");
        if (!headers.get("content-type")) {
          headers.set("content-type", "application/octet-stream");
        }
        headers.set("content-length", String(obj.size));
        return new Response(request.method === "HEAD" ? null : obj.body, { status: 200, headers: headers });
      }

      if (!path.startsWith("/api/") && env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
        const assetRes = await env.ASSETS.fetch(request);
        if (assetRes && assetRes.status !== 404) {
          return assetRes;
        }
        const hasExtension = /\.[a-z0-9]+$/i.test(path);
        if (request.method === "GET" && !hasExtension) {
          const indexUrl = new URL("/index.html", request.url);
          const indexRes = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));
          if (indexRes && indexRes.ok) {
            return indexRes;
          }
        }
        if (hasExtension) {
          return new Response("Not found", { status: 404 });
        }
      }

      if (request.method === "GET" && !path.startsWith("/api/")) {
        return htmlFallback();
      }

      return json({ ok: false, error: "Not found" }, 404);
    } catch (err) {
      return json({ ok: false, error: err && err.message ? err.message : String(err) }, 500);
    }
  }
};