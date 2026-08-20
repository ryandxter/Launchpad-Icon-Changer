import { BaseComponent } from '../Common/BaseComponent';
import { $activeModal, closeModal } from '@/stores/uiStore';

/**
 * ShortcutsModal Component (STRM-03)
 * Comprehensive keyboard shortcuts and mouse navigation cheatsheet modal.
 * Displays primary navigation, system actions, and selection modifier hotkeys.
 */
export class ShortcutsModal extends BaseComponent {
  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'shortcuts-modal-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/70 backdrop-blur-2xl flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 pointer-events-none select-none';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'shortcuts-modal-title');

    const card = document.createElement('div');
    card.id = 'shortcuts-modal-card';
    card.className =
      'w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar p-6 rounded-2xl bg-surface-container-lowest/95 border border-glass-border shadow-2xl flex flex-col gap-5 animate-enter-scale';

    // 1. Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm">
          <span class="material-symbols-outlined text-[24px]">keyboard</span>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 id="shortcuts-modal-title" class="text-base font-bold text-on-surface">Keyboard Shortcuts & Navigation</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-container text-on-surface-variant border border-glass-border">Keymap</span>
          </div>
          <p class="text-xs text-on-surface-variant">Quick guide to Launchpad Icon Studio navigation and hotkeys</p>
        </div>
      </div>
      <button id="btn-close-shortcuts-modal" class="w-8 h-8 rounded-full flex items-center justify-center text-sm text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer transition-colors" title="Close (Esc)">
        ✕
      </button>
    `;

    const closeBtn = header.querySelector('#btn-close-shortcuts-modal');
    closeBtn?.addEventListener('click', () => this.close());

    // 2. Sections Container
    const content = document.createElement('div');
    content.className = 'flex flex-col gap-4';

    // Section 1: Primary Navigation
    const navShortcuts = [
      { key: '⌘1', desc: 'Switch to App Explorer View' },
      { key: '⌘2', desc: 'Open Batch Workbench Mode' },
      { key: '⌘3', desc: 'Switch to Cloud Gallery (macOSIcons)' },
      { key: '⌘S', desc: 'Toggle Navigation Sidebar' },
      { key: '⌘I', desc: 'Toggle Companion Inspector Panel' },
    ];
    content.appendChild(this.createSection('Primary Navigation', navShortcuts));

    // Section 2: Actions & System
    const actionShortcuts = [
      { key: '⌘F / ⌘K', desc: 'Focus Active Search Input' },
      { key: '⌘D', desc: 'Open Launchpad Doctor Hub' },
      { key: '⌘R', desc: 'Reload Installed Application Inventory' },
      { key: '⌥⌘R', desc: 'Flush macOS Dock & Clear Icon Cache' },
      { key: '⌘Z', desc: 'Undo Last Icon Injection / Restore' },
      { key: '⌘/', desc: 'Open Keyboard Shortcuts Help' },
    ];
    content.appendChild(this.createSection('Actions & Maintenance', actionShortcuts));

    // Section 3: Selection & Mouse Modifiers
    const mouseShortcuts = [
      { key: 'Click', desc: 'Select Single Application Card' },
      { key: '⌘ + Click', desc: 'Toggle Multi-Select Individual Application' },
      { key: '⇧ + Click', desc: 'Continuous Range Multi-Selection' },
      { key: '⌘A', desc: 'Select All Filtered Applications' },
      { key: 'Esc', desc: 'Dismiss Active Modal / Drawer Overlay' },
    ];
    content.appendChild(this.createSection('Selection & Mouse Modifiers', mouseShortcuts));

    card.appendChild(header);
    card.appendChild(content);
    backdrop.appendChild(card);

    this.container = backdrop;

    // Backdrop click dismiss
    this.addEventListener(backdrop, 'click', (e) => {
      if (e.target === backdrop) {
        closeModal();
      }
    });

    // Reactive subscription to uiStore
    this.subscribe($activeModal, (modal) => {
      if (modal === 'shortcuts') {
        this.openModalElement();
      } else {
        this.closeModalElement();
      }
    });

    return backdrop;
  }

  private createSection(title: string, items: Array<{ key: string; desc: string }>): HTMLElement {
    const section = document.createElement('div');
    section.className = 'flex flex-col gap-2';

    const header = document.createElement('div');
    header.className = 'text-[11px] font-bold uppercase tracking-wider text-outline-variant';
    header.textContent = title;

    const list = document.createElement('div');
    list.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2';

    for (const item of items) {
      const row = document.createElement('div');
      row.className =
        'flex items-center justify-between p-2.5 rounded-xl bg-surface-container/50 border border-glass-border text-xs';

      const descSpan = document.createElement('span');
      descSpan.className = 'text-on-surface-variant truncate mr-2';
      descSpan.textContent = item.desc;

      const kbd = document.createElement('kbd');
      kbd.className =
        'px-2 py-0.5 rounded-md bg-surface-container-high border border-glass-border font-mono text-[11px] font-semibold text-primary shrink-0';
      kbd.textContent = item.key;

      row.appendChild(descSpan);
      row.appendChild(kbd);
      list.appendChild(row);
    }

    section.appendChild(header);
    section.appendChild(list);
    return section;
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
  }

  public open(): void {
    this.openModalElement();
  }

  public close(): void {
    closeModal();
    this.closeModalElement();
  }
}
