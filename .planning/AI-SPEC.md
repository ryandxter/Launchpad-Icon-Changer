# AI Integration Specification: High-End AI Icon Generation Subsystem

**Document Version:** 1.0.0  
**Phase:** `06-agy-ai-generator-drawer-system-maintenance-hub`  
**Status:** Approved AI System Contract  
**Classification:** Hybrid Content Generation (Cloud Multi-Modal Diffusion / Vector LLM + Smart Offline Multi-Layer SVG Vector Compositor)

---

## 1. System Overview & Problem Statement

### 1.1 Problem Statement
The legacy AGY AI icon generator in `core/agy_engine.py` relied on a naive first-character procedural PIL monogram generator. When presented with descriptive user prompts (e.g., *"futuristic terminal with glowing neon lines"*), it extracted the letter `'F'` and drew a flat 2D monogram tile.

### 1.2 Solution Architecture
This specification establishes a **Hybrid Multi-Tier AI Generation Architecture**:
1. **Tier 1 (Cloud Multi-Modal Generative Engine):** High-fidelity 1024x1024 3D volumetric icon rendering via Google GenAI (`google-genai` / Gemini 2.5 Flash + Imagen 3) and Fal.ai (`fal-ai/recraft-v3` / `flux-icons`).
2. **Tier 2 (Smart Offline Vector & Procedural 3D Shader Compositor):** Zero-dependency, offline-first fallback utilizing NLP semantic vector matching against the 1,000+ local Lucide icon dataset (`web/lucide-icons.json`) coupled with a multi-layer 3D specular shader compositor (continuous superellipse squircle $n=4.5$, ambient/key lighting, rim reflections, and frosted glass sheen).

```
                        ┌──────────────────────────────────────────────┐
                        │              User Icon Prompt                │
                        │ ("futuristic terminal with neon lines", etc) │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │      Structured Prompt Expansion Engine      │
                        │    (Apple HIG Style Presets & Volumetrics)   │
                        └──────────────────────┬───────────────────────┘
                                               │
                       ┌───────────────────────┴───────────────────────┐
                       │                                               │
              [API Keys Configured]                               [Offline /
             (GEMINI_API_KEY / FAL_KEY)                         No API Keys /
                       │                                           Timeout]
                       ▼                                               │
        ┌─────────────────────────────┐                                │
        │   Tier 1: Cloud AI Engine   │                                │
        │  • Google GenAI (Imagen 3)  │                                │
        │  • Fal.ai (Recraft v3/Flux) │                                │
        │  (1024x1024 3D Raytraced)   │                                │
        └──────────────┬──────────────┘                                │
                       │                                               │
                       │ (On Error / Rate Limit)                       │
                       ├───────────────────────────────────────────────┤
                       │                                               ▼
                       │                                ┌─────────────────────────────┐
                       │                                │ Tier 2: Offline Smart Engine│
                       │                                │  • NLP Lucide Vector Match  │
                       │                                │  • 3D Specular Shader Pass  │
                       │                                │  • Continuous Squircle n=4.5│
                       │                                └──────────────┬──────────────┘
                       │                                               │
                       ▼                                               ▼
        ┌─────────────────────────────────────────────────────────────────────────────┐
        │            Base64 PNG Asset Streamer & Disk Cache Subsystem                 │
        │        (/tmp/mac_icon_cache/generated_ai_<sha256_hash>.png)                 │
        └──────────────────────────────────────┬──────────────────────────────────────┘
                                               │
                                               ▼
        ┌─────────────────────────────────────────────────────────────────────────────┐
        │       Client: Live Studio Canvas 2D + Dock Shelf + Instant Injector         │
        └─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Domain Context: Apple macOS Human Interface Guidelines (HIG)

All icon generation—both Cloud AI and Offline Procedural—must strictly adhere to Apple macOS Sequoia App Icon Specifications:

### 2.1 Geometry & Curvature
- **Resolution:** Native $1024 \times 1024$ pixels (Retina display backing store).
- **Curvature Profile:** Continuous superellipse / Lamé curve with exponent $n = 4.5$:
  $$\left|\frac{x}{a}\right|^{4.5} + \left|\frac{y}{b}\right|^{4.5} \le 1$$
  *(Standard circular fillets with $r=96\text{px}$ produce visual pinching at tangent junctions; $n=4.5$ guarantees $C^2$ continuous curvature).*
- **Grid Margins:** Live icon artwork occupies the central $824 \times 824\text{px}$ safe zone with a $100\text{px}$ margin for drop shadow and specular rim highlights.

### 2.2 Lighting, Depth & Materials
- **Key Light Source:** 45-degree angle from top-left ($(-1, -1, 1)$ light vector).
- **Specular Rim Highlight:** Subtle 1px translucent white highlight along the top-left edge ($\text{opacity } 30\text{--}60\%$) with soft occlusion along the bottom-right.
- **Ambient & Key Drop Shadows:** Dual-layer gaussian shadow:
  1. *Ambient Occlusion Shadow:* 12px blur, 0px offset, $\alpha = 0.20$.
  2. *Directional Key Shadow:* 32px blur, $(0\text{px}, 16\text{px})$ vertical offset, $\alpha = 0.25$.
- **Semantic Visual Metaphor:** Icons MUST depict a tangible physical object or recognizable symbolic visual metaphor (e.g., terminal window, command chevron, glowing circuits), NEVER a flat 1-letter monogram unless explicitly instructed by the user.

---

## 3. Framework Decisions & AI Architecture

### 3.1 Primary Cloud Frameworks

| Provider / Model | Engine ID | Primary Use Case | Output Format | Expected Latency |
|---|---|---|---|---|
| **Google GenAI** | `imagen-3.0-generate-002` | Photorealistic 3D Volumetric App Icons | 1024x1024 PNG | 2.5s – 3.8s |
| **Google GenAI** | `gemini-2.5-flash` | Prompt Enhancement, Icon Metaphor Reasoning & Vector SVG generation | Structured JSON / SVG | 0.8s – 1.4s |
| **Fal.ai** | `fal-ai/recraft-v3` | Precision Vector Art & 3D Glass App Icons | 1024x1024 PNG / SVG | 1.8s – 3.2s |
| **Fal.ai** | `fal-ai/flux/dev` / `flux-icons` | Artistic Cyberpunk, Neumorphic & Retro 3D Icons | 1024x1024 PNG | 2.2s – 4.0s |

#### Cloud SDK Integration Strategy
- Use the modern `google-genai` Python SDK (`from google import genai`).
- Direct REST / SDK fallback for `fal-client`.
- Non-blocking execution using Python `concurrent.futures.ThreadPoolExecutor` in `mac_icon_studio.py` so the HTTP server event loop remains responsive.

---

### 3.2 Fallback Engine: Smart Offline Vector & Procedural 3D Shader

When API keys are not provided (`GEMINI_API_KEY`, `FAL_KEY`), the network is unavailable, or rate limits occur, the system triggers the Smart Offline Engine:

#### Step 1: Semantic NLP Vector Matcher
- Searches `web/lucide-icons.json` (1,000+ icons with names, categories, and tags).
- Performs tokenization, stop-word removal, and weighted keyword matching:
  - Exact name match: weight $1.0$
  - Tag token match: weight $0.8$
  - Category match: weight $0.5$
  - Levenshtein / substring similarity: weight $0.4$
- Example: `"futuristic terminal with glowing neon lines"` matches tags `["terminal", "console", "cli", "command", "prompt", "code"]` $\rightarrow$ resolves to `"terminal"` icon with SVG path `m4 17 6-6-6-6M12 19h8`!

#### Step 2: Procedural 3D Specular Shader Pipeline (PIL + NumPy/Aggdraw)
1. **Background Canvas:** Render $1024 \times 1024$ RGBA canvas with superellipse mask ($n=4.5$).
2. **Volumetric Gradients:** Multi-stop linear/radial gradient with ambient lighting based on preset palette.
3. **Doppelrand Bezel:** Inner border with directional gradient (top-left highlight `#ffffff40`, bottom-right shadow `#00000060`).
4. **Vector Path Rasterization:** Converts Lucide SVG path data to high-res vector geometry, scales to $512 \times 512$, renders with:
   - Directional drop shadow ($dy = 8\text{px}$, $\text{blur} = 16\text{px}$).
   - Embossed specular edge highlight.
   - Glow / neon bloom pass (for Cyberpunk/Glassmorphism styles).
5. **Glassmorphism Fresnel Sheen:** Curved diagonal gloss sheen across the top 45% of the squircle to emulate Apple Liquid Glass.

---

## 4. Structured Prompt Engineering Architecture

The prompt expansion engine transforms brief user inputs into rich, constrained image generation prompts complying with Apple design guidelines.

### 4.1 Prompt Assembly Template
```
[System Header]
A premium macOS app icon of {subject_metaphor}, {preset_visual_style},
[Framing & Lighting]
centered composition, 3D volumetric render, Apple macOS Sequoia design language,
subtle 45-degree studio key lighting from top-left, soft ambient drop shadow,
smooth chamfered edges, realistic materials with subsurface scattering,
[Isolation & Canvas]
perfectly isolated squircle silhouette on a clean solid dark backdrop,
8k resolution, raytraced Octane render, no text, no letters, no watermark.
```

### 4.2 Style Presets Matrix

| Preset Key | Preset Name | Material & Lighting Directives | Color Space & Palette |
|---|---|---|---|
| `saas_glass` | 3D Glassmorphism | Translucent frosted glass layers, chromatic aberration refractions, polished titanium accents, subtle interior glow | Deep Indigo `#1e1b4b` $\rightarrow$ Electric Violet `#4338ca`, Cyan refractions |
| `cyberpunk` | Cyberpunk Neon | Dark brushed obsidian chassis, glowing recessed laser neon circuits, high contrast emissive bloom | Dark Carbon `#09090b` $\rightarrow$ Deep Zinc `#18181b`, Magenta `#ec4899`, Cyan `#06b6d4` |
| `clay_3d` | 3D Clay | Soft tactile polymer clay, rounded pillowy bevels, smooth matte finish, diffuse warm studio bounce light | Soft Lavender, Warm Coral, Pastel Sage, Powder Blue |
| `minimalist_vector` | Minimalist Flat | Ultra-precise dual-tone geometric vector glyph, chamfered silhouette, modern Swiss graphic design | Obsidian Black `#0f172a`, Electric Sky `#38bdf8`, Crisp White |
| `golden_luxury` | Golden Luxury | Brushed 24k gold chamfered hardware, knurled metallic dials, polished obsidian substrate | Dark Umber `#1c1917`, Metallic Gold `#fbbf24`, Amber `#d97706` |
| `retro_pixel` | Retro Pixel Art | 16-bit arcade volumetric isometric block, crisp dithered shading, nostalgic Japanese CRT aesthetic | Vibrant Magenta, Arcade Cyan, Neon Yellow, Indigo |
| `neumorphic` | Neumorphism | Tactile extruded matte surface, dual soft directional shadows, recessed concave bevels, minimalist monochrome | Slate `#2d3748` $\rightarrow$ Deep Graphite `#1a202c`, Crisp Silver |
| `synthwave` | Synthwave Sunset | Chrome wireframe geometry, glowing neon horizon, retro 80s grid floor, warm gradient sunset reflection | Royal Purple `#581c87`, Hot Pink `#be185d`, Sun Yellow `#fde047` |

### 4.3 Negative Prompting Guardrails
```
low quality, blurry, 2D flat monogram, single letter, text, watermark, signature,
bad geometry, distorted squircle, noisy background, realistic human face,
photograph of real person, cropped edges, asymmetrical border, artifacts
```

---

## 5. API Contracts & Transport Specification

### 5.1 Request Contract: `POST /api/generate-ai`
```typescript
export interface AIGenerateRequest {
  prompt: string;                  // User's descriptive prompt
  style?: AIStylePreset;           // Preset identifier (saas_glass, cyberpunk, etc.)
  app_name?: string;               // Target application name
  lucide_icon_name?: string;       // Optional explicit Lucide icon override
  force_engine?: 'cloud' | 'offline' | 'auto'; // Generation engine preference
}
```

### 5.2 Response Contract: `POST /api/generate-ai`
```typescript
export interface AIGenerateResponse {
  success: boolean;
  engine_used: 'google-genai' | 'fal-ai' | 'offline-vector-shader';
  image_path: string;              // Local filesystem path in /tmp/mac_icon_cache/
  image_b64: string;               // data:image/png;base64,... for instant <img> render
  prompt: string;                  // Original input prompt
  formatted_prompt: string;        // Fully expanded prompt sent to model
  lucide_matched?: string;         // Matched vector icon name (if offline/hybrid)
  generation_time_ms: number;      // Total execution latency
  spec: {
    shape: 'squircle';
    curvature_exponent: 4.5;
    bgColor1: string;
    bgColor2: string;
    glyph: string;
    glyph_path?: string;
  };
  error?: string;
}
```

---

## 6. Evaluation Strategy & Quality Rubric

Every generated icon asset (automated test suite & visual verification) is evaluated against 5 criteria:

| Metric | Target / Benchmark | Measurement Method | Failure Action |
|---|---|---|---|
| **1. Semantic Recognizability** | $\ge 4.5 / 5.0$ | Visual metaphor corresponds to prompt intent (e.g. terminal prompt $\rightarrow$ CLI chevron/screen, not letter 'F') | Refine NLP tokenizer & prompt expansion |
| **2. macOS HIG Compliance** | $100\%$ ($n=4.5$ squircle, 45° key light) | Canvas pixel ratio & mask curvature verification | Re-apply superellipse mask in post-processing |
| **3. Wallpaper Contrast** | $\ge 4.5:1$ rim contrast | Luminance ratio test against macOS Light (`#FFFFFF`) & Dark (`#050505`) backdrops | Auto-adjust outer bevel highlight/shadow |
| **4. Cloud Generation Latency** | P90 $< 4.0\text{s}$, P99 $< 6.0\text{s}$ | Server-side timer telemetry | Fallback to faster model or offline cache |
| **5. Offline Fallback Latency** | P90 $< 150\text{ms}$ | Local execution benchmark | Vector path pre-caching |

---

## 7. Reliability, Guardrails & Error Handling

1. **Graceful Fallback Ladder:**
   - Attempt 1: Google GenAI (Imagen 3 / Gemini 2.5 Flash).
   - Attempt 2: Fal.ai (Recraft v3 / Flux).
   - Attempt 3: Smart Offline Vector & Procedural 3D Shader Engine.
   - *Guarantee: Zero crash guarantee. The user ALWAYS receives a valid, high-res 1024x1024 icon.*
2. **Rate Limiting & Exponential Backoff:**
   - 3 retries with jittered exponential backoff ($500\text{ms}, 1500\text{ms}, 3000\text{ms}$) on HTTP 429 / 503 errors before falling back to offline tier.
3. **Safety & Content Filtering:**
   - Catches safety filter exceptions gracefully, returns `success: false` with friendly message and offers offline semantic vector rendering.
4. **Disk Caching:**
   - Deterministic SHA-256 caching based on `hash(prompt + style + engine_version)`. Repeated identical prompts return cached PNG in $< 5\text{ms}$.
