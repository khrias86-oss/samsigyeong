/** 깊이 판: 칸마다 0 안개 · 1 지금(2026) · 2 옛날(1442) · 3 앞날(2100). 화면을 모르는 순수 규칙. */
export const W = 90, H = 160;
export type Era = 1 | 2 | 3;
export interface Target { x: number; y: number; r: number; era: Era }

export class Field {
  d = new Float32Array(W * H);
  private rest = new Float32Array(W * H).fill(9);

  /** (x,y)는 그림 기준 0..1, r은 그림 폭 기준. 새로 닦은 깊이의 합을 돌려준다. */
  rub(x: number, y: number, r: number, amount: number, cap: number): number {
    const cx = x * W, cy = y * H, R = r * W;
    let used = 0;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(H - 1, cy + R); j++)
      for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(W - 1, cx + R); i++) {
        const q = Math.hypot(i + .5 - cx, j + .5 - cy) / R;
        if (q >= 1) continue;
        const k = j * W + i, v = this.d[k];
        this.rest[k] = 0;
        const a = amount * Math.min(1, (1 - q) * 1.8);
        // 고리보다 깊은 곳은 고리까지 되돌아온다. 되돌리는 데는 빛이 들지 않는다.
        if (v > cap) { this.d[k] = Math.max(cap, v - a); continue; }
        if (v === cap) continue;
        const nv = Math.min(cap, v + a);
        used += nv - v;
        this.d[k] = nv;
      }
    return used / (W * H);
  }

  /** 손을 뗀 칸은 가까운 시대로 가라앉고, fog가 있으면 하얀 쪽에서 번져 온다. */
  tick(dt: number, fog = 0): void {
    const d = this.d, prev = fog > 0 ? d.slice() : d;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i;
      this.rest[k] += dt;
      const v = prev[k];
      if (fog > 0 && v > 0 && this.rest[k] > .6) {
        const n = Math.min(i ? prev[k - 1] : 0, i < W - 1 ? prev[k + 1] : 0, j ? prev[k - W] : 0, j < H - 1 ? prev[k + W] : 0);
        if (n < v - .25) { d[k] = Math.max(0, v - fog * dt * (.5 + ((i * 7 + j * 13) % 10) / 10)); continue; }
      }
      if (this.rest[k] > .25) {
        const goal = Math.round(v), step = 1.6 * dt;
        d[k] = Math.abs(goal - v) <= step ? goal : v + Math.sign(goal - v) * step;
      }
    }
  }

  eraAt(x: number, y: number): number {
    return Math.round(this.d[Math.min(H - 1, Math.floor(y * H)) * W + Math.min(W - 1, Math.floor(x * W))]);
  }

  /** 원 안에서 목표 시대인 칸의 비율 */
  match(t: Target): number {
    const cx = t.x * W, cy = t.y * H, R = t.r * W;
    let n = 0, ok = 0;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(H - 1, cy + R); j++)
      for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(W - 1, cx + R); i++) {
        if (Math.hypot(i + .5 - cx, j + .5 - cy) > R) continue;
        n++; if (Math.round(this.d[j * W + i]) === t.era) ok++;
      }
    return n ? ok / n : 0;
  }

  /** 시대별로 드러난 넓이 [안개, 지금, 옛날, 앞날] */
  share(): [number, number, number, number] {
    const s: [number, number, number, number] = [0, 0, 0, 0];
    for (const v of this.d) s[Math.round(v)]++;
    return s.map(x => x / (W * H)) as typeof s;
  }
}
