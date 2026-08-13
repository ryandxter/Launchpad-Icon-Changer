import { describe, it, expect, beforeEach } from 'vitest';
import {
  $aiState,
  openAIDrawer,
  closeAIDrawer,
  toggleAIDrawer,
  setAIPrompt,
  setAIStyle,
  setAIGenerating,
  setAIResult,
  setAIError,
  resetAIState,
  DEFAULT_AI_STATE,
} from '@/stores/aiStore';

describe('aiStore', () => {
  beforeEach(() => {
    resetAIState();
  });

  it('should initialize with default state', () => {
    const state = $aiState.get();
    expect(state.isOpen).toBe(false);
    expect(state.style).toBe('saas_glass');
    expect(state.isGenerating).toBe(false);
  });

  it('should open, close, and toggle drawer', () => {
    openAIDrawer();
    expect($aiState.get().isOpen).toBe(true);

    closeAIDrawer();
    expect($aiState.get().isOpen).toBe(false);

    toggleAIDrawer();
    expect($aiState.get().isOpen).toBe(true);
  });

  it('should update prompt and style preset', () => {
    setAIPrompt('sparkling crystal prism');
    expect($aiState.get().prompt).toBe('sparkling crystal prism');

    setAIStyle('cyberpunk');
    expect($aiState.get().style).toBe('cyberpunk');
  });

  it('should manage generation cycle and results', () => {
    setAIGenerating(true);
    expect($aiState.get().isGenerating).toBe(true);

    setAIResult('https://example.com/icon.png', 'data:image/png;base64,1234');
    const state = $aiState.get();
    expect(state.isGenerating).toBe(false);
    expect(state.resultImageUrl).toBe('https://example.com/icon.png');
    expect(state.resultImageB64).toBe('data:image/png;base64,1234');
  });

  it('should handle error reporting and reset', () => {
    setAIError('Model quota exceeded');
    expect($aiState.get().error).toBe('Model quota exceeded');

    resetAIState();
    expect($aiState.get().error).toBe(DEFAULT_AI_STATE.error);
    expect($aiState.get().prompt).toBe(DEFAULT_AI_STATE.prompt);
  });
});
