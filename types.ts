
export enum WeaponType {
  NORMAL = '新手雷射槍',
  SHOTGUN = '三連發方塊炮',
  LASER = '超能霓虹光劍',
}

export interface WeaponConfig {
  name: string;
  color: string;
  dmg: number;
  spd: number;
  cd: number;
  count: number;
}

export const WEAPON_CONFIGS: Record<WeaponType, WeaponConfig> = {
  [WeaponType.NORMAL]: { name: '新手雷射槍', color: '#00f2ff', dmg: 20, spd: 12, cd: 10, count: 1 },
  [WeaponType.SHOTGUN]: { name: '三連發方塊炮', color: '#f97316', dmg: 12, spd: 10, cd: 30, count: 3 },
  [WeaponType.LASER]: { name: '超能霓虹光劍', color: '#bc13fe', dmg: 50, spd: 20, cd: 5, count: 1 },
};

export enum LottoType {
  BIG_LOTTO = '大樂透',
  SUPER_LOTTO = '威力彩',
  LOTTO_539 = '今彩539',
}

export interface LottoConfig {
  count: number;
  maxNumber: number;
  hasSpecial: boolean;
  specialMax?: number;
}

export const LOTTO_CONFIGS: Record<LottoType, LottoConfig> = {
  [LottoType.BIG_LOTTO]: { count: 6, maxNumber: 49, hasSpecial: true, specialMax: 49 },
  [LottoType.SUPER_LOTTO]: { count: 6, maxNumber: 38, hasSpecial: true, specialMax: 8 },
  [LottoType.LOTTO_539]: { count: 5, maxNumber: 39, hasSpecial: false },
};

export interface DrawResult {
  id: string;
  type: LottoType;
  numbers: number[];
  specialNumber?: number;
  timestamp: number;
}

export interface GameStats {
  score: number;
  kills: number;
  wave: number;
  timeElapsed: number;
  level: number;
  xp: number;
  coins: number;
  atk: number;
  spd: number;
  rank?: string;
  date?: string;
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface Bullet {
  id: string;
  ownerId: string;
  pos: Vector2;
  vel: Vector2;
  color: string;
  life: number;
  damage: number;
  isEnemy?: boolean;
}

export interface OtherPlayer {
  id: string;
  name: string;
  pos: Vector2;
  hp: number;
  level: number;
  weapon: WeaponType;
  lastSeen: number;
}
