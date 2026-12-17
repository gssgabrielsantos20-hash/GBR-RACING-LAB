// GBR Racing Lab — envio de notificações push (ADR 0031).
// POST {action:"public-key"}  → qualquer usuário logado; cria o par VAPID na 1ª vez (privada só no Vault).
// POST {action:"send", topic, title, body, url} → só administradores (academy_admins, conferido no servidor).
// Segurança: usuário vem do JWT validado; nenhum endpoint, chave ou dado de aparelho em log ou resposta.
import { createClient } from "npm:@supabase/supabase-js@2.57.0";
import { generateVapidKeys, sendPush } from "./webpush.mjs";

const ALLOWED_ORIGIN = /^https:\/\/([a-z0-9-]+\.)?gbr-racing-lab\.pages\.dev$/;
const TOPICS = ["duelos", "eventos", "avisos"];
const SUBJECT = "mailto:suporte.gbrracinglab@gmail.com";

function cors(origin: string | null): Record<string, string> {
  const allowed = origin && ALLOWED_ORIGIN.test(origin) ? origin : "https://gbr-racing-lab.pages.dev";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
function reply(status: number, body: Record<string, unknown>, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function serviceKey(): string | null {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    return keys.default ?? Object.values(keys)[0] ?? null;
  } catch { return null; }
}
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim() : "").slice(0, max);

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return reply(405, { code: "METHOD_NOT_ALLOWED" }, origin);
  if (origin && !ALLOWED_ORIGIN.test(origin)) return reply(403, { code: "ORIGIN_NOT_ALLOWED" }, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const secret = serviceKey();
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!url || !secret) return reply(500, { code: "MISCONFIGURED" }, origin);
  if (!jwt) return reply(401, { code: "UNAUTHENTICATED" }, origin);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply(400, { code: "INVALID_BODY" }, origin); }

  const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: who, error: whoError } = await admin.auth.getUser(jwt);
  const user = who?.user;
  if (whoError || !user?.id) return reply(401, { code: "UNAUTHENTICATED" }, origin);

  // Par VAPID: lê do Vault; se ainda não existir, cria uma única vez.
  async function vapid() {
    const { data: cfg } = await admin.from("push_config").select("vapid_public").eq("id", 1).maybeSingle();
    if (cfg?.vapid_public) {
      const { data: priv } = await admin.rpc("push_vapid_private");
      if (typeof priv === "string" && priv) return { publicKey: cfg.vapid_public as string, privateJwk: priv, subject: SUBJECT };
      throw new Error("VAPID_PRIVATE_MISSING");
    }
    const fresh = await generateVapidKeys();
    const { error } = await admin.rpc("push_set_vapid", { p_public: fresh.publicKey, p_private: fresh.privateJwk });
    if (error) throw new Error("VAPID_STORE_FAILED");
    return vapid(); // relê: se outra chamada gravou antes, usa a dela
  }

  try {
    if (body.action === "public-key") {
      const keys = await vapid();
      return reply(200, { publicKey: keys.publicKey }, origin);
    }
    if (body.action !== "send") return reply(400, { code: "INVALID_ACTION" }, origin);

    const { data: isAdmin } = await admin.from("academy_admins").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!isAdmin) return reply(403, { code: "FORBIDDEN" }, origin);

    const topic = text(body.topic, 20);
    const title = text(body.title, 80);
    const message = text(body.body, 240);
    const link = text(body.url, 200);
    if (!TOPICS.includes(topic) || !title || !message) return reply(400, { code: "INVALID_MESSAGE" }, origin);
    if (link && !/^(\/|#)[\w\-\/#?=&.%]*$/.test(link)) return reply(400, { code: "INVALID_URL" }, origin);

    const keys = await vapid();
    const { data: subs, error: subError } = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth").contains("topics", [topic]).limit(5000);
    if (subError) return reply(500, { code: "READ_FAILED" }, origin);

    const payload = { title, body: message, url: link || "/", tag: topic };
    let sent = 0, failed = 0;
    const gone: string[] = [];
    const list = subs ?? [];
    for (let i = 0; i < list.length; i += 25) {
      await Promise.all(list.slice(i, i + 25).map(async (s) => {
        try {
          const r = await sendPush(s, payload, keys, { urgency: "normal" });
          if (r.status >= 200 && r.status < 300) sent++;
          else { failed++; if (r.gone) gone.push(s.id); }
        } catch { failed++; }
      }));
    }
    if (gone.length) await admin.from("push_subscriptions").delete().in("id", gone);
    await admin.from("push_log").insert({ sent_by: user.id, topic, title, body: message, url: link || null, total: list.length, sent, failed, removed: gone.length });
    return reply(200, { total: list.length, sent, failed, removed: gone.length }, origin);
  } catch (e) {
    console.error("send-push:", e instanceof Error ? e.message : "erro");
    return reply(500, { code: "PUSH_FAILED" }, origin);
  }
});
