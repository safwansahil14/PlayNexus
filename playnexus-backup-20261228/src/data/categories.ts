import type { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'fps', name: 'FPS / First-Person Shooters', description: 'Fast-paced shooting action from the first-person view.', icon: 'Crosshair' },
  { id: 'tps', name: 'TPS / Third-Person Shooters', description: 'Shooters played from behind the character’s shoulder.', icon: 'Target' },
  { id: 'battle-royale', name: 'Battle Royale', description: 'Last-one-standing survival against dozens of players.', icon: 'Swords' },
  { id: 'open-world', name: 'Open World', description: 'Huge maps you can explore freely, at your own pace.', icon: 'Map' },
  { id: 'rpg', name: 'RPG', description: 'Level up characters, collect gear, follow epic stories.', icon: 'Sparkles' },
  { id: 'mmorpg', name: 'MMORPG', description: 'Massive online worlds shared with thousands of players.', icon: 'Globe' },
  { id: 'gacha', name: 'Gacha', description: 'Free-to-play games built around collecting characters.', icon: 'Gift' },
  { id: 'moba', name: 'MOBA', description: 'Team-based strategy battles in competitive arenas.', icon: 'Shield' },
  { id: 'racing', name: 'Racing', description: 'Speed, drift and competing for the finish line.', icon: 'Flag' },
  { id: 'sports', name: 'Sports', description: 'Football, basketball and every other major sport.', icon: 'Trophy' },
  { id: 'survival', name: 'Survival', description: 'Gather, craft and stay alive against the odds.', icon: 'Flame' },
  { id: 'horror', name: 'Horror', description: 'Tension, dread and things that hunt you in the dark.', icon: 'Ghost' },
  { id: 'strategy', name: 'Strategy', description: 'Out-think opponents, manage resources, command armies.', icon: 'Brain' },
  { id: 'simulation', name: 'Simulation', description: 'Build, manage and recreate real or imagined systems.', icon: 'Cpu' },
  { id: 'sandbox', name: 'Sandbox', description: 'Creative play with near-limitless freedom.', icon: 'Box' },
  { id: 'adventure', name: 'Adventure', description: 'Story-driven journeys into remarkable places.', icon: 'Compass' },
  { id: 'fighting', name: 'Fighting', description: 'One-on-one duels with deep combat systems.', icon: 'Zap' },
  { id: 'indie', name: 'Indie', description: 'Creative, distinctive games from independent studios.', icon: 'Palette' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Reusable themed artwork pools (Pexels, license-free). Games without official
// key art available use the pool image matching their theme.
export const IMG = {
  hero: 'https://images.pexels.com/photos/7773745/pexels-photo-7773745.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  neon: [
    'https://images.pexels.com/photos/28122495/pexels-photo-28122495.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/17195067/pexels-photo-17195067.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/32660203/pexels-photo-32660203.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14976666/pexels-photo-14976666.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/41464886/pexels-photo-41464886.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14044350/pexels-photo-14044350.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  space: [
    'https://images.pexels.com/photos/4233216/pexels-photo-4233216.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/38695396/pexels-photo-38695396.png?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/20881655/pexels-photo-20881655.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6074272/pexels-photo-6074272.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8070650/pexels-photo-8070650.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  fantasy: [
    'https://images.pexels.com/photos/1278540/pexels-photo-1278540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/2387966/pexels-photo-2387966.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/720240/pexels-photo-720240.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/13695383/pexels-photo-13695383.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14332269/pexels-photo-14332269.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  racing: [
    'https://images.pexels.com/photos/31032661/pexels-photo-31032661.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/31032532/pexels-photo-31032532.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/29309753/pexels-photo-29309753.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/15397464/pexels-photo-15397464.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  horror: [
    'https://images.pexels.com/photos/11336947/pexels-photo-11336947.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/37265747/pexels-photo-37265747.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/5582808/pexels-photo-5582808.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/20717828/pexels-photo-20717828.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  medieval: [
    'https://images.pexels.com/photos/14201953/pexels-photo-14201953.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/349455/pexels-photo-349455.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/33091810/pexels-photo-33091810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/31474665/pexels-photo-31474665.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  scifi: [
    'https://images.pexels.com/photos/8566470/pexels-photo-8566470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8294660/pexels-photo-8294660.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6019019/pexels-photo-6019019.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8566536/pexels-photo-8566536.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  sports: [
    'https://images.pexels.com/photos/30651230/pexels-photo-30651230.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/35898730/pexels-photo-35898730.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14460275/pexels-photo-14460275.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/12616082/pexels-photo-12616082.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  pirates: [
    'https://images.pexels.com/photos/37859/sailing-ship-vessel-boat-sea-37859.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/20627947/pexels-photo-20627947.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/37730/sunset-boat-sea-ship-37730.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6477704/pexels-photo-6477704.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  esports: [
    'https://images.pexels.com/photos/9072394/pexels-photo-9072394.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7862508/pexels-photo-7862508.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14266493/pexels-photo-14266493.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/9072389/pexels-photo-9072389.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  controller: [
    'https://images.pexels.com/photos/5713095/pexels-photo-5713095.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/20519465/pexels-photo-20519465.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/27424788/pexels-photo-27424788.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14205160/pexels-photo-14205160.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  setup: [
    'https://images.pexels.com/photos/30469973/pexels-photo-30469973.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7858742/pexels-photo-7858742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7915357/pexels-photo-7915357.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/18295020/pexels-photo-18295020.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
};
