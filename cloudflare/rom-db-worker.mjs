const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token"
};

const NON_ROM_TABLES = new Set([
  "users",
  "games",
  "game_thumbnails",
  "game_comments",
  "board_posts"
]);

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

function makeToken(user) {
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({
    id: user.id,
    username: user.username,
    role: user.role || "user",
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  }))));
  return "gb." + payload;
}

async function ensureUsersTable(db) {
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS "users" (id TEXT PRIMARY KEY, username TEXT UNIQUE, email TEXT, nickname TEXT, password_hash TEXT, role TEXT DEFAULT \'user\', status TEXT DEFAULT \'active\', created_at INTEGER NOT NULL, last_login_at INTEGER)'
  ).run().catch(function () {});
  await db.prepare('ALTER TABLE "users" ADD COLUMN username TEXT').run().catch(function () {});
  await db.prepare('ALTER TABLE "users" ADD COLUMN nickname TEXT').run().catch(function () {});
  await db.prepare('ALTER TABLE "users" ADD COLUMN password_hash TEXT').run().catch(function () {});
  await db.prepare('ALTER TABLE "users" ADD COLUMN status TEXT DEFAULT \'active\'').run().catch(function () {});
  await db.prepare('ALTER TABLE "users" ADD COLUMN last_login_at INTEGER').run().catch(function () {});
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

      // Compatibility endpoint: /api/boards/:board/posts -> D1 board_posts
      const boardMatch = path.match(/^\/api\/boards\/([a-z0-9_-]+)\/posts$/i);
      if (boardMatch) {
        const board = boardMatch[1];
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: true, posts: [] });
        if (request.method === "GET") {
          const res = await db
            .prepare('SELECT * FROM "board_posts" WHERE board = ? ORDER BY created_at DESC LIMIT 100')
            .bind(board)
            .all()
            .catch(function () { return { results: [] }; });
          const posts = (res && res.results ? res.results : []).map(function (r) {
            return {
              id: r.id,
              boardType: r.board || board,
              title: r.title,
              content: r.content,
              authorNickname: r.user_id || "익명",
              createdAt: r.created_at ? new Date(Number(r.created_at)).toISOString() : new Date().toISOString()
            };
          });
          return json({ ok: true, posts: posts });
        }
        if (request.method === "POST") {
          const body = await request.json().catch(function () { return {}; });
          const id = "post-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
          const createdAt = Date.now();
          await db
            .prepare('INSERT INTO "board_posts" (id, board, user_id, title, content, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .bind(id, board, body.authorNickname || "user", body.title || "", body.content || "", createdAt)
            .run()
            .catch(function () {});
          return json({ ok: true, id: id }, 201);
        }
      }

      // Compatibility endpoint: /api/games/:gameId/comments -> D1 game_comments
      const commentMatch = path.match(/^\/api\/games\/([^/]+)\/comments$/i);
      if (commentMatch) {
        const gameId = decodeURIComponent(commentMatch[1]);
        const db = pickDb(env, url.searchParams.get("db"));
        if (!db) return json({ ok: true, comments: [] });
        if (request.method === "GET") {
          const res = await db
            .prepare('SELECT * FROM "game_comments" WHERE game_id = ? ORDER BY created_at DESC LIMIT 100')
            .bind(gameId)
            .all()
            .catch(function () { return { results: [] }; });
          const comments = (res && res.results ? res.results : []).map(function (r) {
            return {
              id: r.id,
              gameId: r.game_id,
              authorNickname: r.user_id || "익명",
              content: r.content,
              createdAt: r.created_at ? new Date(Number(r.created_at)).toISOString() : new Date().toISOString()
            };
          });
          return json({ ok: true, comments: comments });
        }
        if (request.method === "POST") {
          const body = await request.json().catch(function () { return {}; });
          const id = "cmt-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
          const createdAt = Date.now();
          await db
            .prepare('INSERT INTO "game_comments" (id, game_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)')
            .bind(id, gameId, body.authorNickname || "user", body.content || "", createdAt)
            .run()
            .catch(function () {});
          return json({ ok: true, id: id }, 201);
        }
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
          const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || "50")));
          const res = await db.prepare('SELECT * FROM "' + table + '" LIMIT ?').bind(limit).all();
          const rows = res && res.results ? res.results : [];
          return json({ ok: true, table: table, count: rows.length, rows: rows });
        }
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
          token: makeToken(userObj),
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
        if (matchedRow.password_hash && matchedRow.password_hash !== curHash) {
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
        if (row.password_hash && row.password_hash !== pwHash) {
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
        return json({ ok: true, user: userObj, token: makeToken(userObj) });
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
              if (registeredEmail && registeredEmail !== email) {
                return json({
                  ok: false,
                  error: "입력하신 이메일이 계정에 등록된 이메일과 일치하지 않습니다."
                }, 400);
              }
              matchedUser = { db: db, row: rowByUser };
              break;
            }
          }
        }
        if (matchedUser) {
          tempPassword = "GB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
          const pwHash = await sha256Hex(tempPassword);
          for (const db of targets) {
            await db
              .prepare('UPDATE "users" SET password_hash = ? WHERE lower(username) = ?')
              .bind(pwHash, username)
              .run()
              .catch(function () {});
          }
        }
        const mailCfg = await getMailConfig(env);
        const mailResult = await sendTransactionalEmail(
          env,
          email,
          "[GemBrother] 임시 비밀번호 안내",
          "<p>요청하신 <strong>" + username + "</strong> 계정의 비밀번호 재설정 안내입니다.</p>" + (tempPassword ? "<p>임시 비밀번호: <strong>" + tempPassword + "</strong></p>" : "<p>로그인 화면에서 비밀번호를 다시 설정해 주세요.</p>"),
          "GemBrother 비밀번호 재설정 안내: " + (tempPassword || "로그인 화면에서 재설정해 주세요.")
        );
        if (!mailResult.sent) {
          const reasonText = String(mailResult.reason || "");
          if (mailResult.sandboxBlocked && tempPassword) {
            return json({
              ok: true,
              sandboxBlocked: true,
              tempPassword: tempPassword,
              mailConfigured: Boolean(mailCfg.apiKey),
              mailFrom: mailCfg.fromAddr,
              message: "Resend 도메인 미인증으로 외부 메일 발송이 차단되어 임시 비밀번호가 발급되었습니다: " + tempPassword + " (로그인 후 비밀번호를 변경하세요. resend.com/domains 인증 시 메일로 발송됩니다.)"
            });
          }
          return json({
            ok: false,
            mailConfigured: Boolean(mailCfg.apiKey),
            mailFrom: mailCfg.fromAddr,
            tempPasswordIssued: Boolean(tempPassword),
            error: "메일 발송 실패: " + reasonText
          }, 502);
        }
        return json({
          ok: true,
          mailFrom: mailCfg.fromAddr,
          warning: mailResult.warning || undefined,
          redirectedTo: mailResult.redirectedTo || undefined,
          message: mailResult.redirectedTo
            ? (mailResult.redirectedTo + " 주소로 샌드박스 대체 발송되었습니다. (원래 수신자: " + email + ")")
            : (email + " 주소로 비밀번호 재설정 메일을 발송했습니다.")
        });
      }

      if (request.method === "POST" && path === "/api/admin/login") {
        const body = await request.json().catch(function () { return {}; });
        const password = String(body.password || "");
        const expected = env && env.ADMIN_PASSWORD ? String(env.ADMIN_PASSWORD) : "";
        if (expected && password === expected) {
          return json({ ok: true, token: "admin." + btoa(String(Date.now())) });
        }
        return json({ ok: false, error: "관리자 비밀번호가 올바르지 않습니다." }, 401);
      }

      if (path === "/api/admin/settings") {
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