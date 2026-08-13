import { describe, it, expect, beforeEach } from 'vitest';
import { $toasts, showToast, dismissToast, clearAllToasts } from '@/stores/toastStore';

describe('toastStore', () => {
  beforeEach(() => {
    clearAllToasts();
  });

  it('should initialize with an empty toast list', () => {
    expect($toasts.get()).toHaveLength(0);
  });

  it('should add a toast with string message', () => {
    const id = showToast('Operation successful');
    expect(typeof id).toBe('string');
    expect($toasts.get()).toHaveLength(1);
    expect($toasts.get()[0]?.message).toBe('Operation successful');
    expect($toasts.get()[0]?.type).toBe('info');
  });

  it('should add a toast with custom type, title, and duration', () => {
    const id = showToast({
      title: 'Icon Restored',
      message: 'Safari icon restored to factory default',
      type: 'success',
      durationMs: 5000,
    });
    expect($toasts.get()).toHaveLength(1);
    expect($toasts.get()[0]?.id).toBe(id);
    expect($toasts.get()[0]?.title).toBe('Icon Restored');
    expect($toasts.get()[0]?.type).toBe('success');
  });

  it('should dismiss a toast by ID', () => {
    const id1 = showToast('First message');
    const id2 = showToast('Second message');
    expect($toasts.get()).toHaveLength(2);

    dismissToast(id1);
    expect($toasts.get()).toHaveLength(1);
    expect($toasts.get()[0]?.id).toBe(id2);
  });

  it('should clear all active toasts', () => {
    showToast('Toast 1');
    showToast('Toast 2');
    showToast('Toast 3');
    expect($toasts.get()).toHaveLength(3);

    clearAllToasts();
    expect($toasts.get()).toHaveLength(0);
  });
});
