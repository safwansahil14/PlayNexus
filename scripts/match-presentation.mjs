// Builds src/data/presentation-map.ts by matching master catalogue names to
// existing game entries in games.ts / games-extra.ts / games-200.ts.
import { readFileSync, writeFileSync } from 'node:fs';

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function extractObjects(src) {
  const chunks = src.split(/slug: '/).slice(1);
  return chunks.map((c) => {
    const get = (re) => c.match(re)?.[1];
    const list = (re) => c.match(re)?.[1] ?? '';
    return {
      slug: get(/^([^']+)'/) ?? '',
      name: get(/name: '([^']+)'/) ?? '',
      genres: list(/genres: \[([^\]]*)\]/).replace(/'/g, '').split(',').map((s) => s.trim()).filter(Boolean),
      pricing: get(/pricing: '([^']+)'/) ?? '',
      rating: get(/rating: ([\d.]+)/) ?? '',
      pop: get(/pop(?:ularity)?: (\d+)/) ?? '',
      cover: get(/cover: '([^']+)'/) ?? '',
      trending: /trending: true/.test(c) || undefined,
      featured: /featured: true/.test(c) || undefined,
      theme: get(/theme: '([^']+)'/) ?? '',
      images: c.match(/images: \[([^\]]+)\]/)?.[1] ?? '',
    };
  });
}

const all = [
  ...extractObjects(readFileSync('src/data/games.ts', 'utf8')),
  ...extractObjects(readFileSync('src/data/games-extra.ts', 'utf8')),
  ...extractObjects(readFileSync('src/data/games-200.ts', 'utf8')),
].filter((g) => g.name);

const master = JSON.parse(readFileSync('src/data/generated/playnexus-catalogue.json', 'utf8'));

const byNorm = new Map();
for (const g of all) {
  const n = norm(g.name);
  if (!byNorm.has(n)) byNorm.set(n, g);
}

const matched = [];
const unmatched = [];
for (const m of master) {
  const keys = [norm(m.name), norm(m.name.replace(/\(.*?\)/g, ''))];
  let hit = null;
  for (const k of keys) if (byNorm.has(k)) { hit = byNorm.get(k); break; }
  if (hit) matched.push({ num: m.num, ...hit });
  else unmatched.push(m.num);
}

console.log('matched:', matched.length, '/', master.length);
console.log('unmatched:', unmatched.join(', ') || 'none');

// Show what matched games reused (image source coverage)
const noCover = matched.filter((g) => !g.cover);
console.log('matched without cover image:', noCover.length);

const lines = matched.map((g) => {
  const parts = [`slug: ${JSON.stringify(g.slug)}`];
  if (g.cover) parts.push(`cover: ${JSON.stringify(g.cover)}`);
  if (g.genres.length) parts.push(`genres: ${JSON.stringify(g.genres)}`);
  if (g.pricing) parts.push(`pricing: ${JSON.stringify(g.pricing)}`);
  if (g.rating) parts.push(`rating: ${g.rating}`);
  if (g.pop) parts.push(`popularity: ${g.pop}`);
  if (g.trending) parts.push('trending: true');
  if (g.featured) parts.push('featured: true');
  return `  ${g.num}: { ${parts.join(', ')} },`;
});

writeFileSync(
  'src/data/generated/presentation-map.txt',
  `// Generated presentation metadata, keyed by master file entry number.\n// Covers, genres, ratings and popularity reused from the pre-existing catalogue.\nexport const PRESENTATION: Record<number, {\n  slug: string;\n  cover?: string;\n  genres?: string[];\n  pricing?: 'FREE' | 'PAID' | 'FREE TO PLAY';\n  rating?: number;\n  popularity?: number;\n  trending?: boolean;\n  featured?: boolean;\n}> = {\n${lines.join('\n')}\n};\n`,
);
console.log('wrote src/data/generated/presentation-map.txt');
