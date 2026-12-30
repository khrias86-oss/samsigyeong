import type { Era, Target } from '../core/field';
export type Who = 'jinwoo' | 'yeonhwa' | 'haneul' | 'ion' | 'grandpa' | 'jang' | 'haerin' | 'none';
export type Step =
  | { t: 'say'; who: Who; text: string }
  /** 어느 시대든 화면의 ratio만큼 드러나면 끝. hint는 stuck초 동안 진전이 없을 때만 */
  | { t: 'reveal'; era: Era; ratio: number; hint?: string }
  | { t: 'targets'; list: Target[]; fog?: number; hint?: string }
  | { t: 'ring' }
  | { t: 'wow' }
  | { t: 'end' };
export interface Scene { id: string; art: [string, string, string]; steps: Step[] }
