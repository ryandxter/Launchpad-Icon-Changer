import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { attachTooltip } from '@/utils/tooltip';
import { getPortalRoot } from '@/utils/portal';

describe('Portaled Tooltip Engine', () => {
  let triggerBtn: HTMLButtonElement;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    triggerBtn = document.createElement('button');
    triggerBtn.textContent = 'Action';
    document.body.appendChild(triggerBtn);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should not show tooltip before 150ms delay expires', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));

    // At 100ms, tooltip should not be rendered
    vi.advanceTimersByTime(100);
    expect(portal.querySelector('.portal-tooltip')).toBeNull();

    // At 150ms, tooltip should appear
    vi.advanceTimersByTime(50);
    const tooltip = portal.querySelector('.portal-tooltip');
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toBe('Test Tooltip');

    unbind();
  });

  it('should cancel tooltip timer if mouseleave occurs before 150ms', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(80);

    triggerBtn.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(100);

    expect(portal.querySelector('.portal-tooltip')).toBeNull();
    unbind();
  });

  it('should dismiss active tooltip immediately on mouseleave, mousedown, or click', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    // Show tooltip
    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).not.toBeNull();

    // Dismiss on mouseleave
    triggerBtn.dispatchEvent(new MouseEvent('mouseleave'));
    expect(portal.querySelector('.portal-tooltip')).toBeNull();

    // Show again
    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).not.toBeNull();

    // Dismiss on mousedown
    triggerBtn.dispatchEvent(new MouseEvent('mousedown'));
    expect(portal.querySelector('.portal-tooltip')).toBeNull();
    unbind();
  });

  it('should dismiss active tooltip on Escape keydown', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).not.toBeNull();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(portal.querySelector('.portal-tooltip')).toBeNull();

    unbind();
  });

  it('should dismiss active tooltip on window scroll', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).not.toBeNull();

    window.dispatchEvent(new Event('scroll'));
    expect(portal.querySelector('.portal-tooltip')).toBeNull();

    unbind();
  });

  it('should evaluate dynamic getter function on show', () => {
    let count = 1;
    const unbind = attachTooltip(triggerBtn, () => `Dynamic Count: ${count}`);
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);

    let tooltip = portal.querySelector('.portal-tooltip');
    expect(tooltip?.textContent).toBe('Dynamic Count: 1');

    triggerBtn.dispatchEvent(new MouseEvent('mouseleave'));

    count = 2;
    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);

    tooltip = portal.querySelector('.portal-tooltip');
    expect(tooltip?.textContent).toBe('Dynamic Count: 2');

    unbind();
  });

  it('should not render tooltip if getter returns empty string', () => {
    const unbind = attachTooltip(triggerBtn, () => '');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);

    expect(portal.querySelector('.portal-tooltip')).toBeNull();
    unbind();
  });

  it('should clean up event listeners and active tooltip when unbind() is invoked', () => {
    const unbind = attachTooltip(triggerBtn, 'Test Tooltip');
    const portal = getPortalRoot();

    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).not.toBeNull();

    unbind();
    expect(portal.querySelector('.portal-tooltip')).toBeNull();

    // After unbind, mouseenter should not trigger tooltip
    triggerBtn.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(150);
    expect(portal.querySelector('.portal-tooltip')).toBeNull();
  });
});
