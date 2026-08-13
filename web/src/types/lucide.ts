/**
 * Lucide icon definitions.
 */

export interface LucideIconDef {
  name: string;
  tags?: string[];
  categories?: string[];
  svgPath?: string;
}

export type LucideDataset = Record<string, string | { tags?: string[]; categories?: string[]; path?: string }>;
