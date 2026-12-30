/** 진행 상태. 명령은 모두 새 상태를 돌려주는 순수 함수. */
export interface State {
  light: number;               // 0..100
  burned: number[];            // 태운 기억의 번호, 태운 순서대로
  drawings: boolean[];         // Ch.1에서 지킨 별자리 그림
  trust: { yeonhwa: number; haneul: number; ion: number };
  ripple: number;
  visits: number;              // 할아버지에게 닿은 횟수
  flags: string[];
}
export const MEMORY_COUNT = 12, BURN_LIGHT = 60;
export const newState = (): State => ({ light: 100, burned: [], drawings: [], trust: { yeonhwa: 1, haneul: 1, ion: 1 }, ripple: 0, visits: 0, flags: [] });
export const kept = (s: State) => MEMORY_COUNT - s.burned.length;
/** 이번에 고를 수 있는 기억 셋. 아직 태우지 않은 것 가운데 앞에서부터 */
export const offer = (s: State) => Array.from({ length: MEMORY_COUNT }, (_, i) => i).filter(i => !s.burned.includes(i)).slice(0, 3);
export const spend = (s: State, n: number): State => ({ ...s, light: Math.max(0, s.light - n) });
export const setLight = (s: State, n: number): State => ({ ...s, light: Math.min(100, Math.max(0, n)) });
export function burn(s: State, i: number): State {
  if (i < 0 || i >= MEMORY_COUNT || s.burned.includes(i)) return s;
  return { ...s, burned: [...s.burned, i], light: Math.min(100, s.light + BURN_LIGHT) };
}
export function saveDrawings(s: State, d: boolean[]): State {
  const n = d.filter(Boolean).length;
  return { ...s, drawings: d, trust: { ...s.trust, yeonhwa: s.trust.yeonhwa + (n >= 3 ? 1 : 0) } };
}
export const flag = (s: State, f: string): State => s.flags.includes(f) ? s : { ...s, flags: [...s.flags, f], visits: s.visits + (f.startsWith('visit_') ? 1 : 0) };
