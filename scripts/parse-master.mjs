// One-off parser: playnexus-master.txt -> src/data/playnexus-catalogue.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const raw = readFileSync(resolve('src/data/playnexus-master.txt'), 'utf8').replace(/\r\n?/g, '\n');
const lines = raw.split('\n');

// Reconstruct the 207 logical blocks. A block starts with "N. Title" (N 1..207).
const entries = [];
let current = null;

const startRe = /^(\d{1,3})\.\s+(.*)$/;

for (const line of lines) {
  const m = line.match(startRe);
  if (m && +m[1] >= 1 && +m[1] <= 207 && (!current || +m[1] === current.num + 1)) {
    if (current) entries.push(current);
    current = { num: +m[1], title: m[2].trim(), body: [] };
    continue;
  }
  if (current) current.body.push(line);
}
if (current) entries.push(current);

const games = entries.map((e) => {
  const text = e.body.join('\n');
  const game = { num: e.num, name: e.title, publisherDeveloper: '', homepageLabel: '', homepageUrl: '', platformLines: [], description: '' };

  const pubMatch = text.match(/Publisher\s*\/?\s*Developer:\s*(.*)/i);
  if (pubMatch) game.publisherDeveloper = pubMatch[1].trim();

  const homeMatch = text.match(/Official Homepage:\s*(.*)/i);
  if (homeMatch) game.homepageLabel = homeMatch[1].trim();

  const urlRe = /https?:\/\/[^\s|)]+/g;
  if (homeMatch) {
    const urls = homeMatch[1].match(urlRe);
    if (urls) game.homepageUrl = urls[0];
  }

  const dlMatch = text.match(/Download Pages by Platform:\s*\n((?:.*\n)*?)\n?Description:/i);
  const dlSection = dlMatch ? dlMatch[1] : '';
  for (const line of dlSection.split('\n').map((l) => l.trim()).filter(Boolean)) {
    game.platformLines.push(line);
  }

  const descMatch = text.match(/Description:\s*\n([\s\S]*?)\s*(?:For a fresh look|To see how|$)/i);
  game.description = descMatch ? descMatch[1].trim() : '';

  return game;
});

console.log('entries:', games.length);
console.log('nums:', games[0].num, '..', games[games.length - 1].num);
const bad = games.filter((g) => !g.name || !g.description);
console.log('missing name/description:', bad.map((g) => g.num));

mkdirSync('src/data/generated', { recursive: true });
writeFileSync('src/data/generated/playnexus-catalogue.json', JSON.stringify(games, null, 2));
