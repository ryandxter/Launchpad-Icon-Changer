import {
  generateCurlSnippet,
  generateJsSnippet,
  generatePythonSnippet,
  generateSwiftSnippet,
} from '@/utils/snippetGenerators';
import { showToast } from '@/stores/toastStore';
import { getSidecarConnection } from '@/api/client';

export interface EndpointSpec {
  id: string;
  name: string;
  method: 'GET' | 'POST';
  path: string;
  description: string;
  defaultPayload?: string;
}

export const ENDPOINT_CATALOG: EndpointSpec[] = [
  {
    id: 'get_apps',
    name: 'Get Scanned Apps',
    method: 'GET',
    path: '/api/apps',
    description: 'Returns array of all installed macOS applications with metadata.',
  },
  {
    id: 'get_icon',
    name: 'Stream App Icon',
    method: 'GET',
    path: '/api/icon?path=/Applications/Safari.app',
    description: 'Extracts and streams native PNG icon binary for given app path.',
  },
  {
    id: 'search_cloud',
    name: 'Search Cloud Icons',
    method: 'GET',
    path: '/api/macosicons/search?query=Xcode',
    description: 'Queries macosicons.com repository with keyword.',
  },
  {
    id: 'post_inject',
    name: 'Inject Icon',
    method: 'POST',
    path: '/api/inject',
    description: 'Sets custom icon for macOS application via NSWorkspace.',
    defaultPayload: JSON.stringify(
      {
        app_path: '/Applications/Safari.app',
        app_name: 'Safari',
        refresh: true,
      },
      null,
      2
    ),
  },
  {
    id: 'post_restore',
    name: 'Restore Factory Icon',
    method: 'POST',
    path: '/api/restore',
    description: 'Rolls back application icon to factory bundle default.',
    defaultPayload: JSON.stringify(
      {
        app_path: '/Applications/Safari.app',
        refresh: true,
      },
      null,
      2
    ),
  },
  {
    id: 'post_refresh',
    name: 'Flush Icon Cache',
    method: 'POST',
    path: '/api/refresh-dock',
    description: 'Restarts Dock and Finder processes to clear macOS iconcache.',
    defaultPayload: '{}',
  },
  {
    id: 'clean_launchpad',
    name: 'Clean Launchpad SQLite',
    method: 'POST',
    path: '/api/clean-launchpad',
    description: 'Transactional SQLite cleanup purging orphaned Launchpad entries.',
    defaultPayload: JSON.stringify({ orphaned_only: true }, null, 2),
  },
  {
    id: 'generate_ai',
    name: 'AGY AI Synthesis',
    method: 'POST',
    path: '/api/generate-ai',
    description: 'Synthesizes custom 1024x1024 squircle artwork with Google Antigravity AI.',
    defaultPayload: JSON.stringify(
      {
        prompt: 'futuristic terminal with glowing neon lines',
        style: 'saas_glass',
      },
      null,
      2
    ),
  },
];

type SnippetLang = 'curl' | 'js' | 'python' | 'swift';

/**
 * ApiPlaygroundDrawer Component
 * Interactive REST API explorer with request dispatcher and multi-language code snippets.
 */
export class ApiPlaygroundDrawer {
  private container: HTMLElement | null = null;
  private isOpen = false;
  private selectedEndpoint: EndpointSpec = ENDPOINT_CATALOG[0]!;
  private selectedLang: SnippetLang = 'curl';

  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'api-playground-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex justify-end transition-opacity duration-300 opacity-0 pointer-events-none';

    const drawer = document.createElement('aside');
    drawer.id = 'api-playground-drawer';
    drawer.className =
      'w-full max-w-xl h-full bg-surface-container-lowest/95 backdrop-blur-2xl border-l border-glass-border shadow-2xl p-6 flex flex-col justify-between gap-5 overflow-y-auto transform translate-x-full transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] select-none';

    // 1. Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container">
          <span class="material-symbols-outlined text-[18px]">terminal</span>
        </div>
        <div>
          <h2 class="text-xs font-bold text-on-surface">Developer REST API Playground</h2>
          <p class="text-[11px] text-on-surface-variant">Test backend endpoints and export multi-language snippets</p>
        </div>
      </div>
    `;

    const closeBtn = document.createElement('button');
    closeBtn.className =
      'w-8 h-8 rounded-full flex items-center justify-center bg-surface-container text-on-surface-variant hover:text-on-surface border border-glass-border cursor-pointer transition-colors';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => this.close());
    header.appendChild(closeBtn);

    // 2. Body
    const body = document.createElement('div');
    body.className = 'flex flex-col gap-4 flex-1';

    // Endpoint Selector Dropdown
    const selectWrapper = document.createElement('div');
    selectWrapper.className = 'flex flex-col gap-1';

    const selectLabel = document.createElement('label');
    selectLabel.className = 'text-xs font-semibold text-on-surface';
    selectLabel.textContent = 'Select API Route:';

    const select = document.createElement('select');
    select.id = 'playground-endpoint-select';
    select.className =
      'w-full p-2.5 rounded-lg text-xs bg-surface-container-lowest border border-glass-border focus:border-primary focus:outline-none text-on-surface transition-colors shadow-sm cursor-pointer';

    for (const ep of ENDPOINT_CATALOG) {
      const opt = document.createElement('option');
      opt.value = ep.id;
      opt.textContent = `[${ep.method}] ${ep.name} (${ep.path.split('?')[0]})`;
      select.appendChild(opt);
    }

    selectWrapper.appendChild(selectLabel);
    selectWrapper.appendChild(select);

    // Request Bar (Method Badge + Path + Send Button)
    const reqBar = document.createElement('div');
    reqBar.className = 'flex items-center gap-2';

    const methodBadge = document.createElement('span');
    methodBadge.id = 'playground-method-badge';
    methodBadge.className =
      'px-2.5 py-1.5 rounded-lg text-[11px] font-bold tracking-wide text-on-primary bg-primary shrink-0 shadow-sm';
    methodBadge.textContent = this.selectedEndpoint.method;

    const pathInput = document.createElement('input');
    pathInput.id = 'playground-path-input';
    pathInput.type = 'text';
    pathInput.value = this.selectedEndpoint.path;
    pathInput.className =
      'flex-1 p-2 rounded-lg text-xs font-mono bg-surface-container-lowest border border-glass-border text-on-surface focus:outline-none focus:border-primary shadow-sm';

    const sendBtn = document.createElement('button');
    sendBtn.id = 'btn-playground-send';
    sendBtn.className =
      'px-4 py-2 rounded-lg text-xs font-bold text-on-primary bg-primary hover:opacity-90 transition-opacity cursor-pointer shadow-sm flex items-center gap-1.5 shrink-0';
    sendBtn.innerHTML = `
      <span class="material-symbols-outlined text-[14px]">send</span>
      <span>Send</span>
    `;

    reqBar.appendChild(methodBadge);
    reqBar.appendChild(pathInput);
    reqBar.appendChild(sendBtn);

    // Body Editor (For POST)
    const bodySection = document.createElement('div');
    bodySection.id = 'playground-body-section';
    bodySection.className = 'flex flex-col gap-1.5';

    const bodyLabel = document.createElement('div');
    bodyLabel.className = 'flex items-center justify-between text-xs';
    bodyLabel.innerHTML = `
      <span class="font-semibold text-on-surface">Request Body (JSON):</span>
      <span class="text-[10px] text-on-surface-variant font-mono">application/json</span>
    `;

    const bodyTextarea = document.createElement('textarea');
    bodyTextarea.id = 'playground-body-textarea';
    bodyTextarea.rows = 4;
    bodyTextarea.className =
      'w-full p-2.5 rounded-lg text-xs font-mono bg-surface-container-lowest border border-glass-border focus:border-primary focus:outline-none text-on-surface transition-colors resize-y shadow-sm';
    bodyTextarea.value = this.selectedEndpoint.defaultPayload || '{}';

    bodySection.appendChild(bodyLabel);
    bodySection.appendChild(bodyTextarea);

    // Response Viewer
    const resSection = document.createElement('div');
    resSection.className = 'flex flex-col gap-1.5';

    const resHeader = document.createElement('div');
    resHeader.className = 'flex items-center justify-between text-xs';
    resHeader.innerHTML = `
      <span class="font-semibold text-on-surface">Response:</span>
      <span id="playground-status-pill" class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-surface-container text-on-surface-variant border border-glass-border">Idle</span>
    `;

    const resPre = document.createElement('pre');
    resPre.id = 'playground-response-pre';
    resPre.className =
      'p-3 rounded-lg text-[11px] font-mono bg-surface-container border border-glass-border text-on-surface-variant overflow-x-auto max-h-40 no-scrollbar select-text';
    resPre.textContent = '// Click "Send" to execute request';

    resSection.appendChild(resHeader);
    resSection.appendChild(resPre);

    // Code Snippets Section
    const snippetSection = document.createElement('div');
    snippetSection.className = 'flex flex-col gap-2 pt-2 border-t border-glass-border';

    const snippetHeader = document.createElement('div');
    snippetHeader.className = 'flex items-center justify-between';

    const langTabs = document.createElement('div');
    langTabs.className = 'flex items-center gap-1 bg-surface-container p-1 rounded-full border border-glass-border';

    const langs: Array<{ id: SnippetLang; label: string }> = [
      { id: 'curl', label: 'cURL' },
      { id: 'js', label: 'JavaScript' },
      { id: 'python', label: 'Python' },
      { id: 'swift', label: 'Swift' },
    ];

    for (const l of langs) {
      const btn = document.createElement('button');
      btn.className =
        'px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer text-on-surface-variant';
      btn.textContent = l.label;
      btn.setAttribute('data-lang', l.id);
      btn.addEventListener('click', () => {
        this.selectedLang = l.id;
        this.updateSnippetView(snippetCode, langTabs);
      });
      langTabs.appendChild(btn);
    }

    const copyBtn = document.createElement('button');
    copyBtn.className =
      'px-3 py-1 rounded-full text-caption font-semibold bg-surface-container hover:bg-surface-container-high text-on-surface border border-glass-border transition-colors cursor-pointer flex items-center gap-1';
    copyBtn.innerHTML = `
      <span class="material-symbols-outlined text-[14px]">content_copy</span>
      <span>Copy</span>
    `;
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(snippetCode.textContent || '');
      showToast({
        title: 'Copied to Clipboard',
        message: `${this.selectedLang.toUpperCase()} code snippet copied!`,
        type: 'success',
      });
    });

    snippetHeader.appendChild(langTabs);
    snippetHeader.appendChild(copyBtn);

    const snippetCode = document.createElement('pre');
    snippetCode.id = 'playground-snippet-code';
    snippetCode.className =
      'p-3 rounded-lg text-[11px] font-mono bg-surface-container border border-glass-border text-primary overflow-x-auto max-h-36 no-scrollbar select-text';

    snippetSection.appendChild(snippetHeader);
    snippetSection.appendChild(snippetCode);

    body.appendChild(selectWrapper);
    body.appendChild(reqBar);
    body.appendChild(bodySection);
    body.appendChild(resSection);
    body.appendChild(snippetSection);

    drawer.appendChild(header);
    drawer.appendChild(body);

    backdrop.appendChild(drawer);

    // Event Handlers
    select.addEventListener('change', () => {
      const found = ENDPOINT_CATALOG.find((e) => e.id === select.value);
      if (found) {
        this.selectedEndpoint = found;
        pathInput.value = found.path;
        methodBadge.textContent = found.method;
        if (found.method === 'POST') {
          bodySection.classList.remove('hidden');
          bodyTextarea.value = found.defaultPayload || '{}';
        } else {
          bodySection.classList.add('hidden');
        }
        this.updateSnippetView(snippetCode, langTabs);
      }
    });

    bodyTextarea.addEventListener('input', () => {
      this.updateSnippetView(snippetCode, langTabs);
    });

    pathInput.addEventListener('input', () => {
      this.updateSnippetView(snippetCode, langTabs);
    });

    sendBtn.addEventListener('click', async () => {
      sendBtn.disabled = true;
      sendBtn.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Sending...</span>`;
      const startTime = performance.now();

      try {
        const connection = await getSidecarConnection();
        const rawPath = pathInput.value;
        const targetUrl = rawPath.startsWith('http://') || rawPath.startsWith('https://')
          ? rawPath
          : `${connection.url}${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;

        const headers: Record<string, string> = {
          Accept: 'application/json',
          ...(connection.token ? { 'X-Studio-Token': connection.token } : {}),
          ...(this.selectedEndpoint.method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        };

        const options: RequestInit = {
          method: this.selectedEndpoint.method,
          headers,
          ...(this.selectedEndpoint.method === 'POST' ? { body: bodyTextarea.value } : {}),
        };

        const res = await fetch(targetUrl, options);
        const duration = Math.round(performance.now() - startTime);
        const statusPill = resSection.querySelector('#playground-status-pill');

        if (statusPill) {
          statusPill.textContent = `${res.status} ${res.statusText} (${duration}ms)`;
          statusPill.className = res.ok
            ? 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-primary-container text-on-primary-container border border-primary/20'
            : 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-error-container text-on-error-container border border-error/20';
        }

        const data = await res.json();
        resPre.textContent = JSON.stringify(data, null, 2);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Request failed';
        resPre.textContent = `// Error: ${msg}`;
      } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = `
          <span class="material-symbols-outlined text-[14px]">send</span>
          <span>Send</span>
        `;
      }
    });

    // Close on click outside
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.close();
      }
    });

    this.container = backdrop;
    this.updateSnippetView(snippetCode, langTabs);

    return backdrop;
  }

  private updateSnippetView(codeEl: HTMLElement, tabsEl: HTMLElement): void {
    tabsEl.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      if (btn.getAttribute('data-lang') === this.selectedLang) {
        btn.className =
          'px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer bg-primary text-on-primary shadow-sm';
      } else {
        btn.className =
          'px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer text-on-surface-variant hover:text-on-surface';
      }
    });

    const method = this.selectedEndpoint.method;
    const path = this.container?.querySelector<HTMLInputElement>('#playground-path-input')?.value || this.selectedEndpoint.path;
    const body = this.container?.querySelector<HTMLTextAreaElement>('#playground-body-textarea')?.value || '';

    getSidecarConnection().then((conn) => {
      const baseUrl = conn.url || 'http://localhost:8999';
      const token = conn.token || undefined;

      if (this.selectedLang === 'curl') {
        codeEl.textContent = generateCurlSnippet(method, path, body, baseUrl, token);
      } else if (this.selectedLang === 'js') {
        codeEl.textContent = generateJsSnippet(method, path, body, baseUrl, token);
      } else if (this.selectedLang === 'python') {
        codeEl.textContent = generatePythonSnippet(method, path, body, baseUrl, token);
      } else if (this.selectedLang === 'swift') {
        codeEl.textContent = generateSwiftSnippet(method, path, body, baseUrl, token);
      }
    }).catch(() => {
      if (this.selectedLang === 'curl') {
        codeEl.textContent = generateCurlSnippet(method, path, body);
      } else if (this.selectedLang === 'js') {
        codeEl.textContent = generateJsSnippet(method, path, body);
      } else if (this.selectedLang === 'python') {
        codeEl.textContent = generatePythonSnippet(method, path, body);
      } else if (this.selectedLang === 'swift') {
        codeEl.textContent = generateSwiftSnippet(method, path, body);
      }
    });
  }

  public open(): void {
    if (!this.container) return;
    this.isOpen = true;
    this.container.classList.remove('opacity-0', 'pointer-events-none');
    this.container.classList.add('opacity-100', 'pointer-events-auto');
    const drawer = this.container.querySelector('#api-playground-drawer');
    if (drawer) {
      drawer.classList.remove('translate-x-full');
      drawer.classList.add('translate-x-0');
    }
  }

  public close(): void {
    if (!this.container) return;
    this.isOpen = false;
    this.container.classList.add('opacity-0', 'pointer-events-none');
    this.container.classList.remove('opacity-100', 'pointer-events-auto');
    const drawer = this.container.querySelector('#api-playground-drawer');
    if (drawer) {
      drawer.classList.add('translate-x-full');
      drawer.classList.remove('translate-x-0');
    }
  }

  public toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  public mount(target: HTMLElement): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.appendChild(this.container);
    }
  }

  public destroy(): void {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
