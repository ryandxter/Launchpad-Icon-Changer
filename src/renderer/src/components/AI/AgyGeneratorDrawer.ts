import {
  $aiState,
  setAIPrompt,
  setAIStyle,
  setAIGenerating,
  setAIResult,
  type AIStylePreset,
} from '@/stores/aiStore';
import { generateAIIconApi } from '@/api/aiApi';
import { injectIconApi } from '@/api/injectApi';
import { resolveApiUrl } from '@/api/client';
import { updateCanvasState } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';
import { $apps, $selectedAppPaths, setApps } from '@/stores/appStore';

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
 * Renders the AGY AI Generator panel in the Right Column with prompt suggestions,
 * style presets, live synthesis, direct injection into selected app, and Studio Canvas loading.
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
        const imgSource =
          state.resultImageB64 || (state.resultImageUrl ? resolveApiUrl(state.resultImageUrl) : '');

        const selectedPaths = Array.from($selectedAppPaths.get());
        const installedApps = $apps.get();
        const activeApp = installedApps.find((a) => selectedPaths.includes(a.path));
        const appLabel = activeApp ? `Inject to ${activeApp.name}` : 'Inject to App...';

        resultSection.innerHTML = `
          <div class="w-16 h-16 rounded-xl bg-surface-container-lowest border border-glass-border overflow-hidden shadow-md flex items-center justify-center p-1">
            <img src="${imgSource}" alt="AI Result" class="w-full h-full object-contain rounded-lg" />
          </div>
          <div class="flex flex-wrap items-center justify-center gap-1.5 w-full">
            <button id="btn-inject-ai-to-app" class="px-2.5 py-1.5 rounded-md bg-primary text-on-primary text-[10px] font-semibold hover:opacity-90 transition-opacity shadow-sm cursor-pointer flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px]">bolt</span>
              <span>${appLabel}</span>
            </button>
            <button id="btn-load-to-canvas" class="px-2.5 py-1.5 rounded-md bg-surface-container text-on-surface hover:bg-surface-container-high text-[10px] font-semibold border border-glass-border transition-colors cursor-pointer flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px] text-primary">palette</span>
              <span>To Canvas</span>
            </button>
            <a href="${imgSource}" download="agy_icon.png" class="px-2 py-1.5 rounded-md bg-surface-container text-on-surface-variant hover:bg-surface-container-high text-[10px] font-medium border border-glass-border transition-colors cursor-pointer flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px]">download</span>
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

        const injectAiBtn = resultSection.querySelector('#btn-inject-ai-to-app');
        if (injectAiBtn) {
          injectAiBtn.addEventListener('click', () => {
            this.handleInjectAiToApp(imgSource);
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

  private async handleInjectAiToApp(imgSource: string): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    const installedApps = $apps.get();

    if (selectedPaths.length > 0) {
      const targetApp = installedApps.find((a) => selectedPaths.includes(a.path));
      if (targetApp) {
        showToast({
          title: 'Injecting AI Icon',
          message: `Applying synthesized icon to ${targetApp.name}...`,
          type: 'info',
        });

        try {
          const res = await injectIconApi({
            app_path: targetApp.path,
            app_name: targetApp.name,
            icon_b64: imgSource.startsWith('data:') ? imgSource : undefined,
            icon_url: imgSource.startsWith('http') ? imgSource : undefined,
            refresh: true,
          });

          if (res.success || !res.error) {
            showToast({
              title: 'AI Icon Injected',
              message: `Successfully updated ${targetApp.name}!`,
              type: 'success',
            });
            const updated = $apps.get().map((a) => (a.path === targetApp.path ? { ...a, has_custom_icon: true } : a));
            setApps(updated);
          } else {
            showToast({
              title: 'Injection Failed',
              message: res.error || 'Could not inject AI icon',
              type: 'error',
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error';
          showToast({ title: 'Error', message: msg, type: 'error' });
        }
        return;
      }
    }

    // Otherwise, show target app selector modal
    this.showAppPickerModal(imgSource);
  }

  private showAppPickerModal(imgSource: string): void {
    const installedApps = $apps.get();

    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-enter-scale';

    const modal = document.createElement('div');
    modal.className =
      'max-w-md w-full p-5 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-4';

    modal.innerHTML = `
      <div class="flex items-center justify-between border-b border-glass-border pb-3">
        <div>
          <h3 class="text-sm font-bold text-on-surface">Select Target Application</h3>
          <p class="text-caption text-on-surface-variant">Inject synthesized AI icon into an installed app</p>
        </div>
        <button class="picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer">
          ✕
        </button>
      </div>
      <div class="max-h-64 overflow-y-auto flex flex-col gap-1.5 pr-1 no-scrollbar app-list-container">
      </div>
    `;

    const appList = modal.querySelector('.app-list-container') as HTMLElement;
    const closeBtn = modal.querySelector('.picker-close-btn');

    closeBtn?.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
    });

    for (const app of installedApps) {
      const item = document.createElement('button');
      item.className =
        'w-full p-2.5 rounded-lg flex items-center justify-between text-left bg-surface-container/50 hover:bg-surface-container border border-glass-border transition-colors cursor-pointer group';

      const appNameSpan = document.createElement('span');
      appNameSpan.className = 'text-xs font-semibold text-on-surface group-hover:text-primary truncate';
      appNameSpan.textContent = app.name;

      const injectBadge = document.createElement('span');
      injectBadge.className = 'text-[10px] text-primary font-semibold flex items-center gap-1 shrink-0';
      injectBadge.innerHTML = `<span class="material-symbols-outlined text-[12px]">bolt</span> Inject`;

      item.appendChild(appNameSpan);
      item.appendChild(injectBadge);

      item.addEventListener('click', async () => {
        if (document.body.contains(overlay)) document.body.removeChild(overlay);
        showToast({
          title: 'Injecting AI Icon',
          message: `Applying synthesized icon to ${app.name}...`,
          type: 'info',
        });

        try {
          const res = await injectIconApi({
            app_path: app.path,
            app_name: app.name,
            icon_b64: imgSource.startsWith('data:') ? imgSource : undefined,
            icon_url: imgSource.startsWith('http') ? imgSource : undefined,
            refresh: true,
          });

          if (res.success || !res.error) {
            showToast({
              title: 'AI Icon Injected',
              message: `Successfully updated ${app.name}!`,
              type: 'success',
            });
            const updated = $apps.get().map((a) => (a.path === app.path ? { ...a, has_custom_icon: true } : a));
            setApps(updated);
          } else {
            showToast({
              title: 'Injection Failed',
              message: res.error || 'Could not inject icon',
              type: 'error',
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error';
          showToast({ title: 'Error', message: msg, type: 'error' });
        }
      });

      appList.appendChild(item);
    }

    modal.addEventListener('click', (e) => e.stopPropagation());
    overlay.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
    });

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
  }

  public open(): void {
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
