// Generates src/data/playnexus-games.ts from the parsed master catalogue,
// joining presentation metadata (images, genres, ratings) from the legacy
// catalogue by slug alias. Master names/descriptions/links pass through
// verbatim; nothing is invented.
import { readFileSync, writeFileSync } from 'node:fs';

const master = JSON.parse(readFileSync('src/data/generated/playnexus-catalogue.json', 'utf8'));

// Manual alias overrides for games whose existing slug diverges from the name.
const MANUAL = {
  30: 'resident-evil-4-remake',
  33: 'age-of-empires-4',
  35: 'starcraft-2',
  38: 'cities-skylines-2',
  75: 'total-war-warhammer-3',
  85: 'subnautica',
  88: 'little-nightmares-2',
  89: 'outlast-trials',
  101: 'dark-souls-3',
  120: 'hades-2',
  178: 'dead-space-remake',
  182: 'remnant-2',
  185: 'prince-of-persia-lost-crown',
  13: 'final-fantasy-xiv',
  14: 'the-witcher-3',
  19: 'gta-v',
  24: 'fifa-ea-fc',
  34: 'civilization-vi',
  40: 'zelda-tears-of-the-kingdom',
  41: 'god-of-war-ragnarok',
  47: 'ea-fc-mobile',
  80: 'animal-crossing',
  81: 'flight-simulator',
  86: 'the-forest-sons',
  92: 'golf-with-friends',
  94: 'the-legend-of-zelda-botw',
  97: 'spider-man-2',
  103: 'nfs-unbound',
  111: 'mobile-legends',
  112: 'wild-rift',
  126: 'smash-bros-ultimate',
  127: 'mortalk-kombat-1',
  131: 'tony-hawk-remaster',
  136: 'kirby-forgotten-land',
  138: 'pokemon-scarlet',
  141: 'dragon-quest-xi-s',
  155: 'space-marine-2',
  156: 'rainbow-six-siege',
  161: 'doom-2016',
  164: 'skyrim',
  165: 'oblivion-remastered',
  166: 'jedi-survivor',
  187: 'disco-elysium',
  188: 'ori-will-of-the-wisps',
  198: 'yugioh-master-duel',
};

const norm = (s) =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slugify = (s) => norm(s).replace(/ /g, '-');

// Collect every legacy slug for automated matching.
const legacySlugs = [];
for (const f of ['src/data/games.ts', 'src/data/games-extra.ts', 'src/data/games-200.ts']) {
  const s = readFileSync(f, 'utf8');
  for (const c of s.split(/slug: '/).slice(1)) legacySlugs.push(c.slice(0, c.indexOf("'")).trim());
}
const byNorm = new Map(legacySlugs.map((s) => [norm(s.replace(/-/g, ' ')), s]));

function resolveAlias(num, name) {
  if (MANUAL[num]) return MANUAL[num];
  const n = norm(name);
  return byNorm.get(n) ?? byNorm.get(n.replace(/ /g, '-')) ?? null;
}

// Platform keyword -> canonical platform. Order matters (more specific first).
const PLATFORM_RULES = [
  [/switch/i, 'Nintendo Switch'],
  [/nintendo/i, 'Nintendo Switch'],
  [/playstation|ps[45]/i, 'PlayStation'],
  [/xbox/i, 'Xbox'],
  [/meta quest/i, 'Meta Quest'],
  [/android/i, 'Android'],
  [/ios|iphone|ipad/i, 'iOS'],
  [/mac/i, 'macOS'],
  [/web browser/i, 'PC'],
  [/pc|windows|linux|steam|launcher|battle\.net|ubisoft|ea app|epic|gog|official|microsoft store|jagex|x\.io/i, 'PC'],
];

// Returns every canonical platform matched by the label (a line like
// "PC / Mac (via Launcher)" genuinely supports both).
function platformsFromLabel(text) {
  const hits = [];
  for (const [re, plat] of PLATFORM_RULES) {
    if (re.test(text) && !hits.includes(plat)) hits.push(plat);
  }
  return hits;
}

function parseStoreLinks(game) {
  const links = [];
  for (const line of game.platformLines) {
    const [platPart, ...rest] = line.split(':');
    const plats = platformsFromLabel(platPart);
    if (plats.length === 0) plats.push('PC');
    const values = rest.join(':').split('|').map((v) => v.trim()).filter(Boolean);
    for (const v of values) {
      const urlMatch = v.match(/https?:\/\/[^\s|)]+/);
      for (const plat of plats) {
        if (urlMatch) {
          links.push({ platform: plat, label: platLabel(plat, urlMatch[0]), url: urlMatch[0] });
        } else {
          // Label only — no confirmed URL in the master file. Never invent one.
          links.push({ platform: plat, label: v, url: '', unverified: true });
        }
      }
    }
  }
  return links;
}

function platLabel(plat, url) {
  const u = url.toLowerCase();
  if (u.includes('steampowered')) return 'Steam';
  if (u.includes('epicgames')) return 'Epic Games Store';
  if (u.includes('gog.com')) return 'GOG';
  if (u.includes('playstation')) return 'PlayStation Store';
  if (u.includes('xbox')) return 'Xbox Store';
  if (u.includes('nintendo')) return 'Nintendo eShop';
  if (u.includes('play.google')) return 'Google Play';
  if (u.includes('apple.com')) return 'App Store';
  if (u.includes('battle.net')) return 'Battle.net';
  if (u.includes('microsoft.com')) return 'Microsoft Store';
  if (u.includes('github.com')) return 'GitHub Releases';
  if (u.includes('meta')) return 'Meta Horizon Store';
  return plat === 'PC' ? 'Official page' : plat;
}

function platformsFromLinks(links) {
  const order = ['PC', 'macOS', 'Android', 'iOS', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Meta Quest'];
  const set = new Set(links.map((l) => l.platform));
  return order.filter((p) => set.has(p));
}

// Verified overrides: official platform-specific download pages confirmed
// against the publisher's own site (user-supplied references). Applied after
// master parsing; never invents a URL not listed here.
const VERIFIED_LINKS = {
  minecraft: [
    { platform: 'PC', label: 'Minecraft: Java & Bedrock Edition — Official PC Store', url: 'https://www.minecraft.net/en-us/store/minecraft-java-bedrock-edition-pc' },
    { platform: 'PC', label: 'Minecraft Launcher — Official Download', url: 'https://www.minecraft.net/en-us/download' },
    { platform: 'Xbox', label: 'Xbox (Microsoft)', url: 'https://www.xbox.com/en-US/games/minecraft' },
    { platform: 'PlayStation', label: 'PlayStation Store', url: 'https://www.playstation.com/en-us/games/minecraft/' },
    { platform: 'Nintendo Switch', label: 'Nintendo eShop', url: 'https://www.nintendo.com/us/store/products/minecraft-switch/' },
    { platform: 'Android', label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.mojang.minecraftpe' },
    { platform: 'iOS', label: 'App Store', url: 'https://apps.apple.com/us/app/minecraft/id640928176' },
  ],
  valorant: [
    { platform: 'PC', label: 'Riot Games — Official Download', url: 'https://playvalorant.com/en-us/download/' },
    { platform: 'PlayStation', label: 'PlayStation Store', url: 'https://www.playstation.com/en-us/games/valorant/' },
    { platform: 'Xbox', label: 'Xbox — Riot Console Download', url: 'https://playvalorant.com/en-us/console/' },
  ],
  'league-of-legends': [
    { platform: 'PC', label: 'Riot Games — Official Download (Windows)', url: 'https://leagueoflegends.com/en-us/download/' },
    { platform: 'macOS', label: 'Riot Games — Official Download (Mac)', url: 'https://leagueoflegends.com/en-us/download/' },
  ],
};

const results = master.map((g) => {
  const slug = resolveAlias(g.num, g.name) ?? slugify(g.name);
  let storeLinks = parseStoreLinks(g);
  if (VERIFIED_LINKS[slug]) storeLinks = VERIFIED_LINKS[slug].map((l) => ({ ...l }));
  return {
    num: g.num,
    slug,
    name: g.name,
    publisherDeveloper: g.publisherDeveloper,
    homepageUrl: g.homepageUrl,
    homepageLabel: g.homepageLabel,
    description: g.description,
    storeLinks,
    platforms: platformsFromLinks(storeLinks),
    isNew: !MANUAL[g.num] && !byNorm.get(norm(g.name.replace(/ /g, '-'))),
  };
});

// Dedup check
const seen = new Set();
const dupes = [];
for (const r of results) {
  if (seen.has(r.slug)) dupes.push(r.num + ':' + r.slug);
  seen.add(r.slug);
}
console.log('total:', results.length, '| unique slugs:', seen.size, '| dupes:', dupes.join(', ') || 'none');
console.log('new (no legacy alias):', results.filter((r) => r.isNew).map((r) => r.num + ' ' + r.slug).join(', '));
const noLinks = results.filter((r) => r.storeLinks.length === 0);
console.log('no store links at all:', noLinks.map((r) => r.num + ' ' + r.slug).join(', ') || 'none');

writeFileSync('src/data/generated/resolved.json', JSON.stringify(results, null, 1));
console.log('wrote src/data/generated/resolved.json');
