import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AgyGeneratorModal } from '@/components/Modals/AgyGeneratorModal';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $activeModal, openModal, closeModal, setActiveView, $activeView } from '@/stores/uiStore';
import {
  $aiState,
  $promptHistory,
  $aiTelemetry,
  resetAIState,
  setAIResult,
  addPromptHistory,
} from '@/stores/aiStore';
import { $canvasState } from '@/stores/canvasStore';
import * as aiApi from '@/api/aiApi';
import { InjectionService } from '@/services/injectionService';
import { setApps, setSelectedAppPaths } from '@/stores/appStore';

describe('AgyGeneratorModal Component (CLOD-02, D-03, D-04)', () => {
  let modal: AgyGeneratorModal;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();
    resetAIState();
    $promptHistory.set([]);
    setApps([
      {
        name: 'Visual Studio Code',
        path: '/Applications/Visual Studio Code.app',
        bundle_id: 'com.microsoft.VSCode',
        has_custom_icon: false,
        is_running: false,
      },
    ]);
    setSelectedAppPaths(new Set());

    modal = new AgyGeneratorModal();
    element = modal.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    modal.destroy();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('should inherit from BaseComponent', () => {
    expect(modal).toBeInstanceOf(BaseComponent);
  });

  it('should open and close reactively when activeModal is ai-drawer', () => {
    expect(element.classList.contains('opacity-0')).toBe(true);

    openModal('ai-drawer');
    expect(element.classList.contains('opacity-100')).toBe(true);

    closeModal();
    expect(element.classList.contains('opacity-0')).toBe(true);
  });

  it('should render 6 curated 3D style presets with correct IDs', () => {
    const presets = element.querySelectorAll('[data-style-id]');
    expect(presets.length).toBe(6);

    const ids = Array.from(presets).map((p) => p.getAttribute('data-style-id'));
    expect(ids).toEqual([
      'saas_glass',
      'clay_3d',
      'minimalist_vector',
      'cyberpunk',
      'golden_luxury',
      'retro_pixel',
    ]);
  });

  it('should update aiStore style preset when style card is clicked', () => {
    const goldPreset = element.querySelector('[data-style-id="golden_luxury"]') as HTMLButtonElement;
    expect(goldPreset).not.toBeNull();

    goldPreset.click();
    expect($aiState.get().style).toBe('golden_luxury');
  });

  it('should populate prompt textarea when semantic inspiration chip is clicked', () => {
    const textarea = element.querySelector('#agy-modal-prompt') as HTMLTextAreaElement;
    const chip = element.querySelector('button.rounded-full') as HTMLButtonElement;
    expect(chip).not.toBeNull();

    chip.click();
    expect(textarea.value.length).toBeGreaterThan(0);
    expect($aiState.get().prompt).toBe(textarea.value);
  });

  it('should track prompt history and restore prompt on history item click', () => {
    addPromptHistory('Custom Futuristic Terminal 3D');
    addPromptHistory('Minimal Matcha Icon');

    const historyList = element.querySelector('#agy-modal-prompt-history-list');
    const items = historyList?.querySelectorAll('button');
    expect(items?.length).toBe(2);

    items?.[0]?.click();
    const textarea = element.querySelector('#agy-modal-prompt') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Minimal Matcha Icon');
  });

  it('should handle generate AI icon, update telemetry, and display action suite', async () => {
    vi.spyOn(aiApi, 'generateAIIconApi').mockResolvedValue({
      success: true,
      image_b64: 'data:image/png;base64,mockPngData',
    });

    const generateBtn = element.querySelector('#btn-generate-ai-cta') as HTMLButtonElement;
    await modal.handleGenerate();

    expect($aiState.get().resultImageB64).toBe('data:image/png;base64,mockPngData');
    expect($aiTelemetry.get().progressPercent).toBe(100);

    const actionSuite = element.querySelector('#agy-modal-actions-suite');
    expect(actionSuite?.classList.contains('hidden')).toBe(false);
  });

  it('should dispatch inject icon to selected app when 1-Click Apply is clicked', async () => {
    const injectSpy = vi.spyOn(InjectionService, 'injectIcon').mockResolvedValue({ success: true });
    setSelectedAppPaths(new Set(['/Applications/Visual Studio Code.app']));
    setAIResult(null, 'data:image/png;base64,mockPngData');

    const injectBtn = element.querySelector('#btn-inject-ai-to-app') as HTMLButtonElement;
    expect(injectBtn).not.toBeNull();

    injectBtn.click();
    await new Promise((r) => setTimeout(r, 50));

    expect(injectSpy).toHaveBeenCalled();
  });

  it('should load AI artwork into Studio Canvas and switch view', () => {
    setAIResult(null, 'data:image/png;base64,mockPngData');

    const loadBtn = element.querySelector('#btn-load-to-canvas') as HTMLButtonElement;
    expect(loadBtn).not.toBeNull();

    loadBtn.click();

    expect($activeView.get()).toBe('studio');
    expect($canvasState.get().solidColor).toBe('#19261c');
    expect($activeModal.get()).toBeNull();
  });

  it('should clean up on destroy', () => {
    modal.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
