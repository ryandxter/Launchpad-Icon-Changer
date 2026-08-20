import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { LucidePickerModal } from '@/components/Studio/LucidePickerModal';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $activeModal, openModal, closeModal } from '@/stores/uiStore';
import { $canvasState, resetCanvasState } from '@/stores/canvasStore';

describe('LucidePickerModal Component', () => {
  let modal: LucidePickerModal;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();
    resetCanvasState();
    modal = new LucidePickerModal();
    element = modal.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    modal.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(modal).toBeInstanceOf(BaseComponent);
  });

  it('should render dialog container, search bar, and category tabs', () => {
    expect(element.id).toBe('lucide-picker-portal');
    expect(element.querySelector('input[type="text"]')).not.toBeNull();
    expect(element.querySelectorAll('[data-category]')).toHaveLength(8);
  });

  it('should open and close reactively via uiStore', () => {
    expect(element.classList.contains('opacity-0')).toBe(true);

    openModal('lucide-picker');
    expect(element.classList.contains('opacity-100')).toBe(true);

    closeModal();
    expect(element.classList.contains('opacity-0')).toBe(true);
  });

  it('should clean up on destroy', () => {
    modal.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
