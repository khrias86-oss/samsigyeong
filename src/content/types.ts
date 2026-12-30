import type { Era, Target } from '../core/field';
import type { State } from '../core/state';
export type Who = 'jinwoo' | 'yeonhwa' | 'haneul' | 'ion' | 'grandpa' | 'jang' | 'haerin' | 'none';
export type Guard = { list: Target[]; secs: number; fog: number; light: number; cost: number; lose: number };
export type Step = { if?: (s: State) => boolean } & (
  | { t: 'say'; who: Who; text: string | ((s: State) => string) }
  /** 어느 시대든 화면의 ratio만큼 드러나면 끝. hint는 한동안 진전이 없을 때만 */
  | { t: 'reveal'; era: Era; ratio: number; hint?: string }
  | { t: 'targets'; list: Target[]; fog?: number; hint?: string }
  | ({ t: 'guard' } & Guard)
  | { t: 'plaque' }
  | { t: 'choice'; ask: string; options: { label: string; flag: string }[] }
  | { t: 'ring' }
  | { t: 'wow' }
  | { t: 'end' });
export interface Scene { id: string; art: [string, string, string]; steps: Step[] }
