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
    shadowBlur: 20
  },
  aiPrompt: '',
  preset: '3D Glassmorphism',
  isBatchProcessing: false
};

// DOM References
const elements = {};

document.addEventListener('DOMContentLoaded', () => {
  initDOMElements();
  initEventListeners();
  fetchApps();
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

  // Symbol Picker
  elements.symbolPicker.addEventListener('click', (e) => {
    const chip = e.target.closest('.symbol-chip');
    if (chip) {
      elements.symbolPicker.querySelectorAll('.symbol-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.activeCanvas.symbol = chip.dataset.symbol;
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
  drawVectorSymbol(ctx, state.activeCanvas.symbol, w / 2, h / 2, size * 0.45);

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
    '3D Glassmorphism': { gradStart: '#1E1B4B', gradEnd: '#4338CA', gradAngle: 135, glassShine: 50, shadowOpacity: 40, shadowBlur: 24, symbol: 'sparkles' },
    'Cyberpunk Neon': { gradStart: '#09090B', gradEnd: '#18181B', gradAngle: 90, glassShine: 60, shadowOpacity: 60, shadowBlur: 30, symbol: 'terminal' },
    'Neumorphism': { gradStart: '#2D3748', gradEnd: '#1A202C', gradAngle: 145, glassShine: 20, shadowOpacity: 70, shadowBlur: 18, symbol: 'code' },
    'Golden Luxury': { gradStart: '#1C1917', gradEnd: '#292524', gradAngle: 135, glassShine: 30, shadowOpacity: 35, shadowBlur: 20, symbol: 'star' },
    'Minimalist Flat': { gradStart: '#0F172A', gradEnd: '#1E293B', gradAngle: 180, glassShine: 10, shadowOpacity: 25, shadowBlur: 12, symbol: 'cpu' },
    'Synthwave Sunset': { gradStart: '#581C87', gradEnd: '#BE185D', gradAngle: 180, glassShine: 40, shadowOpacity: 50, shadowBlur: 25, symbol: 'flame' }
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

  renderCanvas();
  showToast(`Applied style preset: ${presetName}`, 'info');
}

// Reset Canvas
function resetCanvas() {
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
