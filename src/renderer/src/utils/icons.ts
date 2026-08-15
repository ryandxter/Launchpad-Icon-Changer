import {
  Sparkles,
  Paintbrush,
  Download,
  Zap,
  RefreshCw,
  RotateCcw,
  Search,
  Folder,
  Rocket,
  Compass,
  MessageSquare,
  Mail,
  Settings,
  Trash2,
  Layers,
  Check,
  CheckCircle2,
  Circle,
  Terminal,
  Globe,
  Wrench,
  Sun,
  Moon,
  Laptop,
  Sliders,
  Wand2,
  Cpu,
  ShieldCheck,
  Box,
  Play,
  ChevronRight,
  X,
  Activity,
  Flame,
  Info,
  AlertTriangle,
  Copy,
  type IconNode,
} from 'lucide';

export type LucideIconNode = IconNode | [string, Record<string, string | number>][];

interface IconOptions {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

/**
 * Renders a Lucide icon node tuple to an SVG markup string.
 */
export function lucideSvg(iconNode: LucideIconNode, options: IconOptions = {}): string {
  const { size = 16, className = '', strokeWidth = 2 } = options;
  if (!Array.isArray(iconNode)) return '';

  const inner = iconNode
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs)
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ');
      return `<${tag} ${attrStr}></${tag}>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="lucide-icon inline-block shrink-0 ${className}">${inner}</svg>`;
}

// Icon Export Catalog
export const Icons = {
  Sparkles,
  Paintbrush,
  Download,
  Zap,
  RefreshCw,
  RotateCcw,
  Search,
  Folder,
  Rocket,
  Compass,
  MessageSquare,
  Mail,
  Settings,
  Trash2,
  Layers,
  Check,
  CheckCircle2,
  Circle,
  Terminal,
  Globe,
  Wrench,
  Sun,
  Moon,
  Laptop,
  Sliders,
  Wand2,
  Cpu,
  ShieldCheck,
  Box,
  Play,
  ChevronRight,
  X,
  Activity,
  Flame,
  Info,
  AlertTriangle,
  Copy,
};
