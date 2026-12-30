import { H, W, type Target } from '../core/field';
const VS = `#version 300 es
in vec2 p; out vec2 s; void main(){ s=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 s; out vec4 o;
uniform sampler2D dep,a1,a2,a3; uniform vec2 res; uniform float time,wow,calm; uniform vec2 tilt; uniform vec4 tg[4]; uniform float tgOn[4]; uniform vec3 hint;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15; }
float D(vec2 u){ return texture(dep,u).r*3.; }
vec3 art(sampler2D t,vec2 u,float k){ return texture(t,u+tilt*k*(u.y-.35)).rgb; }
vec2 rot(vec2 p,float a){ float c=cos(a),z=sin(a); return vec2(c*p.x-z*p.y,z*p.x+c*p.y); }
/* 떠다니는 조각: 칸마다 하나씩, 아래(또는 위)로 흐른다 */
float bits(vec2 q,float sc,float fall,float sway,vec2 sz){ q*=sc; q.y-=time*fall; float col=floor(q.x); q.y+=h(vec2(col,3.))*9.; vec2 id=vec2(col,floor(q.y)); vec2 f=fract(q)-.5; float r=h(id); if(r>.45) return 0.;
  f+=vec2(sin(time*(1.+r)+r*40.)*sway,(r-.22)*.8); f=rot(f,time*(r-.2)*3.+r*9.); return smoothstep(1.,.55,length(f/sz)); }
/* 시대마다 그림이 스스로 움직인다. time이 0이면(움직임 줄이기) 모두 멈춘다 */
vec2 mv1(vec2 u){ float sky=smoothstep(.52,.36,u.y), g=n(u*vec2(3.2,5.)+4.)*6.283; vec2 k=vec2(sin(time*1.25+g+u.y*9.),cos(time*.9+g))*vec2(.010,.0055)*sky*min(1.,time);
  float crowd=smoothstep(.62,.66,u.y)*smoothstep(.84,.80,u.y); k.y+=abs(sin(time*3.4+floor(u.x*26.)*1.9))*.0028*crowd*min(1.,time); return u+k; }
vec2 mv2(vec2 u){ vec2 r=vec2(.278,.094), p=(u-vec2(.5,.773))/r; if(dot(p,p)<1.) u=vec2(.5,.773)+rot(p,time*.16)*r; return u; }
vec2 mv3(vec2 u){ vec2 p=(u-vec2(.6,-.02))/vec2(1.,.5625); float l=length(p); float a=sin(time*.35)*.16*smoothstep(.42,.05,l); u=vec2(.6,-.02)+rot(p,a)*vec2(1.,.5625); float gl=smoothstep(.70,.95,u.x)*smoothstep(.62,.4,u.y); u.x+=sin(time*.8+u.y*14.)*.0022*gl; return u; }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
void main(){
  float ar=res.x/res.y, ia=.5625; vec2 u=vec2(s.x,1.-s.y);
  if(ar<ia) u.x=(u.x-.5)*ar/ia+.5; else u.y=(u.y-.5)*ia/ar+.5;
  vec2 q=vec2(u.x,u.y/ia);
  float w1=fbm(q*9.+vec2(time*.05,time*.03)), w2=fbm(q*26.+9.);
  float d=D(u+(vec2(w1,fbm(q*9.+20.))-.5)*.045)+(w2-.5)*.34;
  d=mix(d,floor(u.x*3.+(w1-.5)*.12)+1.,wow);
  vec2 v1=mv1(u),v2=mv2(u),v3=mv3(u); float live=min(1.,time);
  vec3 c1=art(a1,v1,.010), c2=art(a2,v2,.014), c3=art(a3,v3,.018);
  c1=mix(c1,vec3(1.,.80,.82),bits(q+vec2(time*.03,0),7.,-.55,.28,vec2(.10,.06))*.9*live);
  float st=smoothstep(.34,.62,lum(c2))*smoothstep(.40,.30,u.y); c2+=vec3(1.,.85,.5)*st*pow(.5+.5*sin(time*2.2+n(q*24.)*40.),3.)*.75*live;
  float sh=fract(time*.11); vec2 sp=q-vec2(.05+sh*2.6,.10+sh*.9); sp=rot(sp,-.33); c2+=vec3(1.,.92,.7)*smoothstep(.003,.0,abs(sp.y))*smoothstep(-.20,.0,sp.x)*step(sp.x,0.)*step(sh,.45)*smoothstep(.62,.45,u.y)*live;
  c3+=vec3(.55,.95,.85)*bits(q+vec2(sin(time*.2)*.1,0),6.,.35,.3,vec2(.05,.10))*.75*live; c3+=vec3(1.,.9,.65)*.13*live*smoothstep(.55,.0,u.y)*(.5+.5*sin(time*.6+u.x*11.-u.y*4.));
  float e=.0016; float g=abs(lum(texture(a1,u+vec2(e,0)).rgb)-lum(texture(a1,u-vec2(e,0)).rgb))+abs(lum(texture(a1,u+vec2(0,e*.56)).rgb)-lum(texture(a1,u-vec2(0,e*.56)).rgb));
  float grain=h(q*900.);
  vec3 paper=vec3(.972,.958,.93)-(w2-.5)*.035-(grain-.5)*.025;
  float breathe=.62+.38*sin(time*.9+w1*7.);
  vec3 fog=mix(paper,vec3(.36,.37,.42),clamp(g*1.7,0.,.42)*breathe);
  float t1=smoothstep(.42,.60,d), t2=smoothstep(1.42,1.58,d), t3=smoothstep(2.42,2.58,d);
  float disp=(1.-abs(clamp((d-2.45)/.35,-1.,1.)));
  if(disp>0.) c3=vec3(art(a3,v3+vec2(.012*disp,0),.018).r,c3.g,art(a3,v3-vec2(.012*disp,0),.018).b);
  vec3 c=mix(fog,c1,t1);
  c*=1.-.38*smoothstep(.16,.0,abs(d-.60))*t1;
  c=mix(c,c2,t2);
  float gold=smoothstep(.13,.0,abs(d-1.5))*(.55+.75*step(.80,grain));
  c+=vec3(.95,.70,.28)*gold*.75;
  c=mix(c,c3,t3);
  c+=(.5+.5*cos(6.283*(d*3.+vec3(0,.33,.67))))*smoothstep(.12,.0,abs(d-2.5))*.55;
  for(int i=0;i<4;i++){ if(tg[i].z<=0.) continue; vec2 v=(u-tg[i].xy)/vec2(1,ia); float r=length(v), R=tg[i].z;
    float ring=smoothstep(.0045,.0,abs(r-R)); float an=atan(v.y,v.x)/6.283+.5;
    vec3 tint=tg[i].w<1.5?vec3(.20,.42,.85):tg[i].w<2.5?vec3(.93,.70,.25):vec3(.15,.78,.70);
    float fill=step(an,tgOn[i]); c=mix(c,vec3(.10,.13,.2),smoothstep(.011,.0,abs(r-R))*.5); c=mix(c,mix(mix(vec3(1),tint,.55),tint,fill),ring*(.75+.25*sin(time*3.)*(1.-calm))); }
  if(hint.z>0.){ float r=length((u-hint.xy)/vec2(1,ia)); float R=.06+.05*fract(time*.55); c=mix(c,vec3(.80,.50,.22),hint.z*(smoothstep(.006,.0,abs(r-R))*(1.-fract(time*.55))+smoothstep(.045,.0,r)*.55)); }
  vec2 vg=s-.5; c*=1.-dot(vg,vg)*.32; o=vec4(c,1);
}`;
export interface FrameIn { depth: Float32Array; time: number; tilt: [number, number]; wow: number; calm: number; targets: { t: Target; fill: number }[]; hint: [number, number, number] }

export class Stage {
  private gl: WebGL2RenderingContext; private pr: WebGLProgram; private bytes = new Uint8Array(W * H); private u: Record<string, WebGLUniformLocation | null> = {};
  constructor(private cv: HTMLCanvasElement) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.gl = gl; const pr = gl.createProgram()!;
    for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
      const sh = gl.createShader(k)!; gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
      gl.attachShader(pr, sh);
    }
    gl.linkProgram(pr); gl.useProgram(pr); this.pr = pr;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    this.tex(0); ['dep', 'a1', 'a2', 'a3'].forEach((n, i) => gl.uniform1i(this.loc(n), i));
  }
  private loc(n: string) { return (this.u[n] ??= this.gl.getUniformLocation(this.pr, n)); }
  private tex(i: number) {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k!, v!);
  }
  async load(art: string[]) {
    const imgs = await Promise.all(art.map(async n => { const i = new Image(); i.src = `${import.meta.env.BASE_URL}art/${n}.webp`; await i.decode(); return i; }));
    imgs.forEach((im, i) => { this.tex(i + 1); this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGB, this.gl.RGB, this.gl.UNSIGNED_BYTE, im); });
  }
  /** 화면 좌표(px) → 그림 좌표(0..1) */
  toArt(px: number, py: number): [number, number] {
    const r = this.cv.getBoundingClientRect(), ar = r.width / r.height; let x = (px - r.left) / r.width, y = (py - r.top) / r.height;
    if (ar < .5625) x = (x - .5) * ar / .5625 + .5; else y = (y - .5) * .5625 / ar + .5;
    return [x, y];
  }
  draw(f: FrameIn) {
    const gl = this.gl, k = Math.min(devicePixelRatio, 2), w = Math.round(this.cv.clientWidth * k), h = Math.round(this.cv.clientHeight * k);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    gl.viewport(0, 0, w, h);
    for (let i = 0; i < f.depth.length; i++) this.bytes[i] = f.depth[i]! * 85;
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, H, 0, gl.RED, gl.UNSIGNED_BYTE, this.bytes); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.uniform2f(this.loc('res'), w, h); gl.uniform1f(this.loc('time'), f.time); gl.uniform1f(this.loc('wow'), f.wow); gl.uniform1f(this.loc('calm'), f.calm);
    gl.uniform2f(this.loc('tilt'), ...f.tilt); gl.uniform3f(this.loc('hint'), ...f.hint);
    const tg = new Float32Array(16), on = new Float32Array(4);
    f.targets.slice(0, 4).forEach(({ t, fill }, i) => { tg.set([t.x, t.y, t.r, t.era], i * 4); on[i] = fill; });
    gl.uniform4fv(this.loc('tg'), tg); gl.uniform1fv(this.loc('tgOn'), on);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
