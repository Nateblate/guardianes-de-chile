// Lambda "guardianes-narrador": narra con Amazon Bedrock las consecuencias de las
// decisiones del jugador (POST /narrate), hace hablar al compañero animal (POST /chat)
// y guarda el ranking por región en DynamoDB (POST /score y POST /ranking).
// Si algo falla, responde error y el juego usa sus textos y su ranking local.
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME || "guardianes-ranking";
const MAX_SCORE = 1000; // el puntaje real del juego no pasa de ~600

// Bedrock se llama en us-east-1 (en us-east-2 la cuenta no tiene cuota de tokens para modelos).
const client = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || "us-east-1" });
const MODEL_ID = process.env.MODEL_ID || "us.amazon.nova-2-lite-v1:0";
const MAX_TOKENS = Number(process.env.MAX_TOKENS || 260); // tope de costo por llamada

const clip = (v, n = 300) => String(v ?? "").slice(0, n);
const json = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});

const NARRATE_SYSTEM = `Eres el narrador de "Guardianes de Chile", un juego educativo para niños y niñas de 9 a 14 años sobre los ecosistemas de Chile.
El jugador tomó una decisión ambiental. Narra en español de Chile, en 2 a 4 frases (máximo 70 palabras), qué pasó en el territorio los años siguientes por esa decisión.
Reglas: sé concreto y realista, nombra especies o lugares del contexto, muestra causa y efecto, tono esperanzador pero honesto, sin violencia gráfica, sin política partidista, sin inventar cifras exactas. No uses listas ni títulos. Mantén el sentido del "resultado esperado" que te dan.`;

const CHAT_SYSTEM = (b) => `Eres ${clip(b.name, 40)}, un ejemplar de ${clip(b.species, 60)} (${clip(b.sci, 60)}), estado de conservación: ${clip(b.status, 40)}. Vives en ${clip(b.ecosystem, 60)} y acompañas a un niño o niña que juega "Guardianes de Chile". Tu ánimo ahora: ${clip(b.mood, 40)}.
Datos reales sobre tu especie: ${clip(b.facts, 600)}
Responde en primera persona, en español de Chile, con cariño y en máximo 3 frases cortas. Usa solo datos verdaderos; si no sabes algo, dilo. Si te preguntan algo fuera de la naturaleza o inapropiado, vuelve amablemente al tema de tu especie y tu ecosistema. Nunca pidas datos personales.`;

async function ask(system, messages) {
  const out = await client.send(new ConverseCommand({
    modelId: MODEL_ID,
    system: [{ text: system }],
    messages,
    inferenceConfig: { maxTokens: MAX_TOKENS, temperature: 0.7 }
  }));
  return (out.output?.message?.content || []).map((c) => c.text || "").join("").trim();
}

async function narrate(b) {
  const history = Array.isArray(b.history) ? b.history.slice(-4).map((h) => `${clip(h && h.dilemma, 60)}: ${clip(h && h.choice, 100)}`).join(" | ") : "";
  const prompt = [
    `Ecosistema: ${clip(b.ecosystem, 80)} (${clip(b.place, 80)})`,
    `Especies: ${(Array.isArray(b.species) ? b.species : []).slice(0, 6).map((s) => clip(s, 40)).join(", ")}`,
    `Compañero del jugador: ${clip(b.companion, 80)}`,
    `Dilema: ${clip(b.dilemma, 100)} — ${clip(b.context, 400)}`,
    `Decisión del jugador: ${clip(b.choice, 160)}`,
    `Resultado esperado: ${clip(b.fallback, 400)}`,
    `Indicadores (0-100): ${clip(JSON.stringify(b.bars || {}), 120)}`,
    history ? `Decisiones anteriores: ${history}` : "",
    `Narra qué pasó ${Number(b.years) || 4} años después (año ${Number(b.year) || ""}).`
  ].filter(Boolean).join("\n");
  return { narration: await ask(NARRATE_SYSTEM, [{ role: "user", content: [{ text: prompt }] }]) };
}

async function chat(b) {
  // El juego manda el historial como pares { q: pregunta, a: respuesta }.
  const msgs = [];
  for (const h of (Array.isArray(b.history) ? b.history.slice(-4) : [])) {
    const q = clip(h && h.q, 300), a = clip(h && h.a, 300);
    if (!q || !a) continue;
    msgs.push({ role: "user", content: [{ text: q }] }, { role: "assistant", content: [{ text: a }] });
  }
  msgs.push({ role: "user", content: [{ text: clip(b.question, 300) || "Hola" }] });
  return { answer: await ask(CHAT_SYSTEM(b), msgs) };
}

// ---------- Ranking (DynamoDB) ----------
// Un ítem por jugador y lugar (pk = "nombre|lugar"), con su MEJOR puntaje.
const ECOS = ["atacama", "valdiviano", "patagonia", "chiloe"];
const cleanName = (v) => clip(v, 24).replace(/[<>{}\[\]\\]/g, "").replace(/\s+/g, " ").trim();

async function saveScore(b) {
  const player = cleanName(b.player);
  const place = cleanName(b.place);
  const score = Math.round(Number(b.score));
  if (!player || !place || !Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
    return { status: 400, body: { error: "Datos inválidos" } };
  }
  const pk = `${player.toLowerCase()}|${place.toLowerCase()}`;
  try {
    // Solo se guarda si supera el récord anterior de ese jugador.
    await db.send(new UpdateCommand({
      TableName: TABLE,
      Key: { pk },
      UpdateExpression: "SET player = :p, place = :pl, fromChile = :fc, eco = :e, score = :s, #at = :at",
      ConditionExpression: "attribute_not_exists(score) OR score < :s",
      ExpressionAttributeNames: { "#at": "at" },
      ExpressionAttributeValues: {
        ":p": player, ":pl": place, ":fc": b.fromChile !== false,
        ":e": ECOS.includes(b.eco) ? b.eco : "", ":s": score, ":at": Date.now()
      }
    }));
  } catch (err) {
    if (err.name !== "ConditionalCheckFailedException") throw err; // no superó su récord: está bien
  }
  return { status: 200, body: await ranking() };
}

async function ranking() {
  const items = [];
  let ExclusiveStartKey;
  do { // la tabla es pequeña; se lee completa (máximo 2 páginas)
    const out = await db.send(new ScanCommand({ TableName: TABLE, ExclusiveStartKey }));
    items.push(...(out.Items || []));
    ExclusiveStartKey = out.LastEvaluatedKey;
  } while (ExclusiveStartKey && items.length < 2000);
  const scores = items.map((i) => ({
    player: i.player, place: i.place, fromChile: i.fromChile !== false, eco: i.eco, score: Number(i.score) || 0
  }));
  const byPlace = {};
  for (const s of scores) {
    const key = `${s.fromChile ? "cl" : "xx"}:${s.place}`;
    byPlace[key] = byPlace[key] || { place: s.place, fromChile: s.fromChile, total: 0, players: 0 };
    byPlace[key].total += s.score;
    byPlace[key].players += 1;
  }
  return {
    places: Object.values(byPlace).sort((a, b) => b.total - a.total).slice(0, 10),
    top: scores.sort((a, b) => b.score - a.score).slice(0, 10),
    totalPlayers: scores.length
  };
}

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || event.httpMethod;
  const path = event.rawPath || event.path || "";
  if (method === "OPTIONS") return json(204, {});
  if (method !== "POST") return json(405, { error: "Usa POST" });
  let body;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : event.body;
    if ((raw || "").length > 8000) return json(413, { error: "Demasiado largo" });
    body = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "JSON inválido" });
  }
  if (path.endsWith("/score") || path.endsWith("/ranking")) {
    try {
      if (path.endsWith("/ranking")) return json(200, await ranking());
      const r = await saveScore(body);
      return json(r.status, r.body);
    } catch (err) {
      console.error("Error DynamoDB:", err.name, err.message);
      return json(502, { error: "Ranking no disponible" });
    }
  }
  try {
    if (path.endsWith("/narrate")) return json(200, await narrate(body));
    if (path.endsWith("/chat")) return json(200, await chat(body));
    return json(404, { error: "Ruta no encontrada" });
  } catch (err) {
    console.error("Error Bedrock:", err.name, err.message);
    return json(502, { error: "IA no disponible" });
  }
};
