import { Router } from "express";
import { callOpenRouter, extractJSON, MODEL } from "../shared/openrouter.js";
import { getStrategyContext, logUsage } from "../shared/strategy.js";

const router = Router();

const NARRATIVE_RULES = `ESTRATEGISTA DE CONTEÚDO NARRATIVO — Carrosséis editoriais 7-10 slides.
Storytelling profundo que gera SAVE e SHARE.

ESTRUTURA NARRATIVA: HOOK → CONTEXTO → TENSÃO/DADOS → VIRADA → PROVA → INSIGHT → CTA
Cada slide deve avançar a narrativa. Nunca repita ângulos. Crie tensão crescente até o CTA.

COPY RULES:
- Headlines: CAIXA ALTA, máx 8 palavras, impactantes e diretos
- bodyText: 2-4 frases densas, use **negrito** para dados e destaques
- Dados reais: cite "(Fonte, Ano)" em sourceLabel | sem fonte verificada: omita o sourceLabel completamente
- Nunca use jargão corporativo — fale como par para par, brasileiro autônomo

LAYOUTS (escolha o mais impactante por slide):
- full-image: hero image full-bleed, copy embaixo — use em hook e pivot
- split: imagem em 50%, texto em 50% — use em evidência e proof
- text-heavy: texto com borda esquerda laranja, sem imagem — use em contexto e dados
- quote: citação centralizada em itálico — use em insight ou prova social
- clean-card: headline ENORME em cor accent, body abaixo — use em número impactante
- cta: centrado com pill "pronto. resolvido." — slide final

IMAGE PROMPTS: inglês, mín 80 palavras, fotografia editorial brasileira quente e autêntica.
Color grading: âmbar/dourado quente. NÃO stock photo americano, NÃO escritório corporativo.

JSON:
{
  "title": "string", "theme": "editorial-dark|editorial-cream|brand-bold",
  "narrative_arc": "string", "target_connection": "string", "shareability_hook": "string",
  "caption": "Legenda Instagram: gancho emocional → insight → menção DQEF Studio → CTA + hashtags",
  "bestTime": "string",
  "slides": [{
    "number": 1, "type": "hook", "layout": "full-image",
    "headline": "HEADLINE EM CAIXA ALTA", "bodyText": "Texto com **destaques**.",
    "sourceLabel": "IBGE, 2024", "imagePrompt": "Documentary prompt in English, 60+ words...", "imageSide": "full"
  }]
}`;

router.post("/", async (req, res) => {
  const { topic = "", audience_angle = "", tone = "editorial", channel = "Instagram Feed", num_slides = 10, researchData = "", user_id } = req.body;

  const brandContext = await getStrategyContext(user_id);
  const systemPrompt = `${NARRATIVE_RULES}\n${brandContext ? `KNOWLEDGE BASE:\n${brandContext}` : ""}`;
  const slides = Math.min(Math.max(Number(num_slides) || 10, 7), 10);
  const userPrompt = topic
    ? `Crie carrossel narrativo:\nTEMA: ${topic}\nÂNGULO: ${audience_angle || "mais relevante"}\nTOM: ${tone}\nCANAL: ${channel}\nSLIDES: ${slides}\n${researchData ? `DADOS:\n${researchData}` : "Use apenas dados que você conhece com certeza; omita sourceLabel quando não tiver fonte real."}\n\nCampo caption: legenda Instagram 3-4 parágrafos: (1) gancho emocional, (2) insight principal, (3) menção natural DQEF Studio, (4) CTA + 5-8 hashtags.\n\nRetorne JSON.`
    : `Modo autônomo: escolha tema trending para empreendedores autônomos brasileiros, crie ${slides} slides narrativos. Omita sourceLabel se não tiver fonte real. Caption conforme instruções.`;

  try {
    const data = await callOpenRouter(
      [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      { temperature: 0.9, max_tokens: 8192, response_format: { type: "json_object" } },
    );
    const content = (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content ?? "";
    if (!content) throw new Error("Resposta vazia do modelo");
    const carousel = extractJSON(content);
    logUsage({ user_id, function_name: "generate-narrative-carousel", task_type: "strategy", model_used: MODEL, provider: "openrouter", success: true });
    return res.json({ carousel, autonomous: !topic });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erro interno";
    console.error("generate-narrative-carousel error:", msg);
    return res.status(500).json({ error: msg });
  }
});

export default router;
