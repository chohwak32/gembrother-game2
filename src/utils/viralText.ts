import type { SiteLocale } from '../contexts/LanguageContext';

export interface ViralText {
  heroKicker: string;
  heroTitleA: string;
  heroTitleB: string;
  heroSub: string;
  insertCoin: string;
  credit: string;
  pressStart: string;
  quizCta: string;
  shareCta: string;
  platformsLabel: string;
  navQuiz: string;
  ticker: string[];
  shareTitle: string;
  shareDefaultText: string;
  shareCopy: string;
  shareCopied: string;
  shareNative: string;
  shareGame: (title: string) => string;
  footerContinue: string;
  footerShare: string;
  floatShare: string;
}

export const VIRAL: Record<SiteLocale, ViralText> = {
  ko: {
    heroKicker: 'PLAYER 1 READY',
    heroTitleA: '그때 그 오락실,',
    heroTitleB: '지금 브라우저에서.',
    heroSub: '카트리지 입김 후~ 불던 손맛 그대로. 설치 없이 브라우저에서 바로 켜세요.',
    insertCoin: 'INSERT COIN',
    credit: 'CREDIT',
    pressStart: '코인을 눌러 게임 시작',
    quizCta: '내 레트로 레벨 테스트',
    shareCta: '친구 소환하기',
    platformsLabel: '지원 기종',
    navQuiz: '레트로 테스트',
    ticker: [
      '카트리지 입김 후~ 불면 켜진다는 전설',
      '오락실 100원 = 인생 3판',
      '저장 안 된 게임오버의 절망',
      '"엄마 나 이것만 하고 잘게"의 진실',
      '코나미 커맨드: 위 위 아래 아래 좌 우 좌 우 B A',
      '친구네 집 패미컴 원정대',
      '컨트롤러 선 길이만큼의 거리두기',
      '다 했다 싶으면 전원 껐다 켜는 새벽 3시',
    ],
    shareTitle: '친구에게 레트로 감성 퍼뜨리기',
    shareDefaultText: '🕹️ 설치 없이 브라우저에서 레트로 게임 한 판! 같이 추억 소환하자',
    shareCopy: '링크 복사',
    shareCopied: '복사 완료!',
    shareNative: '공유하기',
    shareGame: (t) => `🕹️ "${t}" 지금 브라우저에서 하는 중! 너도 한 판?`,
    footerContinue: 'CONTINUE? 친구한테 링크 보내고 2P 소환하기',
    footerShare: '2P 소환',
    floatShare: 'SHARE',
  },
  en: {
    heroKicker: 'PLAYER 1 READY',
    heroTitleA: 'That arcade you loved,',
    heroTitleB: 'now in your browser.',
    heroSub: 'Blow on the cartridge like old times. No install — just pop in a coin and play.',
    insertCoin: 'INSERT COIN',
    credit: 'CREDIT',
    pressStart: 'Press the coin to start',
    quizCta: 'Take the Retro Level Test',
    shareCta: 'Summon Player 2',
    platformsLabel: 'Supported systems',
    navQuiz: 'Retro Test',
    ticker: [
      'Blowing on the cartridge actually worked',
      'One quarter = three lives',
      'The pain of an unsaved game over',
      '"Just one more level, mom"',
      'Up, Up, Down, Down, Left, Right, Left, Right, B, A',
      'Sleepovers at the friend who owned the console',
      'Controller cable length = social distancing',
      '3 AM: turn it off and on one more time',
    ],
    shareTitle: 'Spread the retro vibes',
    shareDefaultText: '🕹️ Retro games right in your browser — no install. Wanna play a round?',
    shareCopy: 'Copy link',
    shareCopied: 'Copied!',
    shareNative: 'Share',
    shareGame: (t) => `🕹️ Playing "${t}" in my browser right now! Join me?`,
    footerContinue: 'CONTINUE? Send the link and summon Player 2',
    footerShare: 'Summon 2P',
    floatShare: 'SHARE',
  },
  ja: {
    heroKicker: 'PLAYER 1 READY',
    heroTitleA: 'あの頃のゲーセンを、',
    heroTitleB: 'ブラウザでもう一度。',
    heroSub: 'カートリッジにふーっと息を吹きかけた、あの感覚。インストール不要ですぐ遊べます。',
    insertCoin: 'INSERT COIN',
    credit: 'CREDIT',
    pressStart: 'コインを押してスタート',
    quizCta: 'レトロ度チェックテスト',
    shareCta: '友達を呼ぶ',
    platformsLabel: '対応機種',
    navQuiz: 'レトロテスト',
    ticker: [
      'カートリッジに息を吹きかけると動く伝説',
      '100円で人生3プレイ',
      'セーブし忘れたゲームオーバーの絶望',
      '「これだけやったら寝る」の真実',
      '上上下下左右左右BA',
      '友達の家のファミコン遠征',
      'コントローラーのコードの長さ＝距離感',
      'もう一回だけ電源入れ直す午前3時',
    ],
    shareTitle: 'レトロの懐かしさを広めよう',
    shareDefaultText: '🕹️ インストール不要、ブラウザでレトロゲーム！一緒に遊ぼう',
    shareCopy: 'リンクをコピー',
    shareCopied: 'コピーしました！',
    shareNative: 'シェア',
    shareGame: (t) => `🕹️「${t}」をブラウザで遊び中！一緒にやらない？`,
    footerContinue: 'CONTINUE? リンクを送って2Pを呼ぼう',
    footerShare: '2Pを呼ぶ',
    floatShare: 'SHARE',
  },
  zh: {
    heroKicker: 'PLAYER 1 READY',
    heroTitleA: '那间街机厅，',
    heroTitleB: '现在就在浏览器里。',
    heroSub: '还记得对着卡带呼一口气的手感吗？无需安装，投币即玩。',
    insertCoin: 'INSERT COIN',
    credit: 'CREDIT',
    pressStart: '点击硬币开始游戏',
    quizCta: '复古等级测试',
    shareCta: '召唤2P',
    platformsLabel: '支持机型',
    navQuiz: '复古测试',
    ticker: [
      '对着卡带吹一口气就能开机的传说',
      '一枚硬币 = 三条命',
      '忘记存档就Game Over的绝望',
      '“妈，我就玩这一关”的真相',
      '上上下下左右左右BA',
      '去朋友家蹭红白机的远征',
      '手柄线有多长，距离就有多远',
      '凌晨3点再重启一次的执念',
    ],
    shareTitle: '把复古情怀传给朋友',
    shareDefaultText: '🕹️ 无需安装，浏览器直接玩复古游戏！一起来一局？',
    shareCopy: '复制链接',
    shareCopied: '已复制！',
    shareNative: '分享',
    shareGame: (t) => `🕹️ 我正在浏览器里玩「${t}」！要不要一起？`,
    footerContinue: 'CONTINUE? 发链接召唤2P',
    footerShare: '召唤2P',
    floatShare: 'SHARE',
  },
};
