import { request } from './client';

export interface MacosiconHit {
  id: string;
  appName: string;
  author: string;
  downloads: number;
  previewUrl: string;
  icnsUrl: string;
  category?: string;
  tags?: string[];
  sourceResolution?: string;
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

export const FALLBACK_CATALOG: MacosiconHit[] = [
  {
    id: 'icon_891',
    appName: 'Xcode Pro Dark',
    author: 'ryandxter',
    downloads: 3420,
    previewUrl: makeSvgIcon('#0284c7', '🛠️'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/891/download',
    category: 'Developer',
    tags: ['Developer', 'Apps', 'Apple', 'IDE'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_892',
    appName: 'Slack Glassmorphism',
    author: 'DesignCraft',
    downloads: 2190,
    previewUrl: makeSvgIcon('#4a154b', '💬'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/892/download',
    category: 'Apps',
    tags: ['Apps', 'Communication', 'Glass'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_893',
    appName: 'Spotify Cyberpunk',
    author: 'NeonArtist',
    downloads: 5120,
    previewUrl: makeSvgIcon('#1db954', '🎵'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/893/download',
    category: 'Creative',
    tags: ['Creative', 'Music', 'Neon', 'Top Downloads'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_894',
    appName: 'VS Code Neon Emerald',
    author: 'CyberDev',
    downloads: 8900,
    previewUrl: makeSvgIcon('#007acc', '💻'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/894/download',
    category: 'Developer',
    tags: ['Developer', 'Apps', 'Top Downloads', 'Code'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_895',
    appName: 'Safari Golden Horizon',
    author: 'AestheticPro',
    downloads: 1430,
    previewUrl: makeSvgIcon('#ea580c', '🧭'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/895/download',
    category: 'Minimal',
    tags: ['Minimal', 'Browser', 'Gold'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_896',
    appName: 'Terminal Matrix Dark',
    author: 'Hack3r',
    downloads: 4210,
    previewUrl: makeSvgIcon('#0f172a', '⚡'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/896/download',
    category: 'Developer',
    tags: ['Developer', 'Retro', 'CLI'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_897',
    appName: 'Figma Minimal Matcha',
    author: 'StudioCraft',
    downloads: 6300,
    previewUrl: makeSvgIcon('#4a7c59', '🎨'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/897/download',
    category: 'Creative',
    tags: ['Creative', 'Design', 'Top Downloads', 'Minimal'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_898',
    appName: 'Notion Clean Slate',
    author: 'Minimalist',
    downloads: 4890,
    previewUrl: makeSvgIcon('#191d17', '📝'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/898/download',
    category: 'Minimal',
    tags: ['Minimal', 'Productivity', 'Obsidian'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_899',
    appName: 'Arc Browser Matcha',
    author: 'AestheticMac',
    downloads: 7200,
    previewUrl: makeSvgIcon('#39656d', '🌐'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/899/download',
    category: 'Apps',
    tags: ['Apps', 'Browser', 'Top Downloads'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_900',
    appName: 'Discord Liquid Glass',
    author: 'GlassUI',
    downloads: 5800,
    previewUrl: makeSvgIcon('#5865f2', '🎮'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/900/download',
    category: 'Games',
    tags: ['Games', 'Community', 'Glass'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_901',
    appName: 'Docker Whale Aqua',
    author: 'DevOpsPro',
    downloads: 3100,
    previewUrl: makeSvgIcon('#1d63ed', '🐳'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/901/download',
    category: 'Developer',
    tags: ['Developer', 'DevOps', 'Containers'],
    sourceResolution: '1024x1024',
  },
  {
    id: 'icon_902',
    appName: 'Postman Vibrant Orange',
    author: 'ApiCraft',
    downloads: 2950,
    previewUrl: makeSvgIcon('#ff6c37', '🚀'),
    icnsUrl: 'https://macosicons.com/api/v1/icons/902/download',
    category: 'Developer',
    tags: ['Developer', 'API', 'Testing'],
    sourceResolution: '1024x1024',
  },
];

export type GalleryTabType = 'all' | 'popular' | 'recent';

/**
 * Searches the 10,000+ community catalog from macosicons.com.
 * Supports discovery tabs (all, popular, recent) and category filtering.
 */
export async function searchMacosiconsApi(
  query: string,
  options?: { tab?: GalleryTabType; category?: string }
): Promise<MacosiconHit[]> {
  const q = (query || '').trim();
  const searchUrl = `/api/macosicons/search?query=${encodeURIComponent(q || 'vscode')}`;
  const tab = options?.tab || 'all';
  const categoryFilter = options?.category && options.category !== 'All' ? options.category.toLowerCase() : null;

  let hits: MacosiconHit[] = [];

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
      hits = rawList.map((item, idx) => {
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
          category: typeof d.category === 'string' ? d.category : undefined,
          tags: Array.isArray(d.tags) ? d.tags.map(String) : undefined,
          sourceResolution: typeof d.sourceResolution === 'string' ? d.sourceResolution : '1024x1024',
        };
      });
    }
  } catch (err) {
    console.warn('macosicons search failed or offline, falling back to catalog:', err);
  }

  // Fallback to local catalog if remote fetch yielded no results
  if (hits.length === 0) {
    if (!q || q === 'All') {
      hits = [...FALLBACK_CATALOG];
    } else {
      const lowerQ = q.toLowerCase();
      const normQ = lowerQ.replace(/[^a-z0-9]/g, '');
      const filtered = FALLBACK_CATALOG.filter((item) => {
        const normName = item.appName.toLowerCase().replace(/[^a-z0-9]/g, '');
        const matchName = item.appName.toLowerCase().includes(lowerQ) || (normQ.length >= 3 && normName.includes(normQ));
        const matchAuthor = item.author.toLowerCase().includes(lowerQ);
        const matchCategory = item.category?.toLowerCase() === lowerQ;
        const matchTags = item.tags?.some((t) => {
          const normTag = t.toLowerCase().replace(/[^a-z0-9]/g, '');
          return t.toLowerCase().includes(lowerQ) || (normQ.length >= 3 && normTag.includes(normQ));
        });
        return matchName || matchAuthor || matchCategory || matchTags;
      });
      hits = filtered;
    }
  }

  // Apply category filtering if specified
  if (categoryFilter) {
    const categoryMatched = hits.filter((item) => {
      const matchCat = item.category?.toLowerCase() === categoryFilter;
      const matchTags = item.tags?.some((t) => t.toLowerCase() === categoryFilter);
      return matchCat || matchTags;
    });
    hits = categoryMatched;
  }

  // Apply tab sorting:
  // - 'popular': sort descending by downloads
  // - 'recent': sort descending by id / upload sequence
  // - 'all': default relevance
  if (tab === 'popular') {
    hits = [...hits].sort((a, b) => b.downloads - a.downloads);
  } else if (tab === 'recent') {
    hits = [...hits].sort((a, b) => {
      const numA = parseInt(a.id.replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
      return numB - numA;
    });
  }

  return hits;
}
