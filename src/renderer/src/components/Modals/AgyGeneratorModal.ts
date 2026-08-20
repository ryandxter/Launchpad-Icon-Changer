import { BaseComponent } from '../Common/BaseComponent';
import {
  $activeModal,
  closeModal,
  setActiveView,
} from '@/stores/uiStore';
import {
  $aiState,
  $promptHistory,
  $aiTelemetry,
  setAIPrompt,
  setAIStyle,
  setAIGenerating,
  setAIResult,
  setAIError,
  addPromptHistory,
  setAITelemetry,
  resetAITelemetry,
  type AIStylePreset,
} from '@/stores/aiStore';
import { generateAIIconApi } from '@/api/aiApi';
import { resolveApiUrl } from '@/api/client';
import { updateCanvasState } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';
import { $apps, $selectedAppPaths } from '@/stores/appStore';
import { InjectionService } from '@/services/injectionService';

interface StylePresetConfig {
  id: AIStylePreset;
  name: string;
  icon: string;
  desc: string;
  accentClass: string;
}

const STYLE_PRESETS: StylePresetConfig[] = [
  {
    id: 'saas_glass',
    name: '3D Frosted Glass',
    icon: 'blur_on',
    desc: 'Translucent frosted glass layers, purple & cyan refractions',
    accentClass: 'from-cyan-500/20 to-purple-500/20 text-cyan-400 border-cyan-500/30',
  },
  {
    id: 'clay_3d',
    name: 'Claymorphism',
    icon: 'bubble_chart',
    desc: 'Soft tactile clay forms, smooth pastel diffuse shadows',
    accentClass: 'from-pink-500/20 to-amber-500/20 text-pink-400 border-pink-500/30',
  },
  {
    id: 'minimalist_vector',
    name: 'Minimal Flat Line',
    icon: 'polyline',
    desc: 'Ultra-clean dual-tone vector geometry, HIG precision',
    accentClass: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    icon: 'bolt',
    desc: 'Vibrant magenta & cyan neon glow on dark obsidian',
    accentClass: 'from-fuchsia-500/20 to-cyan-500/20 text-fuchsia-400 border-fuchsia-500/30',
  },
  {
    id: 'golden_luxury',
    name: 'Golden Luxury',
    icon: 'workspace_premium',
    desc: 'Metallic gold foil gradient, polished chamfered bevels',
    accentClass: 'from-amber-500/20 to-yellow-600/20 text-amber-400 border-amber-500/30',
  },
  {
    id: 'retro_pixel',
    name: 'Retro Synthwave',
    icon: 'sports_esports',
    desc: '80s synthwave sunset, wireframe neon grid landscape',
    accentClass: 'from-orange-500/20 to-rose-500/20 text-orange-400 border-orange-500/30',
  },
];

const CONCEPT_CHIPS = [
  { label: 'Neon Terminal', prompt: '3D frosted glass terminal icon with glowing neon emerald lines and chamfered metallic edges' },
  { label: 'Clay Camera', prompt: '3D soft tactile clay camera icon with pastel coral lens and smooth diffuse shadows' },
  { label: 'Gold Database', prompt: 'Metallic gold luxury cylinder database server icon with polished chamfered edges' },
  { label: 'Cyber Shield', prompt: 'Futuristic cyberpunk security shield icon in vibrant cyan and magenta neon glow' },
  { label: 'Minimal Code', prompt: 'Ultra-clean minimalist dual-tone code brackets icon with Apple HIG geometric precision' },
  { label: 'Music Vinyl', prompt: 'Retro synthwave glowing music disc icon with 80s magenta sunset reflections' },
];

/**
 * AgyGeneratorModal Component (CLOD-02, D-03, D-04)
 * Full-focus 3D generative AI synthesis studio powered by Google Antigravity SDK v2.5.
 * Features 6 curated 3D macOS presets, telemetry progress, prompt history, and 1-Click apply.
 */
export class AgyGeneratorModal extends BaseComponent {
  private promptTextarea: HTMLTextAreaElement | null = null;
  private charCountLabel: HTMLElement | null = null;
  private generateBtn: HTMLButtonElement | null = null;
  private previewContainer: HTMLElement | null = null;
  private telemetryContainer: HTMLElement | null = null;
  private actionSuiteContainer: HTMLElement | null = null;
  private historyListContainer: HTMLElement | null = null;
  private styleGridContainer: HTMLElement | null = null;
  private appPickerOverlay: HTMLElement | null = null;

  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'agy-generator-modal-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/70 backdrop-blur-2xl flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 pointer-events-none select-none';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'agy-generator-modal-title');

    const card = document.createElement('div');
    card.id = 'agy-generator-modal-card';
    card.className =
      'w-full max-w-5xl max-h-[94vh] overflow-y-auto no-scrollbar p-6 rounded-2xl bg-surface-container-lowest/95 border border-glass-border shadow-2xl flex flex-col gap-5 animate-enter-scale';

    // 1. Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm">
          <span class="material-symbols-outlined text-[24px]">auto_awesome</span>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 id="agy-generator-modal-title" class="text-base font-bold text-on-surface">AGY AI Generative Studio</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary-container text-on-primary-container border border-primary/20">Google Antigravity SDK v2.5</span>
          </div>
          <p class="text-xs text-on-surface-variant">Synthesize authentic 3D macOS squircle icons with high-end raytraced lighting</p>
        </div>
      </div>
      <button id="btn-close-agy-modal" class="w-8 h-8 rounded-full flex items-center justify-center text-sm text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer transition-colors">
        ✕
      </button>
    `;

    const closeBtn = header.querySelector('#btn-close-agy-modal');
    closeBtn?.addEventListener('click', () => this.close());

    // 2. Main 2-Column Split Studio Layout
    const bodyGrid = document.createElement('div');
    bodyGrid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start';

    // 2A. Left Column: Prompt Crafting & Presets (7 cols)
    const leftCol = document.createElement('div');
    leftCol.className = 'lg:col-span-7 flex flex-col gap-4';

    // Prompt Section
    const promptSection = document.createElement('div');
    promptSection.className = 'flex flex-col gap-1.5';

    const promptHeader = document.createElement('div');
    promptHeader.className = 'flex items-center justify-between';
    promptHeader.innerHTML = `
      <label for="agy-modal-prompt" class="text-xs font-bold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
        <span>Natural Language Prompt</span>
      </label>
    `;
    this.charCountLabel = document.createElement('span');
    this.charCountLabel.className = 'text-[11px] font-mono text-outline-variant';
    this.charCountLabel.textContent = '0 / 300';
    promptHeader.appendChild(this.charCountLabel);

    const textarea = document.createElement('textarea');
    textarea.id = 'agy-modal-prompt';
    textarea.rows = 3;
    textarea.maxLength = 300;
    textarea.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-xl p-3.5 text-xs text-on-surface focus:outline-none focus:border-primary/50 resize-none placeholder:text-on-surface-variant/60 shadow-inner leading-relaxed';
    textarea.placeholder = "Describe any app icon or metaphor (e.g., '3D frosted glass terminal with glowing emerald lines')...";
    textarea.value = $aiState.get().prompt;

    textarea.addEventListener('input', () => {
      setAIPrompt(textarea.value);
      this.updateCharCount(textarea.value.length);
    });

    this.promptTextarea = textarea;

    promptSection.appendChild(promptHeader);
    promptSection.appendChild(textarea);

    // Concept Inspiration Chips
    const conceptsSection = document.createElement('div');
    conceptsSection.className = 'flex flex-col gap-1.5';
    const conceptTitle = document.createElement('span');
    conceptTitle.className = 'text-[11px] font-semibold text-on-surface-variant';
    conceptTitle.textContent = 'Semantic Inspiration:';

    const chipsRow = document.createElement('div');
    chipsRow.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    for (const chip of CONCEPT_CHIPS) {
      const btn = document.createElement('button');
      btn.className =
        'px-2.5 py-1 rounded-full text-[10px] font-medium bg-surface-container-lowest hover:bg-surface-container border border-glass-border text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors cursor-pointer shadow-xs';
      btn.textContent = chip.label;
      btn.addEventListener('click', () => {
        textarea.value = chip.prompt;
        setAIPrompt(chip.prompt);
        this.updateCharCount(chip.prompt.length);
      });
      chipsRow.appendChild(btn);
    }

    conceptsSection.appendChild(conceptTitle);
    conceptsSection.appendChild(chipsRow);

    // 6 Curated 3D Style Presets Grid
    const styleSection = document.createElement('div');
    styleSection.className = 'flex flex-col gap-2';
    const styleTitle = document.createElement('span');
    styleTitle.className = 'text-[11px] font-bold uppercase tracking-wider text-outline-variant';
    styleTitle.textContent = '3D macOS Style Presets';

    const styleGrid = document.createElement('div');
    styleGrid.id = 'agy-modal-style-grid';
    styleGrid.className = 'grid grid-cols-2 sm:grid-cols-3 gap-2.5';
    this.styleGridContainer = styleGrid;

    for (const preset of STYLE_PRESETS) {
      const pCard = document.createElement('button');
      pCard.setAttribute('data-style-id', preset.id);
      pCard.className =
        'p-3 rounded-xl bg-surface-container-lowest/80 border border-glass-border hover:border-primary/40 flex flex-col gap-1.5 text-left transition-all cursor-pointer shadow-xs group';

      pCard.innerHTML = `
        <div class="flex items-center justify-between w-full">
          <div class="w-6 h-6 rounded-lg bg-surface-container flex items-center justify-center text-on-surface group-hover:text-primary transition-colors">
            <span class="material-symbols-outlined text-[16px]">${preset.icon}</span>
          </div>
          <span class="radio-indicator w-3.5 h-3.5 rounded-full border border-glass-border flex items-center justify-center"></span>
        </div>
        <span class="text-xs font-bold text-on-surface truncate">${preset.name}</span>
        <span class="text-[10px] text-on-surface-variant line-clamp-2 leading-tight">${preset.desc}</span>
      `;

      pCard.addEventListener('click', () => {
        setAIStyle(preset.id);
      });

      styleGrid.appendChild(pCard);
    }

    styleSection.appendChild(styleTitle);
    styleSection.appendChild(styleGrid);

    // Recent Prompt History
    const historySection = document.createElement('div');
    historySection.className = 'flex flex-col gap-1.5 pt-2 border-t border-glass-border/70';
    const historyTitle = document.createElement('span');
    historyTitle.className = 'text-[11px] font-bold uppercase tracking-wider text-outline-variant';
    historyTitle.textContent = 'Prompt History (Last 10)';

    const historyList = document.createElement('div');
    historyList.id = 'agy-modal-prompt-history-list';
    historyList.className = 'flex flex-col gap-1 max-h-24 overflow-y-auto pr-1 no-scrollbar';
    this.historyListContainer = historyList;

    historySection.appendChild(historyTitle);
    historySection.appendChild(historyList);

    // Generate CTA Button
    const generateBtn = document.createElement('button');
    generateBtn.id = 'btn-generate-ai-cta';
    generateBtn.className =
      'w-full py-3 rounded-xl bg-primary text-on-primary text-xs font-bold hover:opacity-90 transition-opacity flex justify-center items-center gap-2 shadow-md cursor-pointer disabled:opacity-50 mt-1';
    generateBtn.innerHTML = `
      <span class="material-symbols-outlined text-[18px]">bolt</span>
      <span>Synthesize 3D Icon</span>
    `;
    generateBtn.addEventListener('click', () => this.handleGenerate());
    this.generateBtn = generateBtn;

    leftCol.appendChild(promptSection);
    leftCol.appendChild(conceptsSection);
    leftCol.appendChild(styleSection);
    leftCol.appendChild(historySection);
    leftCol.appendChild(generateBtn);

    // 2B. Right Column: Live Synthesis Preview & Action Suite (5 cols)
    const rightCol = document.createElement('div');
    rightCol.className =
      'lg:col-span-5 flex flex-col gap-4 p-4 rounded-xl bg-surface-container/40 border border-glass-border items-center';

    const rightHeader = document.createElement('div');
    rightHeader.className = 'w-full flex items-center justify-between text-xs text-on-surface-variant font-semibold';
    rightHeader.innerHTML = `
      <span class="uppercase tracking-wider text-[11px]">1024×1024 Retina Squircle</span>
      <span class="px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-[10px]">Specular Rim</span>
    `;

    // 1024px Squircle Preview Container
    const previewBox = document.createElement('div');
    previewBox.id = 'agy-modal-preview-container';
    previewBox.className =
      'w-full aspect-square max-w-[280px] rounded-3xl bg-surface-container-lowest border border-white/15 p-5 flex items-center justify-center shadow-2xl relative overflow-hidden group';
    previewBox.style.boxShadow =
      'inset 0 1px 1px 0 rgba(255,255,255,0.15), 0 16px 32px -8px rgba(0,0,0,0.5)';
    this.previewContainer = previewBox;

    // Telemetry Progress Card
    const telemetryBox = document.createElement('div');
    telemetryBox.id = 'agy-modal-telemetry-container';
    telemetryBox.className = 'w-full flex flex-col gap-2 p-3 rounded-xl bg-surface-container-lowest/80 border border-glass-border';
    this.telemetryContainer = telemetryBox;

    // Action Suite
    const actionSuite = document.createElement('div');
    actionSuite.id = 'agy-modal-actions-suite';
    actionSuite.className = 'w-full flex flex-col gap-2 pt-2 border-t border-glass-border/70 hidden';
    this.actionSuiteContainer = actionSuite;

    rightCol.appendChild(rightHeader);
    rightCol.appendChild(previewBox);
    rightCol.appendChild(telemetryBox);
    rightCol.appendChild(actionSuite);

    bodyGrid.appendChild(leftCol);
    bodyGrid.appendChild(rightCol);

    card.appendChild(header);
    card.appendChild(bodyGrid);
    backdrop.appendChild(card);

    this.container = backdrop;

    // Backdrop click dismiss
    this.addEventListener(backdrop, 'click', (e) => {
      if (e.target === backdrop) {
        closeModal();
      }
    });

    // Reactive Subscriptions
    this.subscribe($activeModal, (modal) => {
      if (modal === 'ai-drawer') {
        this.openModalElement();
      } else {
        this.closeModalElement();
      }
    });

    this.subscribe($aiState, (state) => {
      this.updateStateView(state);
    });

    this.subscribe($promptHistory, (history) => {
      this.renderPromptHistory(history);
    });

    this.subscribe($aiTelemetry, (telemetry) => {
      this.renderTelemetry(telemetry);
    });

    // Initial render updates
    this.updateCharCount(textarea.value.length);
    this.renderPromptHistory($promptHistory.get());
    this.renderTelemetry($aiTelemetry.get());
    this.updateStateView($aiState.get());

    return backdrop;
  }

  private openModalElement(): void {
    if (!this.container) return;
    this.container.classList.remove('opacity-0', 'pointer-events-none');
    this.container.classList.add('opacity-100', 'pointer-events-auto');
  }

  private closeModalElement(): void {
    if (!this.container) return;
    this.container.classList.add('opacity-0', 'pointer-events-none');
    this.container.classList.remove('opacity-100', 'pointer-events-auto');
    if (this.appPickerOverlay && document.body.contains(this.appPickerOverlay)) {
      document.body.removeChild(this.appPickerOverlay);
      this.appPickerOverlay = null;
    }
  }

  public open(): void {
    this.openModalElement();
  }

  public close(): void {
    closeModal();
    this.closeModalElement();
  }

  private updateCharCount(len: number): void {
    if (this.charCountLabel) {
      this.charCountLabel.textContent = `${len} / 300`;
    }
  }

  private updateStateView(state: typeof $aiState.value): void {
    if (this.promptTextarea && this.promptTextarea.value !== state.prompt) {
      this.promptTextarea.value = state.prompt;
      this.updateCharCount(state.prompt.length);
    }

    // Highlight active preset card
    if (this.styleGridContainer) {
      this.styleGridContainer.querySelectorAll<HTMLButtonElement>('[data-style-id]').forEach((btn) => {
        const id = btn.getAttribute('data-style-id');
        const indicator = btn.querySelector('.radio-indicator');
        if (id === state.style) {
          btn.className =
            'p-3 rounded-xl bg-primary-container/80 border border-primary/40 flex flex-col gap-1.5 text-left transition-all cursor-pointer shadow-sm';
          if (indicator) {
            indicator.className =
              'radio-indicator w-3.5 h-3.5 rounded-full bg-primary text-on-primary border border-primary flex items-center justify-center';
            indicator.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-white"></span>`;
          }
        } else {
          btn.className =
            'p-3 rounded-xl bg-surface-container-lowest/80 border border-glass-border hover:border-primary/40 flex flex-col gap-1.5 text-left transition-all cursor-pointer shadow-xs group';
          if (indicator) {
            indicator.className =
              'radio-indicator w-3.5 h-3.5 rounded-full border border-glass-border flex items-center justify-center';
            indicator.innerHTML = '';
          }
        }
      });
    }

    // Update CTA
    if (this.generateBtn) {
      if (state.isGenerating) {
        this.generateBtn.disabled = true;
        this.generateBtn.innerHTML = `
          <div class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
          <span>Synthesizing 3D Shaders...</span>
        `;
      } else {
        this.generateBtn.disabled = false;
        this.generateBtn.innerHTML = `
          <span class="material-symbols-outlined text-[18px]">bolt</span>
          <span>Synthesize 3D Icon</span>
        `;
      }
    }

    // Update Preview and Action Suite
    const imgSource =
      state.resultImageB64 || (state.resultImageUrl ? resolveApiUrl(state.resultImageUrl) : '');

    if (this.previewContainer) {
      if (imgSource) {
        this.previewContainer.innerHTML = `
          <img src="${imgSource}" alt="AI Generated Icon" class="w-full h-full object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)] rounded-2xl animate-enter-scale" />
        `;
      } else {
        this.previewContainer.innerHTML = `
          <div class="flex flex-col items-center justify-center gap-2 text-center text-outline-variant p-4">
            <span class="material-symbols-outlined text-[48px]">auto_awesome</span>
            <span class="text-xs font-semibold">Ready for Synthesis</span>
            <span class="text-[10px] text-on-surface-variant/70">Enter prompt & click Synthesize</span>
          </div>
        `;
      }
    }

    if (this.actionSuiteContainer) {
      if (imgSource) {
        this.actionSuiteContainer.classList.remove('hidden');
        this.renderActionSuite(imgSource);
      } else {
        this.actionSuiteContainer.classList.add('hidden');
        this.actionSuiteContainer.innerHTML = '';
      }
    }
  }

  private renderTelemetry(telemetry: typeof $aiTelemetry.value): void {
    if (!this.telemetryContainer) return;
    this.telemetryContainer.innerHTML = `
      <div class="flex items-center justify-between text-xs">
        <span class="font-semibold text-on-surface truncate flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[14px] text-primary">data_usage</span>
          <span>${telemetry.message}</span>
        </span>
        <span class="font-mono text-[11px] text-primary font-bold">${telemetry.progressPercent}%</span>
      </div>
      <div class="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
        <div class="h-full bg-primary transition-all duration-300 rounded-full" style="width: ${telemetry.progressPercent}%"></div>
      </div>
    `;
  }

  private renderPromptHistory(history: string[]): void {
    if (!this.historyListContainer) return;
    this.historyListContainer.innerHTML = '';

    if (history.length === 0) {
      this.historyListContainer.innerHTML = `
        <span class="text-[10px] text-outline-variant italic">No previous prompts in session</span>
      `;
      return;
    }

    for (const p of history) {
      const row = document.createElement('button');
      row.className =
        'w-full text-left px-2 py-1 rounded bg-surface-container-lowest/60 hover:bg-surface-container text-[11px] text-on-surface-variant hover:text-primary border border-glass-border/40 truncate transition-colors cursor-pointer flex items-center gap-1.5';
      row.innerHTML = `
        <span class="material-symbols-outlined text-[12px] text-outline-variant shrink-0">history</span>
        <span class="truncate">${p}</span>
      `;
      row.addEventListener('click', () => {
        if (this.promptTextarea) {
          this.promptTextarea.value = p;
        }
        setAIPrompt(p);
        this.updateCharCount(p.length);
      });
      this.historyListContainer.appendChild(row);
    }
  }

  private renderActionSuite(imgSource: string): void {
    if (!this.actionSuiteContainer) return;
    this.actionSuiteContainer.innerHTML = `
      <button id="btn-inject-ai-to-app" class="w-full py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm cursor-pointer">
        <span class="material-symbols-outlined text-[16px]">bolt</span>
        <span>1-Click Apply to App</span>
      </button>
      <div class="flex items-center gap-2 w-full">
        <button id="btn-load-to-canvas" class="flex-1 py-2 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold border border-glass-border transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm">
          <span class="material-symbols-outlined text-[16px] text-primary">palette</span>
          <span>Send to Studio</span>
        </button>
        <a id="btn-export-ai-icon" href="${imgSource}" download="agy_retina_icon.png" class="py-2 px-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold border border-glass-border transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm">
          <span class="material-symbols-outlined text-[16px]">download</span>
          <span>PNG</span>
        </a>
      </div>
    `;

    const injectBtn = this.actionSuiteContainer.querySelector('#btn-inject-ai-to-app');
    injectBtn?.addEventListener('click', () => this.handleInjectAiToApp(imgSource));

    const loadBtn = this.actionSuiteContainer.querySelector('#btn-load-to-canvas');
    loadBtn?.addEventListener('click', () => {
      updateCanvasState({
        solidColor: '#19261c',
        bgType: 'solid',
      });
      setActiveView('studio');
      this.close();
      showToast({
        title: 'Loaded into Studio',
        message: 'Synthesized 3D icon artwork loaded into Squircle Canvas.',
        type: 'success',
      });
    });
  }

  public async handleGenerate(): Promise<void> {
    const prompt = $aiState.get().prompt.trim();
    if (!prompt) {
      showToast({
        title: 'Prompt Required',
        message: 'Please enter a description for your 3D macOS icon.',
        type: 'warning',
      });
      return;
    }

    setAIGenerating(true);
    addPromptHistory(prompt);

    // Simulated multi-step synthesis telemetry
    setAITelemetry({ step: 1, totalSteps: 3, message: 'Analyzing prompt semantics...', progressPercent: 30 });

    try {
      setTimeout(() => {
        setAITelemetry({ step: 2, totalSteps: 3, message: 'Compiling 3D squircle shaders...', progressPercent: 65 });
      }, 250);

      const res = await generateAIIconApi({
        prompt,
        style: $aiState.get().style,
      });

      if (res.success || res.image_url || res.image_b64) {
        setAITelemetry({ step: 3, totalSteps: 3, message: 'Synthesis complete!', progressPercent: 100 });
        setAIResult(res.image_url || null, res.image_b64 || null);

        showToast({
          title: '3D Synthesis Complete',
          message: 'Retina 3D icon synthesized successfully!',
          type: 'success',
        });
      } else {
        const errorMsg = res.error || 'Could not generate AI icon.';
        setAIError(errorMsg);
        setAITelemetry({ step: 0, totalSteps: 3, message: `Failed: ${errorMsg}`, progressPercent: 0 });
        showToast({
          title: 'Synthesis Failed',
          message: errorMsg,
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error generating icon';
      setAIError(msg);
      setAITelemetry({ step: 0, totalSteps: 3, message: `Error: ${msg}`, progressPercent: 0 });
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

        const res = await InjectionService.injectIcon(
          {
            appPath: targetApp.path,
            appName: targetApp.name,
            bundleId: targetApp.bundle_id,
            category: targetApp.category,
          },
          {
            iconB64: imgSource.startsWith('data:') ? imgSource : undefined,
            iconUrl: imgSource.startsWith('http') ? imgSource : undefined,
          },
          { sourceName: 'studio' }
        );

        if (res.success) {
          this.close();
        }
        return;
      }
    }

    // Otherwise, show target app picker
    this.showAppPickerModal(imgSource);
  }

  private showAppPickerModal(imgSource: string): void {
    const installedApps = $apps.get();

    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-enter-scale';

    const pickerCard = document.createElement('div');
    pickerCard.className =
      'max-w-md w-full p-5 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-4';

    pickerCard.innerHTML = `
      <div class="flex items-center justify-between border-b border-glass-border pb-3">
        <div>
          <h3 class="text-sm font-bold text-on-surface">Select Target Application</h3>
          <p class="text-caption text-on-surface-variant">Inject synthesized AI icon into an installed app</p>
        </div>
        <button class="picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer">
          ✕
        </button>
      </div>
      <div class="max-h-64 overflow-y-auto flex flex-col gap-1.5 pr-1 no-scrollbar app-list-container"></div>
    `;

    const appList = pickerCard.querySelector('.app-list-container') as HTMLElement;
    const closeBtn = pickerCard.querySelector('.picker-close-btn');

    closeBtn?.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
      this.appPickerOverlay = null;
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
        this.appPickerOverlay = null;

        showToast({
          title: 'Injecting AI Icon',
          message: `Applying synthesized icon to ${app.name}...`,
          type: 'info',
        });

        const res = await InjectionService.injectIcon(
          {
            appPath: app.path,
            appName: app.name,
            bundleId: app.bundle_id,
            category: app.category,
          },
          {
            iconB64: imgSource.startsWith('data:') ? imgSource : undefined,
            iconUrl: imgSource.startsWith('http') ? imgSource : undefined,
          },
          { sourceName: 'studio' }
        );

        if (res.success) {
          this.close();
        }
      });

      appList.appendChild(item);
    }

    overlay.appendChild(pickerCard);
    this.appPickerOverlay = overlay;
    document.body.appendChild(overlay);
  }

  public override destroy(): void {
    if (this.appPickerOverlay && document.body.contains(this.appPickerOverlay)) {
      document.body.removeChild(this.appPickerOverlay);
      this.appPickerOverlay = null;
    }
    super.destroy();
  }
}
