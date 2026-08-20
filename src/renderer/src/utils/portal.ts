export interface PortalOptions {
  id?: string;
  zIndex?: number;
}

export interface PositionOptions {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  offset?: number;
  flipThresholdTop?: number;
  flipThresholdRight?: number;
  margin?: number;
}

export interface CalculatedPosition {
  top: number;
  left: number;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

let portalRootInstance: HTMLElement | null = null;

/**
 * Returns or lazily creates the #portal-root singleton attached directly to document.body.
 */
export function getPortalRoot(): HTMLElement {
  if (!portalRootInstance || !document.body.contains(portalRootInstance)) {
    let existing = document.getElementById('portal-root');
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'portal-root';
      existing.className = 'fixed inset-0 z-[9999] pointer-events-none overflow-hidden';
      document.body.appendChild(existing);
    }
    portalRootInstance = existing;
  }
  return portalRootInstance;
}

/**
 * Mounts an element to #portal-root and returns an unmount cleanup function.
 */
export function mountToPortal(element: HTMLElement, options?: PortalOptions): () => void {
  const root = getPortalRoot();
  if (options?.zIndex) {
    element.style.zIndex = String(options.zIndex);
  }
  if (options?.id) {
    element.id = options.id;
  }
  root.appendChild(element);

  let isUnmounted = false;
  return () => {
    if (!isUnmounted) {
      isUnmounted = true;
      if (element.parentElement === root) {
        root.removeChild(element);
      }
    }
  };
}

/**
 * Calculates fixed viewport coordinates with boundary collision detection and auto-flipping.
 */
export function calculatePortalPosition(
  triggerRect: DOMRect,
  elementWidth: number,
  elementHeight: number,
  options?: PositionOptions
): CalculatedPosition {
  const offset = options?.offset ?? 6;
  const margin = options?.margin ?? 8;
  const topThreshold = options?.flipThresholdTop ?? 60;
  const rightThreshold = options?.flipThresholdRight ?? 120;

  let placement = options?.placement ?? 'top';
  let top = 0;
  let left = 0;

  // 1. Vertical Placement Calculation & Auto-Flipping
  if (placement === 'top') {
    const spaceAbove = triggerRect.top - offset;
    if (spaceAbove - elementHeight < topThreshold) {
      placement = 'bottom';
      top = triggerRect.bottom + offset;
    } else {
      top = triggerRect.top - elementHeight - offset;
    }
  } else if (placement === 'bottom') {
    const spaceBelow = window.innerHeight - triggerRect.bottom - offset;
    if (spaceBelow - elementHeight < margin) {
      placement = 'top';
      top = triggerRect.top - elementHeight - offset;
    } else {
      top = triggerRect.bottom + offset;
    }
  } else if (placement === 'left') {
    left = triggerRect.left - elementWidth - offset;
    top = triggerRect.top + (triggerRect.height - elementHeight) / 2;
  } else if (placement === 'right') {
    left = triggerRect.right + offset;
    top = triggerRect.top + (triggerRect.height - elementHeight) / 2;
  }

  // 2. Horizontal Alignment & Right Collision Handling (for top/bottom placements)
  if (placement === 'top' || placement === 'bottom') {
    const align = options?.align ?? 'center';
    if (align === 'center') {
      left = triggerRect.left + (triggerRect.width - elementWidth) / 2;
    } else if (align === 'start') {
      left = triggerRect.left;
    } else if (align === 'end') {
      left = triggerRect.right - elementWidth;
    }

    // Right edge boundary detection
    if (
      window.innerWidth - triggerRect.right < rightThreshold ||
      left + elementWidth > window.innerWidth - margin
    ) {
      left = Math.min(left, triggerRect.right - elementWidth);
    }
  }

  // 3. Viewport Boundary Clamping
  const maxLeft = Math.max(margin, window.innerWidth - elementWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - elementHeight - margin);

  left = Math.max(margin, Math.min(left, maxLeft));
  top = Math.max(margin, Math.min(top, maxTop));

  return { top, left, placement };
}
