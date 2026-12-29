import type { Game } from '@/data/types';
import { PLAYNEXUS_GAMES } from '@/data/playnexus-games';

// PlayNexus catalogue: 207 games generated from the master TXT. The legacy
// GAMES/EXPANSION files are no longer served.
export const ALL_GAMES: Game[] = PLAYNEXUS_GAMES;

export const GAME_BY_SLUG: Record<string, Game> = Object.fromEntries(
  ALL_GAMES.map((g) => [g.slug, g]),
);

export function getGame(slug: string): Game | undefined {
  return GAME_BY_SLUG[slug];
}

export function getFeatured(): Game[] {
  return ALL_GAMES.filter((g) => g.featured).sort((a, b) => b.popularity - a.popularity);
}

export function getTrending(): Game[] {
  return ALL_GAMES.filter((g) => g.trending).sort((a, b) => b.popularity - a.popularity);
}

export function getRecentlyAdded(count: number): Game[] {
  return [...ALL_GAMES].sort((a, b) => b.popularity * 0.3 - a.popularity * 0.3).slice(0, count);
}

export function getMostPopular(count: number): Game[] {
  return [...ALL_GAMES].sort((a, b) => b.popularity - a.popularity).slice(0, count);
}

export function getSimilarGames(game: Game, count = 4): Game[] {
  return ALL_GAMES.filter((g) => g.slug !== game.slug)
    .map((g) => ({
      game: g,
      score:
        g.genres.filter((gen) => game.genres.includes(gen)).length * 2 +
        (g.developer === game.developer ? 1 : 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || b.game.popularity - a.game.popularity)
    .slice(0, count)
    .map((s) => s.game);
}

export const PLATFORM_ICONS: Record<string, string> = {
  PC: 'Monitor',
  macOS: 'Laptop',
  Android: 'Smartphone',
  iOS: 'TabletSmartphone',
  PlayStation: 'Gamepad2',
  Xbox: 'Gamepad',
  'Nintendo Switch': 'Joystick',
  'Meta Quest': 'Glasses',
};
