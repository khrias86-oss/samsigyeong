import type { Guard, Scene } from './types';
import { MEMORIES } from './memories';
import type { State } from '../core/state';

/** 별자리 그림 네 장 지키기. 값은 state.test.ts의 모의 플레이로 맞춘다 */
export const GUARD: Guard = { secs: 40, fog: .95, light: 60, cost: 110, lose: .3,
  list: [{ x: .31, y: .2, r: .09, era: 2 }, { x: .69, y: .3, r: .09, era: 2 }, { x: .32, y: .56, r: .09, era: 2 }, { x: .67, y: .69, r: .09, era: 2 }] };
const saved = (s: State) => s.drawings.filter(Boolean).length, burnt = (s: State) => s.burned.length > 0;
/** Ch.1 하얀 거울. 첫 말이 나오기 전까지 화면에 글자를 두지 않는다. */
export const ch01: Scene = {
  id: 'ch01', art: ['gate_2026', 'gate_1442', 'gate_2100'],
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
    { t: 'say', who: 'haneul', text: '그거예요. 여기 노래도, 벽화도\n그렇게 하얘졌어요.' },
    { t: 'say', who: 'yeonhwa', text: '안 되오. 저기 걸어 둔 것이\n내가 삼 년을 그린 별이오.' },
    { t: 'say', who: 'haneul', text: '제가 막아 볼게요. 조금만요.\n그동안 손을 멈추지 마세요!' },
    { t: 'guard', ...GUARD },
    { t: 'say', who: 'haneul', text: '멈췄어요. 멈춘 거 맞죠?\n하나, 둘, 셋… 네, 멈췄어요.' },
    { t: 'say', who: 'yeonhwa', text: '네 장 모두 남았소.\n…손이 떨려 셀 수가 없구려.', if: s => saved(s) === 4 },
    { t: 'say', who: 'yeonhwa', text: s => `${['', '한', '두', '세'][saved(s)]} 장은 남았소.\n없어진 별은 외워서 다시 그리리다.`, if: s => saved(s) > 0 && saved(s) < 4 },
    { t: 'say', who: 'yeonhwa', text: '…괜찮소. 별은 하늘에 있으니.\n종이가 없어진 것뿐이오.', if: s => saved(s) === 0 },
    { t: 'say', who: 'yeonhwa', text: '내 이름은 연화요.\n그림 뒤에 작게 적어 두었소.' },
    { t: 'say', who: 'jinwoo', text: '연화 씨.\n여기 그 그림이 있을지도 몰라요.' },
    { t: 'plaque' },
    { t: 'say', who: 'jinwoo', text: '…이름이 없어.' },
    { t: 'say', who: 'none', text: '전화가 한 통 와 있다.\n종로요양병원, 음성 메시지 1개.' },
    { t: 'say', who: 'grandpa', text: s => `진우야, 별일은 아니고.\n${MEMORIES[s.burned[0]!]!.his}`, if: burnt },
    { t: 'say', who: 'grandpa', text: '그냥, 그 생각이 나서.\n바쁘면 안 와도 된다.', if: burnt },
    { t: 'say', who: 'jinwoo', text: '무슨 말씀이지.\n…그런 일이 있었나?', if: burnt },
    { t: 'say', who: 'grandpa', text: '진우야, 별일은 아니고.\n시계 소리가 안 들려서 걸어 봤다.', if: s => !burnt(s) },
    { t: 'say', who: 'grandpa', text: '여긴 벽시계가 소리가 없어.\n바쁘면 안 와도 된다.', if: s => !burnt(s) },
    { t: 'choice', ask: '밤 아홉 시. 면회는 끝났고, 전화는 된다.', options: [{ label: '전화를 건다', flag: 'visit_ch1' }, { label: '내일 걸기로 한다', flag: 'later_ch1' }] },
    { t: 'say', who: 'grandpa', text: '어, 받네. 거기 시계 소리 좀\n들려주겠니. 아무거나.', if: s => s.flags.includes('visit_ch1') },
    { t: 'say', who: 'jinwoo', text: '휴대폰을 거울 옆에 내려놓았다.\n거울이, 똑딱거리고 있었다.', if: s => s.flags.includes('visit_ch1') },
    { t: 'say', who: 'jinwoo', text: '휴대폰을 엎어 놓았다.\n거울이, 똑딱거리고 있었다.', if: s => s.flags.includes('later_ch1') },
    { t: 'end' },
  ],
};
