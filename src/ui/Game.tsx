import { useEffect, useRef, useState } from 'react';
import { Field, type Era } from '../core/field';
import { Stage } from '../render/stage';
import { Sound } from '../audio/audio';
import type { Scene, Step, Who } from '../content/types';
import { burn, flag, newState, offer, saveDrawings, setLight, spend, type State } from '../core/state';
import { MEMORIES } from '../content/memories';

const NAME: Record<Who, string> = { jinwoo: '서진우', yeonhwa: '연화', haneul: '하늘', ion: '이온', grandpa: '할아버지', jang: '장영실', haerin: '강해린', none: '' };
const ERA_OF: Partial<Record<Who, number>> = { jinwoo: 1, haerin: 1, grandpa: 1, yeonhwa: 2, jang: 2, haneul: 3, ion: 3 };
const MARK = ['', '■', '●', '⬡'], ERA = ['', '지금', '옛날', '앞날'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 별자리 그림 넷. 원 중심 기준, 지름 18 */
const STARS = [[[-5, -3], [-1, -5], [2, -1], [6, 1], [1, 5]], [[-6, 2], [-3, -4], [1, -2], [4, -6], [5, 4], [-1, 5]], [[-4, -5], [-4, 1], [0, 3], [5, 2], [3, -4]], [[-6, -1], [-2, 1], [1, -4], [4, 0], [2, 6]]];
export function Drawing({ i, x, y, v }: { i: number; x: number; y: number; v: number }) {
  return <g transform={`translate(${x} ${y})`} style={{ opacity: v < 0 ? .28 : .35 + v * .65 }} stroke={v < 0 ? '#6b6d76' : '#ffd98a'} fill={v < 0 ? 'none' : '#fff3cf'}>
    <polyline points={STARS[i]!.map(p => p.join()).join(' ')} fill="none" strokeWidth=".35" strokeDasharray={v < 0 ? '1 1' : undefined} />{STARS[i]!.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={k % 2 ? .8 : 1.1} strokeWidth=".25" />)}</g>;
}
export function Watch({ burned }: { burned: number }) {
  return <svg viewBox="-20 -20 40 40" aria-hidden><circle r="17.5" fill="#f4ead2" stroke="#8a6420" strokeWidth="2.4" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-14.5" x2="0" y2="-10" transform={`rotate(${i * 30})`} stroke={i < 12 - burned ? '#1c2430' : '#d9cdb2'} strokeWidth="2" strokeLinecap="round" />)}<path d="M0 0V-8M0 0L5.5 3" stroke="#8a6420" strokeWidth="1.6" strokeLinecap="round" /></svg>;
}
function Burn({ s, onBurn, onClose }: { s: State; onBurn: (i: number) => void; onClose: () => void }) {
  const [pick, setPick] = useState(-1), [gone, setGone] = useState(false);
  return <div className="burn" role="dialog" aria-modal="true" aria-label="기억 태우기">
    <p>{gone ? '' : '시계가 뜨겁다.\n하나를 태우면 빛이 된다.'}</p>
    {offer(s).map(i => <button key={i} disabled={gone} aria-pressed={pick === i} className={gone ? (pick === i ? 'going' : 'rest') : ''} onClick={() => setPick(i)}>{[...MEMORIES[i]!.mine].map((c, k) => <span key={k} style={{ animationDelay: `${(k * 37) % 23 * 70}ms` }}>{c}</span>)}</button>)}
    <div>{!gone && <><button className="no" onClick={onClose}>태우지 않는다</button><button className="yes" disabled={pick < 0} onClick={() => { setGone(true); setTimeout(() => onBurn(pick), 2300); }}>태운다</button></>}</div>
  </div>;
}

export function Game({ scene, onEnd }: { scene: Scene; onEnd: (s: State) => void }) {
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [ring, setRing] = useState<Era | 0>(0), [hint, setHint] = useState(''), [err, setErr] = useState(''), [mute, setMute] = useState(false);
  const [g, setG] = useState<State>(newState), gr = useRef(g); const [sheet, setSheet] = useState(false), [hud, setHud] = useState<{ light: number; m: number[] } | null>(null);
  const put = (n: State) => { gr.current = n; setG(n); };
  const step = scene.steps[at]!; const S = useRef({ step: step as Step, ring: 0 as Era | 0, open: 1 as Era, touched: false, pause: false }); const snd = useRef<Sound>(null!); snd.current ??= new Sound();
  if (S.current.step !== step) { S.current.step = step; }
  // 첫 발견의 순서를 지킨다: 한 층을 알아본 뒤에야 다음 층이 열린다
  if (step.t === 'reveal') S.current.open = step.era;
  S.current.ring = ring; S.current.pause = sheet;
  const next = () => { setHint(''); setAt(a => { let n = a + 1; while (n < scene.steps.length - 1 && scene.steps[n]!.if && !scene.steps[n]!.if!(gr.current)) n++; return Math.min(n, scene.steps.length - 1); }); };

  useEffect(() => { if (step.t === 'ring') { setRing(2); snd.current.play('n2_2', .5); next(); } if (step.t === 'end') onEnd(gr.current); }, [step]); // eslint-disable-line

  useEffect(() => {
    const f = new Field(); let st: Stage; try { st = new Stage(cv.current!); } catch { setErr('이 브라우저에서는 그림을 띄울 수 없습니다. 최신 사파리나 크롬으로 열어 주세요.'); return; }
    let raf = 0, last = performance.now(), dead = false, wow = 0, wowAt = 0, freeze = 0, frames = 0, t0 = last; const tilt: [number, number] = [0, 0]; let aim = [0, 0];
    const pt = new Map<number, { x: number; y: number }>(); let hold: number[] = [], done: boolean[] = [], cur: Step | null = null, progress = 0, moved = last, left = 0, alive: boolean[] = [], hudAt = 0;
    const el = cv.current!, s = snd.current;
    const brush = (x: number, y: number, dist: number, dt: number) => {
      const c = S.current.step, G = c.t === 'guard' ? c : null; if (S.current.pause || (G && gr.current.light <= 0)) return;
      const used = f.rub(x, y, .125, Math.min(.5, dist * 5.5 + dt * .9), G ? 2 : S.current.ring || S.current.open); if (G && used) gr.current = spend(gr.current, used * G.cost);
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
      if (c !== cur) { cur = c; hold = []; done = []; progress = 0; moved = now; if (c.t === 'wow') { wowAt = now; s.hush(true); } if (c.t === 'guard') { f.d.fill(2); wow = 0; left = c.secs; alive = c.list.map(() => true); gr.current = setLight(gr.current, c.light); } if (c.t === 'plaque') f.d.fill(1); }
      if (now >= freeze && !S.current.pause) { for (const p of pt.values()) brush(p.x, p.y, 0, dt); f.tick(dt, c.t === 'targets' ? c.fog ?? 0 : c.t === 'guard' ? c.fog : 0); }
      const share = f.share(); if (c.t !== 'wow') s.mix(share);
      const deeper = share[1] + share[2] + share[3];
      const targets = c.t === 'targets' ? c.list.map((t, i) => {
        if (!done[i]) { const m = f.match(t); hold[i] = m > .72 ? (hold[i] ?? 0) + dt / .7 : 0; if (hold[i]! >= 1) { done[i] = true; freeze = now + 80; moved = now; s.play(`n${t.era}_${i + 1}`, .7); s.play('boom', .35); navigator.vibrate?.(18); if (!calm) box.current!.animate([{ transform: 'translateY(3px)' }, { transform: 'none' }], 160); } }
        else if (f.match(t) < .45) { done[i] = false; hold[i] = 0; }
        return { t, fill: done[i] ? 1 : Math.min(1, f.match(t) / .72) * .999 };
      }) : [];
      if (c.t === 'targets' && done.filter(Boolean).length === c.list.length) next();
      if (c.t === 'guard' && !S.current.pause) {
        left -= dt; const m = c.list.map(t => f.match(t));
        m.forEach((v, i) => { if (alive[i] && v < c.lose) { alive[i] = false; s.play(`n2_${4 - i}`, .3); s.play('boom', .25); } });
        if (now - hudAt > 90) { hudAt = now; setHud({ light: gr.current.light, m: m.map((v, i) => alive[i] ? v : -1) }); if (gr.current.light <= 0) setHint('시계가 뜨겁다'); else setHint(''); }
        if (left <= 0) { setHud(null); setSheet(false); put(saveDrawings(gr.current, [...alive])); f.d.forEach((v, i) => { f.d[i] = Math.round(v); }); next(); }
      }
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
    (window as any).__field = f; (window as any).__state = () => gr.current;
    st.load(scene.art).then(() => { if (!dead) { last = performance.now(); raf = requestAnimationFrame(loop); (window as any).__ready = performance.now(); } }).catch(() => setErr('그림을 불러오지 못했습니다. 연결을 확인하고 다시 열어 주세요.'));
    const vis = () => s.hush(document.hidden); document.addEventListener('visibilitychange', vis);
    return () => { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, [scene]); // eslint-disable-line

  const say = step.t === 'say' ? { who: step.who, text: typeof step.text === 'function' ? step.text(g) : step.text } : null;
  return <div className="stage" ref={box}>
    <canvas ref={cv} aria-label="하얀 거울. 문지르면 그림이 드러난다" />
    {err && <p className="err">{err}</p>}
    {say && <button className={`say e${ERA_OF[say.who] ?? 0}`} onClick={next}><b>{NAME[say.who]}</b><span aria-live="polite">{say.text}</span><i aria-hidden>▾</i></button>}
    {step.t === 'guard' && hud && <>
      <svg className="over" viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden>{step.list.map((t, i) => <Drawing key={i} i={i} x={t.x * 90} y={t.y * 160} v={hud.m[i]!} />)}</svg>
      <svg className="sun" viewBox="0 0 200 34" role="img" aria-label={`남은 빛 ${Math.round(hud.light / 10) * 10}%`}><path d="M10 28Q100 -8 190 28" pathLength="100" /><path d="M10 28Q100 -8 190 28" pathLength="100" strokeDasharray={`${hud.light} 100`} /></svg>
      <button className={`watch ${hud.light < 22 ? 'hot' : ''}`} aria-label={`할아버지 시계. 남은 기억 ${12 - g.burned.length}개`} onClick={() => setSheet(true)}><Watch burned={g.burned.length} /></button></>}
    {sheet && <Burn s={gr.current} onClose={() => setSheet(false)} onBurn={i => { put(burn(gr.current, i)); snd.current.play('n1_0', .6); setSheet(false); setHint(''); }} />}
    {step.t === 'plaque' && <button className="plaque" onClick={next}><small>유물 1442-07</small><strong>별자리 그림</strong><svg viewBox="0 0 80 20" aria-hidden>{[0, 1, 2, 3].map(i => <Drawing key={i} i={i} x={10 + i * 20} y={10} v={g.drawings[i] ? 1 : -1} />)}</svg><dl><dt>시대</dt><dd>조선 세종 24년</dd><dt>그린이</dt><dd className="blank" aria-label="비어 있음" /></dl><i aria-hidden>▾</i></button>}
    {step.t === 'choice' && <div className="choice"><p>{step.ask}</p>{step.options.map(o => <button key={o.flag} onClick={() => { put(flag(gr.current, o.flag)); next(); }}>{o.label}</button>)}</div>}
    {hint && !say && <p className="hint" role="status">{hint}</p>}
    {ring > 0 && !say && step.t === 'targets' && <div className="ring" role="radiogroup" aria-label="깊이 고리">{([1, 2, 3] as Era[]).map(e => <button key={e} role="radio" aria-checked={ring === e} className={`e${e}`} onClick={() => { setRing(e); snd.current.play(`n${e}_2`, .5); }}><i aria-hidden>{MARK[e]}</i>{ERA[e]}</button>)}</div>}
    {at > 0 && <button className="mute" aria-label={mute ? '소리 켜기' : '소리 끄기'} onClick={() => { snd.current.muted = !mute; snd.current.hush(!mute); setMute(!mute); }}>{mute ? '소리 켜기' : '소리 끄기'}</button>}
  </div>;
}
