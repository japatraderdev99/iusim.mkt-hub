import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME || "postgres",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  port: 5432,
  ssl: { rejectUnauthorized: false },
  max: 5,
});

export async function logUsage(entry: {
  user_id?: string; function_name: string; task_type: string;
  model_used: string; provider: string; success: boolean;
}): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO ai_usage_log (user_id, function_name, task_type, model_used, provider, tokens_input, tokens_output, cost_estimate, latency_ms, success)
       VALUES ($1,$2,$3,$4,$5,0,0,0,0,$6)`,
      [entry.user_id || null, entry.function_name, entry.task_type, entry.model_used, entry.provider, entry.success],
    );
  } catch (e) { console.error("logUsage error:", e); }
}

function s(v: unknown): string { return v ? String(v) : ""; }
function arr(v: unknown): string[] { return Array.isArray(v) ? (v as string[]).filter(Boolean) : []; }

function buildFromMetafields(meta: Record<string, unknown>, kj: Record<string, unknown>): string {
  const lines: string[] = ["=== CONTEXTO ESTRATÉGICO DA MARCA ==="];
  if (meta.promptContext) lines.push(`BRIEF COMPLETO:\n${s(meta.promptContext)}`);
  if (meta.uniqueValueProp) lines.push(`PROPOSTA ÚNICA: ${s(meta.uniqueValueProp)}`);
  const p = (meta.targetPersona ?? {}) as Record<string, string>;
  const personaParts = [
    p.profile && `Perfil: ${p.profile}`,
    p.biggestPain && `Maior dor: ${p.biggestPain}`,
    p.dream && `Sonho: ${p.dream}`,
  ].filter(Boolean);
  if (personaParts.length) lines.push(`PERSONA: ${personaParts.join(" | ")}`);
  const tone = (meta.toneRules ?? {}) as { use?: string[]; avoid?: string[] };
  if (tone.use?.length) lines.push(`TOM — USAR: ${tone.use.join(", ")}`);
  if (tone.avoid?.length) lines.push(`TOM — NUNCA USAR: ${tone.avoid.join(", ")}`);
  const msgs = arr(meta.keyMessages);
  if (msgs.length) lines.push(`MENSAGENS-CHAVE: ${msgs.join(" | ")}`);
  const pains = arr(meta.painPoints);
  if (pains.length) lines.push(`DORES DO PÚBLICO: ${pains.join(" | ")}`);
  const forbidden = arr(meta.forbiddenTopics);
  if (forbidden.length) lines.push(`⛔ PROIBIDO: ${forbidden.join(", ")}`);
  if (!meta.uniqueValueProp && kj.positioning) lines.push(`POSICIONAMENTO: ${s(kj.positioning)}`);
  lines.push("=== APLIQUE ESTE CONTEXTO ===");
  return lines.join("\n\n");
}

export async function getStrategyContext(userId?: string): Promise<string> {
  try {
    // 1. Playbook metafields (mais rico)
    const pb = await pool.query(
      "SELECT knowledge_json FROM generative_playbooks WHERE playbook_type = 'copy' LIMIT 1",
    );
    if (pb.rows.length) {
      const kj = (pb.rows[0].knowledge_json ?? {}) as Record<string, unknown>;
      const meta = kj._metafields as Record<string, unknown> | undefined;
      if (meta?.promptContext) return buildFromMetafields(meta, kj);
    }
    // 2. Fallback: strategy_knowledge docs
    if (!userId) return "";
    const docs = await pool.query(
      "SELECT extracted_knowledge, document_name FROM strategy_knowledge WHERE user_id=$1 AND status='done' LIMIT 5",
      [userId],
    );
    if (!docs.rows.length) return "";
    const lines: string[] = ["=== CONTEXTO DA MARCA (Knowledge Base) ==="];
    for (const doc of docs.rows) {
      const k = doc.extracted_knowledge as Record<string, unknown> | null;
      if (k?.promptContext) { lines.push(String(k.promptContext)); break; }
    }
    return lines.join("\n\n");
  } catch (e) {
    console.error("getStrategyContext error:", e);
    return "";
  }
}
