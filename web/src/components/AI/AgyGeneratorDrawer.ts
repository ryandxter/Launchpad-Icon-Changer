import {
  $aiState,
  closeAIDrawer,
  setAIPrompt,
  setAIStyle,
  setAIGenerating,
  setAIResult,
  setAIError,
  type AIStylePreset,
} from '@/stores/aiStore';
import { generateAIIconApi } from '@/api/aiApi';
import { updateCanvasState } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';

interface StyleCardOption {
  id: AIStylePreset;
  name: string;
  emoji: string;
  desc: string;
}

const STYLE_OPTIONS: StyleCardOption[] = [
  { id: 'saas_glass', name: 'SaaS Glass', emoji: '💎', desc: 'Liquid translucent frosted glass' },
  { id: 'clay_3d', name: '3D Clay', emoji: '🏺', desc: 'Cute tactile soft 3D claymation' },
  { id: 'minimalist_vector', name: 'Minimalist', emoji: '📐', desc: 'Clean high-contrast vector lines' },
  { id: 'cyberpunk', name: 'Cyberpunk', emoji: '⚡', desc: 'Neon lasers & obsidian dark mode' },
  { id: 'retro_pixel', name: 'Retro Pixel', emoji: '👾', desc: '16-bit nostalgic Japanese arcade' },
  { id: 'neumorphic', name: 'Neumorphic', emoji: '🔘', desc: 'Soft tactile embossed shadows' },
];

const PROMPT_SUGGESTIONS = [
  'cybernetic crystal hourglass with neon glow',
  'futuristic terminal shell with holographic matrix',
  'sleek obsidian music player with rainbow laser beam',
  'minimalist paper plane gliding over purple gradient',
  'cute astronaut kitten helmet in deep space',
];

/**
 * AgyGeneratorDrawer Component
 * Sliding liquid glass drawer for Google Antigravity AI icon synthesis.
 */
export class AgyGeneratorDrawer {
  private container: HTMLElement | null = null;
  private unsub: (() => void) | null = null;

  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'ai-generator-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex justify-end transition-opacity duration-300 opacity-0 pointer-events-none';

    const drawer = document.createElement('aside');
    drawer.id = 'ai-generator-drawer';
    drawer.className =
      'w-full max-w-lg h-full bg-[var(--bg-glass-strong)] backdrop-blur-2xl border-l border-[var(--border-glass)] shadow-2xl p-6 flex flex-col justify-between gap-6 overflow-y-auto transform translate-x-full transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] select-none';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-[var(--border-hairline)] pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="text-2xl">✨</span>
        <div>
          <h2 class="text-sm font-bold text-[var(--text-primary)]">Google Antigravity AI Generator</h2>
          <p class="text-[11px] text-[var(--text-secondary)]">Synthesize custom macOS squircle icons with AI</p>
        </div>
      </div>
    `;

    const closeBtn = document.createElement('button');
    closeBtn.className =
      'w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-spring cursor-pointer';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => closeAIDrawer());
    header.appendChild(closeBtn);

    // Body
    const body = document.createElement('div');
    body.className = 'flex flex-col gap-5 flex-1';

    // 1. Prompt Input
    const promptSection = document.createElement('div');
    promptSection.className = 'flex flex-col gap-2';

    const promptLabel = document.createElement('label');
    promptLabel.className = 'text-xs font-semibold text-[var(--text-primary)]';
    promptLabel.textContent = 'Describe Your Icon:';

    const textarea = document.createElement('textarea');
    textarea.id = 'ai-prompt-textarea';
    textarea.rows = 3;
    textarea.className =
      'w-full p-3 rounded-2xl text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)] focus:border-purple-500 focus:outline-none text-[var(--text-primary)] transition-spring resize-none shadow-sm';
    textarea.placeholder = 'e.g. glowing purple quantum processor with floating cubes...';
    textarea.addEventListener('input', (e) => {
      setAIPrompt((e.target as HTMLTextAreaElement).value);
    });

    // Prompt Suggestions
    const suggestionsWrap = document.createElement('div');
    suggestionsWrap.className = 'flex flex-wrap gap-1.5 pt-1';

    for (const sug of PROMPT_SUGGESTIONS) {
      const chip = document.createElement('button');
      chip.className =
        'px-2.5 py-1 rounded-xl text-[11px] bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-purple-400 border border-[var(--border-hairline)] transition-spring cursor-pointer text-left truncate max-w-full';
      chip.textContent = `💡 ${sug}`;
      chip.addEventListener('click', () => {
        textarea.value = sug;
        setAIPrompt(sug);
      });
      suggestionsWrap.appendChild(chip);
    }

    promptSection.appendChild(promptLabel);
    promptSection.appendChild(textarea);
    promptSection.appendChild(suggestionsWrap);

    // 2. 6 Curated Design Presets
    const styleSection = document.createElement('div');
    styleSection.className = 'flex flex-col gap-2';

    const styleLabel = document.createElement('label');
    styleLabel.className = 'text-xs font-semibold text-[var(--text-primary)]';
    styleLabel.textContent = 'Design Aesthetic Preset:';

    const styleGrid = document.createElement('div');
    styleGrid.className = 'grid grid-cols-2 gap-2.5';

    for (const opt of STYLE_OPTIONS) {
      const card = document.createElement('button');
      card.setAttribute('data-style-id', opt.id);
      card.className =
        'p-2.5 rounded-2xl border text-left flex flex-col gap-1 transition-spring cursor-pointer bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-purple-500/40';
      card.innerHTML = `
        <div class="flex items-center gap-1.5">
          <span class="text-base">${opt.emoji}</span>
          <span class="text-xs font-bold text-[var(--text-primary)]">${opt.name}</span>
        </div>
        <span class="text-[10px] text-[var(--text-muted)] line-clamp-1">${opt.desc}</span>
      `;
      card.addEventListener('click', () => {
        setAIStyle(opt.id);
      });
      styleGrid.appendChild(card);
    }

    styleSection.appendChild(styleLabel);
    styleSection.appendChild(styleGrid);

    // 3. Result Preview Area
    const resultSection = document.createElement('div');
    resultSection.id = 'ai-result-preview-section';
    resultSection.className =
      'p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col items-center justify-center gap-3 min-h-[160px] text-center';
    resultSection.innerHTML = `
      <span class="text-3xl opacity-60">🔮</span>
      <span class="text-xs text-[var(--text-muted)]">Generated artwork preview will appear here</span>
    `;

    body.appendChild(promptSection);
    body.appendChild(styleSection);
    body.appendChild(resultSection);

    // Footer & Actions
    const footer = document.createElement('div');
    footer.className = 'flex flex-col gap-3 pt-4 border-t border-[var(--border-hairline)]';

    const generateBtn = document.createElement('button');
    generateBtn.id = 'btn-generate-ai-cta';
    generateBtn.className =
      'btn-primary w-full py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-md transition-spring cursor-pointer flex items-center justify-center gap-2';
    generateBtn.innerHTML = `<span>✨</span><span>Synthesize with AGY Engine</span>`;
    generateBtn.addEventListener('click', () => this.handleGenerate());

    footer.appendChild(generateBtn);

    drawer.appendChild(header);
    drawer.appendChild(body);
    drawer.appendChild(footer);

    backdrop.appendChild(drawer);

    // Click outside to close
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closeAIDrawer();
      }
    });

    this.container = backdrop;

    // Reactivity Subscription
    this.unsub = $aiState.subscribe((state) => {
      if (state.isOpen) {
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
        backdrop.classList.add('opacity-100', 'pointer-events-auto');
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
      } else {
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        backdrop.classList.remove('opacity-100', 'pointer-events-auto');
        drawer.classList.add('translate-x-full');
        drawer.classList.remove('translate-x-0');
      }

      if (textarea.value !== state.prompt) {
        textarea.value = state.prompt;
      }

      // Highlight active style
      styleGrid.querySelectorAll<HTMLElement>('[data-style-id]').forEach((btn) => {
        const id = btn.getAttribute('data-style-id');
        if (id === state.style) {
          btn.className =
            'p-2.5 rounded-2xl border text-left flex flex-col gap-1 transition-spring cursor-pointer bg-purple-500/15 border-purple-500/50 shadow-sm';
        } else {
          btn.className =
            'p-2.5 rounded-2xl border text-left flex flex-col gap-1 transition-spring cursor-pointer bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-purple-500/40';
        }
      });

      // Update CTA state
      if (state.isGenerating) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = `
          <div class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
          <span>Synthesizing Artwork...</span>
        `;
      } else {
        generateBtn.disabled = false;
        generateBtn.innerHTML = `<span>✨</span><span>Synthesize with AGY Engine</span>`;
      }

      // Render Result Preview
      if (state.resultImageUrl || state.resultImageB64) {
        const imgSource = state.resultImageB64 || state.resultImageUrl || '';
        resultSection.innerHTML = `
          <div class="w-24 h-24 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden shadow-md flex items-center justify-center p-1">
            <img src="${imgSource}" alt="AI Result" class="w-full h-full object-contain rounded-xl" />
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-load-to-canvas" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 transition-spring cursor-pointer shadow-sm">
              🎨 Load into Studio
            </button>
            <a href="${imgSource}" download="agy_icon.png" class="px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border-hairline)] transition-spring cursor-pointer">
              💾 Save
            </a>
          </div>
        `;

        const loadBtn = resultSection.querySelector('#btn-load-to-canvas');
        if (loadBtn) {
          loadBtn.addEventListener('click', () => {
            updateCanvasState({
              solidColor: '#12131C',
              bgType: 'solid',
            });
            showToast({
              title: 'Loaded to Studio',
              message: 'AI generated icon loaded onto 512×512 Studio canvas!',
              type: 'success',
            });
            closeAIDrawer();
          });
        }
      }
    });

    return backdrop;
  }

  private async handleGenerate(): Promise<void> {
    const { prompt, style, isGenerating } = $aiState.get();
    if (isGenerating || !prompt.trim()) return;

    setAIGenerating(true);

    try {
      const res = await generateAIIconApi({
        prompt: prompt.trim(),
        style,
      });

      if (res.success || res.image_url || res.imageUrl || res.image_b64) {
        const url = res.image_url || res.imageUrl || null;
        const b64 = res.image_b64 || res.imageB64 || null;
        setAIResult(url, b64);
        showToast({
          title: 'AI Synthesis Complete',
          message: 'Generated new icon artwork with AGY engine!',
          type: 'success',
        });
      } else {
        const err = res.error || 'Generation failed';
        setAIError(err);
        showToast({
          title: 'Synthesis Error',
          message: err,
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown generation error';
      setAIError(msg);
      showToast({
        title: 'AI Error',
        message: msg,
        type: 'error',
      });
    }
  }

  public mount(target: HTMLElement): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.appendChild(this.container);
    }
  }

  public destroy(): void {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
