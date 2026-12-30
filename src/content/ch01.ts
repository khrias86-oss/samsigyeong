import type { Scene } from './types';
/** Ch.1 하얀 거울 앞부분. 첫 말이 나오기 전까지 화면에 글자를 두지 않는다. */
export const ch01a: Scene = {
  id: 'ch01a', art: ['gate_2026', 'gate_1442', 'gate_2100'],
  steps: [
    { t: 'reveal', era: 1, ratio: .1 },
    { t: 'say', who: 'jinwoo', text: '김이 서린 줄 알았는데.\n거울 안쪽이 하얘.' },
    { t: 'reveal', era: 2, ratio: .035, hint: '닦은 데를 한 번 더 문질러 본다' },
    { t: 'say', who: 'jinwoo', text: '…광화문 밑에\n광화문이 또 있다.' },
    { t: 'reveal', era: 3, ratio: .03, hint: '더 깊이 닦아 본다' },
    { t: 'say', who: 'jinwoo', text: '이건 옛날이 아니야.\n아직 없는 서울이야.' },
    { t: 'say', who: 'yeonhwa', text: '거기, 누구요.\n남의 하늘을 그리 북북 문지르는 이가.' },
    { t: 'say', who: 'jinwoo', text: '들려요? 여기 박물관인데요.' },
    { t: 'say', who: 'yeonhwa', text: '여긴 서운관이오.\n유리 너머에서 손바닥이 보이오.' },
    { t: 'say', who: 'haneul', text: '잠깐, 두 분 다 들려요?\n저는 하늘이에요. 2100년이고요.' },
    { t: 'say', who: 'yeonhwa', text: '테두리의 고리를 돌려 보시오.\n깊이를 붙들어 줄 것이오.' },
    { t: 'ring' },
    { t: 'targets', hint: '고리로 깊이를 정하고, 세 자리를 저마다의 때에 맞춘다',
      list: [{ x: .5, y: .2, r: .1, era: 2 }, { x: .76, y: .42, r: .1, era: 3 }, { x: .4, y: .74, r: .1, era: 1 }] },
    { t: 'wow' },
    { t: 'say', who: 'haneul', text: '셋이 동시에 보여요.\n하나, 둘, 셋… 진짜네.' },
    { t: 'say', who: 'yeonhwa', text: '헌데 저쪽 끝이 다시 하얘지고 있소.' },
    { t: 'end' },
  ],
};
