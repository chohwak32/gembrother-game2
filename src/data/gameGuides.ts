import type { LocalizedGameTitles } from '../types/game';

export type SupportedLocale = 'ko' | 'en' | 'ja' | 'zh';

export interface GameGuideEntry {
  key: string;
  patterns: RegExp[];
  titles: Record<SupportedLocale, string>;
  intro: Record<SupportedLocale, string>;
  history: Record<SupportedLocale, string>;
  strategy: Record<SupportedLocale, string[]>;
}

const GAME_GUIDE_ENTRIES: GameGuideEntry[] = [
  {
    key: 'toy-story-2',
    patterns: [/toy\s*story\s*2/i, /토이\s*스토리\s*2/i, /トイ・ストーリー2/i, /玩具总动员2/i],
    titles: {
      ko: '토이 스토리 2: 버즈 라이트이어의 구조 작전',
      en: 'Toy Story 2: Buzz Lightyear to the Rescue',
      ja: 'トイ・ストーリー2 バズ・ライトイヤーの大作戦！',
      zh: '玩具总动员2：巴斯光年营救行动',
    },
    intro: {
      ko: '픽사 영화 《토이 스토리 2》를 바탕으로 한 3D 액션 어드벤처 게임입니다. 버즈 라이트이어를 조작해 코인·배터리·피자 플래닛 토큰을 모으며 스테이지를 돌파합니다.',
      en: 'A 3D action-adventure platformer based on Pixar’s Toy Story 2, where you control Buzz Lightyear across household and toy-store stages.',
      ja: 'ピクサー映画『トイ・ストーリー2』をもとにした3Dアクションアドベンチャー。バズ・ライトイヤーを操作してステージを攻略します。',
      zh: '改编自皮克斯动画《玩具总动员2》的3D动作冒险游戏，操控巴斯光年收集硬币与徽章完成关卡。',
    },
    history: {
      ko: '1999년 N64·PS1·드림캐스트로 출시되었으며, 당시 라이선스 캐릭터 게임 중에서도 레벨 구성과 조작감이 호평을 받았습니다.',
      en: 'Released in 1999 for N64, PS1, and Dreamcast, it stood out among licensed titles for its verticality and collectible progression.',
      ja: '1999年にN64・PS1・ドリームキャスト向けに発売され、立体的なステージ構成で評価されました。',
      zh: '1999年登陆N64、PS1与Dreamcast，在同期影改作品中以关卡探索度受到关注。',
    },
    strategy: {
      ko: [
        '공중 부양(호버)과 레이저 스핀을 조합해 높은 발판과 원거리 적을 동시에 처리하세요.',
        '각 구역의 피자 플래닛 토큰을 우선 확보하면 후반 보스·게이트 진행이 수월해집니다.',
        '체력 회복 아이템 위치를 기억해 두고 보스전 직전에 재방문하세요.',
      ],
      en: [
        'Combine hover jumps with laser spins to reach high ledges and stagger ranged enemies.',
        'Prioritize Pizza Planet tokens in each zone to unlock progression gates smoothly.',
        'Memorize health pickups near boss arenas for quick recovery.',
      ],
      ja: [
        'ホバリングとレーザースピンを組み合わせて高所や遠距離の敵を安全に突破しましょう。',
        '各エリアのピザ・プラネット・トークンを優先回収すると進行が楽になります。',
        'ボス戦前の回復アイテム配置を把握しておくと安定します。',
      ],
      zh: [
        '结合滞空悬浮与激光旋转攻击，可兼顾高台跳跃与远程敌人。',
        '优先收集各区域徽章，能更顺畅地开启后续关卡。',
        '记住首领战附近的回复道具位置以便及时补给。',
      ],
    },
  },
  {
    key: 'mario-3',
    patterns: [/super\s*mario\s*bros\.?\s*3/i, /슈퍼\s*마리오\s*브라더스\s*3/i, /スーパーマリオブラザーズ3/i],
    titles: {
      ko: '슈퍼 마리오 브라더스 3',
      en: 'Super Mario Bros. 3',
      ja: 'スーパーマリオブラザーズ3',
      zh: '超级马里奥兄弟3',
    },
    intro: {
      ko: '월드 맵 도입과 너구리 마리오·개구리 마리오 등 다양한 변신 슈트로 8개 월드를 모험하는 2D 플랫포머의 금자탑입니다.',
      en: 'A landmark 2D platformer introducing the world map and iconic power-ups like Raccoon Mario and Frog Mario.',
      ja: 'ワールドマップやタヌキマリオなど多彩な変身アクションを導入した2Dアクションの金字塔です。',
      zh: '引入世界地图与狸猫马里奥等变身机制的经典2D横版过关名作。',
    },
    history: {
      ko: '1988년 패미컴(NES)으로 발매되어 전 세계적인 메가히트를 기록했으며, 이후 마리오 시리즈 문법의 기준이 되었습니다.',
      en: 'Launched in 1988 on Famicom/NES, it became one of the best-selling non-bundled games of its era.',
      ja: '1988年にファミコン向けに発売され、世界的な大ヒットを記録しました。',
      zh: '1988年于FC/NES平台发售，奠定了后续马里奥系列的核心设计。',
    },
    strategy: {
      ko: [
        'P-윙이나 휘파람(Warp Whistle)은 난이도가 급상승하는 후반 월드나 요새 구간에 아껴 두세요.',
        '공중 게이지가 가득 찼을 때 점프하면 너구리 꼬리로 오래 활공할 수 있습니다.',
        '해머 브라더스 맵에서는 전투를 피하거나 구름 아이템으로 우회할 수 있습니다.',
      ],
      en: [
        'Save P-Wings and Warp Whistles for late-world fortresses and airships.',
        'Build full P-meter speed before jumping to sustain Raccoon flight.',
        'Use Cloud items to skip tough Hammer Bro encounters on the map.',
      ],
      ja: [
        'Pウィングや笛は後半の砦・飛行船ステージ用に温存するのがおすすめです。',
        '助走ゲージを最大にしてから飛ぶとしっぽ滑空を長く維持できます。',
        'マップ上の強敵は雲アイテムで迂回すると安全です。',
      ],
      zh: [
        'P之翼与笛子建议留到后期城堡或飞艇关卡使用。',
        '蓄满助跑槽后再起跳，可更长时间滑翔。',
        '善用云朵道具可绕开高难度敌人节点。',
      ],
    },
  },
  {
    key: 'metal-slug',
    patterns: [/metal\s*slug/i, /메탈\s*슬러그/i, /メタルスラッグ/i, /合金弹头/i],
    titles: {
      ko: '메탈 슬러그',
      en: 'Metal Slug',
      ja: 'メタルスラッグ',
      zh: '合金弹头',
    },
    intro: {
      ko: '정교한 도트 애니메이션과 호쾌한 화력전, 포로 구출 보너스가 어우러진 아케이드 런앤건 슈팅 게임입니다.',
      en: 'An arcade run-and-gun shooter famous for hand-crafted pixel art, heavy firepower, and POW rescue bonuses.',
      ja: '緻密なドット絵と爽快な銃撃戦、捕虜救出ボーナスが魅力のアクションシューティングです。',
      zh: '以细腻像素动画、爽快火力与解救战俘奖励著称的横版射击街机名作。',
    },
    history: {
      ko: '1996년 네오지오 MVS로 처음 등장한 뒤 시리즈화되며 2D 액션 슈팅 장르를 대표하는 IP로 자리잡았습니다.',
      en: 'Debuting on Neo Geo MVS in 1996, the franchise became a benchmark for 2D arcade action.',
      ja: '1996年にNEOGEO MVSで稼働開始し、2Dアクションシューティングの代名詞となりました。',
      zh: '1996年登陆Neo Geo MVS后形成系列，成为2D射击街机的代表作。',
    },
    strategy: {
      ko: [
        '중기관총·샷건·화염방사기 등 특수 무기는 탄약이 적을 때 교체해 DPS를 유지하세요.',
        '메탈 슬러그 탑승 중에는 피격 완충이 가능하므로 보스 패턴 직전까지 아끼는 것이 유리합니다.',
        '포로를 구출한 뒤 떨어지는 아이템을 놓치지 말고 확보하세요.',
      ],
      en: [
        'Swap to Heavy Machine Gun or Shotgun when ammo runs low to sustain damage output.',
        'Save Slug mechs for intense boss phases to absorb extra hits.',
        'Rescue POWs early to collect bonus weapons and score items.',
      ],
      ja: [
        '特殊武器は残弾管理を意識し、ボス戦や密集地帯に合わせて切り替えましょう。',
        'スラッグ搭乗は被弾保険になるため、強敵手前まで温存すると有効です。',
        '捕虜を救出してボーナス武器やスコアを回収しましょう。',
      ],
      zh: [
        '注意切换重机枪、霰弹等特化武器，在首领阶段集中输出。',
        '载具可抵挡部分伤害，尽量留到高压弹幕阶段使用。',
        '及时解救战俘可获得额外武器与高分补给。',
      ],
    },
  },
];

function inferPlatformGuide(platform: string, title: string, locale: SupportedLocale): GameGuideEntry {
  const p = (platform || '').toUpperCase();
  const safeTitle = title || 'ROM';

  const platformIntro: Record<SupportedLocale, string> = {
    ko: `${safeTitle} (${platform || 'RETRO'}) 타이틀입니다. ROM 파일명을 기준으로 기본 소개·역사·공략 가이드를 제공합니다.`,
    en: `${safeTitle} (${platform || 'RETRO'}) entry. Showing a ROM-name-based overview, historical context, and tips.`,
    ja: `${safeTitle}（${platform || 'RETRO'}）のタイトルです。ROM名をもとに概要・歴史・攻略ヒントを表示しています。`,
    zh: `${safeTitle}（${platform || 'RETRO'}）游戏条目，基于ROM名称提供简介、历史背景与游玩攻略。`,
  };

  const platformHistory: Record<SupportedLocale, string> = {
    ko: p.includes('N64')
      ? '닌텐도 64 세대는 3D 폴리곤 그래픽과 아날로그 스틱 조작을 대중화한 콘솔입니다.'
      : p.includes('SNES') || p.includes('SFC')
        ? '슈퍼패미컴/SNES는 16비트 황금기를 이끌며 RPG와 액션 명작을 다수 남겼습니다.'
        : p.includes('NES') || p.includes('FC')
          ? '패미컴/NES는 현대 콘솔 게임 산업의 기반을 다진 8비트 플랫폼입니다.'
          : p.includes('MD') || p.includes('GENESIS')
            ? '메가드라이브/제네시스는 빠른 스크롤과 아케이드 이식작으로 사랑받았습니다.'
            : '당시 아케이드 및 콘솔 하드웨어의 한계를 돌파하려 했던 레트로 시대의 기록을 담고 있습니다.',
    en: p.includes('N64')
      ? 'Nintendo 64 helped pioneer 3D console worlds and analog stick controls.'
      : p.includes('SNES') || p.includes('SFC')
        ? 'Super NES / SFC defined the 16-bit era with landmark RPGs and platformers.'
        : p.includes('NES') || p.includes('FC')
          ? 'Famicom / NES laid the foundation for modern console game design.'
          : 'Represents the craft and constraints of classic arcade and console hardware.',
    ja: p.includes('N64')
      ? 'NINTENDO64は3D空間表現とアナログ操作を広めたハードです。'
      : p.includes('SNES') || p.includes('SFC')
        ? 'スーパーファミコンは16ビット黄金期を牽引した名作の宝庫です。'
        : '当時のハード特性を活かした工夫が随所に見られるクラシック作品群です。',
    zh: p.includes('N64')
      ? 'N64推动了主机3D化与摇杆操控的发展。'
      : p.includes('SNES') || p.includes('SFC')
        ? 'SFC/SNES是16位机时代的代表平台，拥有大量经典作品。'
        : '体现了经典主机与街机时代的设计特色。',
  };

  const strategyMap: Record<SupportedLocale, string[]> = {
    ko: [
      '프리뷰 화면에서 조작키 안내를 먼저 확인한 뒤 스테이지 패턴을 익히세요.',
      '초반 구간에서는 무리한 돌파보다 적의 공격 주기와 착지 지점을 파악하는 것이 안전합니다.',
      '관리자 메뉴에서 이 게임의 KO/EN/JA/ZH 제목을 직접 등록하면 다국어 표시가 더 정확해집니다.',
    ],
    en: [
      'Check the control guide before diving in and learn enemy attack rhythms.',
      'Play conservatively in early sections to preserve lives for later stages.',
      'Admins can save custom KO/EN/JA/ZH titles for exact multilingual display.',
    ],
    ja: [
      '操作ガイドを確認してから、敵の行動パターンや地形を把握しましょう。',
      '序盤は無理をせず残機を温存すると後半が安定します。',
      '管理画面からKO/EN/JA/ZHタイトルを登録すると表示をより最適化できます。',
    ],
    zh: [
      '先查看按键说明并熟悉敌人攻击节奏，稳步推进关卡。',
      '前期尽量减少不必要的掉血，为后续挑战保留容错。',
      '管理员可在后台补充 KO/EN/JA/ZH 名称以获得更精准的多语言展示。',
    ],
  };

  return {
    key: 'generic',
    patterns: [],
    titles: { ko: safeTitle, en: safeTitle, ja: safeTitle, zh: safeTitle },
    intro: platformIntro,
    history: platformHistory,
    strategy: strategyMap,
  };
}

export function resolveGameGuide(
  game: {
    title: string;
    platform?: string;
    localizedTitles?: LocalizedGameTitles;
  },
  locale: SupportedLocale
): {
  resolvedTitle: string;
  intro: string;
  history: string;
  strategy: string[];
  matchedFromDictionary: boolean;
} {
  const candidates = [
    game.title,
    game.localizedTitles?.ko,
    game.localizedTitles?.en,
    game.localizedTitles?.ja,
    game.localizedTitles?.zh,
  ]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(' ');

  const matched = GAME_GUIDE_ENTRIES.find((entry) =>
    entry.patterns.some((rx) => rx.test(candidates))
  );

  if (matched) {
    return {
      resolvedTitle: game.localizedTitles?.[locale]?.trim() || matched.titles[locale] || game.title,
      intro: matched.intro[locale],
      history: matched.history[locale],
      strategy: matched.strategy[locale],
      matchedFromDictionary: true,
    };
  }

  const fallback = inferPlatformGuide(game.platform || '', game.title, locale);
  return {
    resolvedTitle: game.localizedTitles?.[locale]?.trim() || game.title,
    intro: fallback.intro[locale],
    history: fallback.history[locale],
    strategy: fallback.strategy[locale],
    matchedFromDictionary: false,
  };
}
