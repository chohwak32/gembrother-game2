export type QuizTypeId = 'arcade' | 'famicom' | 'gameboy' | 'bit16' | 'fighter' | 'n64';

export interface QuizType {
  id: QuizTypeId;
  emoji: string;
  title: string;
  tagline: string;
  desc: string;
  systems: string;
  match: QuizTypeId;
}

export interface QuizQuestion {
  q: string;
  options: Array<{ text: string; type: QuizTypeId }>;
}

export interface QuizCopy {
  heading: string;
  sub: string;
  start: string;
  questionOf: (n: number, total: number) => string;
  resultLabel: string;
  retry: string;
  saveImage: string;
  shareResult: (title: string) => string;
  bestMatch: string;
  recommended: string;
  friendBanner: (title: string) => string;
  friendCta: string;
  cardFooter: string;
  types: Record<QuizTypeId, QuizType>;
  questions: QuizQuestion[];
}

const KO: QuizCopy = {
  heading: '나는 어떤 레트로 게이머?',
  sub: '6문제로 알아보는 내 레트로 유형. 결과 카드를 친구에게 던져서 누가 더 진짜인지 가려보세요.',
  start: '테스트 시작',
  questionOf: (n, t) => `STAGE ${n}/${t}`,
  resultLabel: '나의 레트로 유형',
  retry: '다시 하기',
  saveImage: '결과 카드 저장',
  shareResult: (t) => `🕹️ 나의 레트로 유형은 "${t}"! 너는 어떤 유형이야?`,
  bestMatch: '찰떡궁합 2P',
  recommended: '추천 기종',
  friendBanner: (t) => `친구가 "${t}" 유형이 나왔어요. 당신은 뭐가 나올까요?`,
  friendCta: '나도 해보기',
  cardFooter: 'gembrother.com.de',
  types: {
    arcade: {
      id: 'arcade',
      emoji: '🪙',
      title: '오락실 동전 요정',
      tagline: '100원이면 세상을 구한다',
      desc: '주머니 속 동전 짤랑 소리가 BGM이던 사람. 한 판만 더 하다 어느새 해가 졌고, 뒤에서 기다리던 형의 시선도 이겨냈다.',
      systems: 'ARCADE · NEO GEO',
      match: 'fighter',
    },
    famicom: {
      id: 'famicom',
      emoji: '📺',
      title: '패미컴 키드',
      tagline: '카트리지 후~ 불면 다 된다',
      desc: '브라운관 앞에 앉아 8비트 음악에 인생을 맡긴 사람. 클리어보다 친구와 번갈아 하던 그 시간이 진짜 추억.',
      systems: 'FC/NES · SFC/SNES',
      match: 'gameboy',
    },
    gameboy: {
      id: 'gameboy',
      emoji: '🔋',
      title: '겜보이 통학러',
      tagline: '이불 속 액정 불빛의 주인공',
      desc: '건전지 한 쌍과 함께 버스·지하철·학교를 정복한 사람. 배터리 부족 경고음은 곧 공포 그 자체였다.',
      systems: 'GB · GBC · GBA',
      match: 'famicom',
    },
    bit16: {
      id: 'bit16',
      emoji: '🎼',
      title: '16비트 감성 장인',
      tagline: '배경음악만 들어도 스테이지가 떠오른다',
      desc: '슈퍼패미컴과 메가드라이브의 풍부한 사운드와 도트 아트를 사랑하는 사람. 명작 RPG의 엔딩 크레딧에서 울어본 적 있다.',
      systems: 'SFC/SNES · MEGA DRIVE · PC ENGINE',
      match: 'n64',
    },
    fighter: {
      id: 'fighter',
      emoji: '🥊',
      title: '대전격투 하드캐리',
      tagline: '커맨드 한 줄에 자존심을 건다',
      desc: '파동권 한 번에 환호하고, 한 번의 패배에 재도전을 외치던 사람. 옆자리 친구와의 승부는 늘 진심이었다.',
      systems: 'ARCADE · NEO GEO · MEGA DRIVE',
      match: 'arcade',
    },
    n64: {
      id: 'n64',
      emoji: '🎮',
      title: '4인 대전 주모자',
      tagline: '컨트롤러 4개 꽂으면 우정은 시험대',
      desc: '친구들을 한 방에 모아놓고 판을 벌린 사람. 우정과 승부욕 사이에서 늘 아슬아슬한 줄타기를 했다.',
      systems: 'N64 · NDS · PS1',
      match: 'bit16',
    },
  },
  questions: [
    {
      q: '내가 처음 만난 게임기는?',
      options: [
        { text: '동네 오락실 기계', type: 'arcade' },
        { text: '친구네 집 패미컴 / 컴보이', type: 'famicom' },
        { text: '용돈 모아 산 게임보이', type: 'gameboy' },
        { text: '슈퍼패미컴 / 메가드라이브', type: 'bit16' },
      ],
    },
    {
      q: '게임하다 부모님께 들킨 순간은?',
      options: [
        { text: '오락실에서 학원 땡땡이치다가', type: 'arcade' },
        { text: '새벽에 몰래 TV 켜다가', type: 'famicom' },
        { text: '이불 속 게임보이 불빛이 새어 나와서', type: 'gameboy' },
        { text: '친구와 대전하다 소리 지르다가', type: 'fighter' },
      ],
    },
    {
      q: '가장 오래 붙잡고 있던 장르는?',
      options: [
        { text: '동전 넣고 하는 슈팅/벨트스크롤', type: 'arcade' },
        { text: '명작 RPG (엔딩까지 50시간)', type: 'bit16' },
        { text: '대전 격투 (커맨드 외우기)', type: 'fighter' },
        { text: '파티게임 / 레이싱 / 멀티플레이', type: 'n64' },
      ],
    },
    {
      q: '친구랑 싸운 이유 1위는?',
      options: [
        { text: '내 차례를 안 넘겨줘서', type: 'famicom' },
        { text: '세이브 파일을 날려서', type: 'gameboy' },
        { text: '대전에서 지고 억울해서', type: 'fighter' },
        { text: '4인 대전에서 몰빵 당해서', type: 'n64' },
      ],
    },
    {
      q: '게임오버 직후 내 첫마디는?',
      options: [
        { text: '"한 판만 더, 동전 있어!"', type: 'arcade' },
        { text: '"이번 판은 컨트롤러 탓이야"', type: 'n64' },
        { text: '"아... 저장 안 했는데"', type: 'gameboy' },
        { text: '"BGM 진짜 좋았는데..."', type: 'bit16' },
      ],
    },
    {
      q: '지금 가장 하고 싶은 건?',
      options: [
        { text: '오락실 감성으로 한 판 후다닥', type: 'arcade' },
        { text: '어릴 적 하던 8비트 게임 다시', type: 'famicom' },
        { text: '친구들 불러서 대전 한 판', type: 'fighter' },
        { text: 'OST 들으며 명작 RPG 다시', type: 'bit16' },
      ],
    },
  ],
};

const EN: QuizCopy = {
  heading: 'Which retro gamer are you?',
  sub: 'Six questions, one result card. Send it to a friend and see who is the real veteran.',
  start: 'Start the test',
  questionOf: (n, t) => `STAGE ${n}/${t}`,
  resultLabel: 'Your retro type',
  retry: 'Try again',
  saveImage: 'Save result card',
  shareResult: (t) => `🕹️ My retro type is "${t}"! What's yours?`,
  bestMatch: 'Best Player 2',
  recommended: 'Recommended systems',
  friendBanner: (t) => `Your friend got "${t}". What will you get?`,
  friendCta: 'Take the test',
  cardFooter: 'gembrother.com.de',
  types: {
    arcade: { id: 'arcade', emoji: '🪙', title: 'Arcade Coin Sprite', tagline: 'One coin can save the world', desc: 'Jingling coins were your background music. "One more round" turned into sunset, and you outlasted the kid waiting behind you.', systems: 'ARCADE · NEO GEO', match: 'fighter' },
    famicom: { id: 'famicom', emoji: '📺', title: 'Famicom Kid', tagline: 'Blow on the cartridge and it works', desc: 'You trusted your life to 8-bit music in front of a tube TV. Taking turns with friends mattered more than the ending.', systems: 'NES · SNES', match: 'gameboy' },
    gameboy: { id: 'gameboy', emoji: '🔋', title: 'Game Boy Commuter', tagline: 'Hero of the under-the-blanket glow', desc: 'You conquered buses and classrooms with two AA batteries. The low-battery beep was pure terror.', systems: 'GB · GBC · GBA', match: 'famicom' },
    bit16: { id: 'bit16', emoji: '🎼', title: '16-bit Soul Artisan', tagline: 'One melody and you see the stage', desc: 'You love the rich sound and pixel art of the 16-bit era, and you have cried during an RPG ending credit roll.', systems: 'SNES · MEGA DRIVE · PC ENGINE', match: 'n64' },
    fighter: { id: 'fighter', emoji: '🥊', title: 'Fighting Game Hardcarry', tagline: 'Your pride rides on one command', desc: 'A fireball made you cheer and one loss made you demand a rematch. Every match with the friend next to you was serious.', systems: 'ARCADE · NEO GEO · MEGA DRIVE', match: 'arcade' },
    n64: { id: 'n64', emoji: '🎮', title: 'Four-Player Ringleader', tagline: 'Four controllers, one friendship test', desc: 'You gathered everyone in one room and started the match, balancing friendship and rivalry on a knife edge.', systems: 'N64 · NDS · PS1', match: 'bit16' },
  },
  questions: [
    { q: 'What was your first game machine?', options: [{ text: 'A local arcade cabinet', type: 'arcade' }, { text: 'A friend’s Famicom / NES', type: 'famicom' }, { text: 'A Game Boy bought with pocket money', type: 'gameboy' }, { text: 'Super Famicom / Mega Drive', type: 'bit16' }] },
    { q: 'How did your parents catch you gaming?', options: [{ text: 'Skipping cram school for the arcade', type: 'arcade' }, { text: 'Sneaking the TV on at midnight', type: 'famicom' }, { text: 'Game Boy glow under the blanket', type: 'gameboy' }, { text: 'Screaming during a versus match', type: 'fighter' }] },
    { q: 'Which genre ate the most of your time?', options: [{ text: 'Coin-op shooters and beat-’em-ups', type: 'arcade' }, { text: 'Epic RPGs (50 hours to the ending)', type: 'bit16' }, { text: 'Fighting games and memorized commands', type: 'fighter' }, { text: 'Party, racing and multiplayer games', type: 'n64' }] },
    { q: 'Top reason you fought with a friend?', options: [{ text: 'They would not pass the controller', type: 'famicom' }, { text: 'They wiped my save file', type: 'gameboy' }, { text: 'I lost a versus match', type: 'fighter' }, { text: 'Everyone ganged up on me in 4P', type: 'n64' }] },
    { q: 'First words after Game Over?', options: [{ text: '"One more, I have coins!"', type: 'arcade' }, { text: '"The controller is broken"', type: 'n64' }, { text: '"Oh no, I did not save"', type: 'gameboy' }, { text: '"That soundtrack was so good..."', type: 'bit16' }] },
    { q: 'What do you want most right now?', options: [{ text: 'A quick arcade-style round', type: 'arcade' }, { text: 'That 8-bit game from childhood', type: 'famicom' }, { text: 'Friends over for a versus match', type: 'fighter' }, { text: 'An RPG with a great OST again', type: 'bit16' }] },
  ],
};

export const QUIZ_COPY: Record<'ko' | 'en' | 'ja' | 'zh', QuizCopy> = { ko: KO, en: EN, ja: EN, zh: EN };

export function isQuizTypeId(v: string | null): v is QuizTypeId {
  return v === 'arcade' || v === 'famicom' || v === 'gameboy' || v === 'bit16' || v === 'fighter' || v === 'n64';
}

export function scoreQuiz(answers: QuizTypeId[]): QuizTypeId {
  const tally = new Map<QuizTypeId, number>();
  for (const a of answers) tally.set(a, (tally.get(a) ?? 0) + 1);
  let best: QuizTypeId = answers[0] ?? 'arcade';
  let bestN = -1;
  // 동점이면 먼저 선택한 유형이 우선
  for (const a of answers) {
    const n = tally.get(a) ?? 0;
    if (n > bestN) {
      best = a;
      bestN = n;
    }
  }
  return best;
}
