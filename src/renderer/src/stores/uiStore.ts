import { atom } from 'nanostores';
import type { MacosiconHit } from '@/api/macosiconsApi';

export type AppView = 'explorer' | 'gallery' | 'batch';
export type StudioView = AppView;
export type StudioTab = 'gallery' | 'explorer' | 'batch';
export type ModalType =
  | 'system-doctor'
  | 'icon-preview'
  | 'shortcuts'
  | 'api-playground'
  | null;

export const $activeView = atom<StudioView>('explorer');
export const $activeTab = atom<StudioTab>('gallery');
export const $isSidebarCollapsed = atom<boolean>(false);
export const $isInspectorCollapsed = atom<boolean>(false);
export const $activeModal = atom<ModalType>(null);
export const $previewIcon = atom<MacosiconHit | null>(null);
export const $isBackendOnline = atom<boolean>(true);
export const $backendPort = atom<number>(8999);
export const $lastHeartbeat = atom<number>(Date.now());

export function setActiveView(view: StudioView): void {
  $activeView.set(view);
  if (view === 'gallery') {
    $activeTab.set('gallery');
  } else if (view === 'explorer') {
    $activeTab.set('explorer');
  } else if (view === 'batch') {
    $activeTab.set('batch');
  }
}

export function setActiveTab(tab: StudioTab): void {
  $activeTab.set(tab);
  $activeView.set(tab);
}

export function toggleSidebar(): void {
  $isSidebarCollapsed.set(!$isSidebarCollapsed.get());
}

export function setSidebarCollapsed(collapsed: boolean): void {
  $isSidebarCollapsed.set(collapsed);
}

export function toggleInspector(): void {
  $isInspectorCollapsed.set(!$isInspectorCollapsed.get());
}

export function setInspectorCollapsed(collapsed: boolean): void {
  $isInspectorCollapsed.set(collapsed);
}

export function openModal(modal: ModalType): void {
  $activeModal.set(modal);
}

export function openPreviewModal(icon: MacosiconHit): void {
  $previewIcon.set(icon);
  $activeModal.set('icon-preview');
}

export function closeModal(): void {
  $activeModal.set(null);
}

export function setBackendStatus(online: boolean, port: number = 8999): void {
  $isBackendOnline.set(online);
  $backendPort.set(port);
  $lastHeartbeat.set(Date.now());
}
