import { Router } from "express";
import { callOpenRouter, extractJSON, MODEL } from "../shared/openrouter.js";
import { getStrategyContext, logUsage } from "../shared/strategy.js";

const router = Router();

const VISUAL_RULES = `IDENTIDADE VISUAL OBRIGATÓRIA:
- Fundo: #E8603C (laranja coral) — bgStyle sempre 'dark'
- Texto: #FFFFFF | Fonte: Montserrat 900, UPPERCASE
- Watermark "DQEF" discreto canto inferior direito
- EXATAMENTE 5 slides

COPY: Headlines 3-7 palavras CAIXA ALTA. Máx 2-3 linhas por slide. Zero jargão. Números reais.
SLOGAN NO CTA: último slide deve ter "pronto. resolvido." no subtext.

TIPOS: hook (text-only) | setup (text-photo-split) | data (number-dominant) | contrast (text-only) | cta (cta-clean)

IMAGE PROMPTS (inglês, mín 80 palavras):
Profissional liberal autônomo brasileiro 30-50 anos — consultor, designer, advogado, coach, nutricionista, contador, fotógrafo, arquiteto, terapeuta. Ambiente condizente com profissão (home office, estúdio, clínica). Estilo documentary truth, natural light. PROIBIDO: estereótipos, favela, roupas sujas, escritório corporativo.

JSON:
{
  "title":"TÍTULO","angle":"ORGULHO|DINHEIRO|URGÊNCIA|RAIVA|ALÍVIO","angleEmoji":"emoji",
  "angleRationale":"razão","targetProfile":"perfil","channel":"canal","viralLogic":"lógica",
  "designNotes":"notas","bestTime":"horário","caption":"caption + hashtags",
  "slides":[{"number":1,"type":"hook","headline":"TEXTO","headlineHighlight":"PALAVRA","subtext":"suporte","logic":"raciocínio","visualDirection":"direção","needsMedia":false,"mediaType":null,"imagePrompt":null,"bgStyle":"dark","layout":"text-only"}]
}`;

router.post("/", async (req, res) => {
  const { context = "", angle = "", persona = "", channel = "", tone = "", user_id } = req.body;

  const brandContext = await getStrategyContext(user_id);
  const systemPrompt = `Você é o estrategista criativo especialista em carrosséis virais para Instagram.\n${brandContext ? `KNOWLEDGE BASE DA MARCA:\n${brandContext}\n` : ""}${VISUAL_RULES}`;
  const isAutonomous = !context && !angle && !persona;
  const userPrompt = isAutonomous
    ? "Modo autônomo: analise o contexto da marca, escolha o melhor ângulo para conversão agora, gere EXATAMENTE 5 slides."
    : `Gere carrossel com EXATAMENTE 5 slides:\n${context ? `CONTEXTO: ${context}` : ""}\n${angle ? `ÂNGULO: ${angle}` : ""}\n${persona ? `PERSONA: ${persona}` : ""}\n${channel ? `CANAL: ${channel}` : ""}\n${tone ? `TOM: ${tone}` : ""}\nRetorne o JSON completo.`;

  try {
    const data = await callOpenRouter(
      [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      { temperature: 0.85, max_tokens: 6000, response_format: { type: "json_object" } },
    );
    const raw = (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content ?? "";
    if (!raw) throw new Error("Resposta vazia do modelo");
    const carousel = extractJSON(raw);
    logUsage({ user_id, function_name: "generate-carousel-visual", task_type: "copy", model_used: MODEL, provider: "openrouter", success: true });
    return res.json({ carousel, autonomous: isAutonomous });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erro interno";
    console.error("generate-carousel-visual error:", msg);
    return res.status(500).json({ error: msg });
  }
});

export default router;
