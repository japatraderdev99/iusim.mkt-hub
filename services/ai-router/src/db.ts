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

export interface UsageLog {
  user_id?: string;
  function_name: string;
  task_type: string;
  model_used: string;
  provider: string;
  tokens_input: number;
  tokens_output: number;
  cost_estimate: number;
  latency_ms: number;
  success: boolean;
}

export async function logUsage(entry: UsageLog): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO ai_usage_log
        (user_id, function_name, task_type, model_used, provider,
         tokens_input, tokens_output, cost_estimate, latency_ms, success)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        entry.user_id || null,
        entry.function_name,
        entry.task_type,
        entry.model_used,
        entry.provider,
        entry.tokens_input,
        entry.tokens_output,
        entry.cost_estimate,
        entry.latency_ms,
        entry.success,
      ],
    );
  } catch (err) {
    console.error("Failed to log AI usage:", err);
  }
}
