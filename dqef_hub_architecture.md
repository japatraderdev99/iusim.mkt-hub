# DQEF Marketing Hub - Arquitetura Técnica

**Versão:** 2.0  
**Data:** 14/04/2026  
**Tipo:** Marketing Automation Platform com IA  
**Status:** Produção

---

## 1. VISÃO GERAL

### Métricas do Sistema
- **Frontend:** 18 páginas React
- **Database:** 22 tabelas PostgreSQL
- **Edge Functions:** 29 funções serverless
- **Modelos IA:** 12+ modelos via 3 providers
- **Código:** ~20.000 linhas
- **Secrets:** 17 integrações externas

### Stack Principal
- **Frontend:** React 18 + TypeScript + Tailwind + shadcn/ui
- **Backend:** Supabase (PostgreSQL + Edge Functions)
- **IA:** Multi-provider router (Google Cloud, OpenRouter, Lovable AI)
- **Integrações:** Meta Ads, Google Ads, GA4, Perplexity

---

## 2. ARQUITETURA DE IA (AI ROUTER)

### Conceito Core
Gateway centralizado que roteia **todas** as chamadas de IA. Único ponto de entrada: `POST /functions/v1/ai-router`

### Task Types (12 tipos)

| Task Type | Modelo Primário | Provider | Fallback | Provider FB |
|-----------|----------------|----------|----------|-------------|
| `copy` | Claude Sonnet 4 | OpenRouter | Gemini 2.5 Flash | Lovable |
| `strategy` | Claude Sonnet 4 | OpenRouter | Gemini 2.5 Pro | Lovable |
| `classify` | Gemini 2.5 Flash | Lovable | Gemini 2.5 Flash Lite | Lovable |
| `suggest` | Gemini 2.5 Flash | Lovable | Gemini 2.5 Flash Lite | Lovable |
| `image` | Imagen 4.0 | Google Cloud | FLUX 1.1 Pro | OpenRouter |
| `image_hq` | Imagen 4.0 | Google Cloud | Gemini 3 Pro Image | Lovable |
| `analyze` | Claude Sonnet 4 | OpenRouter | Gemini 2.5 Flash | Lovable |
| `weekly_strategy` | Claude Sonnet 4 | OpenRouter | Gemini 2.5 Pro | Lovable |
| `auto` | OpenRouter Auto | OpenRouter | Gemini 3 Flash | Lovable |
| `video` | Gemini 2.5 Flash | Lovable | — | — |
| `image_edit` | Gemini 2.5 Flash Image | Lovable | — | — |
| `frame` | Imagen 4.0 | Google Cloud | Gemini 2.5 Flash Image | Lovable |

### Fluxo de Execução
```
Request → Auth (JWT/service_role) → TASK_CONFIG lookup → callProvider(primary)
  → se erro 429/402/500 → callProvider(fallback)
  → log em ai_usage_log
  → Response com _meta {model, cost, latency}
```

### Custos Estimados (por 1M tokens)

| Modelo | Input $/1M | Output $/1M | Uso Principal |
|--------|-----------|-------------|---------------|
| Claude Sonnet 4 | $3.00 | $15.00 | Copy, estratégia, análise |
| Gemini 2.5 Flash | $0.15 | $0.60 | Classificação, vídeo |
| Gemini 2.5 Pro | $1.25 | $10.00 | Fallback estratégia |
| Gemini 2.5 Flash Lite | $0.075 | $0.30 | Fallback classify |

---

## 3. DATABASE SCHEMA (22 Tabelas)

### Tabelas Core de Campanha
- **`campaigns`**: Campanhas (id text, data jsonb, user_id) - migrado de localStorage
- **`campaign_tasks`**: Tarefas criativas com workflow (25 colunas: status, channel, format_*)
- **`calendar_contents`**: Conteúdos do calendário (id text, data jsonb)
- **`active_creatives`**: Criativos publicados + métricas (file_url, platform, impressions, spend)

### Tabelas de Criação
- **`creative_drafts`**: Rascunhos de carrosséis (carousel_data, slide_images, sigla, workflow_stage)
- **`creative_suggestions`**: Sugestões IA da Ideação (input_text, suggestion_type, copy_text, channel)
- **`video_projects`**: Projetos de vídeo IA (storyboard, shot_frames, shot_motions jsonb)

### Tabelas de Estratégia & KB
- **`strategy_knowledge`**: Documentos da Knowledge Base (document_url, extracted_knowledge jsonb)
- **`competitor_benchmarks`**: Análise de concorrentes (file_url, ai_insights jsonb, competitor_name)
- **`content_pillars`**: Pilares de conteúdo (topic, derivatives, key_points jsonb)
- **`content_performance_insights`**: Padrões de performance (pattern_data, avg_engagement_rate)
- **`generative_playbooks`**: Playbooks IA compartilhados (knowledge_json, playbook_type)

### Tabelas de Assets & Brand
- **`media_library`**: Biblioteca de mídias (url, filename, category, tags[])
- **`dam_assets`**: Google Drive sync (drive_file_id, download_url, folder_path)
- **`brand_assets`**: Logos e assets visuais (file_url, asset_type, width, height)
- **`brand_colors`**: Paleta de cores (hex_value, name, category)
- **`brand_fonts`**: Tipografia (font_name, font_weight, usage)

### Tabelas de Métricas Externas
- **`instagram_posts`**: Posts orgânicos IG (24 cols: métricas, media_url, permalink)
- **`meta_ads_performance`**: Performance ads Meta (30 cols: ad metrics, roas, ctr, draft_id FK)
- **`ga4_metrics`**: Google Analytics 4 (21 cols: sessions, users, bounce_rate, revenue)
- **`google_ads_campaigns`**: Campanhas Google Ads (22 cols: cost, clicks, conversions, ctr)
- **`operational_metrics`**: Métricas operacionais Firestore (metric_type, count, state, city)

### Tabelas de Sistema
- **`profiles`**: Mapeamento username → email para auth (username, email, user_id)
- **`forum_messages`**: Chat realtime (content, author_name, is_ai, is_pinned, reply_to)
- **`ai_usage_log`**: Telemetria de custos IA (model_used, tokens_*, cost_estimate, latency_ms)
- **`monthly_reports`**: Relatórios mensais com IA (file_url, ai_analysis, extracted_data)

### RLS (Row Level Security)
- **Padrão:** SELECT para todos authenticated, CRUD restrito a owner (user_id)
- **Exceção:** `ai_usage_log` permite INSERT público
- **Team scoping:** Maioria permite SELECT team-wide
- **Única FK:** `meta_ads_performance.draft_id → creative_drafts.id`

---

## 4. EDGE FUNCTIONS (29 Funções)

### 4.1 Orquestração & IA Core

| Função | Task Type | Modelo | Descrição |
|--------|-----------|--------|-----------|
| `ai-router` | multi | — | Gateway central, roteia todas as chamadas IA |
| `generate-carousel` | copy | Claude Sonnet 4 | Gera carrossel 5 slides (headline, subtext, imagePrompt) |
| `generate-narrative-carousel` | copy | Claude Sonnet 4 | Carrossel narrativo 7-10 slides com arco dramático |
| `generate-carousel-visual` | copy | Claude Sonnet 4 | Refina image_prompts com playbook |
| `generate-slide-image` | image/image_hq | Imagen 4.0 | Retorna base64 PNG do slide |
| `generate-video-assets` | video | Gemini 2.5 Flash | Storyboard + frame prompts + motion |
| `generate-campaign-plan` | strategy | Claude Sonnet 4 | JSON: tasks[], timeline, budget |
| `generate-content-waterfall` | strategy | Claude Sonnet 4 | Pillar script + derivatives por canal |
| `forum-ai` | auto | OpenRouter Auto | Resposta estruturada do fórum |
| `weekly-strategy-review` | weekly_strategy | Claude Sonnet 4 | Diagnóstico semanal cross-table |

### 4.2 Análise & Knowledge Base

| Função | Task Type | Modelo | Input |
|--------|-----------|--------|-------|
| `analyze-creative-input` | analyze | Claude Sonnet 4 | Análise multimodal → sugestões por canal |
| `analyze-brand-document` | analyze | Claude Sonnet 4 | Extrai knowledge de brand books (base64) |
| `analyze-benchmark` | analyze | Claude Sonnet 4 | Vision-based análise de concorrentes |
| `analyze-reference` | analyze | Claude Sonnet 4 | Análise de referência criativa |
| `analyze-monthly-report` | analyze | Claude Sonnet 4 | Análise de relatório mensal (PDF/imagem) |
| `extract-strategy-metafields` | strategy | Claude Sonnet 4 | Extrai Meta-Fields (Essência, Persona, Tom) |
| `fill-playbook-from-knowledge` | strategy | Claude Sonnet 4 | Preenche playbook da KB |
| `fill-metafields-from-knowledge` | strategy | Claude Sonnet 4 | Preenche Meta-Fields da KB |
| `meta-diagnose` | analyze | Claude Sonnet 4 | Diagnóstico de performance Meta Ads |
| `analytics-diagnosis` | analyze | Claude Sonnet 4 | Diagnóstico cross-channel |

### 4.3 Utilidades & Classificação

| Função | Task Type | Modelo | Descrição |
|--------|-----------|--------|-----------|
| `categorize-media` | classify | Gemini 2.5 Flash | Categoriza imagens da media library |
| `suggest-media` | suggest | Gemini 2.5 Flash Lite | Ranqueia imagens por relevância semântica |
| `verify-carousel-facts` | classify | Gemini 2.5 Flash | Fact-checking de claims em carrosséis |
| `research-topic` | — | Perplexity sonar-pro | Pesquisa de tópicos com citações |
| `login-lookup` | — | — | Lookup username → email para auth |

### 4.4 Sync & Data Ingestion

| Função | API Externa | Tabela Destino | Dados |
|--------|-------------|----------------|-------|
| `sync-meta-insights` | Meta Graph API v21.0 | instagram_posts + meta_ads_performance | Posts orgânicos + ads |
| `sync-ga4` | Google Analytics Data API | ga4_metrics | Sessions, users, bounce rate, revenue |
| `sync-google-ads` | Google Ads API v18 | google_ads_campaigns | Clicks, cost, conversions |
| `sync-firestore-data` | Firestore REST API | operational_metrics | Métricas operacionais |

---

## 5. FRONTEND (18 Páginas)

### Páginas & Funções Consumidas

| Rota | Módulo | Edge Functions Principais |
|------|--------|---------------------------|
| `/` | Dashboard | — |
| `/auth` | Autenticação | login-lookup |
| `/estrategia` | Estratégia & KB | extract-strategy-metafields, fill-playbook-*, analyze-brand-document |
| `/forum` | Fórum (realtime) | forum-ai |
| `/campanhas` | Campanhas | generate-campaign-plan |
| `/kanban` | Kanban | — |
| `/calendario` | Calendário | — |
| `/biblioteca` | Biblioteca/Ideação | analyze-creative-input |
| `/analytics` | Analytics | analytics-diagnosis, meta-diagnose |
| `/criativo` | AI Criativo | ai-router (copy+image), generate-carousel |
| `/ai-carrosseis` | AI Carrosséis | generate-*-carousel, generate-slide-image, verify-carousel-facts |
| `/video-ia` | Video IA | generate-video-assets |
| `/formatos` | Formatos | — (estático) |
| `/criativos-ativos` | Criativos Ativos | — |
| `/canais-organicos` | Canais Orgânicos | sync-meta-insights |
| `/brand-kit` | Brand Kit | — |
| `/relatorio` | Relatório | analyze-monthly-report, weekly-strategy-review |
| `/rotina-criacao` | Rotina de Criação | — |
| `/esteira` | Content Waterfall | generate-content-waterfall, research-topic |

---

## 6. FLUXOS DE DADOS CRÍTICOS

### 6.1 Ciclo Principal: Estratégia → Publicação → Analytics

```
1. ESTRATÉGIA
   strategy_knowledge + extracted_knowledge (jsonb)
   ↓
2. CAMPANHAS
   generate-campaign-plan → campaign_tasks (Supabase)
   ↓
3. KANBAN
   workflow: pending → in_progress → in_review → approved
   deep-link: ?taskId= para ferramenta criativa
   ↓
4. CRIAÇÃO
   creative_drafts / video_projects (contexto KB injetado)
   ↓
5. CRIATIVOS ATIVOS
   active_creatives (métricas manuais ou sync)
   ↓
6. PERFORMANCE
   sync-meta-insights → meta_ads_performance
   sync-ga4 → ga4_metrics
   ↓
7. INSIGHTS
   content_performance_insights (padrões identificados)
   ↓
8. RETROALIMENTAÇÃO
   80/20 scoring para Content Waterfall
```

### 6.2 Fluxo de Geração de Imagens

```
Frontend → POST /ai-router {task_type: "image", prompt, style}
  → GOOGLE_CLOUD_API_KEY disponível?
    → SIM: POST googleapis.com/imagen-4.0-generate-001:predict
      → Sucesso: retorna base64 PNG
      → Falha (429/402/500): fallback 1
    → Fallback 1: FLUX 1.1 Pro (OpenRouter)
      → Falha: fallback 2
    → Fallback 2: Gemini 3 Pro Image (Lovable)
  → log em ai_usage_log
  → Response: {choices: [{message: {content: base64}}], _meta: {model, cost, latency}}
```

### 6.3 Fluxo Content Waterfall (Esteira)

```
1. Usuário define: tópico + canais alvo
2. (Opcional) research-topic via Perplexity → fatos + citações
3. Carrega contexto:
   - strategy_knowledge (extracted_knowledge jsonb)
   - content_performance_insights (padrões comprovados)
4. POST generate-content-waterfall
   → Claude Sonnet 4: gera pillar_script + 8-15 derivatives
   → Cada derivative: {canal, formato, hook, copy, CTA}
   → 80% formatos comprovados + 20% experimentais
5. Salva em content_pillars (jsonb)
6. Cards no frontend linkam para ferramentas criativas específicas
```

### 6.4 Fluxo de Auth

```
1. Usuário digita username (não email)
2. Frontend → POST login-lookup {username}
   → Busca profiles.email WHERE username = input
3. email encontrado → supabase.auth.signInWithPassword({email, password})
4. JWT armazenado automaticamente pelo Supabase SDK
5. ProtectedRoute valida sessão
6. AuthContext expõe: {user, loading, signOut}
```

---

## 7. INTEGRAÇÕES EXTERNAS (17 Secrets)

### IA Providers
- `GOOGLE_CLOUD_API_KEY` — Imagen 4.0
- `OPENROUTER_API_KEY` — Claude Sonnet 4, FLUX 1.1 Pro, Auto
- `LOVABLE_API_KEY` — Gemini 2.5 Flash/Pro/Lite, Gemini 3
- `PERPLEXITY_API_KEY` — Sonar-pro (research)

### Meta Platform
- `META_ACCESS_TOKEN` — Graph API v21.0
- `META_APP_ID`
- `META_APP_SECRET`

### Google Services
- `GA4_PROPERTY_ID`
- `GOOGLE_SERVICE_ACCOUNT_JSON` — GA4 + Google Ads
- `GOOGLE_ADS_DEVELOPER_TOKEN`
- `GOOGLE_ADS_CUSTOMER_ID`
- `GOOGLE_ADS_MANAGER_ID`

### Supabase (auto-provisionados)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ANON_KEY`
- `SUPABASE_PUBLISHABLE_KEY`

---

## 8. DECISÕES ARQUITETURAIS & TRADE-OFFS

### 1. Gateway Centralizado (ai-router)
**Decisão:** Todas as chamadas IA passam por um único ponto  
**Vantagens:**
- Telemetria unificada em `ai_usage_log`
- Fallback automático (3 níveis para imagens)
- Troca de modelo sem alterar consumers
- Controle de custos centralizado

**Trade-off:** Single point of failure (mitigado por fallbacks multi-provider)

### 2. Imagen 4.0 como Primário para Imagens
**Decisão:** Google Cloud → FLUX 1.1 Pro → Gemini 3 Pro Image  
**Vantagens:**
- Créditos gratuitos Google Cloud
- Cadeia de 3 níveis garante disponibilidade
- Qualidade superior Imagen 4.0

**Trade-off:** Dependência de 3 providers diferentes

### 3. Claude Sonnet 4 Unificado
**Decisão:** Substituiu Claude Opus para todas tarefas pesadas  
**Vantagens:**
- Reduz custo **5x** vs Opus
- Mantém qualidade comparable
- Gemini 2.5 Pro como fallback econômico

**Trade-off:** Nenhum (upgrade clear)

### 4. Campanhas Migradas para DB
**Decisão:** localStorage → Supabase (`campaigns` table com `data:jsonb`)  
**Vantagens:**
- Persistência server-side
- Sync entre dispositivos
- Backup automático
- Preserva estrutura existente sem refatorar frontend

**Trade-off:** Queries jsonb menos performáticas que colunas tipadas

### 5. RLS PERMISSIVE por Team
**Decisão:** SELECT global para authenticated, CRUD owner-only  
**Vantagens:**
- Adequado para single-tenant atual
- Simplicidade de implementação
- Colaboração team-wide

**Trade-off:** Multi-tenant exigirá `org_id` scoping em **todas** tabelas

### 6. Edge Functions sem verify_jwt
**Decisão:** 28/29 funções com `verify_jwt=false`, auth manual via `getUser()`  
**Vantagens:**
- Permite chamadas service-to-service entre funções
- Flexibilidade de validação customizada

**Trade-off:** Maior superfície de ataque (mitigado por validação interna)

### 7. Prompts com Contexto Fotográfico DQEF
**Decisão:** Todas imagens injetam 'documentário brasileiro profissional'  
**Vantagens:**
- Consistência visual end-to-end
- Anti-estereótipo enforced via prompt engineering
- Identidade visual coesa

**Trade-off:** Menos diversidade estilística (aceitável para branding)

### 8. Content Waterfall Single-Call
**Decisão:** Uma única chamada Claude gera pillar + todos derivatives  
**Vantagens:**
- ~4K tokens output (~$0.02 total)
- Evita explosão de custo de múltiplas chamadas
- Contexto consistente entre derivatives

**Trade-off:** Menos flexibilidade para ajustar derivatives individuais

---

## 9. GAPS CONHECIDOS & ROADMAP SaaS

### 9.1 Bloqueios para Multi-Tenant

| # | Gap | Impacto | Solução |
|---|-----|---------|---------|
| 1 | Sem organizations/workspaces | Tudo per-user | Tabela `organizations` + `org_members` + `org_id` em todas tabelas |
| 2 | Auth sem signup self-service | Sem onboarding | Flow signup + verificação email + wizard |
| 3 | Team members hardcoded | Gabriel/Guilherme no código | Tabela `team_members` dinâmica |
| 4 | Sem billing | Sem controle de uso | Stripe/Paddle + planos (Starter/Pro/Enterprise) |
| 5 | Dashboard com dados mock | KPIs estáticos | Conectar queries reais das tabelas |

### 9.2 Melhorias de Segurança

| # | Item | Status Atual | Recomendação |
|---|------|--------------|--------------|
| 1 | verify_jwt em Edge Functions | 28/29 desabilitado | Habilitar + validar internamente |
| 2 | creative_drafts UPDATE policy | Qualquer authenticated | Restringir a owner + approver role |
| 3 | forum_messages SELECT | Global authenticated | Scoping por org quando multi-tenant |
| 4 | Instagram token expira 60d | Manual refresh | Long-lived token refresh automático |

---

## 10. RESUMO EXECUTIVO PARA IA

### Contexto para Modelos Consumirem Este Sistema

**O que é:** Plataforma de marketing automation com IA generativa para criação de campanhas multicanal

**Stack:** React + Supabase + Multi-provider IA (Google Cloud, OpenRouter, Lovable)

**Padrão Arquitetural Chave:**  
Todo conteúdo generativo passa por `ai-router` → roteia para modelo otimizado → fallback automático → telemetria

**Database:**  
22 tabelas PostgreSQL com RLS, 3 categorias principais:
1. **Campanha & Workflow** (campaigns, tasks, calendar)
2. **Assets & KB** (strategy_knowledge, media_library, brand_*)
3. **Métricas Externas** (meta_ads, ga4, google_ads, operational)

**Fluxo de Valor:**  
Estratégia (KB) → Campanha (plano IA) → Kanban (workflow) → Criação (contexto KB) → Publicação → Analytics → Insights → Loop

**Custo IA:**  
Claude Sonnet 4 para raciocínio (~$15/1M output), Gemini Flash para velocidade (~$0.60/1M), Imagen 4.0 para imagens (per-image)

**Modelo de Dados:**  
Heavy use de `jsonb` para flexibilidade (ex: `campaigns.data`, `strategy_knowledge.extracted_knowledge`). Trade-off: performance vs schema evolution.

**Autenticação:**  
Username-based login → lookup email em `profiles` → Supabase Auth JWT → RLS enforcement

**Multi-Tenant Readiness:**  
❌ Não pronto. Necessita: `org_id` scoping, billing, signup flow, team management dinâmico

---

**Gerado:** 14/04/2026  
**Fonte:** DQEF_Hub_Architecture_Report_v2.pdf  
**Formato:** Markdown otimizado para consumo por LLMs
