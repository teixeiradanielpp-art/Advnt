import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

// Nova store para garantir que todas as contas começam com saldo zero.
const store = getStore("advent-accounts-zero-2026-v1");
const COOKIE = "advent_session";
const DAY_CREDITS = 50;
const GAME_CREDITS_PER_POINT = 0.1;
const DAILY_GAME_LIMIT = 20;
const GAME_MIN_DURATION_MS = 40_000;
const GAME_MAX_DURATION_MS = 10 * 60_000;
const GAME_MAX_POINTS = 225;
const ALLOWED_DAYS = [1, 5, 10, 15, 20, 24];
const PRODUCTS = {
  arequipe: { price: 50, name: "Arequipe" },
  foto: { price: 100, name: "Foto secreta" },
  deseo: { price: 150, name: "Deseo extra" },
};

function accounts() {
  try {
    const parsed = JSON.parse(process.env.ACCOUNTS_JSON || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function secret() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET não configurado ou demasiado curto (mínimo 32 caracteres)");
  }
  return process.env.SESSION_SECRET;
}
function sign(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}
function makeToken(user) {
  const payload = Buffer.from(JSON.stringify({ user, exp: Date.now() + 7 * 86400_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
function readToken(event) {
  const raw = event.headers.cookie || event.headers.Cookie || "";
  const part = raw.split(";").map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`));
  if (!part) return null;
  try {
    const token = decodeURIComponent(part.slice(COOKIE.length + 1));
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = sign(payload);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.user && data.exp > Date.now() && accounts()[data.user] ? data.user : null;
  } catch {
    return null;
  }
}
function cookie(token, maxAge = 604800) {
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function response(statusCode, body, headers = {}) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      ...headers,
    },
    body: JSON.stringify(body),
  };
}
function madridParts() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  return Object.fromEntries(parts.map(p => [p.type, p.value]));
}
function madridDate() {
  const p = madridParts();
  return `${p.year}-${p.month}-${p.day}`;
}
function dayIsAvailable(day) {
  const p = madridParts();
  // Em dezembro só se pode receber o prémio quando o dia do calendário chegou.
  // Nos restantes meses o calendário original mantém todos os dias disponíveis.
  return Number(p.month) !== 12 || day <= Number(p.day);
}
function freshAccount() {
  return { credits: 0, awardedDays: [], purchases: [], gameDay: "", gameEarned: 0, arcadeGame: null };
}
async function load(user) {
  const data = await store.get(user, { type: "json", consistency: "strong" });
  if (!data || typeof data !== "object") return freshAccount();
  return {
    ...freshAccount(),
    ...data,
    credits: Math.max(0, Math.round((Number(data.credits) || 0) * 10) / 10),
    awardedDays: Array.isArray(data.awardedDays) ? data.awardedDays : [],
    purchases: Array.isArray(data.purchases) ? data.purchases : [],
    gameEarned: data.gameDay === madridDate() ? Math.max(0, Number(data.gameEarned) || 0) : 0,
  };
}
async function save(user, data) {
  await store.setJSON(user, data);
}
function publicState(data) {
  return {
    credits: data.credits,
    purchases: data.purchases,
    awardedDays: data.awardedDays,
    gameEarned: data.gameDay === madridDate() ? data.gameEarned : 0,
  };
}

export default async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: { Allow: "GET, POST, OPTIONS" }, body: "" };
  }
  if (!["GET", "POST"].includes(event.httpMethod)) {
    return response(405, { error: "Método não permitido." });
  }

  let body = {};
  if (event.httpMethod === "POST") {
    try { body = JSON.parse(event.body || "{}"); }
    catch { return response(400, { error: "JSON inválido." }); }
  }
  const action = event.queryStringParameters?.action || body.action;

  try {
    if (action === "login" && event.httpMethod === "POST") {
      const user = String(body.user || "").trim().toLowerCase();
      const account = accounts()[user];
      if (!account || typeof account.password !== "string" || account.password !== String(body.password || "")) {
        return response(401, { error: "Utilizador ou palavra-passe incorretos." });
      }
      // A store é nova e cada conta começa explicitamente com zero créditos.
      const data = await load(user);
      await save(user, data);
      return response(200, { user, name: account.name || user, ...publicState(data) }, {
        "Set-Cookie": cookie(makeToken(user)),
      });
    }

    if (action === "logout" && event.httpMethod === "POST") {
      return response(200, { ok: true }, { "Set-Cookie": cookie("", 0) });
    }

    const user = readToken(event);
    if (!user) return response(401, { error: "Sessão inválida ou expirada. Entra novamente." });
    const account = accounts()[user];

    if (action === "me" && event.httpMethod === "GET") {
      const data = await load(user);
      return response(200, { user, name: account.name || user, ...publicState(data) });
    }

    if (event.httpMethod !== "POST") return response(405, { error: "Usa POST para esta operação." });
    const data = await load(user);

    if (action === "award-day") {
      const day = Number(body.day);
      if (!ALLOWED_DAYS.includes(day) || !dayIsAvailable(day)) {
        return response(400, { error: "Este dia ainda não está disponível." });
      }
      let awarded = false;
      if (!data.awardedDays.includes(day)) {
        data.awardedDays.push(day);
        data.credits = Math.round((data.credits + DAY_CREDITS) * 10) / 10;
        awarded = true;
        await save(user, data);
      }
      return response(200, { ...publicState(data), awarded, reward: awarded ? DAY_CREDITS : 0 });
    }

    if (action === "game-start") {
      const gameId = randomUUID();
      data.arcadeGame = { id: gameId, startedAt: Date.now(), finished: false };
      await save(user, data);
      return response(200, { gameId, ...publicState(data) });
    }

    if (action === "game-reward") {
      const game = data.arcadeGame;
      if (!game || game.finished || !body.gameId || body.gameId !== game.id) {
        return response(409, { error: "Partida inválida ou já utilizada.", ...publicState(data) });
      }
      const elapsed = Date.now() - Number(game.startedAt);
      if (elapsed < GAME_MIN_DURATION_MS || elapsed > GAME_MAX_DURATION_MS) {
        data.arcadeGame = null;
        await save(user, data);
        return response(400, { error: "A partida não teve uma duração válida.", ...publicState(data) });
      }
      const points = Math.max(0, Math.min(GAME_MAX_POINTS, Math.floor(Number(body.points) || 0)));
      const today = madridDate();
      if (data.gameDay !== today) {
        data.gameDay = today;
        data.gameEarned = 0;
      }
      const requested = Math.round(points * GAME_CREDITS_PER_POINT * 10) / 10;
      const reward = Math.min(requested, Math.max(0, DAILY_GAME_LIMIT - data.gameEarned));
      data.gameEarned = Math.round((data.gameEarned + reward) * 10) / 10;
      data.credits = Math.round((data.credits + reward) * 10) / 10;
      data.arcadeGame = { ...game, finished: true };
      await save(user, data);
      return response(200, { ...publicState(data), reward, acceptedPoints: points });
    }

    if (action === "purchase") {
      const id = String(body.id || "");
      const product = PRODUCTS[id];
      if (!product) return response(400, { error: "Produto inválido." });
      if (data.purchases.includes(id)) return response(409, { error: "Este artigo já foi comprado." });
      if (data.credits < product.price) return response(400, { error: "Créditos insuficientes." });
      data.credits = Math.round((data.credits - product.price) * 10) / 10;
      data.purchases.push(id);
      await save(user, data);
      return response(200, { ...publicState(data), purchased: id, message: `Compraste: ${product.name}` });
    }

    return response(404, { error: "Ação desconhecida." });
  } catch (error) {
    console.error("API error:", error);
    return response(500, { error: "Erro interno do servidor. Verifica a configuração do Netlify." });
  }
}
