import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ShortcutsModal } from '@/components/Modals/ShortcutsModal';
import { $activeModal, openModal, closeModal } from '@/stores/uiStore';

describe('ShortcutsModal Component', () => {
  let shortcutsModal: ShortcutsModal;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();

    shortcutsModal = new ShortcutsModal();
    element = shortcutsModal.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    shortcutsModal.destroy();
    closeModal();
  });

  it('should render modal dialog with backdrop, header, and 3 categorized shortcut sections', () => {
    expect(element.id).toBe('shortcuts-modal-backdrop');
    expect(element.getAttribute('role')).toBe('dialog');
    expect(element.getAttribute('aria-modal')).toBe('true');

    const card = element.querySelector('#shortcuts-modal-card');
    expect(card).not.toBeNull();

    const title = element.querySelector('#shortcuts-modal-title');
    expect(title?.textContent).toContain('Keyboard Shortcuts & Navigation');

    const sections = element.querySelectorAll('#shortcuts-modal-card .text-outline-variant');
    const sectionTitles = Array.from(sections).map((s) => s.textContent?.trim());
    expect(sectionTitles).toContain('Primary Navigation');
    expect(sectionTitles).toContain('Actions & Maintenance');
    expect(sectionTitles).toContain('Selection & Mouse Modifiers');
  });

  it('should display shortcut keys (⌘1, ⌘2, ⌘3, ⌘D, ⌘F / ⌘K, ⌘/)', () => {
    const kbds = element.querySelectorAll('kbd');
    const kbdTexts = Array.from(kbds).map((k) => k.textContent?.trim());

    expect(kbdTexts).toContain('⌘1');
    expect(kbdTexts).toContain('⌘2');
    expect(kbdTexts).toContain('⌘3');
    expect(kbdTexts).toContain('⌘D');
    expect(kbdTexts).toContain('⌘F / ⌘K');
    expect(kbdTexts).toContain('⌘/');
    expect(kbdTexts).toContain('⌘S');
    expect(kbdTexts).toContain('⌘I');
  });

  it('should reactively toggle visibility when $activeModal changes', () => {
    expect(element.classList.contains('opacity-0')).toBe(true);
    expect(element.classList.contains('pointer-events-none')).toBe(true);

    openModal('shortcuts');
    expect(element.classList.contains('opacity-100')).toBe(true);
    expect(element.classList.contains('pointer-events-auto')).toBe(true);

    closeModal();
    expect(element.classList.contains('opacity-0')).toBe(true);
    expect(element.classList.contains('pointer-events-none')).toBe(true);
  });

  it('should close modal when close button is clicked', () => {
    openModal('shortcuts');
    expect($activeModal.get()).toBe('shortcuts');

    const closeBtn = element.querySelector('#btn-close-shortcuts-modal') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();

    closeBtn.click();
    expect($activeModal.get()).toBeNull();
    expect(element.classList.contains('opacity-0')).toBe(true);
  });

  it('should close modal when clicking on backdrop', () => {
    openModal('shortcuts');
    expect($activeModal.get()).toBe('shortcuts');

    element.click();
    expect($activeModal.get()).toBeNull();
  });

  it('should not close modal when clicking inside the card', () => {
    openModal('shortcuts');
    expect($activeModal.get()).toBe('shortcuts');

    const card = element.querySelector('#shortcuts-modal-card') as HTMLElement;
    card.click();
    expect($activeModal.get()).toBe('shortcuts');
  });

  it('should clean up on destroy', () => {
    shortcutsModal.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
