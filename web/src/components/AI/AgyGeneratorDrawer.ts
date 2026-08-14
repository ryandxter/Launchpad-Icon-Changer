import {
  $aiState,
  setAIPrompt,
  setAIStyle,
  setAIGenerating,
  setAIResult,
  type AIStylePreset,
} from '@/stores/aiStore';
import { generateAIIconApi } from '@/api/aiApi';
import { updateCanvasState } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';

interface StyleOption {
  id: AIStylePreset;
  label: string;
}

const STYLE_OPTIONS: StyleOption[] = [
  { id: 'saas_glass', label: '3D Glass' },
  { id: 'minimalist_vector', label: 'Minimal' },
  { id: 'neumorphic', label: 'Neumorphic' },
  { id: 'cyberpunk', label: 'Cyberpunk' },
  { id: 'clay_3d', label: '3D Clay' },
  { id: 'retro_pixel', label: 'Pixel Art' },
];

const PROMPT_SUGGESTIONS = [
  '3D glass terminal icon with neon green accents',
  'minimalist music player with soft shadows',
  'futuristic cyber security shield in emerald green',
  'organic leaf shaped camera lens in matcha glass',
];

/**
 * AgyGeneratorDrawer / AgyGeneratorCard Component
 * Renders the AGY AI Generator panel in the Right Column with prompt suggestions, style presets, and live synthesis.
 */
export class AgyGeneratorDrawer {
  private container: HTMLElement | null = null;
  private unsub: (() => void) | null = null;

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'agy-ai-generator-panel';
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 select-none';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2 mb-3';
    header.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
        <h3 class="font-display text-[16px] md:text-[18px] font-semibold text-on-surface">AGY AI Generator</h3>
      </div>
      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary-container text-on-primary-container">v2.5 Pro</span>
    `;

    // Prompt Textarea
    const textarea = document.createElement('textarea');
    textarea.id = 'ai-prompt-textarea';
    textarea.rows = 3;
    textarea.className =
      'w-full h-20 bg-surface-container-lowest border border-glass-border rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary/50 resize-none mb-2 placeholder:text-on-surface-variant/70 shadow-sm';
    textarea.placeholder = "Describe your icon (e.g. '3D glass terminal icon with neon green accents')";
    textarea.addEventListener('input', (e) => {
      setAIPrompt((e.target as HTMLTextAreaElement).value);
    });

    // Quick Prompt Suggestion Chips
    const suggestionsWrap = document.createElement('div');
    suggestionsWrap.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 mb-3 no-scrollbar';

    for (const sug of PROMPT_SUGGESTIONS) {
      const chip = document.createElement('button');
      chip.className =
        'px-2.5 py-1 rounded-full text-[10px] bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant border border-glass-border whitespace-nowrap transition-colors cursor-pointer';
      chip.textContent = sug;
      chip.addEventListener('click', () => {
        textarea.value = sug;
        setAIPrompt(sug);
      });
      suggestionsWrap.appendChild(chip);
    }

    // Style Presets
    const styleSection = document.createElement('div');
    styleSection.className = 'flex flex-wrap gap-1.5 mb-3';

    for (const opt of STYLE_OPTIONS) {
      const btn = document.createElement('button');
      btn.setAttribute('data-style-id', opt.id);
      btn.className =
        'px-2.5 py-1 rounded-full bg-surface-container-lowest border border-glass-border text-on-surface-variant hover:bg-surface-container text-[11px] font-semibold transition-colors shadow-sm cursor-pointer';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        setAIStyle(opt.id);
      });
      styleSection.appendChild(btn);
    }

    // Generate CTA Button
    const generateBtn = document.createElement('button');
    generateBtn.id = 'btn-generate-ai-cta';
    generateBtn.className =
      'w-full py-2.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:opacity-90 transition-opacity flex justify-center items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50';
    generateBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">bolt</span>
      <span>Generate Icon</span>
    `;
    generateBtn.addEventListener('click', () => this.handleGenerate());

    // Result Preview Section
    const resultSection = document.createElement('div');
    resultSection.id = 'ai-result-preview-section';
    resultSection.className = 'hidden flex-col items-center gap-2 mt-3 pt-3 border-t border-glass-border';

    card.appendChild(header);
    card.appendChild(textarea);
    card.appendChild(suggestionsWrap);
    card.appendChild(styleSection);
    card.appendChild(generateBtn);
    card.appendChild(resultSection);

    this.container = card;

    // Reactivity Subscription
    this.unsub = $aiState.subscribe((state) => {
      if (textarea.value !== state.prompt) {
        textarea.value = state.prompt;
      }

      // Highlight active style
      styleSection.querySelectorAll<HTMLButtonElement>('[data-style-id]').forEach((btn) => {
        const id = btn.getAttribute('data-style-id');
        if (id === state.style) {
          btn.className =
            'px-2.5 py-1 rounded-full bg-primary-container border border-primary/30 text-on-primary-container text-[11px] font-semibold transition-colors shadow-sm cursor-pointer';
        } else {
          btn.className =
            'px-2.5 py-1 rounded-full bg-surface-container-lowest border border-glass-border text-on-surface-variant hover:bg-surface-container text-[11px] font-semibold transition-colors shadow-sm cursor-pointer';
        }
      });

      // Update CTA state
      if (state.isGenerating) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = `
          <div class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
          <span>Synthesizing Icon...</span>
        `;
      } else {
        generateBtn.disabled = false;
        generateBtn.innerHTML = `
          <span class="material-symbols-outlined text-[16px]">bolt</span>
          <span>Generate Icon</span>
        `;
      }

      // Render Result Preview
      if (state.resultImageUrl || state.resultImageB64) {
        resultSection.classList.remove('hidden');
        resultSection.classList.add('flex');
        const imgSource = state.resultImageB64 || state.resultImageUrl || '';
        resultSection.innerHTML = `
          <div class="w-16 h-16 rounded-xl bg-surface-container-lowest border border-glass-border overflow-hidden shadow-md flex items-center justify-center p-1">
            <img src="${imgSource}" alt="AI Result" class="w-full h-full object-contain rounded-lg" />
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-load-to-canvas" class="px-2.5 py-1 rounded-md bg-primary text-on-primary text-[10px] font-semibold hover:opacity-90 transition-opacity shadow-sm cursor-pointer flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px]">palette</span>
              <span>Load into Canvas</span>
            </button>
            <a href="${imgSource}" download="agy_icon.png" class="px-2.5 py-1 rounded-md bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-[10px] font-medium border border-glass-border transition-colors cursor-pointer flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px]">download</span>
              <span>Save</span>
            </a>
          </div>
        `;

        const loadBtn = resultSection.querySelector('#btn-load-to-canvas');
        if (loadBtn) {
          loadBtn.addEventListener('click', () => {
            updateCanvasState({
              solidColor: '#19261c',
              bgType: 'solid',
            });
            showToast({
              title: 'Artwork Loaded',
              message: 'Synthesized icon loaded into studio canvas.',
              type: 'success',
            });
          });
        }
      } else {
        resultSection.classList.add('hidden');
        resultSection.classList.remove('flex');
      }
    });

    return card;
  }

  private async handleGenerate(): Promise<void> {
    const prompt = $aiState.get().prompt.trim();
    if (!prompt) {
      showToast({
        title: 'Prompt Required',
        message: 'Please enter a description for your custom icon.',
        type: 'warning',
      });
      return;
    }

    setAIGenerating(true);

    try {
      const res = await generateAIIconApi({
        prompt: prompt,
        style: $aiState.get().style,
      });

      if (res.success || res.image_url || res.image_b64) {
        setAIResult(res.image_url || null, res.image_b64 || null);

        showToast({
          title: 'Synthesis Complete',
          message: 'AI Icon generated successfully!',
          type: 'success',
        });
      } else {
        showToast({
          title: 'Synthesis Failed',
          message: res.error || 'Could not generate AI icon.',
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error generating icon';
      showToast({
        title: 'Synthesis Error',
        message: msg,
        type: 'error',
      });
    } finally {
      setAIGenerating(false);
    }
  }

  public open(): void {
    // Scroll right column into view if needed
    const el = document.getElementById('agy-ai-generator-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      el.classList.add('ring-2', 'ring-primary');
      setTimeout(() => el.classList.remove('ring-2', 'ring-primary'), 1200);
    }
  }

  public mount(target: HTMLElement = document.body): void {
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
