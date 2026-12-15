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
    key: 'mario-world',
    patterns: [/super\s*mario\s*world/i, /슈퍼\s*마리오\s*월드/i, /スーパーマリオワールド/i, /超级马力欧世界/i],
    titles: {
      ko: '슈퍼 마리오 월드',
      en: 'Super Mario World',
      ja: 'スーパーマリオワールド',
      zh: '超级马力欧世界',
    },
    intro: {
      ko: 'SNES 출시작으로 요시(Yoshi) 합류와 다중 출구(비밀 출구) 탐색이 핵심인 2D 플랫포머 걸작입니다.',
      en: 'A flagship SNES 2D platformer famous for introducing Yoshi, cape flight, and interconnected secret exits.',
      ja: 'ヨッシーの登場やマント飛行、隠しゴールによる分岐ルートが魅力のSFC代表アクションです。',
      zh: 'SFC经典2D平台动作游戏，以耀西登场、披风飞行与隐藏出口探索著称。',
    },
    history: {
      ko: '1990년 일본에서 슈퍼패미컴 론칭 타이틀로 발매되었으며, 스타 로드·스페셜 존 등 방대한 숨겨진 맵을 제공합니다.',
      en: 'Launched in 1990 alongside the Super Famicom, expanding Mario progression with Star Road and Special Zone.',
      ja: '1990年にスーパーファミコン同時発売タイトルとして登場し、スターロードやスペシャルゾーンを備えます。',
      zh: '1990年随SFC首发推出，通过星之路与特殊关卡拓展了传统马力欧探索。',
    },
    strategy: {
      ko: [
        '빨간 열쇠구멍(붉은 골)을 찾아 비밀 출구를 열면 스타 로드와 지름길 워프를 빠르게 개방할 수 있습니다.',
        '케이프 마리오의 활강·회전 공격은 공중 코인 수집과 중형 적 처리에 유리합니다.',
        '요시의 색깔별 능력(파랑 비행, 빨강 화염, 노랑 지진)을 스테이지 기믹에 맞춰 활용하세요.',
      ],
      en: [
        'Clear red-keyhole stages via secret exits to unlock Star Road shortcuts early.',
        'Use Cape Mario spin-stalls to control landings and clear mid-tier enemies safely.',
        'Match Yoshi shell colors (blue flight, red fire, yellow stomp) to vertical puzzles.',
      ],
      ja: [
        '赤ゴールから隠しルートを開放すると、スターロードやワープを効率よく使えます。',
        'マントスピンで着地を調整しつつ中堅ザコを安全に処理しましょう。',
        'ヨッシーの色替わり能力（青飛行・赤炎・黄振動）をギミックに合わせて使い分けます。',
      ],
      zh: [
        '通过红钥匙孔隐藏出口可尽早解锁星之路捷径与传送门。',
        '利用披风旋转滞空控制落点，安全清理中层敌人。',
        '根据关卡机制搭配耀西不同颜色壳的能力（蓝飞、红火、黄震）。',
      ],
    },
  },
  {
    key: 'zelda-alttp',
    patterns: [/zelda.*past/i, /젤다의\s*전설.*신들의\s*트라이포스/i, /神々のトライフォース/i, /众神的三角力量/i],
    titles: {
      ko: '젤다의 전설: 신들의 트라이포스',
      en: 'The Legend of Zelda: A Link to the Past',
      ja: 'ゼルダの伝説 神々のトライフォース',
      zh: '塞尔达传说：众神的三角力量',
    },
    intro: {
      ko: '빛의 세계와 어둠의 세계를 오가며 퍼즐과 던전을 공략하는 탑다운 액션 어드벤처입니다.',
      en: 'An iconic top-down action-adventure blending dual-world puzzles, item synergies, and dungeon progression.',
      ja: '光の世界と闇の世界を行き来しながら謎解きとダンジョン攻略を楽しむ名作アクションRPGです。',
      zh: '融合光暗双世界解谜与迷宫推进的俯视角动作冒险经典。',
    },
    history: {
      ko: '1991년 SNES로 출시되어 이후 시리즈의 던전 문법과 아이템 체계를 확립했습니다.',
      en: 'Released in 1991 on SNES, establishing the dungeon structure and progression loop for later entries.',
      ja: '1991年にSFCで発売され、シリーズの基本構造と探索テンポを確立しました。',
      zh: '1991年登陆SFC，奠定了后续系列迷宫设计与道具解谜的基础。',
    },
    strategy: {
      ko: [
        '새 던전 진입 전 병(Bottle)에 요정이나 회복 포션을 채워 보스전 보험을 확보하세요.',
        '어둠의 세계에서는 거울(Magic Mirror)로 위치 이동·퍼즐 리셋을 적극 활용합니다.',
        '벽 균열과 횃불·폭탄 단서를 기록해 두면 후반 하트 조각 회수가 빨라집니다.',
      ],
      en: [
        'Fill Bottles with fairies or potions before entering boss rooms for safe recovery.',
        'Use the Magic Mirror in the Dark World to reposition and reset switch puzzles.',
        'Note cracked walls and torch cues early to streamline Heart Piece cleanup.',
      ],
      ja: [
        'ボス戦前にビンへ妖精や薬を入れておくと安定して突破できます。',
        '闇の世界ではマジックミラーで位置調整やギミック再挑戦を活用しましょう。',
        'ひび割れた壁や松明のヒントを控えておくと後半の回収が楽になります。',
      ],
      zh: [
        '进入Boss房前在空瓶中装入精灵或药水，提升容错率。',
        '在暗世界中善用魔镜调整站位并重置机关谜题。',
        '留意裂纹墙壁与火把线索，可大幅减少后期收集心之碎片的时间。',
      ],
    },
  },
  {
    key: 'chrono-trigger',
    patterns: [/chrono\s*trigger/i, /크로노\s*트리거/i, /クロノ・トリガー/i, /时空之轮/i],
    titles: {
      ko: '크로노 트리거',
      en: 'Chrono Trigger',
      ja: 'クロノ・トリガー',
      zh: '时空之轮',
    },
    intro: {
      ko: '시대 이동과 연계 기술(테크), 멀티 엔딩을 갖춘 명작 JRPG입니다.',
      en: 'A landmark time-travel JRPG featuring seamless encounters, combo techs, and multiple endings.',
      ja: '時代を超えた物語と連携技（テク）、マルチエンディングが魅力のRPGです。',
      zh: '以时空穿梭、连携技与多结局著称的经典JRPG。',
    },
    history: {
      ko: '1995년 SNES로 발매되었으며 드림팀 개발진과 ATB 전투 변형으로 높은 평가를 받았습니다.',
      en: 'Released in 1995 on SNES, acclaimed for its pacing, soundtrack, and positional ATB combat.',
      ja: '1995年にSFCで発売され、テンポの良いATBバトルと演出で高く評価されました。',
      zh: '1995年发售于SFC，凭借紧凑节奏与联动战斗系统广受好评。',
    },
    strategy: {
      ko: [
        '적의 동선과 범위 판정을 계산해 광역 연계기로 다수 몬스터를 한 턴에 정리하세요.',
        '속성 약점(불·번개·물·명)에 맞춰 파티 조합을 바꾸면 보스 패턴을 쉽게 끊을 수 있습니다.',
        '시대별 상점 장비 갱신 주기를 확인해 방어력 공백을 줄이세요.',
      ],
      en: [
        'Align enemy positions to clear waves with AoE techs and conserve MP.',
        'Rotate elemental coverage to interrupt boss phases and exploit weaknesses.',
        'Check era-specific shops regularly to avoid armor gaps.',
      ],
      ja: [
        '敵の配置に合わせて範囲連携技を使い、MP効率よく殲滅しましょう。',
        '属性弱点を突ける編成にするとボス戦の立て直しがしやすくなります。',
        '各時代のショップ装備をこまめに更新して耐久力を維持します。',
      ],
      zh: [
        '根据敌人站位使用范围连携技，兼顾清场效率与MP续航。',
        '按属性弱点调整队伍配置，可更顺畅地打断Boss阶段。',
        '定期更新各时代的商店装备，避免防御断层。',
      ],
    },
  },
  {
    key: 'pokemon-emerald',
    patterns: [/pokemon.*emerald/i, /포켓몬.*에메랄드/i, /ポケモン.*エメラルド/i, /宝可梦.*绿宝石/i],
    titles: {
      ko: '포켓몬스터 에메랄드',
      en: 'Pokémon Emerald',
      ja: 'ポケットモンスター エメラルド',
      zh: '宝可梦 绿宝石',
    },
    intro: {
      ko: '호연 지방을 무대로 마그마단·아쿠아단 스토리와 배틀 프런티어를 즐길 수 있는 GBA RPG입니다.',
      en: 'A GBA RPG set in Hoenn featuring expanded team conflicts, double-battle rivals, and Battle Frontier.',
      ja: 'ホウエン地方を舞台にストーリー拡張とバトルフロンティアを楽しめるGBA版RPGです。',
      zh: '以丰缘地区为舞台，包含扩充剧情与对战开拓区的GBA经典RPG。',
    },
    history: {
      ko: '2004년 일본에서 GBA로 출시된 3세대 최종판입니다.',
      en: 'Released in 2004 in Japan as the definitive Gen III Game Boy Advance entry.',
      ja: '2004年にGBA向けに発売された第3世代の集大成タイトルです。',
      zh: '2004年在日本发售的GBA第三世代集大成作品。',
    },
    strategy: {
      ko: [
        '체육관 관장 타입 상성에 맞춰 3~4마리 핵심 멤버의 레벨과 기술 폭을 균형 있게 맞추세요.',
        '비전머신(HM) 요원은 전용 포켓몬으로 분리해 주력 기술 슬롯을 아끼는 것이 좋습니다.',
        '리그 도전 전 상태이상 치료제와 PP 회복 아이템을 넉넉히 준비하세요.',
      ],
      en: [
        'Keep 3–4 core party members evenly leveled with coverage moves for Gym leaders.',
        'Offload HM utility to dedicated carriers so main attackers keep optimal movesets.',
        'Stock status cures and PP restores before entering the League.',
      ],
      ja: [
        'ジムリーダーのタイプに合わせ、主力3〜4体のレベルと技範囲を均等に育てましょう。',
        '秘伝技要員を分けるとアタッカーの技スペースを無駄にしません。',
        'リーグ挑戦前に状態異常回復とPP回復を十分に用意してください。',
      ],
      zh: [
        '围绕道馆属性克制均衡培养3～4名主力，并补齐打击面。',
        '将秘传技能交给功能位，保留主力的核心输出技能格。',
        '挑战联盟前备足异常状态解除与PP回复道具。',
      ],
    },
  },
  {
    key: 'castlevania-aos',
    patterns: [/aria\s*of\s*sorrow/i, /창월의\s*십자가/i, /暁月の円舞曲/i, /晓月圆舞曲/i],
    titles: {
      ko: '악마성 드라큘라: 효월의 원무곡',
      en: 'Castlevania: Aria of Sorrow',
      ja: '悪魔城ドラキュラ 蒼月の十字架 / 暁月の円舞曲',
      zh: '恶魔城：晓月圆舞曲',
    },
    intro: {
      ko: '몬스터의 영혼(소울)을 흡수해 무기와 능력을 조합하는 메트로배니아 액션 RPG입니다.',
      en: 'A GBA Metroidvania action-RPG centered on absorbing enemy souls to customize attacks and traversal.',
      ja: '敵の魂（ソウル）を吸収して戦術を組み立てる探索型アクションRPGです。',
      zh: '通过吸收怪物魂魄组合武器与能力的GBA类银河战士恶魔城作品。',
    },
    history: {
      ko: '2003년 GBA로 출시되어 소울 시스템과 성진 탐색 완성도로 호평을 받았습니다.',
      en: 'Released in 2003 on GBA, widely praised for its soul-tactical system and tight castle pacing.',
      ja: '2003年にGBAで発売され、タクティカルソウルシステムで高い評価を得ました。',
      zh: '2003年登陆GBA，以魂魄战术系统与流畅的城堡探索广受好评。',
    },
    strategy: {
      ko: [
        '새 구역 진입 시 이동 보조 소울(이단 점프·슬라이딩·수중 이동)을 우선 확보하세요.',
        '무기 타입(검·창·도끼)별 리치 차이를 활용해 벽 뒤 적을 안전하게 견제합니다.',
        '보스전 전 세이브 룸 위치와 MP 회복 소울을 미리 세팅해 두세요.',
      ],
      en: [
        'Prioritize mobility souls (double jump, dash, swim) to unlock blocked castle wings.',
        'Use weapon reach differences to chip enemies through safe spacing.',
        'Save near warp rooms and equip reliable MP-efficient souls before bosses.',
      ],
      ja: [
        '探索範囲を広げるため、移動系ソウルを優先して集めましょう。',
        '武器ごとのリーチ差を活かし、間合い管理で被弾を抑えます。',
        'ボス戦前はセーブ位置とMP効率の良いソウルを確認してください。',
      ],
      zh: [
        '优先获取位移类魂魄以解锁城堡封锁区域。',
        '利用不同武器的攻击距离拉开安全输出空间。',
        'Boss战前确认存档点，并搭配高MP效率的魂魄。',
      ],
    },
  },
  {
    key: 'street-fighter-2',
    patterns: [/street\s*fighter\s*ii/i, /street\s*fighter\s*2/i, /스트리트\s*파이터\s*2/i, /ストリートファイターII/i, /街头霸王2/i],
    titles: {
      ko: '스트리트 파이터 II',
      en: 'Street Fighter II',
      ja: 'ストリートファイターII',
      zh: '街头霸王II',
    },
    intro: {
      ko: '거리 싸움, 대공기, 커맨드 기술의 기본기를 정립한 대전 격투 게임의 기준점입니다.',
      en: 'The foundational versus fighting game defining spacing, anti-airs, and special-move cancel fundamentals.',
      ja: '間合い管理・対空・必殺技の駆け引きを確立した対戦格闘の金字塔です。',
      zh: '奠定立回、对空与必杀技博弈基础的格斗游戏里程碑。',
    },
    history: {
      ko: '1991년 아케이드 등장 이후 콘솔 이식판까지 전 세계 격투 게임 문화를 이끌었습니다.',
      en: 'Debuting in arcades in 1991, it shaped competitive fighting games across arcades and consoles.',
      ja: '1991年の稼働開始以降、アーケードと家庭用双方で格闘ゲーム人気を牽引しました。',
      zh: '1991年街机登场后，推动全球格斗游戏与家用机对战文化发展。',
    },
    strategy: {
      ko: [
        '점프 공격 남발 대신 지상 견제와 대공기(승룡권·강펀치)로 상대 진입을 막으세요.',
        '투사체(파동권) 교환에서는 무리한 전진보다 가드 게이지·거리 유지가 우선입니다.',
        'CPU 패턴 공략 시 기상 직후 잡기·하단 중단 이지선다를 짧게 섞어 줍니다.',
      ],
      en: [
        'Favor grounded pokes and consistent anti-airs over blind jump-ins.',
        'Respect fireball spacing and punish whiffed recoveries rather than overextending.',
        'Mix short low/throw pressure on wakeup against aggressive AI.',
      ],
      ja: [
        '飛び込み一辺倒を避け、地上牽制と対空技で相手の接近を止めましょう。',
        '飛び道具の撃ち合いでは無理に詰めず、硬直を見て反撃します。',
        'CPU戦では起き上がりに下段と投げを短く混ぜると安定します。',
      ],
      zh: [
        '减少盲目跳入，优先用地面牵制与对空技封锁对手进攻。',
        '飞行道具对波时稳住距离，抓住收招硬直反击。',
        '对抗AI时在起身阶段穿插短促的下段与投技。',
      ],
    },
  },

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


export function buildGameSearchUrls(title: string, platform?: string): {
  googleUrl: string;
  wikiUrl: string;
  strategyUrl: string;
} {
  const cleanTitle = (title || 'Retro Game').replace(/\s*\([^)]*\)/g, ' ').trim();
  const baseQuery = [cleanTitle, platform || ''].filter(Boolean).join(' ').trim();
  return {
    googleUrl: `https://www.google.com/search?q=${encodeURIComponent(baseQuery)}`,
    wikiUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(cleanTitle)}`,
    strategyUrl: `https://www.google.com/search?q=${encodeURIComponent(`${baseQuery} 공략 walkthrough guide`)}`,
  };
}

export interface RemoteGameGuideResult {
  title: string;
  summary: string;
  sourceUrl?: string;
  sourceName?: string;
  strategy: string[];
}

const REMOTE_GUIDE_CACHE = new Map<string, RemoteGameGuideResult>();

export async function fetchGameGuideByName(
  title: string,
  platform: string | undefined,
  locale: SupportedLocale
): Promise<RemoteGameGuideResult | null> {
  const cleanTitle = (title || '').trim();
  if (!cleanTitle) return null;
  const cacheKey = `${locale}:${cleanTitle.toLowerCase()}:${(platform || '').toLowerCase()}`;
  const cached = REMOTE_GUIDE_CACHE.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `/api/game-guide?title=${encodeURIComponent(cleanTitle)}&platform=${encodeURIComponent(platform || '')}&lang=${locale}`
    );
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.ok && data.summary) {
        const mapped: RemoteGameGuideResult = {
          title: String(data.title || cleanTitle),
          summary: String(data.summary),
          sourceUrl: data.sourceUrl ? String(data.sourceUrl) : undefined,
          sourceName: data.sourceName ? String(data.sourceName) : 'Worker Guide',
          strategy: Array.isArray(data.strategy) ? data.strategy.map(String) : [],
        };
        REMOTE_GUIDE_CACHE.set(cacheKey, mapped);
        return mapped;
      }
    }
  } catch {
    // Ignore network fallback errors
  }

  const wikiHost =
    locale === 'ko'
      ? 'ko.wikipedia.org'
      : locale === 'ja'
        ? 'ja.wikipedia.org'
        : locale === 'zh'
          ? 'zh.wikipedia.org'
          : 'en.wikipedia.org';
  const queryCandidates = [
    cleanTitle,
    cleanTitle.replace(/\s*[-:]?\s*(USA|Europe|Japan|World|Rev\s*\d+|v\d+).*$/i, '').trim(),
  ].filter(Boolean);

  for (const q of queryCandidates) {
    try {
      const endpoint = `https://${wikiHost}/api/rest_v1/page/summary/${encodeURIComponent(q)}`;
      const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      if (data && data.extract && data.type !== 'disambiguation') {
        const mapped: RemoteGameGuideResult = {
          title: String(data.title || q),
          summary: String(data.extract),
          sourceUrl: data.content_urls?.desktop?.page || `https://${wikiHost}/wiki/${encodeURIComponent(q)}`,
          sourceName: `Wikipedia (${locale.toUpperCase()})`,
          strategy: [
            `${q}의 초반 스테이지에서는 조작 지연(Input Lag)과 세이브 슬롯을 먼저 점검하세요.`,
            `보스/구간 진입 전 체력·자원 회복 수단을 확보하고 패턴을 2~3회 관찰한 뒤 공략하세요.`,
            `세부 팁·숨겨진 요소는 외부 공략 검색 링크에서 스테이지 번호와 함께 조회해 보세요.`,
          ],
        };
        REMOTE_GUIDE_CACHE.set(cacheKey, mapped);
        return mapped;
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}
