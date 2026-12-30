/** 바탕음 셋은 늘 함께 돌고, 화면에 드러난 넓이가 크기를 정한다. */
export class Sound {
  private c?: AudioContext; private out?: GainNode; private buf = new Map<string, AudioBuffer>(); private pads: GainNode[] = []; muted = false; private last = 0;
  start() {
    if (this.c) { void this.c.resume(); return; }
    const c = (this.c = new AudioContext()); const lim = c.createDynamicsCompressor(); this.out = c.createGain(); this.out.gain.value = .8; this.out.connect(lim); lim.connect(c.destination);
    const names = ['boom', 'p1', 'p2', 'p3', ...[1, 2, 3].flatMap(e => [0, 1, 2, 3, 4].map(i => `n${e}_${i}`))];
    names.sort((a, b) => +b.startsWith('n1') - +a.startsWith('n1')).forEach(async n => {
      try { this.buf.set(n, await c.decodeAudioData(await (await fetch(`${import.meta.env.BASE_URL}snd/${n}.m4a`)).arrayBuffer())); } catch { return; }
      if (n[0] === 'p') { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf.get(n)!; s.loop = true; s.loopStart = .1; s.loopEnd = 8.1; g.gain.value = 0; s.connect(g); g.connect(this.out!); s.start(); this.pads[+n[1]! - 1] = g; }
    });
  }
  play(n: string, vol = .5) { const c = this.c, b = this.buf.get(n); if (!c || !b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(this.out!); s.start(); }
  pluck(era: number, y: number, speed: number) { const now = performance.now(); if (now - this.last < 150 - Math.min(60, speed * 40)) return; this.last = now; this.play(`n${era}_${Math.max(0, Math.min(4, Math.floor((1 - y) * 5)))}`, .18 + Math.min(.3, speed * .2)); }
  mix(share: number[]) { if (this.c) this.pads.forEach((g, i) => g.gain.setTargetAtTime(Math.min(.22, share[i + 1]! * .5), this.c!.currentTime, .5)); }
  hush(on: boolean) { if (this.c) this.out!.gain.setTargetAtTime(on || this.muted ? 0 : .8, this.c.currentTime, on ? .03 : .15); }
}
