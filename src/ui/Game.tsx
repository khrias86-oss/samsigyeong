import { useEffect, useRef, useState } from 'react';
import { Field, type Era } from '../core/field';
import { Stage } from '../render/stage';
import { Sound } from '../audio/audio';
import type { Scene, Step, Who } from '../content/types';

const NAME: Record<Who, string> = { jinwoo: '서진우', yeonhwa: '연화', haneul: '하늘', ion: '이온', grandpa: '할아버지', jang: '장영실', haerin: '강해린', none: '' };
const ERA_OF: Partial<Record<Who, number>> = { jinwoo: 1, haerin: 1, grandpa: 1, yeonhwa: 2, jang: 2, haneul: 3, ion: 3 };
const MARK = ['', '■', '●', '⬡'], ERA = ['', '지금', '옛날', '앞날'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Game({ scene, onEnd }: { scene: Scene; onEnd: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [ring, setRing] = useState<Era | 0>(0), [hint, setHint] = useState(''), [err, setErr] = useState(''), [mute, setMute] = useState(false);
  const step = scene.steps[at]!; const S = useRef({ step: step as Step, ring: 0 as Era | 0, open: 1 as Era, touched: false }); const snd = useRef<Sound>(null!); snd.current ??= new Sound();
  if (S.current.step !== step) { S.current.step = step; }
  // 첫 발견의 순서를 지킨다: 한 층을 알아본 뒤에야 다음 층이 열린다
  if (step.t === 'reveal') S.current.open = step.era;
  S.current.ring = ring;
  const next = () => { setHint(''); setAt(a => Math.min(a + 1, scene.steps.length - 1)); };

  useEffect(() => { if (step.t === 'ring') { setRing(2); snd.current.play('n2_2', .5); next(); } if (step.t === 'end') onEnd(); }, [step]); // eslint-disable-line

  useEffect(() => {
    const f = new Field(); let st: Stage; try { st = new Stage(cv.current!); } catch { setErr('이 브라우저에서는 그림을 띄울 수 없습니다. 최신 사파리나 크롬으로 열어 주세요.'); return; }
    let raf = 0, last = performance.now(), dead = false, wow = 0, wowAt = 0, freeze = 0, frames = 0, t0 = last; const tilt: [number, number] = [0, 0]; let aim = [0, 0];
    const pt = new Map<number, { x: number; y: number }>(); let hold: number[] = [], done: boolean[] = [], cur: Step | null = null, progress = 0, moved = last;
    const el = cv.current!, s = snd.current;
    const brush = (x: number, y: number, dist: number, dt: number) => {
      const cap = S.current.ring || S.current.open; f.rub(x, y, .125, Math.min(.5, dist * 5.5 + dt * .9), cap);
      if (dist > .002) s.pluck(Math.max(1, f.eraAt(x, y)), y, dist * 30);
    };
    const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); s.start(); S.current.touched = true; const [x, y] = st.toArt(e.clientX, e.clientY); pt.set(e.pointerId, { x, y }); brush(x, y, .06, 0); s.pluck(1, y, 1); };
    const move = (e: PointerEvent) => {
      const p = pt.get(e.pointerId); aim = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; if (!p) return;
      const [x, y] = st.toArt(e.clientX, e.clientY), L = Math.hypot(x - p.x, (y - p.y) / .5625), n = Math.max(1, Math.ceil(L / .03));
      for (let i = 1; i <= n; i++) brush(p.x + (x - p.x) * i / n, p.y + (y - p.y) * i / n, L / n, 0); p.x = x; p.y = y;
    };
    const up = (e: PointerEvent) => pt.delete(e.pointerId);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; frames++;
      const c = S.current.step;
      if (c !== cur) { cur = c; hold = []; done = []; progress = 0; moved = now; if (c.t === 'wow') { wowAt = now; s.hush(true); } }
      if (now >= freeze) { for (const p of pt.values()) brush(p.x, p.y, 0, dt); f.tick(dt, c.t === 'targets' ? c.fog ?? 0 : 0); }
      const share = f.share(); if (c.t !== 'wow') s.mix(share);
      const deeper = share[1] + share[2] + share[3];
      const targets = c.t === 'targets' ? c.list.map((t, i) => {
        if (!done[i]) { const m = f.match(t); hold[i] = m > .72 ? (hold[i] ?? 0) + dt / .7 : 0; if (hold[i]! >= 1) { done[i] = true; freeze = now + 80; moved = now; s.play(`n${t.era}_${i + 1}`, .7); s.play('boom', .35); navigator.vibrate?.(18); if (!calm) box.current!.animate([{ transform: 'translateY(3px)' }, { transform: 'none' }], 160); } }
        else if (f.match(t) < .45) { done[i] = false; hold[i] = 0; }
        return { t, fill: done[i] ? 1 : Math.min(1, f.match(t) / .72) * .999 };
      }) : [];
      if (c.t === 'targets' && done.filter(Boolean).length === c.list.length) next();
      if (c.t === 'reveal') {
        const v = c.era === 1 ? deeper : c.era === 2 ? share[2] + share[3] : share[3];
        if (v > progress + .01) { progress = v; moved = now; }
        if (v >= c.ratio && !pt.size) next(); else if (v >= c.ratio * 2.2) next();
      }
      if ((c.t === 'reveal' || c.t === 'targets') && c.hint && now - moved > 9000) setHint(c.hint);
      if (c.t === 'wow') { const k = (now - wowAt) / 1000; if (k > 1.2 && !wow) { wow = .001; s.hush(false); s.play('boom', .9); [1, 2, 3].forEach(e => s.play(`n${e}_${e}`, .7)); s.mix([0, .4, .4, .4]); navigator.vibrate?.([30, 40, 60]); if (!calm) box.current!.animate([{ transform: 'scale(1.025)' }, { transform: 'none' }], 500); } if (wow) wow = Math.min(1, wow + dt * (calm ? 3 : 1.4)); if (k > 3) next(); }
      const drift = calm ? 0 : .3; tilt[0] += ((aim[0]! + Math.sin(now / 2600) * drift) - tilt[0]) * .05; tilt[1] += (aim[1]! - tilt[1]) * .05;
      st.draw({ depth: f.d, time: calm ? 0 : now / 1000, tilt, wow, calm: +calm, targets, hint: [.5, .56, S.current.touched ? 0 : 1] });
      if (now - t0 > 1000) { (window as any).__fps = Math.round(frames * 1000 / (now - t0)); frames = 0; t0 = now; }
    };
    (window as any).__field = f;
    st.load(scene.art).then(() => { if (!dead) { last = performance.now(); raf = requestAnimationFrame(loop); (window as any).__ready = performance.now(); } }).catch(() => setErr('그림을 불러오지 못했습니다. 연결을 확인하고 다시 열어 주세요.'));
    const vis = () => s.hush(document.hidden); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, [scene]); // eslint-disable-line

  const say = step.t === 'say' ? step : null;
  return <div className="stage" ref={box}>
    <canvas ref={cv} aria-label="하얀 거울. 문지르면 그림이 드러난다" />
    {err && <p className="err">{err}</p>}
    {say && <button className={`say e${ERA_OF[say.who] ?? 0}`} onClick={next}><b>{NAME[say.who]}</b><span aria-live="polite">{say.text}</span><i aria-hidden>▾</i></button>}
    {hint && !say && <p className="hint" role="status">{hint}</p>}
    {ring > 0 && !say && step.t === 'targets' && <div className="ring" role="radiogroup" aria-label="깊이 고리">{([1, 2, 3] as Era[]).map(e => <button key={e} role="radio" aria-checked={ring === e} className={`e${e}`} onClick={() => { setRing(e); snd.current.play(`n${e}_2`, .5); }}><i aria-hidden>{MARK[e]}</i>{ERA[e]}</button>)}</div>}
    {at > 0 && <button className="mute" aria-label={mute ? '소리 켜기' : '소리 끄기'} onClick={() => { snd.current.muted = !mute; snd.current.hush(!mute); setMute(!mute); }}>{mute ? '소리 켜기' : '소리 끄기'}</button>}
  </div>;
}
