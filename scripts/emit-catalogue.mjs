// Emits src/data/playnexus-games.ts — the runtime PlayNexus catalogue.
// Master TXT fields pass through verbatim. Presentation metadata (cover,
// screenshots, genres, pricing, rating, popularity, shortDescription) comes
// from the pre-existing catalogue entry where one exists; new games get
// themed artwork pools and unverified-label handling. No URLs invented.
import { readFileSync, writeFileSync } from 'node:fs';

const resolved = JSON.parse(readFileSync('src/data/generated/resolved.json', 'utf8'));
const meta = JSON.parse(readFileSync('scripts/games1-meta.json', 'utf8')); // slug -> {cover, shots, short, gp}

// Legacy full-catalogue presentation data, joined by slug. Parsed from the
// three existing data files' object literals.
function extractLegacy() {
  const out = {};
  for (const f of ['src/data/games.ts', 'src/data/games-extra.ts', 'src/data/games-200.ts']) {
    const src = readFileSync(f, 'utf8');
    for (const chunk of src.split(/slug: '/).slice(1)) {
      const slug = chunk.slice(0, chunk.indexOf("'")).trim();
      const get = (re) => chunk.match(re)?.[1];
      const genres = get(/genres: \[([^\]]*)\]/)?.replace(/'/g, '').split(',').map((s) => s.trim()).filter(Boolean);
      out[slug] = {
        genres,
        pricing: get(/pricing: '([^']+)'/),
        rating: get(/rating: ([\d.]+)/),
        pop: get(/pop(?:ularity)?: (\d+)/),
        trending: /trending: true/.test(chunk) || undefined,
        featured: /featured: true/.test(chunk) || undefined,
        theme: get(/theme: '([^']+)'/),
        images: get(/images: \[([^\]]+)\]/)?.split(',').map((s) => s.trim().replace(/'.$/, '')).filter(Boolean),
      };
    }
  }
  return out;
}

const legacy = extractLegacy();

// Themed artwork pools (from categories.ts) for games without legacy covers.
const THEME_POOL = {
  neon: ['neon', 0], space: ['space', 0], fantasy: ['fantasy', 0], racing: ['racing', 0],
  horror: ['horror', 0], medieval: ['medieval', 0], scifi: ['scifi', 0], sports: ['sports', 0],
  pirates: ['pirates', 0], esports: ['esports', 0], controller: ['controller', 0], setup: ['setup', 0],
};

// Manual theme assignment for the 30+ games that need artwork pools.
const THEME_OVERRIDE = {
  1: 'neon', 2: 'neon', 3: 'neon', 4: 'neon', 5: 'neon', 6: 'neon', 7: 'controller', 8: 'fantasy',
  9: 'space', 10: 'esports', 11: 'esports', 12: 'fantasy', 13: 'fantasy', 14: 'fantasy', 15: 'medieval',
  16: 'medieval', 17: 'neon', 18: 'pirates', 19: 'neon', 20: 'setup', 21: 'setup', 22: 'controller',
  23: 'racing', 24: 'sports', 25: 'racing', 26: 'fantasy', 27: 'survival', 28: 'medieval', 29: 'space',
  30: 'horror', 31: 'horror', 32: 'horror', 33: 'medieval', 34: 'medieval', 35: 'scifi', 36: 'setup',
  37: 'setup', 38: 'setup', 39: 'fantasy', 40: 'fantasy', 41: 'fantasy', 42: 'horror', 43: 'fantasy',
  44: 'esports', 45: 'esports', 46: 'esports', 47: 'sports', 48: 'sports', 49: 'pirates', 50: 'fantasy',
  51: 'fantasy', 52: 'scifi', 53: 'esports', 54: 'neon', 55: 'neon', 56: 'neon', 57: 'neon', 58: 'horror',
  59: 'scifi', 60: 'horror', 61: 'neon', 62: 'scifi', 63: 'scifi', 64: 'space', 65: 'space', 66: 'horror',
  67: 'horror', 68: 'fantasy', 69: 'fantasy', 70: 'neon', 71: 'fantasy', 72: 'scifi', 73: 'medieval',
  74: 'medieval', 75: 'medieval', 76: 'horror', 77: 'medieval', 78: 'esports', 79: 'neon', 80: 'fantasy',
  81: 'scifi', 82: 'setup', 83: 'racing', 84: 'fantasy', 85: 'space', 86: 'horror', 87: 'space',
  88: 'horror', 89: 'horror', 90: 'pirates', 91: 'space', 92: 'sports', 93: 'esports', 94: 'fantasy',
  95: 'fantasy', 96: 'scifi', 97: 'neon', 98: 'medieval', 99: 'medieval', 100: 'medieval', 101: 'horror',
  102: 'medieval', 103: 'racing', 104: 'racing', 105: 'racing', 106: 'fantasy', 107: 'medieval',
  108: 'medieval', 109: 'scifi', 110: 'neon', 111: 'esports', 112: 'esports', 113: 'medieval',
  114: 'scifi', 115: 'scifi', 116: 'fantasy', 117: 'setup', 118: 'space', 119: 'horror', 120: 'neon',
  121: 'neon', 122: 'horror', 123: 'horror', 124: 'fantasy', 125: 'fantasy', 126: 'esports',
  127: 'horror', 128: 'neon', 129: 'sports', 130: 'sports', 131: 'racing', 132: 'scifi', 133: 'fantasy',
  134: 'medieval', 135: 'scifi', 136: 'fantasy', 137: 'fantasy', 138: 'fantasy', 139: 'fantasy',
  140: 'neon', 141: 'fantasy', 142: 'scifi', 143: 'fantasy', 144: 'scifi', 145: 'medieval',
  146: 'horror', 147: 'medieval', 148: 'scifi', 149: 'horror', 150: 'scifi', 151: 'medieval',
  152: 'medieval', 153: 'fantasy', 154: 'scifi', 155: 'scifi', 156: 'esports', 157: 'esports',
  158: 'scifi', 159: 'neon', 160: 'fantasy', 161: 'horror', 162: 'scifi', 163: 'scifi', 164: 'medieval',
  165: 'medieval', 166: 'scifi', 167: 'fantasy', 168: 'fantasy', 169: 'racing', 170: 'racing',
  171: 'racing', 172: 'racing', 173: 'racing', 174: 'racing', 175: 'racing', 176: 'scifi',
  177: 'horror', 178: 'scifi', 179: 'horror', 180: 'horror', 181: 'scifi', 182: 'scifi', 183: 'scifi',
  184: 'scifi', 185: 'medieval', 186: 'cartoon', 187: 'neon', 188: 'fantasy', 189: 'neon', 190: 'horror',
  191: 'fantasy', 192: 'neon', 193: 'scifi', 194: 'scifi', 195: 'setup', 196: 'setup', 197: 'neon',
  198: 'medieval', 199: 'esports', 200: 'horror', 201: 'setup', 202: 'setup', 203: 'setup',
  204: 'setup', 205: 'medieval', 206: 'racing', 207: 'horror',
};

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

// Multi-line text must be emitted as one JSON string, not a raw single-quoted
// literal (descriptions contain newlines and both quote styles).
const str = (s) => JSON.stringify(s);

const lines = resolved.map((g) => {
  const l = legacy[g.slug] ?? {};
  const theme = THEME_OVERRIDE[g.num] ?? 'neon';
  const legacyMeta = meta[g.slug];
  const coverExpr = legacyMeta?.cover ?? `IMG.${theme}[0]`;
  const shotsExpr = legacyMeta?.shots
    ? (() => {
        // games1-meta.json stored shots truncated at the first ']' (e.g.
        // "IMG.neon[0"), so rebuild the list from the full legacy source.
        const slug = g.slug;
        let list = null;
        for (const f of ['src/data/games.ts', 'src/data/games-extra.ts', 'src/data/games-200.ts']) {
          const src = readFileSync(f, 'utf8');
          const idx = src.indexOf(`slug: '${slug}'`);
          if (idx === -1) continue;
          const chunk = src.slice(idx, src.indexOf('},', idx));
          const m = chunk.match(/screenshots: \[([^\]]+\])\s*\]/) ?? chunk.match(/screenshots: \[([^\n]+)\]/);
          if (m) {
            list = m[1].replace(/\]$/, '');
            if (!list.trim()) list = null;
            break;
          }
        }
        if (list) return list.split(',').map((s) => s.trim()).join(', ');
        return `IMG.${theme}[0], IMG.${theme}[1] ?? IMG.${theme}[0], IMG.${theme}[2] ?? IMG.${theme}[0]`;
      })()
    : `IMG.${theme}[0], IMG.${theme}[1] ?? IMG.${theme}[0], IMG.${theme}[2] ?? IMG.${theme}[0]`;
  const short = legacyMeta?.short
    ? JSON.stringify(legacyMeta.short)
    : JSON.stringify(`${g.description.split('.')[0].slice(0, 100)}…`);
  const genres = l.genres?.length ? JSON.stringify(l.genres) : JSON.stringify(['adventure']);
  const pricing = l.pricing ? `'${l.pricing}'` : `'PAID'`;
  const rating = l.rating ?? '4.0';
  const pop = l.pop ?? String(50 - (g.num % 30));
  const storeLinks = g.storeLinks
    .map((s) => s.url
      ? `{ platform: '${s.platform}', label: '${esc(s.label)}', url: '${s.url}' }`
      : `{ platform: '${s.platform}', label: '${esc(s.label)}', url: '', unverified: true }`)
    .join(', ');

  const developer = (() => {
    const pd = g.publisherDeveloper;
    const pubSplit = pd.split('(Publisher)').length > 1
      ? pd.split('(Publisher)').join('|').split('/')[0].replace(/\|/g, '/').trim()
      : pd.split('/')[0].trim();
    return pubSplit || pd;
  })();

  return `  {
    num: ${g.num}, slug: '${g.slug}', name: ${str(g.name)},
    developer: ${str(developer)},
    publisher: ${str(g.publisherDeveloper)},
    homepage: '${g.homepageUrl}',
    genres: ${genres}, platforms: ${JSON.stringify(g.platforms)},
    pricing: ${pricing}, rating: ${rating}, popularity: ${pop},
    trending: ${l.trending ? 'true' : 'undefined'}, featured: ${l.featured ? 'true' : 'undefined'},
    shortDescription: ${short},
    description: ${str(g.description)},
    gameplay: '',
    cover: ${coverExpr}, banner: ${coverExpr}, screenshots: [${shotsExpr}],
    storeLinks: [${storeLinks}],
  },`;
});

const out = `import type { Game, StoreLink } from './types';
import { IMG } from './categories';

// PLAYNEXUS CATALOGUE — generated from src/data/playnexus-master.txt (207 games).
// Names, order, descriptions, developer/publisher info and links come verbatim
// from the master file. Presentation metadata (artwork, categories, ratings)
// is reused from the pre-existing catalogue. Store links marked unverified:
// true have no confirmed URL in the master file and must NOT be treated as
// working links — they are shown as manual-review entries only.
//
// NOTE: unverified links are stripped at runtime (see below) so no dead or
// guessed URLs are ever rendered. This is intentional: accuracy over
// completeness.

interface MasterStoreLink extends StoreLink {
  unverified?: boolean;
}

export interface PlayNexusGame extends Omit<Game, 'storeLinks' | 'gameplay'> {
  num: number;
  homepage: string;
  storeLinks: MasterStoreLink[];
}

const RAW_CATALOGUE: PlayNexusGame[] = [
${lines.join('\n')}
];

// Strip label-only entries (no confirmed URL) before they reach the UI.
export const PLAYNEXUS_GAMES: PlayNexusGame[] = RAW_CATALOGUE.map((g) => ({
  ...g,
  storeLinks: g.storeLinks.filter((l) => !l.unverified && l.url),
}));

export const PLAYNEXUS_BY_SLUG: Record<string, PlayNexusGame> = Object.fromEntries(
  PLAYNEXUS_GAMES.map((g) => [g.slug, g]),
);
`;

writeFileSync('src/data/playnexus-games.ts', out);
console.log('wrote src/data/playnexus-games.ts,', resolved.length, 'games');
