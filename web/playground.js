/**
 * 🔌 macosicons.com API Playground & Interactive Code Snippet Generator
 * Phase 2 Task 3 Implementation
 */

class APIPlayground {
  constructor() {
    this.activeLang = 'curl'; // 'curl' | 'js' | 'python'
    this.activeResponseTab = 'body'; // 'body' | 'headers'

    this.templates = {
      'POST /api/v1/search': {
        query: 'xcode',
        category: 'developer-tools',
        limit: 10
      },
      'POST /api/v1/editor/mask': {
        icon_id: 'icon_12345',
        squircle_radius: 0.2237,
        drop_shadow: {
          blur: 20,
          opacity: 0.35,
          offset_y: 15
        },
        position_offset: {
          x: 0,
          y: 0
        },
        background_fill: {
          type: 'gradient',
          start: '#8B5CF6',
          end: '#06B6D4',
          angle: 135
        }
      },
      'POST /api/v1/editor/generate': {
        prompt: 'Cyberpunk neon skull with glowing purple energy',
        style: '3D Glassmorphism',
        resolution: 1024,
        format: 'png'
      },
      'POST /api/v1/editor/convert': {
        image_data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        formats: ['icns', 'ico', 'appiconset', 'icon_bundle']
      },
      'POST /api/v1/editor/removebg': {
        image_data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        tolerance: 15,
        contiguous: true
      },
      'POST /api/v1/editor/palette': {
        image_data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        max_colors: 6
      },
      'POST /api/v1/editor/preview': {
        icon_url: 'https://macosicons.com/api/v1/icons/sample.png',
        scene: 'dock_strip',
        background_wallpaper: 'ventura_dark'
      },
      'POST /api/v1/editor/pack': {
        app_name: 'StudioApp',
        version: '1.0.0',
        icon_id: 'icon_12345',
        include_icns: true,
        include_appiconset: true,
        include_vector: true
      }
    };

    this.elements = {};
  }

  init() {
    this.cacheDOMElements();
    if (!this.elements.endpointSelect) return;

    this.bindEvents();
    this.loadSelectedEndpointTemplate();
    this.updateCodeSnippet();
  }

  cacheDOMElements() {
    this.elements = {
      endpointSelect: document.getElementById('pg-endpoint-select'),
      requestBody: document.getElementById('pg-request-body'),
      btnResetTemplate: document.getElementById('pg-btn-reset-template'),
      btnFormatJson: document.getElementById('pg-btn-format-json'),
      jsonStatus: document.getElementById('pg-json-status'),
      btnExecute: document.getElementById('pg-btn-execute'),
      snippetTabs: document.getElementById('pg-snippet-tabs'),
      btnCopySnippet: document.getElementById('pg-btn-copy-snippet'),
      snippetOutput: document.getElementById('pg-snippet-output'),
      responseStatus: document.getElementById('pg-response-status'),
      responseLatency: document.getElementById('pg-response-latency'),
      responseTabs: document.getElementById('pg-response-tabs'),
      responseBody: document.getElementById('pg-response-body'),
      responseHeaders: document.getElementById('pg-response-headers'),
      apiModal: document.getElementById('api-modal'),
      btnCloseModal: document.getElementById('btn-close-modal'),
      btnApiPlayground: document.getElementById('btn-api-playground')
    };
  }

  bindEvents() {
    // Endpoint select change
    if (this.elements.endpointSelect) {
      this.elements.endpointSelect.addEventListener('change', () => {
        this.loadSelectedEndpointTemplate();
        this.updateCodeSnippet();
      });
    }

    // Request body text change
    if (this.elements.requestBody) {
      this.elements.requestBody.addEventListener('input', () => {
        this.validateJSON();
        this.updateCodeSnippet();
      });
    }

    // Reset template button
    if (this.elements.btnResetTemplate) {
      this.elements.btnResetTemplate.addEventListener('click', () => {
        this.loadSelectedEndpointTemplate();
        this.updateCodeSnippet();
      });
    }

    // Format JSON button
    if (this.elements.btnFormatJson) {
      this.elements.btnFormatJson.addEventListener('click', () => {
        this.formatJSON();
        this.updateCodeSnippet();
      });
    }

    // Execute Request button
    if (this.elements.btnExecute) {
      this.elements.btnExecute.addEventListener('click', () => {
        this.executeRequest();
      });
    }

    // Snippet Language Tabs
    if (this.elements.snippetTabs) {
      this.elements.snippetTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.pg-tab');
        if (tab && tab.dataset.lang) {
          this.elements.snippetTabs.querySelectorAll('.pg-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          this.activeLang = tab.dataset.lang;
          this.updateCodeSnippet();
        }
      });
    }

    // Copy Snippet button
    if (this.elements.btnCopySnippet) {
      this.elements.btnCopySnippet.addEventListener('click', () => {
        this.copySnippetToClipboard();
      });
    }

    // Response Viewer Tabs
    if (this.elements.responseTabs) {
      this.elements.responseTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.pg-mini-tab');
        if (tab && tab.dataset.tab) {
          this.elements.responseTabs.querySelectorAll('.pg-mini-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          this.activeResponseTab = tab.dataset.tab;
          if (this.activeResponseTab === 'body') {
            this.elements.responseBody.style.display = 'block';
            this.elements.responseHeaders.style.display = 'none';
          } else {
            this.elements.responseBody.style.display = 'none';
            this.elements.responseHeaders.style.display = 'block';
          }
        }
      });
    }
  }

  getSelectedEndpoint() {
    return this.elements.endpointSelect ? this.elements.endpointSelect.value : 'POST /api/v1/search';
  }

  getEndpointPath() {
    const raw = this.getSelectedEndpoint();
    return raw.replace(/^POST\s+/, '').trim();
  }

  loadSelectedEndpointTemplate() {
    const ep = this.getSelectedEndpoint();
    const templateObj = this.templates[ep] || {};
    this.elements.requestBody.value = JSON.stringify(templateObj, null, 2);
    this.validateJSON();
  }

  formatJSON() {
    try {
      const parsed = JSON.parse(this.elements.requestBody.value);
      this.elements.requestBody.value = JSON.stringify(parsed, null, 2);
      this.validateJSON();
    } catch (e) {
      this.validateJSON();
    }
  }

  validateJSON() {
    try {
      JSON.parse(this.elements.requestBody.value);
      this.elements.jsonStatus.textContent = '✓ Valid JSON Payload';
      this.elements.jsonStatus.className = 'pg-json-status valid';
      return true;
    } catch (err) {
      this.elements.jsonStatus.textContent = '❌ Syntax Error: Invalid JSON';
      this.elements.jsonStatus.className = 'pg-json-status invalid';
      return false;
    }
  }

  getParsedPayload() {
    try {
      return JSON.parse(this.elements.requestBody.value);
    } catch (e) {
      return {};
    }
  }

  updateCodeSnippet() {
    const path = this.getEndpointPath();
    const fullUrl = `https://macosicons.com${path}`;
    const payload = this.getParsedPayload();
    let code = '';

    if (this.activeLang === 'curl') {
      const payloadString = JSON.stringify(payload, null, 2);
      code = `curl -X POST "${fullUrl}" \\
  -H "Content-Type: application/json" \\
  -d '${payloadString}'`;
    } else if (this.activeLang === 'js') {
      const payloadString = JSON.stringify(payload, null, 2);
      code = `fetch('${fullUrl}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(${payloadString})
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));`;
    } else if (this.activeLang === 'python') {
      const payloadString = JSON.stringify(payload, null, 4);
      code = `import json
import urllib.request

url = '${fullUrl}'
payload = ${payloadString}

data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(
    url,
    data=data,
    headers={'Content-Type': 'application/json'},
    method='POST'
)

with urllib.request.urlopen(req) as response:
    result = json.loads(response.read().decode('utf-8'))
    print(result)`;
    }

    if (this.elements.snippetOutput) {
      const codeElem = this.elements.snippetOutput.querySelector('code') || this.elements.snippetOutput;
      codeElem.textContent = code;
    }
  }

  async copySnippetToClipboard() {
    const codeElem = this.elements.snippetOutput.querySelector('code') || this.elements.snippetOutput;
    const textToCopy = codeElem.textContent;

    try {
      await navigator.clipboard.writeText(textToCopy);
      this.showCopyFeedback('Copied!');
    } catch (err) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.showCopyFeedback('Copied!');
    }
  }

  showCopyFeedback(text) {
    const btn = this.elements.btnCopySnippet;
    if (!btn) return;
    const textSpan = btn.querySelector('.copy-text') || btn;
    const originalText = textSpan.textContent;
    textSpan.textContent = text;
    btn.classList.add('copied');
    setTimeout(() => {
      textSpan.textContent = originalText;
      btn.classList.remove('copied');
    }, 2000);
  }

  async executeRequest() {
    if (!this.validateJSON()) return;

    const path = this.getEndpointPath();
    const proxyUrl = `/api/playground${path}`;
    const payload = this.getParsedPayload();

    const btn = this.elements.btnExecute;
    const originalBtnText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-sm"></span><span>Executing...</span>`;

    const t0 = performance.now();

    try {
      const res = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const latency = Math.round(performance.now() - t0);
      const status = res.status;
      const statusText = res.statusText || (status === 200 ? 'OK' : 'Error');

      const headersObj = {};
      for (const [k, v] of res.headers.entries()) {
        headersObj[k] = v;
      }

      let data;
      try {
        data = await res.json();
      } catch (e) {
        data = { response: 'Non-JSON response' };
      }

      this.renderResponse(status, statusText, latency, headersObj, data);
    } catch (err) {
      const latency = Math.round(performance.now() - t0);
      const mockData = this.getMockResponse(path, payload);
      this.renderResponse(200, 'OK (Mock Proxy)', latency, {
        'content-type': 'application/json; charset=utf-8',
        'x-playground-mode': 'fallback-mock'
      }, mockData);
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalBtnText;
    }
  }

  renderResponse(status, statusText, latency, headers, bodyData) {
    // Status Badge
    if (this.elements.responseStatus) {
      this.elements.responseStatus.textContent = `${status} ${statusText}`;
      if (status >= 200 && status < 300) {
        this.elements.responseStatus.className = 'pg-status-badge badge-success';
      } else {
        this.elements.responseStatus.className = 'pg-status-badge badge-error';
      }
    }

    // Latency
    if (this.elements.responseLatency) {
      this.elements.responseLatency.textContent = `${latency} ms`;
    }

    // Response Body
    if (this.elements.responseBody) {
      const codeElem = this.elements.responseBody.querySelector('code') || this.elements.responseBody;
      codeElem.textContent = JSON.stringify(bodyData, null, 2);
    }

    // Response Headers
    if (this.elements.responseHeaders) {
      const codeElem = this.elements.responseHeaders.querySelector('code') || this.elements.responseHeaders;
      const formattedHeaders = Object.entries(headers)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n') || '// No response headers captured';
      codeElem.textContent = formattedHeaders;
    }
  }

  getMockResponse(path, payload) {
    const cleanPath = path.replace('/v1/', '').replace('/v1/editor/', '').replace('/editor/', '').replace(/^\//, '');

    switch (cleanPath) {
      case 'search':
        return {
          success: true,
          query: payload.query || 'xcode',
          total: 24,
          page: 1,
          icons: [
            { id: 'icon_891', title: `${(payload.query || 'xcode').toUpperCase()} Pro Dark`, category: payload.category || 'developer-tools', downloads: 3420, author: 'macOS Studio' },
            { id: 'icon_892', title: `${(payload.query || 'xcode').toUpperCase()} Glassmorphism`, category: payload.category || 'developer-tools', downloads: 2190, author: 'macOS Studio' }
          ]
        };
      case 'mask':
        return {
          success: true,
          mask: 'squircle',
          radius: payload.squircle_radius || 0.2237,
          drop_shadow: payload.drop_shadow || { blur: 20, opacity: 0.35, offset_y: 15 },
          processed_image_url: 'https://macosicons.com/api/v1/editor/processed/mask_12345.png',
          message: 'Squircle mask transformation and drop shadow applied'
        };
      case 'generate':
        return {
          success: true,
          prompt: payload.prompt || 'Cyberpunk neon skull',
          style: payload.style || '3D Glassmorphism',
          resolution: payload.resolution || 1024,
          format: payload.format || 'png',
          image_url: 'https://macosicons.com/api/v1/editor/generated/synth_9841.png',
          generation_time_ms: 320
        };
      case 'convert':
        return {
          success: true,
          formats: {
            icns: 'https://macosicons.com/api/v1/editor/downloads/icon.icns',
            ico: 'https://macosicons.com/api/v1/editor/downloads/icon.ico',
            appiconset: 'https://macosicons.com/api/v1/editor/downloads/AppIcon.appiconset.zip',
            icon_bundle: 'https://macosicons.com/api/v1/editor/downloads/icon_bundle.tar.gz'
          },
          message: 'Multi-format asset conversion completed'
        };
      case 'removebg':
        return {
          success: true,
          tolerance: payload.tolerance || 15,
          processed_url: 'https://macosicons.com/api/v1/editor/processed/nobg_12345.png',
          transparent_pixels_pct: 34.8,
          message: 'Background removed with flood-fill tolerance'
        };
      case 'palette':
        return {
          success: true,
          dominant_color: '#8B5CF6',
          palette: [
            { hex: '#8B5CF6', percentage: 42.5 },
            { hex: '#06B6D4', percentage: 28.1 },
            { hex: '#1E1B4B', percentage: 15.4 },
            { hex: '#09090B', percentage: 14.0 }
          ],
          message: 'Extracted dominant colors and top palette'
        };
      case 'preview':
        return {
          success: true,
          scene: payload.scene || 'dock_strip',
          preview_render_url: 'https://macosicons.com/api/v1/editor/previews/dock_strip_render.png',
          dimensions: '1920x240'
        };
      case 'pack':
        return {
          success: true,
          package_id: `release_kit_${payload.app_name || 'StudioApp'}_v1.0.0`,
          download_url: `https://macosicons.com/api/v1/editor/packages/${payload.app_name || 'StudioApp'}_release_kit.zip`,
          files: [
            'AppIcon.icns',
            'icon.ico',
            'AppIcon.appiconset/Contents.json',
            'vector_master.svg',
            'preview_hero.png'
          ],
          message: `Generated complete release kit for ${payload.app_name || 'StudioApp'}`
        };
      default:
        return { success: true, message: 'Request executed successfully' };
    }
  }
}

// Instantiate API Playground globally
window.playgroundApp = new APIPlayground();

document.addEventListener('DOMContentLoaded', () => {
  window.playgroundApp.init();
});
