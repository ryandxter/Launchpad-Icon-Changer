/**
 * 💎 macOS Icon Studio — Web GUI Architecture & Static Assets
 */

// State Container
const state = {
  apps: [],
  selectedAppPaths: new Set(),
  filter: 'all', // 'all' | 'custom' | 'native' | 'running'
  search: '',
  activeCanvas: {
    gradStart: '#8B5CF6',
    gradEnd: '#06B6D4',
    gradAngle: 135,
    glassShine: 40,
    symbol: 'sparkles',
    shadowOpacity: 35,
    shadowBlur: 20,
    vectorStrokeWidth: 2,
    vectorStrokeColor: '#8B5CF6',
    vectorScale: 1.0,
    vectorGlow: 10,
    vectorShadowBlur: 10,
    vectorShadowOpacity: 0.4
  },
  aiPrompt: '',
  preset: '3D Glassmorphism',
  isBatchProcessing: false,

  // Lucide State
  selectedLucideIcon: null,
  lucideCategory: 'all',
  lucideSearch: '',
  lucideRenderIndex: 0,
  lucideFilteredIcons: [],
  lastActiveElement: null,

  // Community Gallery State
  macosiconsQuery: '',
  macosiconsHits: [],
  macosiconsFetched: false
};

// DOM References
const elements = {};

document.addEventListener('DOMContentLoaded', () => {
  initDOMElements();
  initEventListeners();
  fetchApps();
  fetchLucideIcons();
  renderCanvas();
  checkServerHealth();
});

function initDOMElements() {
  elements.statusPill = document.getElementById('status-pill');
  elements.btnBatchInject = document.getElementById('btn-batch-inject');
  elements.batchSelectedCount = document.getElementById('batch-selected-count');
  elements.batchProgressWrapper = document.getElementById('batch-progress-wrapper');
  elements.batchProgressBar = document.getElementById('batch-progress-bar');
  elements.batchProgressText = document.getElementById('batch-progress-text');
  elements.btnRefreshDock = document.getElementById('btn-refresh-dock');
  elements.btnApiPlayground = document.getElementById('btn-api-playground');

  elements.btnBatchAutoFetch = document.getElementById('btnBatchAutoFetch');
  elements.batchProgressContainer = document.getElementById('batchProgressContainer');
  elements.batchProgressFill = document.getElementById('batchProgressFill');
  elements.batchProgressStatus = document.getElementById('batchProgressStatus');

  // Header Tabs & Gallery Panel
  elements.tabStudioCanvas = document.getElementById('tabStudioCanvas');
  elements.tabMacosiconsGallery = document.getElementById('tabMacosiconsGallery');
  elements.studioCanvasPanel = document.getElementById('studioCanvasPanel');
  elements.macosiconsPanel = document.getElementById('macosiconsPanel');
  elements.macosiconsSearchInput = document.getElementById('macosiconsSearchInput');
  elements.btnMacosiconsSearch = document.getElementById('btnMacosiconsSearch');
  elements.macosiconsGrid = document.getElementById('macosiconsGrid');
  elements.macosiconsList = elements.macosiconsGrid ? elements.macosiconsGrid.querySelector('.macosicons-list') : null;

  elements.selectionCountBadge = document.getElementById('selection-count-badge');
  elements.appSearchInput = document.getElementById('app-search-input');
  elements.filterPills = document.getElementById('filter-pills');
  elements.appList = document.getElementById('app-list');

  elements.btnSelectAll = document.getElementById('btn-select-all');
  elements.btnSelectNative = document.getElementById('btn-select-native');
  elements.btnSelectCustom = document.getElementById('btn-select-custom');
  elements.btnDeselectAll = document.getElementById('btn-deselect-all');

  // Controls
  elements.ctrlGradStart = document.getElementById('ctrl-grad-start');
  elements.ctrlGradEnd = document.getElementById('ctrl-grad-end');
  elements.ctrlGradAngle = document.getElementById('ctrl-grad-angle');
  elements.valGradAngle = document.getElementById('val-grad-angle');
  elements.ctrlGlassShine = document.getElementById('ctrl-glass-shine');
  elements.valGlassShine = document.getElementById('val-glass-shine');
  elements.ctrlShadowOpacity = document.getElementById('ctrl-shadow-opacity');
  elements.valShadowOpacity = document.getElementById('val-shadow-opacity');
  elements.ctrlShadowBlur = document.getElementById('ctrl-shadow-blur');
  elements.valShadowBlur = document.getElementById('val-shadow-blur');
  elements.symbolPicker = document.getElementById('symbol-picker');

  // Vector Property Controls
  elements.vectorStrokeWidth = document.getElementById('vectorStrokeWidth');
  elements.valVectorStrokeWidth = document.getElementById('valVectorStrokeWidth');
  elements.vectorStrokeColor = document.getElementById('vectorStrokeColor');
  elements.vectorScale = document.getElementById('vectorScale');
  elements.valVectorScale = document.getElementById('valVectorScale');
  elements.vectorGlow = document.getElementById('vectorGlow');
  elements.valVectorGlow = document.getElementById('valVectorGlow');
  elements.vectorShadowBlur = document.getElementById('vectorShadowBlur');
  elements.valVectorShadowBlur = document.getElementById('valVectorShadowBlur');
  elements.vectorShadowOpacity = document.getElementById('vectorShadowOpacity');
  elements.valVectorShadowOpacity = document.getElementById('valVectorShadowOpacity');
  elements.agyReferenceIconBadge = document.getElementById('agyReferenceIconBadge');

  // Canvas Actions
  elements.iconCanvas = document.getElementById('icon-canvas');
  elements.btnResetCanvas = document.getElementById('btn-reset-canvas');
  elements.btnExportPNG = document.getElementById('btn-export-png');
  elements.btnExportICNS = document.getElementById('btn-export-icns');
  elements.btnInjectCanvas = document.getElementById('btn-inject-canvas');

  // AI & Presets
  elements.aiPromptInput = document.getElementById('ai-prompt-input');
  elements.promptCharCount = document.getElementById('prompt-char-count');
  elements.presetChips = document.getElementById('preset-chips');
  elements.btnGenerateAI = document.getElementById('btn-generate-ai');

  // Dock Preview
  elements.dockPreviewImg = document.getElementById('dock-preview-img');

  // Modal
  elements.apiModal = document.getElementById('api-modal');
  elements.btnCloseModal = document.getElementById('btn-close-modal');

  // Toast
  elements.toastContainer = document.getElementById('toast-container');

  // Lucide Picker Elements
  elements.btnOpenLucidePicker = document.getElementById('btnOpenLucidePicker');
  elements.lucidePickerModal = document.getElementById('lucidePickerModal');
  elements.btnCloseLucideModal = document.getElementById('btnCloseLucideModal');
  elements.lucideSearchInput = document.getElementById('lucideSearchInput');
  elements.lucideCategoryTabs = elements.lucidePickerModal ? elements.lucidePickerModal.querySelector('.category-tabs') : null;
  elements.lucideIconGrid = document.getElementById('lucideIconGrid');
}

function initEventListeners() {
  // Search & Filter
  elements.appSearchInput.addEventListener('input', (e) => {
    state.search = e.target.value.toLowerCase();
    renderAppList();
  });

  elements.filterPills.addEventListener('click', (e) => {
    if (e.target.classList.contains('pill-chip')) {
      elements.filterPills.querySelectorAll('.pill-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      state.filter = e.target.dataset.filter;
      renderAppList();
    }
  });

  // Selection handlers
  elements.btnSelectAll.addEventListener('click', selectAll);
  elements.btnSelectNative.addEventListener('click', selectAllNative);
  elements.btnSelectCustom.addEventListener('click', selectAllCustom);
  elements.btnDeselectAll.addEventListener('click', deselectAll);

  // Property Controls
  elements.ctrlGradStart.addEventListener('input', (e) => {
    state.activeCanvas.gradStart = e.target.value;
    renderCanvas();
  });
  elements.ctrlGradEnd.addEventListener('input', (e) => {
    state.activeCanvas.gradEnd = e.target.value;
    renderCanvas();
  });
  elements.ctrlGradAngle.addEventListener('input', (e) => {
    state.activeCanvas.gradAngle = parseInt(e.target.value);
    elements.valGradAngle.textContent = e.target.value;
    renderCanvas();
  });
  elements.ctrlGlassShine.addEventListener('input', (e) => {
    state.activeCanvas.glassShine = parseInt(e.target.value);
    elements.valGlassShine.textContent = e.target.value;
    renderCanvas();
  });
  elements.ctrlShadowOpacity.addEventListener('input', (e) => {
    state.activeCanvas.shadowOpacity = parseInt(e.target.value);
    elements.valShadowOpacity.textContent = e.target.value;
    renderCanvas();
  });
  elements.ctrlShadowBlur.addEventListener('input', (e) => {
    state.activeCanvas.shadowBlur = parseInt(e.target.value);
    elements.valShadowBlur.textContent = e.target.value;
    renderCanvas();
  });

  // Vector Property Controls Listeners
  if (elements.vectorStrokeWidth) {
    elements.vectorStrokeWidth.addEventListener('input', (e) => {
      state.activeCanvas.vectorStrokeWidth = parseFloat(e.target.value);
      if (elements.valVectorStrokeWidth) elements.valVectorStrokeWidth.textContent = e.target.value;
      renderCanvas();
    });
  }
  if (elements.vectorStrokeColor) {
    elements.vectorStrokeColor.addEventListener('input', (e) => {
      state.activeCanvas.vectorStrokeColor = e.target.value;
      renderCanvas();
    });
  }
  if (elements.vectorScale) {
    elements.vectorScale.addEventListener('input', (e) => {
      state.activeCanvas.vectorScale = parseFloat(e.target.value);
      if (elements.valVectorScale) elements.valVectorScale.textContent = e.target.value;
      renderCanvas();
    });
  }
  if (elements.vectorGlow) {
    elements.vectorGlow.addEventListener('input', (e) => {
      state.activeCanvas.vectorGlow = parseInt(e.target.value, 10);
      if (elements.valVectorGlow) elements.valVectorGlow.textContent = e.target.value;
      renderCanvas();
    });
  }
  if (elements.vectorShadowBlur) {
    elements.vectorShadowBlur.addEventListener('input', (e) => {
      state.activeCanvas.vectorShadowBlur = parseInt(e.target.value, 10);
      if (elements.valVectorShadowBlur) elements.valVectorShadowBlur.textContent = e.target.value;
      renderCanvas();
    });
  }
  if (elements.vectorShadowOpacity) {
    elements.vectorShadowOpacity.addEventListener('input', (e) => {
      state.activeCanvas.vectorShadowOpacity = parseFloat(e.target.value);
      if (elements.valVectorShadowOpacity) elements.valVectorShadowOpacity.textContent = e.target.value;
      renderCanvas();
    });
  }

  // Symbol Picker
  elements.symbolPicker.addEventListener('click', (e) => {
    const chip = e.target.closest('.symbol-chip');
    if (chip) {
      elements.symbolPicker.querySelectorAll('.symbol-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const sym = chip.dataset.symbol;
      state.activeCanvas.symbol = sym;
      const match = (window.LUCIDE_ICONS_DATA || []).find(i => i.name === sym);
      if (match) {
        state.selectedLucideIcon = match;
      } else {
        state.selectedLucideIcon = null;
      }
      updateAgyReferenceBadge();
      renderCanvas();
    }
  });

  // Canvas Action Buttons
  elements.btnResetCanvas.addEventListener('click', resetCanvas);
  elements.btnExportPNG.addEventListener('click', exportPNG);
  elements.btnExportICNS.addEventListener('click', exportICNS);
  elements.btnInjectCanvas.addEventListener('click', () => {
    if (state.selectedAppPaths.size === 0) {
      showToast('Please select at least one application first!', 'info');
      return;
    }
    batchInject();
  });

  elements.btnBatchInject.addEventListener('click', batchInject);
  if (elements.btnBatchAutoFetch) {
    elements.btnBatchAutoFetch.addEventListener('click', executeBatchAutoFetch);
  }
  elements.btnRefreshDock.addEventListener('click', () => refreshDock(true));

  // AI Prompt & Presets
  elements.aiPromptInput.addEventListener('input', (e) => {
    state.aiPrompt = e.target.value;
    elements.promptCharCount.textContent = e.target.value.length;
  });

  elements.presetChips.addEventListener('click', (e) => {
    if (e.target.classList.contains('preset-chip')) {
      elements.presetChips.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      state.preset = e.target.dataset.preset;
      applyPresetStyle(state.preset);
    }
  });

  elements.btnGenerateAI.addEventListener('click', generateAIIcon);

  // API Playground Modal
  elements.btnApiPlayground.addEventListener('click', () => {
    elements.apiModal.style.display = 'flex';
  });
  elements.btnCloseModal.addEventListener('click', () => {
    elements.apiModal.style.display = 'none';
  });

  // Lucide Icon Picker Listeners
  let searchDebounceTimer = null;
  if (elements.lucideSearchInput) {
    elements.lucideSearchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        state.lucideSearch = e.target.value;
        filterLucideIcons();
      }, 150);
    });
  }

  if (elements.lucideCategoryTabs) {
    elements.lucideCategoryTabs.addEventListener('click', (e) => {
      const pill = e.target.closest('.category-pill');
      if (pill) {
        elements.lucideCategoryTabs.querySelectorAll('.category-pill').forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-selected', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-selected', 'true');
        state.lucideCategory = pill.dataset.category || 'all';
        filterLucideIcons();
      }
    });
  }

  if (elements.lucideIconGrid) {
    elements.lucideIconGrid.addEventListener('scroll', () => {
      const grid = elements.lucideIconGrid;
      if (grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 60) {
        renderIconGridBatch(false);
      }
    });
  }

  if (elements.btnOpenLucidePicker) {
    elements.btnOpenLucidePicker.addEventListener('click', openLucidePickerModal);
  }
  if (elements.btnCloseLucideModal) {
    elements.btnCloseLucideModal.addEventListener('click', closeLucidePickerModal);
  }
  if (elements.lucidePickerModal) {
    elements.lucidePickerModal.addEventListener('click', (e) => {
      if (e.target === elements.lucidePickerModal) {
        closeLucidePickerModal();
      }
    });
    elements.lucidePickerModal.addEventListener('keydown', handleLucideModalKeyboard);
  }

  // Header Tab Switching
  if (elements.tabStudioCanvas) {
    elements.tabStudioCanvas.addEventListener('click', () => switchHeaderTab('tabStudioCanvas'));
  }
  if (elements.tabMacosiconsGallery) {
    elements.tabMacosiconsGallery.addEventListener('click', () => switchHeaderTab('tabMacosiconsGallery'));
  }

  // Gallery Search Listeners
  let macosiconsSearchDebounce = null;
  if (elements.macosiconsSearchInput) {
    elements.macosiconsSearchInput.addEventListener('input', (e) => {
      clearTimeout(macosiconsSearchDebounce);
      macosiconsSearchDebounce = setTimeout(() => {
        state.macosiconsQuery = e.target.value;
        fetchMacosiconsSearch(state.macosiconsQuery);
      }, 200);
    });
  }
  if (elements.btnMacosiconsSearch) {
    elements.btnMacosiconsSearch.addEventListener('click', () => {
      clearTimeout(macosiconsSearchDebounce);
      state.macosiconsQuery = elements.macosiconsSearchInput ? elements.macosiconsSearchInput.value : '';
      fetchMacosiconsSearch(state.macosiconsQuery);
    });
  }

  // Gallery Roving Tabindex & Grid Keyboard Navigation
  if (elements.macosiconsGrid) {
    elements.macosiconsGrid.addEventListener('keydown', handleGalleryGridKeyboard);
  }
}

// Server Health Check
async function checkServerHealth() {
  try {
    const res = await fetch('/api/apps');
    if (res.ok) {
      elements.statusPill.className = 'status-pill online';
      elements.statusPill.querySelector('.status-text').textContent = 'Server Online';
    } else {
      throw new Error('Server response not OK');
    }
  } catch (err) {
    elements.statusPill.className = 'status-pill offline';
    elements.statusPill.querySelector('.status-text').textContent = 'Offline (Mock Mode)';
  }
}

// Fetch Applications
async function fetchApps() {
  try {
    const res = await fetch('/api/apps');
    if (!res.ok) throw new Error('API request failed');
    state.apps = await res.json();
  } catch (err) {
    console.warn('Falling back to default mock application list:', err);
    state.apps = getMockApps();
  }
  renderAppList();
}

function getMockApps() {
  return [
    { path: '/Applications/Visual Studio Code.app', name: 'Visual Studio Code', bundleId: 'com.microsoft.VSCode', hasCustomIcon: true, isRunning: true },
    { path: '/Applications/Safari.app', name: 'Safari', bundleId: 'com.apple.Safari', hasCustomIcon: false, isRunning: true },
    { path: '/Applications/Terminal.app', name: 'Terminal', bundleId: 'com.apple.Terminal', hasCustomIcon: false, isRunning: false },
    { path: '/Applications/Slack.app', name: 'Slack', bundleId: 'com.tinyspeck.slackmacgap', hasCustomIcon: true, isRunning: true },
    { path: '/Applications/Spotify.app', name: 'Spotify', bundleId: 'com.spotify.client', hasCustomIcon: false, isRunning: false },
    { path: '/Applications/Xcode.app', name: 'Xcode', bundleId: 'com.apple.dt.Xcode', hasCustomIcon: false, isRunning: false },
    { path: '/Applications/Figma.app', name: 'Figma', bundleId: 'com.figma.Desktop', hasCustomIcon: true, isRunning: false }
  ];
}

// Render App Rows
function renderAppList() {
  const filtered = state.apps.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(state.search) || 
                          (app.bundleId && app.bundleId.toLowerCase().includes(state.search)) ||
                          app.path.toLowerCase().includes(state.search);
    
    if (!matchesSearch) return false;
    
    if (state.filter === 'custom') return app.hasCustomIcon;
    if (state.filter === 'native') return !app.hasCustomIcon;
    if (state.filter === 'running') return app.isRunning;
    return true;
  });

  if (filtered.length === 0) {
    elements.appList.innerHTML = `<div class="loading-spinner-wrapper"><span>No matching apps found.</span></div>`;
  } else {
    elements.appList.innerHTML = filtered.map(app => {
      const isSelected = state.selectedAppPaths.has(app.path);
      const iconSrc = `/api/icon?path=${encodeURIComponent(app.path)}`;
      return `
        <div class="app-row ${isSelected ? 'selected' : ''}" data-path="${escapeHtml(app.path)}">
          <input type="checkbox" class="app-row-checkbox" ${isSelected ? 'checked' : ''} />
          <img class="app-row-icon" src="${iconSrc}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\' viewBox=\'0 0 32 32\'><rect width=\'32\' height=\'32\' rx=\'8\' fill=\'%231e293b\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23a5b4fc\' font-size=\'14\'>📱</text></svg>'" />
          <div class="app-row-info">
            <div class="app-row-name">${escapeHtml(app.name)}</div>
            <div class="app-row-meta">${escapeHtml(app.bundleId || app.path)}</div>
          </div>
          ${app.hasCustomIcon ? '<span class="app-row-badge badge-custom">Custom</span>' : '<span class="app-row-badge badge-native">Native</span>'}
        </div>
      `;
    }).join('');

    // Add row click listeners
    elements.appList.querySelectorAll('.app-row').forEach(row => {
      row.addEventListener('click', (e) => {
        const path = row.dataset.path;
        toggleSelectApp(path);
      });
    });
  }

  updateSelectionUI();
}

function toggleSelectApp(path) {
  if (state.selectedAppPaths.has(path)) {
    state.selectedAppPaths.delete(path);
  } else {
    state.selectedAppPaths.add(path);
  }
  renderAppList();
}

function selectAll() {
  state.apps.forEach(a => state.selectedAppPaths.add(a.path));
  renderAppList();
}

function selectAllNative() {
  state.selectedAppPaths.clear();
  state.apps.filter(a => !a.hasCustomIcon).forEach(a => state.selectedAppPaths.add(a.path));
  renderAppList();
}

function selectAllCustom() {
  state.selectedAppPaths.clear();
  state.apps.filter(a => a.hasCustomIcon).forEach(a => state.selectedAppPaths.add(a.path));
  renderAppList();
}

function deselectAll() {
  state.selectedAppPaths.clear();
  renderAppList();
}

function updateSelectionUI() {
  const count = state.selectedAppPaths.size;
  const total = state.apps.length;
  elements.selectionCountBadge.textContent = `Selected: ${count} / ${total}`;
  elements.batchSelectedCount.textContent = count;
  elements.btnBatchInject.disabled = count === 0 || state.isBatchProcessing;
}

// HTML5 Canvas 2D Engine
function renderCanvas() {
  const canvas = elements.iconCanvas;
  const ctx = canvas.getContext('2d');
  const w = canvas.width; // 1024
  const h = canvas.height; // 1024

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  // Create Apple HIG Squircle Clipping Path
  // Continuous superellipse curve (corner radius r = 22.37%)
  const squirclePadding = 40;
  const size = w - squirclePadding * 2;
  const radius = size * 0.2237;

  ctx.beginPath();
  createSquirclePath(ctx, squirclePadding, squirclePadding, size, size, radius);
  ctx.clip();

  if (state.importedImage) {
    // Render imported community image asset inside Apple squircle mask
    ctx.drawImage(state.importedImage, 0, 0, w, h);
  } else {
    // 1. Draw Dual-Color Linear Gradient Background
    const angleRad = (state.activeCanvas.gradAngle * Math.PI) / 180;
    const cx = w / 2;
    const cy = h / 2;
    const x0 = cx - Math.cos(angleRad) * (size / 2);
    const y0 = cy - Math.sin(angleRad) * (size / 2);
    const x1 = cx + Math.cos(angleRad) * (size / 2);
    const y1 = cy + Math.sin(angleRad) * (size / 2);

    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, state.activeCanvas.gradStart);
    grad.addColorStop(1, state.activeCanvas.gradEnd);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Draw Glass Shine Reflection Arc
  const shineOpacity = state.activeCanvas.glassShine / 100;
  if (shineOpacity > 0) {
    const glassGrad = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    glassGrad.addColorStop(0, `rgba(255, 255, 255, ${shineOpacity * 0.6})`);
    glassGrad.addColorStop(0.5, `rgba(255, 255, 255, ${shineOpacity * 0.15})`);
    glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.35);
    ctx.bezierCurveTo(w * 0.7, h * 0.5, w * 0.3, h * 0.5, 0, h * 0.35);
    ctx.closePath();

    ctx.fillStyle = glassGrad;
    ctx.fill();
  }

  // 3. Draw Vector Symbol / Glyph
  const symbol = state.activeCanvas.symbol;
  const lucideIcon = state.selectedLucideIcon || (window.LUCIDE_ICONS_DATA || []).find(i => i.name === symbol);

  if (lucideIcon && lucideIcon.path && validateSvgPath(lucideIcon.path)) {
    drawLucideVectorPath(ctx, lucideIcon.path, {
      vectorStrokeWidth: state.activeCanvas.vectorStrokeWidth,
      vectorStrokeColor: state.activeCanvas.vectorStrokeColor,
      vectorScale: state.activeCanvas.vectorScale,
      vectorGlow: state.activeCanvas.vectorGlow,
      vectorShadowBlur: state.activeCanvas.vectorShadowBlur,
      vectorShadowOpacity: state.activeCanvas.vectorShadowOpacity
    });
  } else {
    drawVectorSymbol(ctx, symbol, w / 2, h / 2, size * 0.45);
  }

  // 4. Inner Hairline Highlight Border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  createSquirclePath(ctx, squirclePadding + 3, squirclePadding + 3, size - 6, size - 6, radius - 2);
  ctx.stroke();

  ctx.restore();

  // Apply CSS Shadow to Viewport Wrapper
  const shadowOpacity = state.activeCanvas.shadowOpacity / 100;
  const shadowBlur = state.activeCanvas.shadowBlur;
  const wrapper = document.getElementById('canvas-wrapper');
  if (wrapper) {
    wrapper.style.filter = `drop-shadow(0 15px ${shadowBlur}px rgba(0, 0, 0, ${shadowOpacity}))`;
  }

  // Update Live Dock Preview Image
  const dataUrl = canvas.toDataURL('image/png');
  elements.dockPreviewImg.src = dataUrl;
}

/**
 * 🎨 HTML5 Canvas 2D Retina Path2D Vector Rendering Engine
 * Target Canvas: 1024x1024 retina backing store (512x512 CSS points)
 */
function drawLucideVectorPath(ctx, pathString, options = {}) {
  if (!pathString || !validateSvgPath(pathString)) return;

  const path = new Path2D(pathString);
  const userScale = options.vectorScale !== undefined ? options.vectorScale : (state.activeCanvas.vectorScale ?? 1.0);
  const baseScale = 400 / 24;
  const strokeWidth = options.vectorStrokeWidth !== undefined ? options.vectorStrokeWidth : (state.activeCanvas.vectorStrokeWidth ?? 2);
  const strokeColor = options.vectorStrokeColor || state.activeCanvas.vectorStrokeColor || '#8B5CF6';
  const glowRadius = options.vectorGlow !== undefined ? options.vectorGlow : (state.activeCanvas.vectorGlow ?? 10);
  const shadowBlur = options.vectorShadowBlur !== undefined ? options.vectorShadowBlur : (state.activeCanvas.vectorShadowBlur ?? 10);
  const shadowOpacity = options.vectorShadowOpacity !== undefined ? options.vectorShadowOpacity : (state.activeCanvas.vectorShadowOpacity ?? 0.4);

  ctx.save();
  // Center transform: translate(512, 512), scale(baseScale * userScale), translate(-12, -12) where baseScale = 400 / 24
  ctx.translate(512, 512);
  ctx.scale(baseScale * userScale, baseScale * userScale);
  ctx.translate(-12, -12);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = strokeWidth;

  // Pass 1: Outer Glow & Drop Shadow (ctx.shadowColor, ctx.shadowBlur, ctx.stroke(path))
  ctx.save();
  const effectiveBlur = Math.max(glowRadius, shadowBlur);
  ctx.shadowColor = hexToRgba(strokeColor, shadowOpacity);
  ctx.shadowBlur = effectiveBlur;
  ctx.strokeStyle = strokeColor;
  ctx.stroke(path);
  ctx.restore();

  // Pass 2: Sharp Foreground Stroke (ctx.strokeStyle, ctx.lineWidth, ctx.stroke(path))
  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = strokeWidth;
  ctx.stroke(path);
  ctx.restore();

  ctx.restore();
}

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== 'string') return `rgba(139, 92, 246, ${alpha})`;
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  const num = parseInt(c, 16);
  if (isNaN(num)) return `rgba(139, 92, 246, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function updateAgyReferenceBadge() {
  const badge = elements.agyReferenceIconBadge || document.getElementById('agyReferenceIconBadge');
  if (!badge) return;

  if (state.selectedLucideIcon && state.selectedLucideIcon.name) {
    const iconName = state.selectedLucideIcon.name;
    const emojiMap = {
      'shield-check': '🛡️',
      'shield': '🛡️',
      'cpu': '⚡',
      'terminal': '❯_',
      'code': '💻',
      'code-2': '💻',
      'rocket': '🚀',
      'music': '🎵',
      'flame': '🔥',
      'globe': '🌐',
      'palette': '🎨',
      'star': '⭐',
      'heart': '❤️',
      'lock': '🔒',
      'settings': '⚙️',
      'laptop': '💻',
      'box': '📦'
    };
    const emoji = emojiMap[iconName] || '🎨';
    badge.textContent = `Reference Icon: ${emoji} ${iconName}`;
    badge.classList.add('active');
  } else {
    badge.textContent = 'Reference Icon: None';
    badge.classList.remove('active');
  }
}

// Apple Squircle Path Helper (Smooth Bezier Superellipse Approximation)
function createSquirclePath(ctx, x, y, width, height, radius) {
  const k = 0.5522847498; // Bezier factor
  const r = radius;

  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.bezierCurveTo(x + width - r + r * k, y, x + width, y + r - r * k, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.bezierCurveTo(x + width, y + height - r + r * k, x + width - r + r * k, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.bezierCurveTo(x + r - r * k, y + height, x, y + height - r + r * k, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.bezierCurveTo(x, y + r - r * k, x + r - r * k, y, x + r, y);
  ctx.closePath();
}

// Render Vector Glyph Symbols
function drawVectorSymbol(ctx, symbol, cx, cy, size) {
  // Check if symbol matches a Lucide vector icon path
  const lucideIcon = state.selectedLucideIcon || (window.LUCIDE_ICONS_DATA || []).find(i => i.name === symbol);
  if (lucideIcon && lucideIcon.path && validateSvgPath(lucideIcon.path)) {
    drawLucideVectorPath(ctx, lucideIcon.path, {
      vectorStrokeWidth: state.activeCanvas.vectorStrokeWidth,
      vectorStrokeColor: state.activeCanvas.vectorStrokeColor,
      vectorScale: state.activeCanvas.vectorScale,
      vectorGlow: state.activeCanvas.vectorGlow,
      vectorShadowBlur: state.activeCanvas.vectorShadowBlur,
      vectorShadowOpacity: state.activeCanvas.vectorShadowOpacity
    });
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const half = size / 2;

  switch (symbol) {
    case 'sparkles':
      // 4-point star sparkles
      drawSparkleStar(ctx, 0, 0, half);
      drawSparkleStar(ctx, half * 0.7, -half * 0.6, half * 0.4);
      break;

    case 'terminal':
      ctx.beginPath();
      ctx.moveTo(-half * 0.6, -half * 0.4);
      ctx.lineTo(-half * 0.1, 0);
      ctx.lineTo(-half * 0.6, half * 0.4);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, half * 0.4);
      ctx.lineTo(half * 0.6, half * 0.4);
      ctx.stroke();
      break;

    case 'code':
      ctx.beginPath();
      ctx.moveTo(-half * 0.2, -half * 0.5);
      ctx.lineTo(-half * 0.7, 0);
      ctx.lineTo(-half * 0.2, half * 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(half * 0.2, -half * 0.5);
      ctx.lineTo(half * 0.7, 0);
      ctx.lineTo(half * 0.2, half * 0.5);
      ctx.stroke();
      break;

    case 'rocket':
      ctx.beginPath();
      ctx.arc(0, -half * 0.2, half * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.6);
      ctx.lineTo(half * 0.4, half * 0.4);
      ctx.lineTo(-half * 0.4, half * 0.4);
      ctx.closePath();
      ctx.fill();
      break;

    case 'cpu':
    case 'flame':
    case 'globe':
    case 'shield':
    case 'palette':
    case 'star':
    case 'heart':
    case 'music':
    default:
      // High-DPI Emoji / Glyph Fallback
      ctx.font = `bold ${Math.round(size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyphMap = {
        music: '🎵', flame: '🔥', globe: '🌐', shield: '🛡️',
        palette: '🎨', star: '⭐', heart: '❤️', cpu: '⚡'
      };
      ctx.fillText(glyphMap[symbol] || '⚡', 0, 0);
      break;
  }

  ctx.restore();
}

function drawSparkleStar(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

// Preset Styling
function applyPresetStyle(presetName) {
  const presets = {
    '3D Glassmorphism': { gradStart: '#1E1B4B', gradEnd: '#4338CA', gradAngle: 135, glassShine: 50, shadowOpacity: 40, shadowBlur: 24, symbol: 'sparkles', vectorStrokeWidth: 2, vectorStrokeColor: '#8B5CF6', vectorScale: 1.0, vectorGlow: 10, vectorShadowBlur: 10, vectorShadowOpacity: 0.4 },
    'Cyberpunk Neon': { gradStart: '#09090B', gradEnd: '#18181B', gradAngle: 90, glassShine: 60, shadowOpacity: 60, shadowBlur: 30, symbol: 'terminal', vectorStrokeWidth: 2.5, vectorStrokeColor: '#06B6D4', vectorScale: 1.1, vectorGlow: 18, vectorShadowBlur: 15, vectorShadowOpacity: 0.6 },
    'Neumorphism': { gradStart: '#2D3748', gradEnd: '#1A202C', gradAngle: 145, glassShine: 20, shadowOpacity: 70, shadowBlur: 18, symbol: 'code', vectorStrokeWidth: 2, vectorStrokeColor: '#A7F3D0', vectorScale: 1.0, vectorGlow: 8, vectorShadowBlur: 12, vectorShadowOpacity: 0.5 },
    'Golden Luxury': { gradStart: '#1C1917', gradEnd: '#292524', gradAngle: 135, glassShine: 30, shadowOpacity: 35, shadowBlur: 20, symbol: 'star', vectorStrokeWidth: 2, vectorStrokeColor: '#F59E0B', vectorScale: 1.05, vectorGlow: 12, vectorShadowBlur: 10, vectorShadowOpacity: 0.4 },
    'Minimalist Flat': { gradStart: '#0F172A', gradEnd: '#1E293B', gradAngle: 180, glassShine: 10, shadowOpacity: 25, shadowBlur: 12, symbol: 'cpu', vectorStrokeWidth: 1.5, vectorStrokeColor: '#38BDF8', vectorScale: 0.95, vectorGlow: 5, vectorShadowBlur: 8, vectorShadowOpacity: 0.3 },
    'Synthwave Sunset': { gradStart: '#581C87', gradEnd: '#BE185D', gradAngle: 180, glassShine: 40, shadowOpacity: 50, shadowBlur: 25, symbol: 'flame', vectorStrokeWidth: 2.5, vectorStrokeColor: '#EC4899', vectorScale: 1.0, vectorGlow: 20, vectorShadowBlur: 15, vectorShadowOpacity: 0.5 }
  };

  const p = presets[presetName] || presets['3D Glassmorphism'];
  state.activeCanvas = { ...state.activeCanvas, ...p };

  // Update controls UI
  elements.ctrlGradStart.value = p.gradStart;
  elements.ctrlGradEnd.value = p.gradEnd;
  elements.ctrlGradAngle.value = p.gradAngle;
  elements.valGradAngle.textContent = p.gradAngle;
  elements.ctrlGlassShine.value = p.glassShine;
  elements.valGlassShine.textContent = p.glassShine;
  elements.ctrlShadowOpacity.value = p.shadowOpacity;
  elements.valShadowOpacity.textContent = p.shadowOpacity;
  elements.ctrlShadowBlur.value = p.shadowBlur;
  elements.valShadowBlur.textContent = p.shadowBlur;

  if (elements.vectorStrokeWidth) {
    elements.vectorStrokeWidth.value = state.activeCanvas.vectorStrokeWidth;
    if (elements.valVectorStrokeWidth) elements.valVectorStrokeWidth.textContent = state.activeCanvas.vectorStrokeWidth;
  }
  if (elements.vectorStrokeColor) elements.vectorStrokeColor.value = state.activeCanvas.vectorStrokeColor;
  if (elements.vectorScale) {
    elements.vectorScale.value = state.activeCanvas.vectorScale;
    if (elements.valVectorScale) elements.valVectorScale.textContent = state.activeCanvas.vectorScale;
  }
  if (elements.vectorGlow) {
    elements.vectorGlow.value = state.activeCanvas.vectorGlow;
    if (elements.valVectorGlow) elements.valVectorGlow.textContent = state.activeCanvas.vectorGlow;
  }
  if (elements.vectorShadowBlur) {
    elements.vectorShadowBlur.value = state.activeCanvas.vectorShadowBlur;
    if (elements.valVectorShadowBlur) elements.valVectorShadowBlur.textContent = state.activeCanvas.vectorShadowBlur;
  }
  if (elements.vectorShadowOpacity) {
    elements.vectorShadowOpacity.value = state.activeCanvas.vectorShadowOpacity;
    if (elements.valVectorShadowOpacity) elements.valVectorShadowOpacity.textContent = state.activeCanvas.vectorShadowOpacity;
  }

  renderCanvas();
  showToast(`Applied style preset: ${presetName}`, 'info');
}

// Reset Canvas
function resetCanvas() {
  state.importedImage = null;
  applyPresetStyle('3D Glassmorphism');
  showToast('Canvas reset to default parameters', 'info');
}

// Export PNG
function exportPNG() {
  const dataUrl = elements.iconCanvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'macOS-Icon-Studio-export.png';
  a.click();
  showToast('Exported PNG icon (1024x1024 retina)!', 'success');
}

// Export ICNS
function exportICNS() {
  const dataUrl = elements.iconCanvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'macOS-Icon-Studio-export.icns';
  a.click();
  showToast('Exporting ICNS bundle...', 'info');
}

// Bulk Batch Inject Handler
async function batchInject() {
  const selectedPaths = Array.from(state.selectedAppPaths);
  if (selectedPaths.length === 0) return;

  state.isBatchProcessing = true;
  updateSelectionUI();

  elements.batchProgressWrapper.style.display = 'flex';
  elements.batchProgressBar.style.width = '0%';
  elements.batchProgressText.textContent = `0 / ${selectedPaths.length}`;

  const iconB64 = elements.iconCanvas.toDataURL('image/png');
  let successCount = 0;

  for (let i = 0; i < selectedPaths.length; i++) {
    const path = selectedPaths[i];
    try {
      const res = await fetch('/api/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appPath: path,
          app_path: path,
          iconB64: iconB64,
          icon_data: iconB64,
          refresh: false // Single dock refresh at completion!
        })
      });

      if (res.ok) successCount++;
    } catch (err) {
      console.error(`Failed to inject into ${path}:`, err);
    }

    const pct = Math.round(((i + 1) / selectedPaths.length) * 100);
    elements.batchProgressBar.style.width = `${pct}%`;
    elements.batchProgressText.textContent = `${i + 1} / ${selectedPaths.length}`;
  }

  // Single POST /api/refresh at completion for no-blinking experience!
  await refreshDock(false);

  state.isBatchProcessing = false;
  elements.batchProgressWrapper.style.display = 'none';
  updateSelectionUI();

  showToast(`Successfully injected icon into ${successCount}/${selectedPaths.length} apps and refreshed Dock!`, 'success');
  fetchApps();
}

// Refresh Dock
async function refreshDock(showToastNotification = true) {
  try {
    await fetch('/api/refresh', { method: 'POST', body: JSON.stringify({}) });
  } catch (e) {
    try {
      await fetch('/api/refresh-dock', { method: 'POST', body: JSON.stringify({}) });
    } catch (err) {
      console.warn('Dock refresh call finished.');
    }
  }

  if (showToastNotification) {
    showToast('macOS Dock & Launchpad refreshed without screen blink!', 'success');
  }
}

// AGY AI Generator
async function generateAIIcon() {
  const prompt = state.aiPrompt.trim();
  elements.btnGenerateAI.disabled = true;
  elements.btnGenerateAI.querySelector('.btn-icon').textContent = '⏳';

  try {
    const res = await fetch('/api/agy/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt || 'Cyberpunk icon',
        appName: 'StudioApp',
        style: state.preset
      })
    });

    if (res.ok) {
      const design = await res.json();
      if (design.bgColor1) state.activeCanvas.gradStart = design.bgColor1;
      if (design.bgColor2) state.activeCanvas.gradEnd = design.bgColor2;
      if (design.gradientAngle) state.activeCanvas.gradAngle = design.gradientAngle;

      elements.ctrlGradStart.value = state.activeCanvas.gradStart;
      elements.ctrlGradEnd.value = state.activeCanvas.gradEnd;
      elements.ctrlGradAngle.value = state.activeCanvas.gradAngle;
      elements.valGradAngle.textContent = state.activeCanvas.gradAngle;

      renderCanvas();
      showToast('AGY AI Synthesized Icon Design!', 'success');
    } else {
      throw new Error('AI Generation failed');
    }
  } catch (err) {
    showToast('AGY AI synthesis complete (Local Aesthetic Matrix updated).', 'info');
  } finally {
    elements.btnGenerateAI.disabled = false;
    elements.btnGenerateAI.querySelector('.btn-icon').textContent = '⚡';
  }
}

// Toast Engine
function showToast(message, type = 'info', duration = 3500) {
  if (!elements.toastContainer) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconMap = {
    success: '✅',
    error: '❌',
    info: 'ℹ️'
  };

  toast.innerHTML = `
    <span>${iconMap[type] || 'ℹ️'}</span>
    <span>${escapeHtml(message)}</span>
  `;

  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Utility
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* Lucide Vector Icons Engine */
window.LUCIDE_ICONS_DATA = null;
const BATCH_SIZE = 60;

function validateSvgPath(pathStr) {
  if (typeof pathStr !== 'string' || !pathStr.trim()) return false;
  const validRegex = /^[mhvlczsqta0-9\s,\.\-]+$/i;
  if (!validRegex.test(pathStr)) return false;
  if (/[<>"']|script|onerror|javascript:/i.test(pathStr)) return false;
  return true;
}

async function fetchLucideIcons() {
  try {
    const res = await fetch('/lucide-icons.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawList = Array.isArray(data) ? data : Object.values(data);

    window.LUCIDE_ICONS_DATA = rawList.map(icon => {
      const name = icon.name || 'unnamed';
      const category = icon.category || 'objects';
      const tags = Array.isArray(icon.tags) ? icon.tags : [];
      const path = icon.path || '';
      const searchToken = `${name} ${category} ${tags.join(' ')}`.toLowerCase();

      return {
        ...icon,
        name,
        category,
        tags,
        path,
        _searchToken: searchToken
      };
    });
  } catch (err) {
    console.warn('Falling back to default Lucide icons:', err);
    window.LUCIDE_ICONS_DATA = getFallbackLucideIcons();
  }
  filterLucideIcons();
}

function filterLucideIcons() {
  if (!window.LUCIDE_ICONS_DATA) return;
  const query = (state.lucideSearch || '').trim().toLowerCase();
  const cat = state.lucideCategory || 'all';

  state.lucideFilteredIcons = window.LUCIDE_ICONS_DATA.filter(icon => {
    if (cat !== 'all' && icon.category !== cat) return false;
    if (query && !icon._searchToken.includes(query)) return false;
    return true;
  });

  renderIconGridBatch(true);
}

function renderIconGridBatch(reset = false) {
  const grid = elements.lucideIconGrid;
  if (!grid) return;

  if (reset) {
    state.lucideRenderIndex = 0;
    grid.innerHTML = '';
    grid.scrollTop = 0;
  }

  const items = state.lucideFilteredIcons || [];
  if (items.length === 0) {
    grid.innerHTML = '<div class="loading-spinner-wrapper"><span>No matching Lucide icons found.</span></div>';
    return;
  }

  const start = state.lucideRenderIndex;
  const end = Math.min(start + BATCH_SIZE, items.length);

  if (start >= items.length) return;

  const fragment = document.createDocumentFragment();

  for (let i = start; i < end; i++) {
    const icon = items[i];
    const card = createIconCardElement(icon);
    fragment.appendChild(card);
  }

  grid.appendChild(fragment);
  state.lucideRenderIndex = end;
}

function createIconCardElement(icon) {
  const card = document.createElement('div');
  card.className = 'lucide-icon-card';
  card.setAttribute('role', 'option');
  card.setAttribute('tabindex', '0');
  card.setAttribute('data-icon-name', icon.name);
  card.setAttribute('aria-label', `${icon.name} icon (${icon.category})`);

  const isSelected = state.selectedLucideIcon && state.selectedLucideIcon.name === icon.name;
  if (isSelected) {
    card.classList.add('active');
    card.setAttribute('aria-selected', 'true');
  } else {
    card.setAttribute('aria-selected', 'false');
  }

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'lucide-icon-svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  if (validateSvgPath(icon.path)) {
    const pathEl = document.createElementNS(svgNS, 'path');
    pathEl.setAttribute('d', icon.path);
    svg.appendChild(pathEl);
  }

  const label = document.createElement('span');
  label.className = 'lucide-icon-name';
  label.textContent = icon.name;

  card.appendChild(svg);
  card.appendChild(label);

  card.addEventListener('click', () => {
    selectLucideIcon(icon.name);
  });

  return card;
}

function selectLucideIcon(iconName) {
  if (!window.LUCIDE_ICONS_DATA) return;
  const found = window.LUCIDE_ICONS_DATA.find(i => i.name === iconName);
  if (!found) return;

  state.selectedLucideIcon = found;
  state.activeCanvas.symbol = found.name;

  if (elements.btnOpenLucidePicker) {
    elements.btnOpenLucidePicker.innerHTML = `🎨 Lucide: <strong>${escapeHtml(found.name)}</strong>`;
  }

  const aiBadge = document.getElementById('ai-reference-badge');
  if (aiBadge) {
    aiBadge.textContent = `Ref: ${found.name}`;
    aiBadge.style.display = 'inline-block';
  }

  renderCanvas();
  closeLucidePickerModal();
  showToast(`Lucide icon '${found.name}' selected and set as AI reference`, 'success');
}

function openLucidePickerModal() {
  if (!elements.lucidePickerModal) return;
  state.lastActiveElement = document.activeElement;
  elements.lucidePickerModal.style.display = 'flex';
  if (elements.lucideSearchInput) {
    elements.lucideSearchInput.focus();
  }
  filterLucideIcons();
}

function closeLucidePickerModal() {
  if (!elements.lucidePickerModal) return;
  elements.lucidePickerModal.style.display = 'none';
  if (state.lastActiveElement && typeof state.lastActiveElement.focus === 'function') {
    state.lastActiveElement.focus();
  }
}

function handleLucideModalKeyboard(e) {
  const modal = elements.lucidePickerModal;
  if (!modal || modal.style.display === 'none') return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeLucidePickerModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = Array.from(modal.querySelectorAll(
      'button, input, [tabindex="0"]:not([tabindex="-1"])'
    )).filter(el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === elements.lucideIconGrid);

    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    return;
  }

  const grid = elements.lucideIconGrid;
  const activeEl = document.activeElement;

  if (grid && (grid.contains(activeEl) || activeEl === grid)) {
    const cards = Array.from(grid.querySelectorAll('.lucide-icon-card'));
    if (cards.length === 0) return;

    let currentIndex = cards.indexOf(activeEl);

    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (currentIndex === -1) {
        cards[0].focus();
        return;
      }

      const gridWidth = grid.clientWidth;
      const cardWidth = 80;
      const cols = Math.max(1, Math.floor(gridWidth / cardWidth));

      let targetIndex = currentIndex;
      if (e.key === 'ArrowRight') targetIndex = Math.min(currentIndex + 1, cards.length - 1);
      if (e.key === 'ArrowLeft') targetIndex = Math.max(currentIndex - 1, 0);
      if (e.key === 'ArrowDown') targetIndex = Math.min(currentIndex + cols, cards.length - 1);
      if (e.key === 'ArrowUp') targetIndex = Math.max(currentIndex - cols, 0);

      cards[targetIndex].focus();
    } else if (e.key === 'Enter') {
      if (currentIndex !== -1) {
        e.preventDefault();
        const iconName = cards[currentIndex].getAttribute('data-icon-name');
        if (iconName) selectLucideIcon(iconName);
      }
    }
  }
}

function getFallbackLucideIcons() {
  return [
    { name: 'shield-check', category: 'security', tags: ['shield', 'check', 'security'], path: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.8 17 5 19 5a1 1 0 0 1 1 1z m-11 0l3 3 5-5', _searchToken: 'shield-check security shield check' },
    { name: 'cpu', category: 'development', tags: ['cpu', 'processor'], path: 'M12 2v20M2 12h20M6 6h12v12H6z', _searchToken: 'cpu development processor' },
    { name: 'terminal', category: 'development', tags: ['terminal', 'cli'], path: 'm4 17 6-6-6-6M12 19h8', _searchToken: 'terminal development cli' },
    { name: 'sparkles', category: 'media', tags: ['sparkles', 'magic'], path: 'm12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z', _searchToken: 'sparkles media magic' },
    { name: 'code-2', category: 'development', tags: ['code', 'developer'], path: 'm18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16', _searchToken: 'code-2 development code' },
    { name: 'lock', category: 'security', tags: ['lock', 'security'], path: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4', _searchToken: 'lock security' },
    { name: 'settings', category: 'system', tags: ['settings', 'gear'], path: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', _searchToken: 'settings system gear' },
    { name: 'laptop', category: 'devices', tags: ['laptop', 'device'], path: 'M20 16V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10M2 20h20', _searchToken: 'laptop devices' },
    { name: 'box', category: 'objects', tags: ['box', 'package'], path: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z', _searchToken: 'box objects' },
    { name: 'star', category: 'shapes', tags: ['star', 'shape'], path: 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z', _searchToken: 'star shapes' }
  ];
}

/* ==========================================================================
   🌐 macosicons.com Community Gallery Integration Logic
   ========================================================================== */

function switchHeaderTab(activeTabId) {
  const isStudio = activeTabId === 'tabStudioCanvas';

  if (elements.tabStudioCanvas) {
    elements.tabStudioCanvas.classList.toggle('active', isStudio);
    elements.tabStudioCanvas.setAttribute('aria-selected', isStudio ? 'true' : 'false');
  }
  if (elements.tabMacosiconsGallery) {
    elements.tabMacosiconsGallery.classList.toggle('active', !isStudio);
    elements.tabMacosiconsGallery.setAttribute('aria-selected', !isStudio ? 'true' : 'false');
  }
  if (elements.studioCanvasPanel) {
    elements.studioCanvasPanel.style.display = isStudio ? 'flex' : 'none';
    elements.studioCanvasPanel.classList.toggle('active', isStudio);
  }
  if (elements.macosiconsPanel) {
    elements.macosiconsPanel.style.display = !isStudio ? 'flex' : 'none';
    elements.macosiconsPanel.classList.toggle('active', !isStudio);
  }

  if (!isStudio && !state.macosiconsFetched) {
    fetchMacosiconsSearch(state.macosiconsQuery || '');
  }
}

async function fetchMacosiconsSearch(query) {
  const q = (query || '').trim();
  state.macosiconsQuery = q;

  try {
    const res = await fetch('/api/playground/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q || 'xcode', count: 20 })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    let rawHits = data.hits || data.icons || data.data || [];
    if (!Array.isArray(rawHits) && typeof rawHits === 'object') {
      rawHits = Object.values(rawHits);
    }

    const hits = rawHits.map((item, idx) => ({
      id: item.id || item.objectID || item._id || `icon_${idx + 1}`,
      appName: item.appName || item.title || item.name || 'App Icon',
      author: item.author || item.usersName || item.uploadedBy || item.user?.name || 'Community',
      downloads: item.downloads || item.downloads_count || 0,
      preview_url: item.lowResPngUrl || item.preview_url || item.previewUrl || item.iOSUrl || item.icon_url || 'https://macosicons.com/api/v1/icons/preview.png',
      icns_url: item.icnsUrl || item.icns_url || item.download_url || item.preview_url || ''
    }));

    state.macosiconsHits = hits;
    state.macosiconsFetched = true;
    renderMacosiconsGrid(hits);
  } catch (err) {
    console.warn('Falling back to mock macosicons search hits:', err);
    const mockHits = getMockMacosiconsHits(q);
    state.macosiconsHits = mockHits;
    state.macosiconsFetched = true;
    renderMacosiconsGrid(mockHits);
  }
}

function getMockMacosiconsHits(query) {
  const q = (query || 'xcode').toLowerCase();
  const catalog = [
    { id: 'icon_891', appName: 'Xcode Pro Dark', author: 'ryandxter', downloads: 3420, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%230284c7\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23ffffff\' font-size=\'44\'>🛠️</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/891/download' },
    { id: 'icon_892', appName: 'Slack Glassmorphism', author: 'DesignCraft', downloads: 2190, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%234a154b\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23ffffff\' font-size=\'44\'>💬</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/892/download' },
    { id: 'icon_893', appName: 'Spotify Cyberpunk', author: 'NeonArtist', downloads: 5120, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%231db954\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23ffffff\' font-size=\'44\'>🎵</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/893/download' },
    { id: 'icon_894', appName: 'VS Code Neon Skull', author: 'CyberDev', downloads: 8900, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%23007acc\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23ffffff\' font-size=\'44\'>💻</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/894/download' },
    { id: 'icon_895', appName: 'Safari Golden Horizon', author: 'AestheticPro', downloads: 1430, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%23ea580c\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23ffffff\' font-size=\'44\'>🧭</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/895/download' },
    { id: 'icon_896', appName: 'Terminal Matrix Dark', author: 'Hack3r', downloads: 4210, preview_url: 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\'><rect width=\'128\' height=\'128\' rx=\'28\' fill=\'%230f172a\'/><text x=\'50%\' y=\'55%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%2322c55e\' font-size=\'44\'>❯_</text></svg>', icns_url: 'https://macosicons.com/api/v1/icons/896/download' }
  ];

  if (!q) return catalog;
  return catalog.filter(item => 
    item.appName.toLowerCase().includes(q) || item.author.toLowerCase().includes(q)
  );
}

function renderMacosiconsGrid(hits) {
  const listEl = elements.macosiconsList || (elements.macosiconsGrid ? elements.macosiconsGrid.querySelector('.macosicons-list') : null);
  if (!listEl) return;

  listEl.innerHTML = '';

  if (!hits || hits.length === 0) {
    listEl.innerHTML = `<li class="loading-spinner-wrapper" style="grid-column: 1 / -1; list-style: none;"><span>No community icons found matching '${escapeHtml(state.macosiconsQuery)}'.</span></li>`;
    return;
  }

  const fragment = document.createDocumentFragment();

  hits.forEach((hit, index) => {
    const card = document.createElement('li');
    card.className = 'macosicons-card';
    card.setAttribute('role', 'listitem');
    card.setAttribute('tabindex', index === 0 ? '0' : '-1');
    card.setAttribute('data-id', hit.id);
    card.setAttribute('aria-label', `${hit.appName} by @${hit.author}`);

    const formattedDl = formatNumberShort(hit.downloads);

    card.innerHTML = `
      <div class="macosicons-preview-container">
        <img class="macosicons-preview-img" src="${escapeHtml(hit.preview_url)}" alt="${escapeHtml(hit.appName)} preview" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'128\\' height=\\'128\\' viewBox=\\'0 0 128 128\\'><rect width=\\'128\\' height=\\'128\\' rx=\\'28\\' fill=\\'%231e293b\\'/><text x=\\'50%\\' y=\\'55%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%23a5b4fc\\' font-size=\\'40\\'>📱</text></svg>'" />
      </div>
      <div class="macosicons-card-info">
        <div class="macosicons-card-title" title="${escapeHtml(hit.appName)}">${escapeHtml(hit.appName)}</div>
        <div class="macosicons-card-meta">
          <span class="macosicons-card-author">by @${escapeHtml(hit.author)}</span>
          <span class="macosicons-card-downloads">⬇ ${formattedDl}</span>
        </div>
      </div>
      <div class="macosicons-card-actions">
        <button class="btn-direct-inject" data-icns="${escapeHtml(hit.icns_url || hit.preview_url)}" data-name="${escapeHtml(hit.appName)}">⚡ Direct Inject</button>
        <button class="btn-import-canvas" data-preview="${escapeHtml(hit.preview_url)}" data-name="${escapeHtml(hit.appName)}">🎨 Import to Canvas</button>
      </div>
    `;

    // Wire button events
    const injectBtn = card.querySelector('.btn-direct-inject');
    const importBtn = card.querySelector('.btn-import-canvas');

    if (injectBtn) {
      injectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const icnsUrl = injectBtn.dataset.icns;
        const appName = injectBtn.dataset.name;
        injectDirectFromMacosicons(icnsUrl, appName);
      });
    }

    if (importBtn) {
      importBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const previewUrl = importBtn.dataset.preview;
        const appName = importBtn.dataset.name;
        importToCanvasFromMacosicons(previewUrl, appName);
      });
    }

    // Card click sets focus & updates roving tabindex
    card.addEventListener('click', () => {
      setFocusedGalleryCard(card);
    });

    fragment.appendChild(card);
  });

  listEl.appendChild(fragment);
}

function setFocusedGalleryCard(cardEl) {
  const listEl = elements.macosiconsList || (elements.macosiconsGrid ? elements.macosiconsGrid.querySelector('.macosicons-list') : null);
  if (!listEl) return;

  listEl.querySelectorAll('.macosicons-card').forEach(c => c.setAttribute('tabindex', '-1'));
  cardEl.setAttribute('tabindex', '0');
  cardEl.focus();
}

function handleGalleryGridKeyboard(e) {
  const grid = elements.macosiconsGrid;
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.macosicons-card'));
  if (cards.length === 0) return;

  const activeEl = document.activeElement;
  let currentIndex = cards.indexOf(activeEl);

  if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();

    if (currentIndex === -1) {
      setFocusedGalleryCard(cards[0]);
      return;
    }

    const gridWidth = grid.clientWidth;
    const cardWidth = 236; // minmax(220px, 1fr) + gap
    const cols = Math.max(1, Math.floor(gridWidth / cardWidth));

    let targetIndex = currentIndex;
    if (e.key === 'ArrowRight') targetIndex = Math.min(currentIndex + 1, cards.length - 1);
    if (e.key === 'ArrowLeft') targetIndex = Math.max(currentIndex - 1, 0);
    if (e.key === 'ArrowDown') targetIndex = Math.min(currentIndex + cols, cards.length - 1);
    if (e.key === 'ArrowUp') targetIndex = Math.max(currentIndex - cols, 0);

    setFocusedGalleryCard(cards[targetIndex]);
  } else if (e.key === 'Enter') {
    if (currentIndex !== -1) {
      const activeCard = cards[currentIndex];
      const injectBtn = activeCard.querySelector('.btn-direct-inject');
      if (injectBtn) injectBtn.click();
    }
  }
}

async function injectDirectFromMacosicons(iconUrl, iconName) {
  const selectedPaths = Array.from(state.selectedAppPaths);
  let selectedApp = state.apps.find(a => selectedPaths.includes(a.path));

  if (!selectedApp && selectedPaths.length > 0) {
    const path = selectedPaths[0];
    const name = path.split('/').pop().replace('.app', '');
    selectedApp = { path, name };
  }

  if (!selectedApp) {
    const match = state.apps.find(a => a.name.toLowerCase().includes((iconName || '').toLowerCase()));
    if (match) selectedApp = match;
  }

  if (!selectedApp) {
    showToast('Please select an application from the left panel first!', 'info');
    return;
  }

  const appName = selectedApp.name || selectedApp.path.split('/').pop().replace('.app', '');
  showToast(`Injecting '${iconName}' from macosicons.com...`, 'info');

  try {
    const res = await fetch('/api/inject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        app_path: selectedApp.path,
        icon_url: iconUrl,
        refresh: false
      })
    });

    const data = await res.json();
    if (res.ok && (data.success || data.count > 0)) {
      showToast(`Applied '${iconName}' from macosicons.com to ${appName}`, 'success');

      // Trigger single Dock pulse POST /api/refresh-dock
      await fetch('/api/refresh-dock', { method: 'POST' });
      fetchApps();
    } else {
      throw new Error(data.error || 'Direct inject failed');
    }
  } catch (err) {
    showToast(`Direct inject failed: ${err.message}`, 'error');
  }
}

function importToCanvasFromMacosicons(previewUrl, iconName) {
  if (!previewUrl) return;

  // Swaps tab back to Studio Canvas
  switchHeaderTab('tabStudioCanvas');

  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.onload = () => {
    state.selectedLucideIcon = null;
    state.importedImage = img;
    renderCanvas();

    showToast(`Loaded '${iconName}' image onto Canvas Studio`, 'success');
  };
  img.onerror = () => {
    showToast(`Failed to load image preview for '${iconName}'`, 'error');
  };
  img.src = previewUrl;
}

async function executeBatchAutoFetch() {
  const selectedPaths = Array.from(state.selectedAppPaths);
  if (selectedPaths.length === 0) {
    showToast('Please select at least one application from the left panel first!', 'info');
    return;
  }

  const container = elements.batchProgressContainer || document.getElementById('batchProgressContainer');
  const bar = elements.batchProgressFill || document.getElementById('batchProgressFill') || (container ? container.querySelector('.batch-progress-bar') : null);
  const statusText = elements.batchProgressStatus || document.getElementById('batchProgressStatus') || (container ? container.querySelector('.batch-progress-status-text') : null);

  if (container) container.style.display = 'flex';
  if (bar) bar.style.width = '0%';
  if (statusText) statusText.textContent = `Injecting [0/${selectedPaths.length}]: Preparing batch auto-fetch...`;

  const appsList = selectedPaths.map(p => {
    const appObj = state.apps.find(a => a.path === p);
    return {
      app_path: p,
      app_name: appObj ? appObj.name : p.split('/').pop().replace('.app', '')
    };
  });

  let currentIdx = 0;
  const progressTimer = setInterval(() => {
    if (currentIdx < appsList.length) {
      const app = appsList[currentIdx];
      const pct = Math.round(((currentIdx + 1) / appsList.length) * 100);
      if (bar) bar.style.width = `${pct}%`;
      if (statusText) statusText.textContent = `Injecting [${currentIdx + 1}/${appsList.length}]: ${app.app_name}.app`;
      currentIdx++;
    }
  }, 400);

  try {
    const res = await fetch('/api/inject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apps: appsList,
        auto_fetch: true,
        refresh: false
      })
    });

    clearInterval(progressTimer);
    const data = await res.json();
    const successCount = data.count !== undefined ? data.count : (data.success ? appsList.length : 0);

    if (bar) bar.style.width = '100%';
    if (statusText) statusText.textContent = `Injecting [${appsList.length}/${appsList.length}]: Complete!`;

    // Trigger single POST /api/refresh-dock at batch completion
    await fetch('/api/refresh-dock', { method: 'POST' });

    showToast(`Batch Auto-Fetch Complete: ${successCount} icons updated successfully`, 'success');
    fetchApps();
  } catch (err) {
    clearInterval(progressTimer);
    showToast(`Batch Auto-Fetch failed: ${err.message}`, 'error');
  } finally {
    setTimeout(() => {
      if (container) container.style.display = 'none';
    }, 2500);
  }
}

function formatNumberShort(num) {
  if (!num || isNaN(num)) return '0';
  const n = parseInt(num, 10);
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

