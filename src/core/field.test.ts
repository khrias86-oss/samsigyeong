import { describe, expect, it } from 'vitest';
import { Field } from './field';
const settle = (f: Field, s = 2, fog = 0) => { for (let i = 0; i < s * 60; i++) f.tick(1 / 60, fog); };
describe('깊이 판', () => {
  it('문지를수록 지금 → 옛날 → 앞날로 깊어지고 3을 넘지 않는다', () => {
    const f = new Field(); const seen: number[] = [];
    for (let i = 0; i < 90; i++) { f.rub(.5, .5, .12, 2.6 / 60, 3); const e = f.eraAt(.5, .5); if (e !== seen.at(-1)) seen.push(e); }
    expect(seen).toEqual([0, 1, 2, 3]); expect(Math.max(...f.d)).toBeLessThanOrEqual(3);
  });
  it('깊이 고리에서 멈춘다', () => {
    const f = new Field(); for (let i = 0; i < 300; i++) f.rub(.5, .5, .12, .05, 2);
    settle(f); expect(f.eraAt(.5, .5)).toBe(2);
  });
  it('멈춘 곳을 더 문질러도 빛이 들지 않는다', () => {
    const f = new Field(); for (let i = 0; i < 300; i++) f.rub(.5, .5, .12, .05, 1);
    expect(f.rub(.5, .5, .05, .05, 1)).toBe(0);
  });
  it('고리를 얕게 돌리면 깊은 곳이 되돌아온다', () => {
    const f = new Field(); for (let i = 0; i < 300; i++) f.rub(.5, .5, .12, .05, 3);
    let used = 0; for (let i = 0; i < 300; i++) used += f.rub(.5, .5, .05, .05, 1);
    expect(f.eraAt(.5, .5)).toBe(1); expect(used).toBe(0);
  });
  it('안개는 가장자리부터 번지고 가운데가 늦게 지워진다', () => {
    const f = new Field(); for (let i = 0; i < 200; i++) f.rub(.5, .5, .3, .05, 1);
    settle(f, 1); const a = f.share()[1]; settle(f, 4, 1.5); const b = f.share()[1];
    expect(b).toBeLessThan(a); expect(b).toBeGreaterThan(0); expect(f.eraAt(.5, .5)).toBe(1);
  });
  it('목표 원은 맞는 시대일 때만 채워진다', () => {
    const f = new Field(), t = { x: .5, y: .5, r: .08, era: 2 as const };
    for (let i = 0; i < 300; i++) f.rub(.5, .5, .16, .05, 1); settle(f); expect(f.match(t)).toBe(0);
    for (let i = 0; i < 300; i++) f.rub(.5, .5, .16, .05, 2); settle(f); expect(f.match(t)).toBeGreaterThan(.95);
  });
});
