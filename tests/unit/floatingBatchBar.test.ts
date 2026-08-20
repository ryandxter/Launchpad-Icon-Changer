import { describe, it, expect, beforeEach } from 'vitest';
import { FloatingBatchBar } from '@/components/Explorer/FloatingBatchBar';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $selectedAppPaths, deselectAll, selectAllFiltered, setApps } from '@/stores/appStore';
import { $activeView, setActiveView } from '@/stores/uiStore';
import type { MacApp } from '@/types/app';

const mockApps: MacApp[] = [
  {
    name: 'App One',
    bundle_id: 'com.example.one',
    path: '/Applications/App One.app',
    has_custom_icon: false,
  },
  {
    name: 'App Two',
    bundle_id: 'com.example.two',
    path: '/Applications/App Two.app',
    has_custom_icon: true,
  },
];

describe('FloatingBatchBar Component', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    deselectAll();
    setActiveView('explorer');
    setApps(mockApps);
  });

  it('should inherit from BaseComponent', () => {
    const bar = new FloatingBatchBar();
    expect(bar).toBeInstanceOf(BaseComponent);
    bar.destroy();
  });

  it('should be hidden initially when selected count is 0', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    expect(el.style.opacity).toBe('0');
    expect(el.style.pointerEvents).toBe('none');

    bar.destroy();
  });

  it('should slide up and display count when apps are selected', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    $selectedAppPaths.set(new Set([mockApps[0]!.path, mockApps[1]!.path]));

    expect(el.style.opacity).toBe('1');
    expect(el.style.pointerEvents).toBe('auto');

    const countBadge = el.querySelector('#batch-bar-count');
    expect(countBadge?.textContent).toBe('2 Selected');

    bar.destroy();
  });

  it('should trigger Select All and Deselect store actions', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    const btnSelectAll = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Select All');
    const btnDeselect = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Deselect');

    expect(btnSelectAll).toBeDefined();
    expect(btnDeselect).toBeDefined();

    btnSelectAll?.click();
    expect($selectedAppPaths.get().size).toBe(2);

    btnDeselect?.click();
    expect($selectedAppPaths.get().size).toBe(0);

    bar.destroy();
  });

  it('should switch active view to batch when clicking Workbench button', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    $selectedAppPaths.set(new Set([mockApps[0]!.path]));

    const btnWorkbench = el.querySelector('#btn-batch-bar-workbench') as HTMLButtonElement;
    expect(btnWorkbench).not.toBeNull();

    btnWorkbench.click();
    expect($activeView.get()).toBe('batch');

    bar.destroy();
  });

  it('should clear selection when clicking dismiss button', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    $selectedAppPaths.set(new Set([mockApps[0]!.path]));
    expect($selectedAppPaths.get().size).toBe(1);

    const dismissBtn = el.querySelector('button[title="Clear Selection"]') as HTMLButtonElement;
    expect(dismissBtn).not.toBeNull();

    dismissBtn.click();
    expect($selectedAppPaths.get().size).toBe(0);

    bar.destroy();
  });

  it('should tear down cleanly on destroy', () => {
    const bar = new FloatingBatchBar();
    const el = bar.render();
    document.body.appendChild(el);

    expect(document.body.contains(el)).toBe(true);
    bar.destroy();
    expect(document.body.contains(el)).toBe(false);
  });
});
