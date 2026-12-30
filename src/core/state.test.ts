import { describe, expect, it } from 'vitest';
import { burn, flag, kept, MEMORY_COUNT, newState, offer, saveDrawings, spend } from './state';
import { MEMORIES } from '../content/memories';
import { Field } from './field';
import { GUARD } from '../content/ch01';
describe('상태', () => {
  it('기억은 한 번만 타고 빛은 100을 넘지 않는다', () => {
    let s = spend(newState(), 100); s = burn(s, 2); expect(s.light).toBe(60); expect(kept(s)).toBe(11);
    expect(burn(s, 2)).toBe(s); expect(burn(s, 1).light).toBe(100);
  });
  it('모두 태우면 더 고를 것이 없다', () => { let s = newState(); for (let i = 0; i < MEMORY_COUNT; i++) { expect(offer(s).length).toBeGreaterThan(0); s = burn(s, offer(s)[0]!); } expect(offer(s)).toEqual([]); });
  it('명령은 앞 상태를 바꾸지 않는다', () => { const s = newState(), c = JSON.stringify(s); burn(s, 1); saveDrawings(s, [true]); flag(s, 'x'); expect(JSON.stringify(s)).toBe(c); });
  it('기억 문장은 12개이고 두 쪽이 모두 있다', () => { expect(MEMORIES).toHaveLength(MEMORY_COUNT); for (const m of MEMORIES) { expect(m.mine.length).toBeLessThanOrEqual(45); for (const l of m.his.split('\n')) expect(l.length).toBeLessThanOrEqual(22); } });
});

/** 지키기 장면을 실제 규칙으로 돌린다. bot은 초당 speed만큼 움직이며 고른 pick장 가운데 가장 위험한 그림을 문지른다. */
function guard(speed: number, burns: number, pick = 4, G = GUARD) {
  const f = new Field(); f.d.fill(2); let light = G.light, left = burns, x = .5, y = .5, a = 0; const alive = G.list.map(() => true), dt = 1 / 60;
  for (let i = 0; i < G.secs * 60; i++) {
    f.tick(dt, G.fog);
    const m = G.list.map(t => f.match(t)); m.forEach((v, k) => { if (v < G.lose) alive[k] = false; });
    if (light <= 0 && left > 0) { left--; light = 60; }
    if (speed && light > 0) {
      const k = m.map((v, k) => [alive[k] && k < pick ? v : 9, k] as const).sort((p, q) => p[0] - q[0])[0]!; if (k[0] > .985) continue;
      const t = G.list[k[1]]!; a += .35; const gx = t.x + Math.cos(a) * t.r * .8, gy = t.y + Math.sin(a) * t.r * .45, L = Math.hypot(gx - x, (gy - y) / .5625), s = Math.min(1, speed * dt / (L || 1));
      x += (gx - x) * s; y += (gy - y) * s; light -= f.rub(x, y, .125, Math.min(.5, L * s * 5.5 + dt * .9), 2) * G.cost;
    }
  }
  return { saved: alive.filter(Boolean).length, light: Math.round(light) };
}
describe('Ch.1 그림 지키기의 난이도', () => {
  it('가만히 있으면 모두 잃는다', () => expect(guard(0, 0).saved).toBe(0));
  it('태우지 않으면 두세 장만 고르는 편이 낫고, 하나 태우면 넷을 다 지킬 수 있다', () => {
    const free = [1, 2, 3, 4].map(p => guard(1.6, 0, p).saved), one = guard(1.6, 1, 4).saved; console.log(JSON.stringify({ free, one, slow: guard(.8, 1, 3).saved }));
    expect(Math.max(...free)).toBeGreaterThanOrEqual(2); expect(Math.max(...free)).toBeLessThan(4); expect(free[3]!).toBeLessThan(Math.max(...free)); expect(one).toBe(4);
  });
});
