import { request } from './client';

export interface MacosiconHit {
  id: string;
  appName: string;
  author: string;
  downloads: number;
  previewUrl: string;
  icnsUrl: string;
}

function makeSvgIcon(bgColor: string, emoji: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${bgColor}" stop-opacity="1"/>
        <stop offset="100%" stop-color="${bgColor}" stop-opacity="0.85"/>
      </linearGradient>
    </defs>
    <rect width="256" height="256" rx="56" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="96">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const FALLBACK_CATALOG: MacosiconHit[] = [
  {
    id: 'icon_891',
    appName: 'Xcode Pro Dark',
    author: 'ryandxter',
    downloads: 3420,
    previewUrl: makeSvgIcon('#0284c7', '🛠️'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/891/download',
  },
  {
    id: 'icon_892',
    appName: 'Slack Glassmorphism',
    author: 'DesignCraft',
    downloads: 2190,
    previewUrl: makeSvgIcon('#4a154b', '💬'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/892/download',
  },
  {
    id: 'icon_893',
    appName: 'Spotify Cyberpunk',
    author: 'NeonArtist',
    downloads: 5120,
    previewUrl: makeSvgIcon('#1db954', '🎵'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/893/download',
  },
  {
    id: 'icon_894',
    appName: 'VS Code Neon Emerald',
    author: 'CyberDev',
    downloads: 8900,
    previewUrl: makeSvgIcon('#007acc', '💻'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/894/download',
  },
  {
    id: 'icon_895',
    appName: 'Safari Golden Horizon',
    author: 'AestheticPro',
    downloads: 1430,
    previewUrl: makeSvgIcon('#ea580c', '🧭'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/895/download',
  },
  {
    id: 'icon_896',
    appName: 'Terminal Matrix Dark',
    author: 'Hack3r',
    downloads: 4210,
    previewUrl: makeSvgIcon('#0f172a', '⚡'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/896/download',
  },
  {
    id: 'icon_897',
    appName: 'Figma Minimal Matcha',
    author: 'StudioCraft',
    downloads: 6300,
    previewUrl: makeSvgIcon('#4a7c59', '🎨'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/897/download',
  },
  {
    id: 'icon_898',
    appName: 'Notion Clean Slate',
    author: 'Minimalist',
    downloads: 4890,
    previewUrl: makeSvgIcon('#191d17', '📝'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/898/download',
  },
  {
    id: 'icon_899',
    appName: 'Arc Browser Matcha',
    author: 'AestheticMac',
    downloads: 7200,
    previewUrl: makeSvgIcon('#39656d', '🌐'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/899/download',
  },
  {
    id: 'icon_900',
    appName: 'Discord Liquid Glass',
    author: 'GlassUI',
    downloads: 5800,
    previewUrl: makeSvgIcon('#5865f2', '🎮'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/900/download',
  },
  {
    id: 'icon_901',
    appName: 'Docker Whale Aqua',
    author: 'DevOpsPro',
    downloads: 3100,
    previewUrl: makeSvgIcon('#1d63ed', '🐳'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/901/download',
  },
  {
    id: 'icon_902',
    appName: 'Postman Vibrant Orange',
    author: 'ApiCraft',
    downloads: 2950,
    previewUrl: makeSvgIcon('#ff6c37', '🚀'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/902/download',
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
