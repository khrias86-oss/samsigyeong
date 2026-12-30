import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Drawing, Game, Watch } from './ui/Game';
import { MEMORIES } from './content/memories';
import type { State } from './core/state';
import { ch01 } from './content/ch01';
import './ui/style.css';
function App() {
  const [run, setRun] = useState(0), [end, setEnd] = useState<State | null>(null);
  return end ? <main className="end"><svg viewBox="0 0 80 20" className="row" aria-label={`지킨 그림 ${end.drawings.filter(Boolean).length}장`}>{[0, 1, 2, 3].map(i => <Drawing key={i} i={i} x={10 + i * 20} y={10} v={end.drawings[i] ? 1 : -1} />)}</svg>
    <p>{end.burned.length ? '연화의 별이 남은 자리에\n빈 문장이 하나 생겼다.' : '아무것도 태우지 않았다.\n사라진 별은 돌아오지 않는다.'}</p>
    {end.burned.map(i => <p key={i} className="burnt" aria-label="태운 기억">{MEMORIES[i]!.mine.replace(/[^ .,]/g, '　')}</p>)}
    <div className="wt"><Watch burned={end.burned.length} /></div><small>1장 끝. 2장 「돌함」은 만들고 있습니다.</small><button onClick={() => { setEnd(null); setRun(r => r + 1); }}>1장 다시 하기</button></main>
    : <Game key={run} scene={ch01} onEnd={s => setTimeout(() => setEnd(s), 700)} />;
}
createRoot(document.getElementById('root')!).render(<App />);
