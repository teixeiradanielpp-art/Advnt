
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

function accountStore() {
  return getStore("advent-accounts-zero-2026-v1");
}

const COOKIE = "advent_session";
const ADMIN_USER = "daniel";
const DAY_CREDITS = 50;
const DAILY_GAME_LIMIT = 20;
const GAME_MIN_DURATION_MS = 40000;
const GAME_MAX_DURATION_MS = 600000;
const GAME_MAX_POINTS = 225;
const ALLOWED_DAYS = [1, 5, 10, 15, 20, 24];

const PRODUCTS = {
  arequipe: { price: 100, name: "Arequipe" },
  cupon: { price: 300, name: "cupon" },
  deseo: { price: 700, name: "Deseo" }
};

function accounts() {
  try {
    return JSON.parse(process.env.ACCOUNTS_JSON || "{}");
  } catch {
    return {};
  }
}

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET inválido");
  }
  return value;
}

function sign(value) {
  return createHmac("sha256", secret())
    .update(value)
    .digest("base64url");
}

function makeToken(user) {
  const payload = Buffer.from(JSON.stringify({
    user,
    exp: Date.now() + 7 * 86400000
  })).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

function readToken(request) {
  const raw = request.headers.get("cookie") || "";
  const part = raw.split(";")
    .map(x => x.trim())
    .find(x => x.startsWith(`${COOKIE}=`));

  if (!part) return null;

  try {
    const token = decodeURIComponent(
      part.slice(COOKIE.length + 1)
    );

    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = sign(payload);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return null;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return data.user &&
      data.exp > Date.now() &&
      accounts()[data.user] ? data.user : null;

  } catch {
    return null;
  }
}

function cookie(token, maxAge = 604800) {
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function jsonResponse(status, body, extraHeaders = {}) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders
  });

  return new Response(JSON.stringify(body), {
    status,
    headers
  });
}

function madridParts() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  return Object.fromEntries(
    parts.map(p => [p.type, p.value])
  );
}

function madridDate() {
  const p = madridParts();
  return `${p.year}-${p.month}-${p.day}`;
}

function dayIsAvailable(day) {
  const p = madridParts();
  return Number(p.month) !== 12 || day <= Number(p.day);
}

function freshAccount() {
  return {
    credits: 0,
    awardedDays: [],
    purchases: [],
    gameDay: "",
    gameEarned: 0,
    arcadeGame: null,
    adminHistory: []
  };
}

async function load(user) {
  const store = accountStore();

  const data = await store.get(user, {
    type: "json",
    consistency: "strong"
  });

  if (!data || typeof data !== "object") {
    return freshAccount();
  }

  return {
    ...freshAccount(),
    ...data,
    credits: Math.max(
      0,
      Math.round((Number(data.credits) || 0) * 10) / 10
    ),
    awardedDays: Array.isArray(data.awardedDays)
      ? data.awardedDays : [],
    purchases: Array.isArray(data.purchases)
      ? data.purchases : [],
    adminHistory: Array.isArray(data.adminHistory)
      ? data.adminHistory : [],
    gameEarned: data.gameDay === madridDate()
      ? Math.max(0, Number(data.gameEarned) || 0)
      : 0
  };
}

async function save(user, data) {
  const store = accountStore();
  await store.setJSON(user, data);
}

function publicState(data) {
  return {
    credits: data.credits,
    purchases: data.purchases,
    awardedDays: data.awardedDays,
    gameEarned: data.gameDay === madridDate()
      ? data.gameEarned : 0
  };
}


// ---- Fotos das casas (Supabase Storage) ----
const CASAS = 4;
const CASA_MAX_BYTES = 2 * 1024 * 1024;
// Donos de cada casa (por ordem: 0, 1, 2, 3). Todos veem, só os donos enviam fotos.
// Pode ser trocado no Netlify com a variável CASAS_DONOS, ex.: [["daniel"],["celina"],["ruth"],["negra"]]
const CASAS_DONOS_PADRAO = [["daniel"], ["celina"], ["ruth"], ["ruthnegra"]];

function casaDonos(casa) {
  let donos = CASAS_DONOS_PADRAO;
  try {
    if (process.env.CASAS_DONOS) donos = JSON.parse(process.env.CASAS_DONOS);
  } catch {}
  return (donos[casa] || []).map(d => String(d).toLowerCase());
}

function contaPorId(all, id) {
  const k = Object.keys(all).find(x => x.toLowerCase() === String(id).toLowerCase());
  return k ? all[k] : null;
}

function casaInfo(casa, user) {
  const all = accounts();
  const donos = casaDonos(casa);
  return {
    donos: donos.map(d => contaPorId(all, d)).filter(Boolean).map(c => c.name),
    podeEnviar: donos.includes(String(user).toLowerCase())
  };
}

function supa() {
  let base = String(process.env.SUPABASE_URL || "").trim().replace(/^["']|["']$/g, "");
  // Só interessa o endereço base (https://xxxx.supabase.co): ignora /rest/v1, /storage/v1, etc.
  try { base = new URL(base).origin; } catch { base = ""; }
  const key = String(process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SECRET_KEY || "").trim();
  const bucket = process.env.SUPABASE_BUCKET || "recuerdos";
  if (!base || !key) throw new Error("Supabase não configurado");
  return { base, key, bucket };
}

function supaHeaders(key, extra = {}) {
  // Chaves novas (sb_secret_...) não são JWT: só vão no cabeçalho apikey.
  const auth = key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };
  return { apikey: key, ...auth, ...extra };
}

// Dia de hoje em Portugal (muda à meia-noite de Lisboa): YYYY-MM-DD
function hojeLisboa() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" }).format(new Date());
}

// Uma foto por dono e por dia; as dos dias anteriores ficam arquivadas no Supabase.
function casaPath(casa, user, nome) {
  return `casa-${casa}/${user}/${nome}`;
}

// Nome único por envio (nunca sobrescreve): 2026-12-10_153045123.jpg
function nomeNovaFoto() {
  const dia = hojeLisboa();
  const t = new Date();
  const hora = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .format(t).replace(/:/g, "");
  return `${dia}_${hora}${String(t.getMilliseconds()).padStart(3, "0")}.jpg`;
}

function casaId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n < CASAS ? n : -1;
}

// Move para a pasta "arquivo" todas as fotos ativas deste dono/casa (exceto "manter").
// Nada é apagado: o arquivo guarda todas as fotos enviadas, trocadas ou quitadas.
async function casaArquivar(casa, user, manter = "") {
  try {
    const { base, key, bucket } = supa();
    const dono = String(user).toLowerCase();
    const res = await fetch(`${base}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: supaHeaders(key, { "Content-Type": "application/json" }),
      body: JSON.stringify({ prefix: `casa-${casa}/${dono}`, limit: 1000 })
    });
    if (!res.ok) return;
    for (const i of await res.json()) {
      if (!i.name || i.name === manter) continue;
      await fetch(`${base}/storage/v1/object/move`, {
        method: "POST",
        headers: supaHeaders(key, { "Content-Type": "application/json" }),
        body: JSON.stringify({
          bucketId: bucket,
          sourceKey: casaPath(casa, dono, i.name),
          destinationKey: `arquivo/casa-${casa}/${dono}/${i.name}`
        })
      });
    }
  } catch (e) {
    console.error("Arquivo de fotos falhou", e);
  }
}

async function casaList(casa) {
  const { base, key, bucket } = supa();
  const all = accounts();
  const fotos = [];
  for (const dono of casaDonos(casa)) {
    const conta = contaPorId(all, dono);
    if (!conta) continue;
    const res = await fetch(`${base}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: supaHeaders(key, { "Content-Type": "application/json" }),
      body: JSON.stringify({ prefix: `casa-${casa}/${dono}`, limit: 500 })
    });
    if (!res.ok) throw new Error("Supabase lista " + res.status + ": " + (await res.text()).slice(0, 200));
    const items = await res.json();
    const dia = hojeLisboa();
    const hoje = items
      .filter(i => i.name && i.name.startsWith(dia))
      .sort((x, y) => x.name.localeCompare(y.name))
      .pop();
    if (hoje) {
      const stamp = encodeURIComponent(hoje.updated_at || hoje.created_at || "");
      fotos.push({
        user: dono,
        name: conta.name,
        url: `${base}/storage/v1/object/public/${bucket}/${casaPath(casa, dono, hoje.name)}?v=${stamp}`
      });
    }
  }
  return fotos;
}

export default async function handler(request) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { "Allow": "GET, POST, OPTIONS" }
    });
  }

  if (!["GET", "POST"].includes(method)) {
    return jsonResponse(405, {
      error: "Método não permitido."
    });
  }

  let body = {};

  if (method === "POST") {
    try {
      body = await request.json();
    } catch {
      return jsonResponse(400, {
        error: "JSON inválido."
      });
    }
  }

  const action = url.searchParams.get("action") || body.action;

  try {
    if (action === "login" && method === "POST") {
      const user = String(body.user || "")
        .trim()
        .toLowerCase();

      const account = accounts()[user];

      if (!account ||
          typeof account.password !== "string" ||
          account.password !== String(body.password || "")) {
        return jsonResponse(401, {
          error: "Utilizador ou palavra-passe incorretos."
        });
      }

      const data = await load(user);
      await save(user, data);

      return jsonResponse(200, {
        user,
        name: account.name || user,
        ...publicState(data)
      }, {
        "Set-Cookie": cookie(makeToken(user))
      });
    }

    if (action === "logout" && method === "POST") {
      return jsonResponse(200, { ok: true }, {
        "Set-Cookie": cookie("", 0)
      });
    }

    const user = readToken(request);

    if (!user) {
      return jsonResponse(401, {
        error: "Sessão inválida ou expirada. Entra novamente."
      });
    }

    const account = accounts()[user];

    if (action === "me" && method === "GET") {
      const data = await load(user);

      return jsonResponse(200, {
        user,
        name: account.name || user,
        ...publicState(data)
      });
    }

    // ADMINISTRAÇÃO: apenas a conta Daniel pode consultar tudo.
    if (action === "admin-list" && method === "GET") {
      if (user !== ADMIN_USER) {
        return jsonResponse(403, {
          error: "Não tens autorização para aceder à administração."
        });
      }

      const allAccounts = accounts();
      const users = [];

      for (const [username, details] of Object.entries(allAccounts)) {
        const data = await load(username);

        users.push({
          user: username,
          name: details.name || username,
          ...publicState(data),
          adminHistory: data.adminHistory
        });
      }

      return jsonResponse(200, { users });
    }

    if (action === "casa-list" && method === "GET") {
      const casa = casaId(url.searchParams.get("casa"));
      if (casa < 0) return jsonResponse(400, { error: "Casa inválida." });
      return jsonResponse(200, { casa, fotos: await casaList(casa), eu: user, ...casaInfo(casa, user) });
    }

    if (method !== "POST") {
      return jsonResponse(405, {
        error: "Usa POST para esta operação."
      });
    }

    // ADMINISTRAÇÃO: adicionar ou retirar créditos.
    if (action === "admin-adjust") {
      if (user !== ADMIN_USER) {
        return jsonResponse(403, {
          error: "Não tens autorização para alterar créditos."
        });
      }

      const target = String(body.user || "")
        .trim()
        .toLowerCase();

      const amount = Number(body.amount);

      if (!accounts()[target]) {
        return jsonResponse(400, {
          error: "Utilizador não encontrado."
        });
      }

      if (!Number.isFinite(amount) ||
          amount === 0 ||
          Math.abs(amount) > 10000) {
        return jsonResponse(400, {
          error: "Indica um valor válido entre -10000 e 10000, diferente de zero."
        });
      }

      const targetData = await load(target);
      const roundedAmount = Math.round(amount * 10) / 10;
      const newBalance = Math.round(
        (targetData.credits + roundedAmount) * 10
      ) / 10;

      if (newBalance < 0) {
        return jsonResponse(400, {
          error: "O saldo não pode ficar negativo."
        });
      }

      targetData.credits = newBalance;

      targetData.adminHistory.push({
        id: randomUUID(),
        amount: roundedAmount,
        by: ADMIN_USER,
        date: new Date().toISOString(),
        note: String(body.note || "").slice(0, 200)
      });

      await save(target, targetData);

      return jsonResponse(200, {
        ok: true,
        user: target,
        credits: targetData.credits,
        adminHistory: targetData.adminHistory
      });
    }

    const data = await load(user);

    if (action === "award-day") {
      const day = Number(body.day);

      if (!ALLOWED_DAYS.includes(day) ||
          !dayIsAvailable(day)) {
        return jsonResponse(400, {
          error: "Este dia ainda não está disponível."
        });
      }

      let awarded = false;

      if (!data.awardedDays.includes(day)) {
        data.awardedDays.push(day);
        data.credits = Math.round(
          (data.credits + DAY_CREDITS) * 10
        ) / 10;

        awarded = true;
        await save(user, data);
      }

      return jsonResponse(200, {
        ...publicState(data),
        awarded,
        reward: awarded ? DAY_CREDITS : 0
      });
    }

    if (action === "game-start") {
      const gameId = randomUUID();

      data.arcadeGame = {
        id: gameId,
        startedAt: Date.now(),
        finished: false
      };

      await save(user, data);

      return jsonResponse(200, {
        gameId,
        ...publicState(data)
      });
    }

    if (action === "game-reward") {
      const game = data.arcadeGame;

      if (!game || game.finished ||
          !body.gameId || body.gameId !== game.id) {
        return jsonResponse(409, {
          error: "Partida inválida ou já utilizada.",
          ...publicState(data)
        });
      }

      const elapsed = Date.now() - Number(game.startedAt);

      if (elapsed < GAME_MIN_DURATION_MS ||
          elapsed > GAME_MAX_DURATION_MS) {
        data.arcadeGame = null;
        await save(user, data);

        return jsonResponse(400, {
          error: "A partida não teve uma duração válida.",
          ...publicState(data)
        });
      }

      const points = Math.max(
        0,
        Math.min(
          GAME_MAX_POINTS,
          Math.floor(Number(body.points) || 0)
        )
      );

      const today = madridDate();

      if (data.gameDay !== today) {
        data.gameDay = today;
        data.gameEarned = 0;
      }

      const requested = Math.round(points * 0.1 * 10) / 10;

      const reward = Math.min(
        requested,
        Math.max(0, DAILY_GAME_LIMIT - data.gameEarned)
      );

      data.gameEarned = Math.round(
        (data.gameEarned + reward) * 10
      ) / 10;

      data.credits = Math.round(
        (data.credits + reward) * 10
      ) / 10;

      data.arcadeGame = {
        ...game,
        finished: true
      };

      await save(user, data);

      return jsonResponse(200, {
        ...publicState(data),
        reward,
        acceptedPoints: points
      });
    }

    if (action === "purchase") {
      const id = String(body.id || "");
      const product = PRODUCTS[id];

      if (!product) {
        return jsonResponse(400, {
          error: "Produto inválido."
        });
      }

      if (data.credits < product.price) {
        return jsonResponse(400, {
          error: "Créditos insuficientes."
        });
      }

      data.credits = Math.round(
        (data.credits - product.price) * 10
      ) / 10;

      data.purchases.push(id);
      await save(user, data);

      return jsonResponse(200, {
        ...publicState(data),
        purchased: id,
        message: `Compraste: ${product.name}`
      });
    }

    if (action === "casa-upload" && method === "POST") {
      const casa = casaId(body.casa);
      if (casa < 0) return jsonResponse(400, { error: "Casa inválida." });
      if (!casaInfo(casa, user).podeEnviar) return jsonResponse(403, { error: "Esta casa não é tua." });
      const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image || ""));
      if (!match) return jsonResponse(400, { error: "Imagem inválida." });
      const bytes = Buffer.from(match[1], "base64");
      if (bytes.length < 500 || bytes.length > CASA_MAX_BYTES ||
          bytes[0] !== 0xff || bytes[1] !== 0xd8) {
        return jsonResponse(400, { error: "A foto é inválida ou demasiado grande." });
      }
      const { base, key, bucket } = supa();
      const nome = nomeNovaFoto();
      const res = await fetch(`${base}/storage/v1/object/${bucket}/${casaPath(casa, String(user).toLowerCase(), nome)}`, {
        method: "POST",
        headers: supaHeaders(key, { "Content-Type": "image/jpeg", "Cache-Control": "max-age=3600" }),
        body: bytes
      });
      if (!res.ok) {
        console.error("Supabase upload", res.status, await res.text());
        return jsonResponse(502, { error: "Não foi possível guardar a foto." });
      }
      await casaArquivar(casa, user, nome);
      return jsonResponse(200, { casa, fotos: await casaList(casa), eu: user, ...casaInfo(casa, user) });
    }

    if (action === "casa-delete" && method === "POST") {
      const casa = casaId(body.casa);
      if (casa < 0) return jsonResponse(400, { error: "Casa inválida." });
      if (!casaInfo(casa, user).podeEnviar) return jsonResponse(403, { error: "Esta casa não é tua." });
      await casaArquivar(casa, user);
      return jsonResponse(200, { casa, fotos: await casaList(casa), eu: user, ...casaInfo(casa, user) });
    }

    return jsonResponse(404, {
      error: "Ação desconhecida."
    });

  } catch (error) {
    console.error("API error:", error);

    if (String(error && error.message).startsWith("Supabase lista")) {
      return jsonResponse(502, { error: "Erro do Supabase (" + error.message + "). Confirma o bucket recuerdos e a chave." });
    }

    if (String(error && error.message).startsWith("Supabase não")) {
      return jsonResponse(503, {
        error: "As fotos ainda não estão configuradas (faltam SUPABASE_URL e SUPABASE_SECRET_KEY no Netlify)."
      });
    }

    return jsonResponse(500, {
      error: "Erro interno do servidor. Verifica a configuração do Netlify."
    });
  }
}
