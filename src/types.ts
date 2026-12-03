export type LevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type MeowMood = 'happy' | 'excited' | 'wink' | 'sparkle' | 'cozy';

export type BadgeIconKey =
  | 'door'
  | 'gift'
  | 'butterfly'
  | 'balloon'
  | 'star'
  | 'gem'
  | 'cake'
  | 'paw'
  | 'moon';

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: BadgeIconKey;
  isSecret?: boolean;
}

export interface GiftWish {
  id: number;
  title: string;
  wish: string;
  effectType: 'confetti' | 'hearts' | 'stars' | 'butterflies' | 'shimmer';
  ribbonColor: string;
  boxGradient: string;
}

export interface TreasureWish {
  id: number;
  title: string;
  message: string;
  icon: string;
  accent: string;
}

export interface StarMessage {
  id: number;
  name: string;
  message: string;
  x: number;
  y: number;
}

export interface AlbumPhoto {
  id: number;
  src: string;
  caption: string;
  alt: string;
  rotation: number;
}
