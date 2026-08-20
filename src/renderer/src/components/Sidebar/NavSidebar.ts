import { BaseComponent } from '../Common/BaseComponent';
import {
  $activeView,
  $isSidebarCollapsed,
  setActiveView,
  toggleSidebar,
  openModal,
  type StudioView,
} from '@/stores/uiStore';
import { $apps, $selectedCount, setAppFilter } from '@/stores/appStore';

export class NavSidebar extends BaseComponent {
  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'app-nav-sidebar';
    aside.className =
      'h-full bg-glass-bg/60 backdrop-blur-[40px] border-r border-glass-border flex flex-col justify-between p-3 select-none transition-all duration-200 ease-spring-snappy shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar w-[240px]';

    // Top: Navigation Sections
    const navContent = document.createElement('div');
    navContent.className = 'flex flex-col gap-4';

    // 1. Section: Library
    const libraryGroup = this.createSectionGroup('LIBRARY');
    const itemAllApps = this.createNavItem('nav-item-all-apps', 'grid_view', 'All Applications', '⌘1', () => {
      setAppFilter('all');
      setActiveView('explorer');
    });
    const itemCustom = this.createNavItem('nav-item-custom-icons', 'palette', 'Custom Icons', '', () => {
      setAppFilter('custom');
      setActiveView('explorer');
    });
    const itemRunning = this.createNavItem('nav-item-running-apps', 'play_circle', 'Running Apps', '', () => {
      setAppFilter('running');
      setActiveView('explorer');
    });

    libraryGroup.itemsContainer.appendChild(itemAllApps.element);
    libraryGroup.itemsContainer.appendChild(itemCustom.element);
    libraryGroup.itemsContainer.appendChild(itemRunning.element);
    navContent.appendChild(libraryGroup.element);

    // 2. Section: Studio & Creation
    const studioGroup = this.createSectionGroup('STUDIO & CREATION');
    const itemStudio = this.createNavItem('nav-item-squircle-canvas', 'brush', 'Squircle Canvas', '⌘2', () =>
      setActiveView('studio')
    );
    const itemBatch = this.createNavItem('nav-item-batch-workbench', 'layers', 'Batch Workbench', '⌘4', () =>
      setActiveView('batch')
    );

    studioGroup.itemsContainer.appendChild(itemStudio.element);
    studioGroup.itemsContainer.appendChild(itemBatch.element);
    navContent.appendChild(studioGroup.element);

    // 3. Section: Cloud & AI
    const cloudGroup = this.createSectionGroup('CLOUD & AI');
    const itemCloud = this.createNavItem('nav-item-cloud-gallery', 'cloud_download', 'macOSIcons Cloud', '⌘3', () =>
      setActiveView('gallery')
    );
    const itemAI = this.createNavItem('nav-item-ai-generator', 'auto_awesome', 'AGY AI Generator', '', () =>
      openModal('ai-drawer')
    );

    cloudGroup.itemsContainer.appendChild(itemCloud.element);
    cloudGroup.itemsContainer.appendChild(itemAI.element);
    navContent.appendChild(cloudGroup.element);

    // 4. Section: Utilities / System
    const systemGroup = this.createSectionGroup('SYSTEM');
    const itemDoctor = this.createNavItem('nav-item-launchpad-doctor', 'healing', 'Launchpad Doctor', '', () =>
      openModal('system-doctor')
    );
    const itemApi = this.createNavItem('nav-item-api-playground', 'code', 'API Playground', '', () =>
      openModal('api-playground')
    );

    systemGroup.itemsContainer.appendChild(itemDoctor.element);
    systemGroup.itemsContainer.appendChild(itemApi.element);
    navContent.appendChild(systemGroup.element);

    // Bottom: Collapse Toggle
    const bottomBar = document.createElement('div');
    bottomBar.className = 'pt-3 border-t border-glass-border flex items-center justify-between shrink-0';

    const collapseBtn = document.createElement('button');
    collapseBtn.id = 'btn-sidebar-collapse-footer';
    collapseBtn.className =
      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';
    collapseBtn.title = 'Toggle Sidebar (⌘S)';
    collapseBtn.innerHTML = `
      <span class="material-symbols-outlined text-[18px]">keyboard_double_arrow_left</span>
      <span class="sidebar-label">Collapse Sidebar</span>
      <kbd class="ml-auto px-1.5 py-0.5 rounded bg-surface-variant font-mono text-[9px] text-on-surface-variant">⌘S</kbd>
    `;
    this.addEventListener(collapseBtn, 'click', () => toggleSidebar());

    bottomBar.appendChild(collapseBtn);

    aside.appendChild(navContent);
    aside.appendChild(bottomBar);

    this.container = aside;

    // Reactively toggle sidebar collapsed width & label visibility
    this.subscribe($isSidebarCollapsed, (collapsed) => {
      if (collapsed) {
        aside.classList.remove('w-[240px]');
        aside.classList.add('w-[68px]');
        aside.querySelectorAll('.sidebar-label').forEach((el) => el.classList.add('hidden'));
        aside.querySelectorAll('.sidebar-badge-text').forEach((el) => el.classList.add('hidden'));
        aside.querySelectorAll('.sidebar-section-header').forEach((el) => el.classList.add('hidden'));
      } else {
        aside.classList.remove('w-[68px]');
        aside.classList.add('w-[240px]');
        aside.querySelectorAll('.sidebar-label').forEach((el) => el.classList.remove('hidden'));
        aside.querySelectorAll('.sidebar-badge-text').forEach((el) => el.classList.remove('hidden'));
        aside.querySelectorAll('.sidebar-section-header').forEach((el) => el.classList.remove('hidden'));
      }
    });

    // Reactively update active item highlight based on $activeView
    this.subscribe($activeView, (view: StudioView) => {
      itemAllApps.setActive(false);
      itemCustom.setActive(false);
      itemRunning.setActive(false);
      itemStudio.setActive(false);
      itemBatch.setActive(false);
      itemCloud.setActive(false);

      if (view === 'explorer') itemAllApps.setActive(true);
      else if (view === 'studio') itemStudio.setActive(true);
      else if (view === 'gallery') itemCloud.setActive(true);
      else if (view === 'batch') itemBatch.setActive(true);
    });

    // Reactively update badge counters
    this.subscribe($apps, (apps) => {
      itemAllApps.setBadge(apps.length > 0 ? apps.length.toString() : '');
      const customCount = apps.filter((a) => a.has_custom_icon).length;
      itemCustom.setBadge(customCount > 0 ? customCount.toString() : '');
      const runningCount = apps.filter((a) => a.is_running).length;
      itemRunning.setBadge(runningCount > 0 ? runningCount.toString() : '');
    });

    this.subscribe($selectedCount, (count) => {
      if (count > 0) itemBatch.setBadge(count.toString());
      else itemBatch.setBadge('');
    });

    return aside;
  }

  private createSectionGroup(title: string) {
    const group = document.createElement('div');
    group.className = 'flex flex-col gap-1';

    const header = document.createElement('div');
    header.className =
      'sidebar-section-header px-2.5 py-1 text-[10px] font-bold tracking-wider text-outline-variant uppercase';
    header.textContent = title;

    const itemsContainer = document.createElement('div');
    itemsContainer.className = 'flex flex-col gap-0.5';

    group.appendChild(header);
    group.appendChild(itemsContainer);

    return { element: group, itemsContainer };
  }

  private createNavItem(id: string, iconName: string, label: string, shortcut: string, onClick: () => void) {
    const btn = document.createElement('button');
    btn.id = id;
    btn.className =
      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';

    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined text-[18px] shrink-0';
    icon.textContent = iconName;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'sidebar-label truncate text-left flex-1';
    labelSpan.textContent = label;

    const badge = document.createElement('span');
    badge.className =
      'sidebar-badge-text hidden px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-surface-variant text-on-surface-variant';

    btn.appendChild(icon);
    btn.appendChild(labelSpan);
    btn.appendChild(badge);

    if (shortcut) {
      const kbd = document.createElement('kbd');
      kbd.className =
        'sidebar-label ml-auto px-1 py-0.5 rounded bg-surface-container font-mono text-[9px] text-outline-variant';
      kbd.textContent = shortcut;
      btn.appendChild(kbd);
    }

    this.addEventListener(btn, 'click', onClick);

    return {
      element: btn,
      setActive: (active: boolean) => {
        if (active) {
          btn.className =
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-on-primary-container bg-primary-container/80 transition-colors cursor-pointer shadow-xs';
        } else {
          btn.className =
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';
        }
      },
      setBadge: (text: string) => {
        if (!text || text === '0') {
          badge.classList.add('hidden');
          badge.textContent = '';
        } else {
          badge.classList.remove('hidden');
          badge.textContent = text;
        }
      },
    };
  }
}
