import { describe, it, expect, beforeEach } from 'vitest';
import { RightInspector } from '@/components/Inspector/RightInspector';
import { $isInspectorCollapsed, setInspectorCollapsed } from '@/stores/uiStore';
import { $apps, $selectedAppPaths, setApps, deselectAll } from '@/stores/appStore';
import type { MacApp } from '@/types/app';

describe('RightInspector & AppMetaInspector Components', () => {
  let inspector: RightInspector;
  let element: HTMLElement;

  const mockApps: MacApp[] = [
    {
      app_path: '/Applications/Slack.app',
      name: 'Slack',
      bundle_id: 'com.tinyspeck.slackmacgap',
      version: '4.36.0',
      architecture: 'arm64',
      icon_url: '/icons/slack.png',
      has_custom_icon: true,
      is_running: true,
      last_modified: '2026-01-01',
    },
  ];

  beforeEach(() => {
    document.body.innerHTML = '';
    setInspectorCollapsed(false);
    setApps(mockApps);
    deselectAll();

    inspector = new RightInspector();
    element = inspector.render();
    document.body.appendChild(element);
  });

  it('should render inspector container with meta inspector, dock simulator, agy widgets, and icon size previews', () => {
    expect(element.id).toBe('app-right-inspector');
    expect(element.querySelector('#app-meta-inspector-card')).not.toBeNull();
    expect(element.querySelector('#icon-size-preview-card')).not.toBeNull();
    expect(element.querySelector('#dock-simulator-panel')).not.toBeNull();
    expect(element.querySelector('#agy-ai-generator-panel')).not.toBeNull();
  });

  it('should handle inspector collapsed/expanded state transitions', () => {
    expect(element.classList.contains('w-[340px]')).toBe(true);

    setInspectorCollapsed(true);
    expect(element.classList.contains('w-0')).toBe(true);
    expect(element.classList.contains('opacity-0')).toBe(true);
    expect(element.classList.contains('w-[340px]')).toBe(false);

    setInspectorCollapsed(false);
    expect(element.classList.contains('w-[340px]')).toBe(true);
    expect(element.classList.contains('w-0')).toBe(false);
  });

  it('should show empty state in AppMetaInspector when no app is selected', () => {
    const metaCard = element.querySelector('#app-meta-inspector-card') as HTMLElement;
    expect(metaCard.textContent).toContain('No App Selected');
  });

  it('should show detailed metadata when an app is selected', () => {
    $selectedAppPaths.set(new Set(['/Applications/Slack.app']));

    const metaCard = element.querySelector('#app-meta-inspector-card') as HTMLElement;
    expect(metaCard.textContent).toContain('Slack');
    expect(metaCard.textContent).toContain('com.tinyspeck.slackmacgap');
    expect(metaCard.textContent).toContain('v4.36.0');
    expect(metaCard.textContent).toContain('arm64');
    expect(metaCard.textContent).toContain('Custom Squircle');
    expect(metaCard.textContent).toContain('Running');
    expect(metaCard.textContent).toContain('/Applications/Slack.app');

    const customizeBtn = metaCard.querySelector('#btn-inspector-customize');
    const restoreBtn = metaCard.querySelector('#btn-inspector-restore');
    expect(customizeBtn).not.toBeNull();
    expect(restoreBtn).not.toBeNull();
  });

  it('should clean up on destroy', () => {
    inspector.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
