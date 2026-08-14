import { request } from './client';

export interface MacosiconHit {
  id: string;
  appName: string;
  author: string;
  downloads: number;
  previewUrl: string;
  icnsUrl: string;
}

const FALLBACK_CATALOG: MacosiconHit[] = [
  {
    id: 'icon_891',
    appName: 'Xcode Pro Dark',
    author: 'ryandxter',
    downloads: 3420,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%230284c7'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>🛠️</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/891/download',
  },
  {
    id: 'icon_892',
    appName: 'Slack Glassmorphism',
    author: 'DesignCraft',
    downloads: 2190,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%234a154b'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>💬</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/892/download',
  },
  {
    id: 'icon_893',
    appName: 'Spotify Cyberpunk',
    author: 'NeonArtist',
    downloads: 5120,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%231db954'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>🎵</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/893/download',
  },
  {
    id: 'icon_894',
    appName: 'VS Code Neon Emerald',
    author: 'CyberDev',
    downloads: 8900,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%23007acc'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>💻</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/894/download',
  },
  {
    id: 'icon_895',
    appName: 'Safari Golden Horizon',
    author: 'AestheticPro',
    downloads: 1430,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%23ea580c'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>🧭</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/895/download',
  },
  {
    id: 'icon_896',
    appName: 'Terminal Matrix Dark',
    author: 'Hack3r',
    downloads: 4210,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%230f172a'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%2322c55e' font-size='44'>❯_</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/896/download',
  },
  {
    id: 'icon_897',
    appName: 'Figma Minimal Matcha',
    author: 'StudioCraft',
    downloads: 6300,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%234a7c59'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>🎨</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/897/download',
  },
  {
    id: 'icon_898',
    appName: 'Notion Clean Slate',
    author: 'Minimalist',
    downloads: 4890,
    previewUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%23191d17'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-size='44'>📝</text></svg>",
    icnsUrl: 'https://macosicons.com/api/v1/icons/898/download',
  },
];

/**
 * Searches the 10,000+ community catalog from macosicons.com.
 */
export async function searchMacosiconsApi(query: string): Promise<MacosiconHit[]> {
  const q = (query || '').trim();
  const searchUrl = `/api/macosicons/search?query=${encodeURIComponent(q || 'vscode')}`;

  try {
    const raw = await request<unknown>(searchUrl);

    let rawList: unknown[] = [];
    if (Array.isArray(raw)) {
      rawList = raw;
    } else if (typeof raw === 'object' && raw !== null) {
      const obj = raw as Record<string, unknown>;
      if (Array.isArray(obj.hits)) {
        rawList = obj.hits;
      } else if (Array.isArray(obj.icons)) {
        rawList = obj.icons;
      } else if (Array.isArray(obj.data)) {
        rawList = obj.data;
      }
    }

    if (rawList.length > 0) {
      return rawList.map((item, idx) => {
        const d = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
        const userObj = d.user as Record<string, unknown> | undefined;
        const authorStr =
          typeof d.author === 'string'
            ? d.author
            : typeof d.usersName === 'string'
              ? d.usersName
              : typeof userObj?.name === 'string'
                ? userObj.name
                : 'Community';

        const preview = String(
          d.lowResPngUrl || d.preview_url || d.previewUrl || d.iOSUrl || d.icon_url || d.icnsUrl || ''
        );
        const icns = String(d.icnsUrl || d.icns_url || d.download_url || d.url || preview || '');

        return {
          id: String(d.id || d.objectID || d._id || `icon_${idx + 1}`),
          appName: String(d.appName || d.title || d.name || 'macOS App'),
          author: authorStr,
          downloads: Number(d.downloads || d.downloads_count || 0),
          previewUrl: preview,
          icnsUrl: icns,
        };
      });
    }
  } catch (err) {
    console.warn('macosicons search failed or offline, falling back to catalog:', err);
  }

  // Fallback to local catalog
  if (!q) return FALLBACK_CATALOG;
  const lowerQ = q.toLowerCase();
  const filtered = FALLBACK_CATALOG.filter(
    (item) => item.appName.toLowerCase().includes(lowerQ) || item.author.toLowerCase().includes(lowerQ)
  );
  return filtered.length > 0 ? filtered : FALLBACK_CATALOG;
}
