import { atom } from 'nanostores';

export type AIStylePreset =
  | 'saas_glass'
  | 'clay_3d'
  | 'minimalist_vector'
  | 'cyberpunk'
  | 'retro_pixel'
  | 'neumorphic';

export interface AIStoreState {
  isOpen: boolean;
  prompt: string;
  style: AIStylePreset;
  isGenerating: boolean;
  error: string | null;
  resultImageUrl: string | null;
  resultImageB64: string | null;
}

export const DEFAULT_AI_STATE: AIStoreState = {
  isOpen: false,
  prompt: 'futuristic terminal with glowing neon lines',
  style: 'saas_glass',
  isGenerating: false,
  error: null,
  resultImageUrl: null,
  resultImageB64: null,
};

export const $aiState = atom<AIStoreState>(DEFAULT_AI_STATE);

export function openAIDrawer(): void {
  $aiState.set({ ...$aiState.get(), isOpen: true });
}

export function closeAIDrawer(): void {
  $aiState.set({ ...$aiState.get(), isOpen: false });
}

export function toggleAIDrawer(): void {
  $aiState.set({ ...$aiState.get(), isOpen: !$aiState.get().isOpen });
}

export function setAIPrompt(prompt: string): void {
  $aiState.set({ ...$aiState.get(), prompt });
}

export function setAIStyle(style: AIStylePreset): void {
  $aiState.set({ ...$aiState.get(), style });
}

export function setAIGenerating(isGenerating: boolean): void {
  $aiState.set({ ...$aiState.get(), isGenerating, error: null });
}

export function setAIResult(resultImageUrl: string | null, resultImageB64: string | null = null): void {
  $aiState.set({
    ...$aiState.get(),
    isGenerating: false,
    resultImageUrl,
    resultImageB64,
    error: null,
  });
}

export function setAIError(error: string | null): void {
  $aiState.set({
    ...$aiState.get(),
    isGenerating: false,
    error,
  });
}

export function resetAIState(): void {
  $aiState.set(DEFAULT_AI_STATE);
}
