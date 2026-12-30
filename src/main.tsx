import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Game } from './ui/Game';
import { ch01a } from './content/ch01';
import './ui/style.css';
function App() {
  const [run, setRun] = useState(0), [end, setEnd] = useState(false);
  return end ? <main className="end"><p>{'여기까지가 첫 시제품입니다.\n다음 장면을 만들고 있습니다.'}</p><button onClick={() => { setEnd(false); setRun(r => r + 1); }}>처음부터 다시</button></main>
    : <Game key={run} scene={ch01a} onEnd={() => setTimeout(() => setEnd(true), 900)} />;
}
createRoot(document.getElementById('root')!).render(<App />);
