import { atom } from 'nanostores';

export type StudioTab = 'studio' | 'gallery';
export type ModalType = 'lucide-picker' | 'api-playground' | 'system-doctor' | 'ai-drawer' | null;

export const $activeTab = atom<StudioTab>('studio');
export const $activeModal = atom<ModalType>(null);
export const $isBackendOnline = atom<boolean>(true);
export const $backendPort = atom<number>(8999);
export const $lastHeartbeat = atom<number>(Date.now());

export function setActiveTab(tab: StudioTab): void {
  $activeTab.set(tab);
}

export function openModal(modal: ModalType): void {
  $activeModal.set(modal);
}

export function closeModal(): void {
  $activeModal.set(null);
}

export function setBackendStatus(online: boolean, port: number = 8999): void {
  $isBackendOnline.set(online);
  $backendPort.set(port);
  $lastHeartbeat.set(Date.now());
}
