// =====================================================================
// Cook3D — AI Recipe Interpreter (Supabase Edge Function)
// STATUS: DRAFT for Phase 3 — written but NOT deployed or tested yet.
//
// Why a server function: the AI API key must never be in index.html.
// The key lives only in Supabase secrets; the browser calls this function
// with the signed-in user's session token.
//
// Deploy (when Phase 3 starts):
//   supabase secrets set ANTHROPIC_API_KEY=sk-...        (never commit this)
//   supabase secrets set CLAUDE_MODEL=<model id>         (check docs.claude.com for the current id)
//   supabase functions deploy interpret-recipe
//
// Request  (POST, Authorization: Bearer <user access token>):
//   { "text": "...pasted recipe..." }                       or
//   { "file_path": "<user-id>/<file>.pdf", "mime": "application/pdf" }
// Response: { "recipe": { ...Cook3D recipe JSON... }, "warnings": [...] }
// =====================================================================
import { createClient } from "jsr:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";

const SUPPORTED_ACTIONS = ["slice","chop","dice","mince","grate","peel","wash","pour","add","crack","stir","mix","whisk","heat","boil","simmer","fry","season","garnish","transfer","drain","serve","rest"];
const ASSETS = ["water","broth","oil","soy_sauce","fish_sauce","milk","salt","sugar","pepper","flour","rice","garlic","onion","ginger","carrot","potato","tomato","lime","mushroom","spring_onion","herbs","chili","star_anise","egg","chicken","beef","fish","rice_noodles","pasta","butter","cheese","bean_sprouts","generic"];
const CONTAINERS = ["board","pot_01","pot_02","saucepan_01","pan_01","wok_01","bowl_01","prep_bowl_01","colander_01","serving_bowl_01","plate_01"];
const MAX_BYTES = 20 * 1024 * 1024;

const cors = {
  "Access-Control-Allow-Origin": "*",              // tighten to your GitHub Pages origin, e.g. https://<user>.github.io
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `You convert recipes into Cook3D recipe JSON. Reply with ONE JSON object only, no prose.
Rules:
- Never invent quantities, cooking times, temperatures or steps. Use null and add a short note to "uncertain" (array of strings) on that ingredient or step.
- ingredients: [{id, name, quantity (number|null), unit, preparation, asset}]; asset must be one of: ${ASSETS.join(", ")}.
- steps: [{id, order, title (max 6 words), instruction, action, ingredients:[{ingredient_id, quantity, unit}], target, source?, cooking_duration_seconds (number|null), heat ("low"|"medium"|"high"|null), temperature ({value, unit:"C"|"F"}|null), tip?}].
- action must be one of: ${SUPPORTED_ACTIONS.join(", ")}. If none fits (e.g. bake), use the real verb; the app will show a labelled fallback.
- target must be one of: ${CONTAINERS.join(", ")} (board for cutting). For drain/serve/transfer set "source" to the container the food comes from.
- Keep steps in the original order; one physical action per step where possible.
- Top level: {title, description, cuisine, servings (number|null), prep_time_minutes, cook_time_minutes, tags, ingredients, steps, uncertain}.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  const model = Deno.env.get("CLAUDE_MODEL");
  if (!apiKey || !model) return json({ error: "AI is not configured on the server" }, 503);

  // 1. who is calling? (uses the caller's JWT, so RLS applies)
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json({ error: "Not signed in" }, 401);

  let body: { text?: string; file_path?: string; mime?: string };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }

  // 2. build the AI request content
  const content: unknown[] = [];
  if (body.file_path) {
    if (!body.file_path.startsWith(`${user.id}/`)) return json({ error: "File does not belong to this user" }, 403);
    const { data: blob, error } = await userClient.storage.from("cook3d-files").download(body.file_path);   // RLS-checked download
    if (error || !blob) return json({ error: "File not found" }, 404);
    if (blob.size > MAX_BYTES) return json({ error: "File too large for conversion" }, 413);
    const data = encodeBase64(new Uint8Array(await blob.arrayBuffer()));
    const mime = body.mime || blob.type;
    if (mime === "application/pdf") content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data } });
    else if (/^image\/(jpeg|png|webp|gif)$/.test(mime)) content.push({ type: "image", source: { type: "base64", media_type: mime, data } });
    else return json({ error: `Unsupported file type ${mime} (video conversion is planned for Phase 4)` }, 415);
  }
  if (body.text) content.push({ type: "text", text: `Recipe text:\n${body.text.slice(0, 60000)}` });
  if (!content.length) return json({ error: "Send text or file_path" }, 400);
  content.push({ type: "text", text: "Convert this recipe to Cook3D recipe JSON following the rules." });

  // 3. call the AI (only now, because the user asked for a conversion)
  const ai = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 8000, system: SYSTEM, messages: [{ role: "user", content }] }),
  });
  if (!ai.ok) return json({ error: "AI service error", status: ai.status }, 502);
  const out = await ai.json();
  const text: string = (out.content ?? []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");

  // 4. parse + validate before the app ever builds a scene
  let recipe: Record<string, unknown>;
  try { recipe = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { return json({ error: "AI reply was not valid JSON" }, 502); }
  const warnings = validate(recipe);
  return json({ recipe: { ...recipe, imported: true, interpreter: `AI (${model})` }, warnings });
});

function validate(r: Record<string, unknown>): string[] {
  const w: string[] = [];
  const ings = Array.isArray(r.ingredients) ? r.ingredients as Record<string, unknown>[] : [];
  const steps = Array.isArray(r.steps) ? r.steps as Record<string, unknown>[] : [];
  if (!r.title) w.push("title missing");
  if (!steps.length) w.push("no steps found");
  const ids = new Set(ings.map((g) => String(g.id)));
  ings.forEach((g) => { if (g.quantity == null) w.push(`quantity missing: ${g.name}`); if (!ASSETS.includes(String(g.asset))) g.asset = "generic"; });
  steps.forEach((s, i) => {
    s.order = i + 1;
    s.ingredients = (Array.isArray(s.ingredients) ? s.ingredients as Record<string, unknown>[] : []).filter((x) => ids.has(String(x.ingredient_id)));
    if (!SUPPORTED_ACTIONS.includes(String(s.action))) w.push(`step ${i + 1}: "${s.action}" will use a fallback illustration`);
    if (s.target && !CONTAINERS.includes(String(s.target))) s.target = null;
    delete (s as Record<string, unknown>).state_changes;   // the app derives these itself
  });
  return w;
}
