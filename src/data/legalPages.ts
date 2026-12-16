import type { SiteLocale } from '../contexts/LanguageContext';
import type { StaticDocPage } from '../utils/siteRoutes';

export const SITE_URL = 'https://gembrother.com.de';
export const SITE_HOST = 'gembrother.com.de';
export const CONTACT_EMAIL = 'bluse323@gmail.com';
export const OPERATOR_NAME = 'gembrother 운영팀';
export const DOC_LAST_UPDATED = '2026-12-16';

export interface DocSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface DocContent {
  title: string;
  subtitle: string;
  sections: DocSection[];
}

type DocLocale = 'ko' | 'en';

const KO_DOCS: Record<StaticDocPage, DocContent> = {
  about: {
    title: 'gembrother 소개',
    subtitle: `레트로 게임 가이드 & 웹 아카이브 · ${SITE_HOST}`,
    sections: [
      {
        heading: '어떤 사이트인가요',
        paragraphs: [
          `gembrother(${SITE_URL}/)는 패미컴(NES), 슈퍼 패미컴(SNES), 메가드라이브, PC 엔진, 게임보이·게임보이 컬러, 게임보이 어드밴스, 닌텐도 DS, 닌텐도 64, 플레이스테이션 1, 아케이드까지 8비트·16비트 세대와 그 이후의 콘솔을 다루는 독립 운영 레트로 게임 가이드이자 웹 아카이브입니다.`,
          '기종별 하드웨어 특징, 조작법, 화면 비율과 CRT 표시 설정, 세이브 스테이트 사용법처럼 브라우저에서 고전 게임을 즐길 때 필요한 정보를 한곳에 정리해 제공합니다. 특정 기업이나 권리자와 제휴하거나 후원을 받는 사이트가 아니며, 개인이 직접 운영합니다.',
        ],
      },
      {
        heading: '사이트에서 할 수 있는 일',
        list: [
          '기종별 게임 라이브러리에서 타이틀을 살펴보고 브라우저 플레이어로 실행해 보기',
          '조작 가이드와 기종별 특징, 브라우저 플레이 팁 확인하기',
          '게임 요청 게시판에 원하는 타이틀을 요청하고 자유게시판에서 의견 나누기',
          '마음에 드는 타이틀을 즐겨찾기로 저장하고 화면 비율·CRT 설정 유지하기',
          '레트로 게이머 성향 테스트로 자신의 플레이 취향 확인하기',
        ],
      },
      {
        heading: '운영 방식과 광고',
        paragraphs: [
          'gembrother는 서버와 도메인 운영 비용을 충당하기 위해 Google AdSense 광고를 게재합니다. 광고는 Google의 정책과 이용자의 광고 설정에 따라 표시되며, 운영자는 광고주로부터 별도의 대가를 받고 특정 게임이나 정보를 추천하지 않습니다.',
          '가이드와 설명은 공개된 자료와 운영자의 경험을 바탕으로 작성합니다. 잘못된 정보를 발견하시면 게시판이나 문의 이메일로 알려주시면 확인 후 수정합니다.',
        ],
      },
      {
        heading: '저작권과 파일에 대한 입장',
        paragraphs: [
          '게임의 명칭·상표·저작권은 각 권리자에게 있습니다. gembrother는 게임 정보와 가이드, 이용 안내를 제공하는 정보 사이트이며, ROM 파일은 이용자가 정당한 권한을 가진 경우에 한해 본인 책임으로 다루어야 합니다.',
          '권리자의 요청이 있는 경우 관련 자료를 지체 없이 확인하여 삭제하거나 비공개 처리합니다.',
        ],
      },
      {
        heading: '운영자 및 문의',
        paragraphs: [
          `운영: ${OPERATOR_NAME} (개인 운영)`,
          `이메일: ${CONTACT_EMAIL}`,
          `공식 도메인: ${SITE_URL}/`,
          '사이트 관련 문의, 오류 제보, 권리 관련 요청은 위 이메일로 보내주시면 순차적으로 답변드립니다.',
        ],
      },
    ],
  },
  privacy: {
    title: '개인정보처리방침',
    subtitle: `${SITE_HOST}가 어떤 정보를 어떤 목적으로 다루는지 안내합니다.`,
    sections: [
      {
        heading: '1. 수집하는 정보와 이용 목적',
        paragraphs: [
          'gembrother는 회원가입 시 아이디, 닉네임, 비밀번호, 비밀번호 재설정용 이메일 주소를 입력받습니다. 이 정보는 로그인, 게시판·댓글 작성자 표시, 비밀번호 재설정 목적으로만 사용합니다.',
          '즐겨찾기, 화면 비율, CRT 효과, 언어 설정 등은 이용자의 브라우저 저장소(localStorage)에 보관되며 서버로 전송되지 않습니다. 서버에는 게시판·댓글 내용과 게임 메타데이터가 저장됩니다.',
        ],
      },
      {
        heading: '2. 자동으로 생성되는 정보',
        paragraphs: [
          '사이트 접속 시 서버는 서비스 제공과 보안 유지를 위해 접속 시각, 요청 경로, 브라우저 정보 등 일반적인 접속 로그를 처리할 수 있습니다. 이 정보는 통계와 장애 대응 목적을 넘어 이용자를 식별하는 데 사용하지 않습니다.',
        ],
      },
      {
        heading: '3. Google AdSense와 쿠키',
        paragraphs: [
          '본 사이트는 Google AdSense를 통해 광고를 게재합니다. Google을 포함한 제3자 광고 사업자는 쿠키를 사용하여 이용자가 본 사이트 또는 다른 사이트를 방문한 기록에 기반한 광고를 표시할 수 있습니다.',
          'Google이 광고 쿠키를 사용함으로써 Google과 파트너는 이용자의 본 사이트 및 인터넷 내 다른 사이트 방문 기록을 바탕으로 광고를 게재합니다. 이용자는 Google 광고 설정(https://adssettings.google.com)에서 맞춤형 광고를 비활성화할 수 있습니다.',
          '제3자 광고 사업자의 쿠키 사용에 대한 자세한 내용과 거부 방법은 https://policies.google.com/technologies/ads 및 https://www.aboutads.info 를 참고하시기 바랍니다. 브라우저 설정에서 쿠키 저장을 거부할 수 있으며, 이 경우 일부 기능이 제한될 수 있습니다.',
        ],
      },
      {
        heading: '4. 보관 기간과 파기',
        paragraphs: [
          '회원 정보와 게시물은 회원 탈퇴 또는 삭제 요청 시 지체 없이 파기합니다. 다만 관련 법령에 따라 보존이 필요한 경우에는 해당 기간 동안 보관합니다. 브라우저 저장소의 정보는 이용자가 브라우저 데이터를 삭제하면 함께 사라집니다.',
        ],
      },
      {
        heading: '5. 이용자의 권리',
        paragraphs: [
          `이용자는 자신의 개인정보 열람, 정정, 삭제를 요청할 수 있습니다. 요청은 문의 이메일(${CONTACT_EMAIL})로 보내주시면 본인 확인 후 처리합니다.`,
        ],
      },
      {
        heading: '6. 아동의 개인정보',
        paragraphs: [
          '본 사이트는 만 14세 미만 아동을 주 대상으로 하지 않으며, 아동의 개인정보를 의도적으로 수집하지 않습니다.',
        ],
      },
      {
        heading: '7. 문의처',
        paragraphs: [`개인정보 관련 문의: ${CONTACT_EMAIL} (${OPERATOR_NAME})`],
      },
      {
        heading: '8. 시행일',
        paragraphs: ['이 방침은 2026년 12월 16일부터 적용됩니다.'],
      },
    ],
  },
  terms: {
    title: '이용약관',
    subtitle: `${SITE_HOST} 이용에 적용되는 기본 원칙입니다.`,
    sections: [
      {
        heading: '1. 목적',
        paragraphs: [
          `본 약관은 gembrother(${SITE_URL}/, 이하 "사이트")가 제공하는 레트로 게임 정보, 가이드, 브라우저 플레이 환경, 게시판 서비스의 이용 조건과 절차를 정합니다.`,
        ],
      },
      {
        heading: '2. 서비스 내용',
        list: [
          '기종별 레트로 게임 정보와 조작 가이드 제공',
          '브라우저에서의 게임 실행 환경 제공',
          '게임 요청 게시판, 자유게시판, 게임 댓글',
          '즐겨찾기, 화면 비율·CRT 설정 등 부가 기능',
        ],
        paragraphs: ['사이트는 서비스 내용을 변경하거나 중단할 수 있으며, 중요한 변경은 사이트 내 공지를 통해 안내합니다.'],
      },
      {
        heading: '3. 회원과 비회원',
        paragraphs: [
          '비회원은 게임 목록 일부와 가이드를 열람할 수 있습니다. 회원은 전체 목록 열람과 댓글·게시판 작성을 할 수 있으며, 계정 정보 관리 책임은 회원 본인에게 있습니다.',
        ],
      },
      {
        heading: '4. 저작권과 파일 이용',
        paragraphs: [
          '게임의 명칭·상표·저작권은 각 권리자에게 있습니다. 사이트는 정보와 가이드를 제공할 뿐 ROM 파일에 대한 권리를 주장하지 않습니다.',
          '이용자는 자신이 정당한 권한을 가진 자료만 업로드·이용해야 하며, 권리 침해에 대한 책임은 이용자에게 있습니다. 권리자의 요청이 있는 경우 해당 자료를 즉시 삭제하거나 비공개합니다.',
        ],
      },
      {
        heading: '5. 금지 행위',
        list: [
          '욕설, 비방, 차별, 음란물 게시',
          '스팸, 광고성 도배, 반복적인 홍보 글 작성',
          '불법 프로그램이나 악성 코드 유포',
          '타인의 계정 도용 또는 개인정보 게시',
          '서비스 운영을 방해하는 행위',
          '저작권 등 권리를 침해하는 자료의 게시',
        ],
      },
      {
        heading: '6. 게시물 관리',
        paragraphs: [
          '운영자는 약관을 위반한 게시물을 사전 통지 없이 삭제하거나 비공개할 수 있으며, 반복적으로 위반하는 이용자는 서비스 이용을 제한할 수 있습니다.',
        ],
      },
      {
        heading: '7. 면책',
        paragraphs: [
          '사이트는 정보의 정확성을 위해 노력하지만, 이용자가 사이트의 정보에 기대어 한 행동의 결과에 대해서는 책임지지 않습니다. 외부 링크와 제3자 서비스 이용에는 해당 서비스의 약관이 적용됩니다.',
        ],
      },
      {
        heading: '8. 광고',
        paragraphs: [
          '사이트는 Google AdSense 광고를 게재하며, 광고의 내용과 제공 방식은 광고주와 Google의 정책을 따릅니다.',
        ],
      },
      {
        heading: '9. 문의와 준거',
        paragraphs: [
          `문의: ${CONTACT_EMAIL}`,
          '본 약관은 대한민국 법령을 기준으로 해석합니다. 시행일: 2026년 12월 16일.',
        ],
      },
    ],
  },
  contact: {
    title: '문의하기',
    subtitle: '운영자에게 직접 연락하는 방법입니다.',
    sections: [
      {
        heading: '이메일 문의',
        paragraphs: [
          `문의 이메일: ${CONTACT_EMAIL} (${OPERATOR_NAME})`,
          '답변은 보통 영업일 기준 2~3일 이내에 드립니다. 문의가 많거나 확인이 필요한 경우 조금 더 걸릴 수 있습니다.',
        ],
      },
      {
        heading: '이런 내용을 보내주세요',
        list: [
          '사이트 오류나 화면 표시 문제 제보 (사용 중인 브라우저와 기기 정보를 함께 적어주세요)',
          '게임 정보·가이드 내용의 오류 정정 요청',
          '권리 침해 신고 및 자료 삭제 요청 (권리 근거를 함께 알려주세요)',
          '개인정보 열람·정정·삭제 요청',
          '광고, 제휴, 그 밖의 운영 관련 문의',
        ],
      },
      {
        heading: '게시판 이용',
        paragraphs: [
          '급하지 않은 게임 요청이나 사이트에 대한 의견은 게임 요청 게시판과 자유게시판에 남겨주셔도 됩니다. 게시판 글은 회원 로그인 후 작성할 수 있습니다.',
        ],
      },
      {
        heading: '운영 정보',
        paragraphs: [
          `운영: ${OPERATOR_NAME}`,
          `도메인: ${SITE_URL}/`,
          '사이트 성격: 레트로 게임 가이드 및 웹 아카이브 (개인 운영 정보 사이트)',
        ],
      },
    ],
  },
  guide: {
    title: '레트로 게임 가이드',
    subtitle: '기종별 특징과 브라우저에서 즐기는 방법을 정리했습니다.',
    sections: [
      {
        heading: '이 가이드에 대하여',
        paragraphs: [
          '8비트·16비트 콘솔과 오락실 게임을 처음 접하는 사람도 이해할 수 있도록 하드웨어 특징, 조작 방식, 화면 설정을 정리한 자료입니다. 아래 기종별 카드에서 각 세대의 특징을 확인할 수 있습니다.',
        ],
      },
      {
        heading: '기본 조작',
        list: [
          '방향키: 캐릭터 이동과 메뉴 선택',
          'Z / X (또는 A / S): 주 액션, 점프, 공격',
          'Enter: 게임 시작(Start)',
          'Shift: Select, 코인 투입',
          '게임 화면 하단 툴바: 세이브·로드, 키 매핑, 전체 화면',
        ],
      },
      {
        heading: '브라우저 플레이 팁',
        list: [
          '픽셀 아트는 4:3 원본 비율이 가장 자연스럽습니다. 넓은 화면이 편하면 16:9로 바꿀 수 있습니다.',
          'CRT 스캔라인 효과는 당시 감성을 살려주지만 눈이 피로하면 끄는 편이 좋습니다.',
          '짧게 즐길 때는 세이브 스테이트를 활용하면 이어서 플레이하기 편합니다.',
          '키보드 대신 게임패드를 연결하면 아케이드·격투 게임 조작이 수월합니다.',
        ],
      },
      {
        heading: '지원 파일 형식',
        paragraphs: [
          '.nes, .fds, .sfc/.smc, .md/.gen, .pce, .gb, .gbc, .gba, .nds, .n64, .bin/.cue/.iso/.pbp, .zip 등 주요 레트로 콘솔 형식을 지원하며, 업로드 시 형식을 자동으로 판별합니다.',
        ],
      },
      {
        heading: '자주 묻는 질문',
        list: [
          'Q. 회원가입 없이 게임을 실행할 수 있나요? — 비회원은 일부 목록을 미리 볼 수 있고, 회원은 전체 목록을 이용할 수 있습니다.',
          'Q. 업로드한 파일은 서버에 저장되나요? — 게임 정보와 스크린샷은 저장되며, 파일은 서비스 운영 정책에 따라 보관됩니다.',
          'Q. 모바일에서도 플레이할 수 있나요? — 브라우저에서 열 수 있지만, 정밀한 조작이 필요한 게임은 키보드나 게임패드를 권장합니다.',
        ],
      },
    ],
  },
};

const EN_DOCS: Record<StaticDocPage, DocContent> = {
  about: {
    title: 'About gembrother',
    subtitle: `Retro game guide & web archive · ${SITE_HOST}`,
    sections: [
      {
        heading: 'What this site is',
        paragraphs: [
          `gembrother (${SITE_URL}/) is an independently run retro gaming guide and web archive covering the NES/Famicom, SNES/Super Famicom, Mega Drive/Genesis, PC Engine, Game Boy, Game Boy Color, Game Boy Advance, Nintendo DS, Nintendo 64, PlayStation 1 and arcade systems.`,
          'It gathers the details you need to enjoy classic games in a browser: hardware traits by generation, controls, aspect ratio and CRT display settings, and how to use save states. The site is not affiliated with, sponsored by, or endorsed by any game company or rights holder, and it is operated by an individual.',
        ],
      },
      {
        heading: 'What you can do here',
        list: [
          'Browse the per-platform game library and launch a title in the browser player',
          'Read the controls guide, platform notes and browser play tips',
          'Request a game on the request board and talk in the free board',
          'Save favorite titles and keep your aspect ratio and CRT preferences',
          'Take the retro gamer quiz to see your play style',
        ],
      },
      {
        heading: 'How the site is run, and advertising',
        paragraphs: [
          'gembrother displays Google AdSense advertisements to cover hosting and domain costs. Ads are served according to Google policies and your own ad settings; the operator does not recommend specific games or information in exchange for payment from advertisers.',
          'Guides and descriptions are written from public sources and the operator’s own experience. If you find something incorrect, please tell us through the board or the contact email and we will review and correct it.',
        ],
      },
      {
        heading: 'Copyright and files',
        paragraphs: [
          'Game names, trademarks and copyrights belong to their respective owners. gembrother is an information site providing game details, guides and usage notes; ROM files must only be handled by people who hold the rights or a lawful permission, and at their own responsibility.',
          'If a rights holder contacts us, the material in question is reviewed and removed or made private without delay.',
        ],
      },
      {
        heading: 'Operator and contact',
        paragraphs: [
          'Operator: gembrother team (individual operation)',
          `Email: ${CONTACT_EMAIL}`,
          `Official domain: ${SITE_URL}/`,
          'For site questions, bug reports or rights-related requests, please use the email address above. We reply in order of receipt.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: `What ${SITE_HOST} processes, and why.`,
    sections: [
      {
        heading: '1. Information we collect and why',
        paragraphs: [
          'When you create an account, gembrother receives a username, nickname, password and an email address used for password resets. This information is used only for signing in, showing the author name on boards and comments, and resetting a password.',
          'Favorites, aspect ratio, CRT effect and language settings are kept in your browser storage (localStorage) and are not sent to the server. Board posts, comments and game metadata are stored on the server.',
        ],
      },
      {
        heading: '2. Information generated automatically',
        paragraphs: [
          'When you visit the site, the server may process ordinary access logs such as request time, requested path and browser information in order to provide and secure the service. These logs are not used to identify individual visitors beyond statistics and troubleshooting.',
        ],
      },
      {
        heading: '3. Google AdSense and cookies',
        paragraphs: [
          'This site serves advertising through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this site or other websites.',
          'Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet. Users may opt out of personalized advertising by visiting Google Ads Settings (https://adssettings.google.com).',
          'For more about how third-party vendors use cookies, and how to opt out, see https://policies.google.com/technologies/ads and https://www.aboutads.info. You can also refuse cookies in your browser settings; some features may then be limited.',
        ],
      },
      {
        heading: '4. Retention and deletion',
        paragraphs: [
          'Account information and posts are deleted without delay when you close your account or ask for deletion. Where a law requires retention, the data is kept for that period only. Information in browser storage disappears when you clear your browser data.',
        ],
      },
      {
        heading: '5. Your rights',
        paragraphs: [
          `You may ask to access, correct or delete your personal information by writing to ${CONTACT_EMAIL}. We handle the request after verifying that it comes from you.`,
        ],
      },
      {
        heading: '6. Children’s privacy',
        paragraphs: [
          'This site does not target children and does not knowingly collect personal information from children.',
        ],
      },
      {
        heading: '7. Contact',
        paragraphs: [`Privacy inquiries: ${CONTACT_EMAIL} (gembrother team)`],
      },
      {
        heading: '8. Effective date',
        paragraphs: ['This policy applies from December 16, 2026.'],
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    subtitle: `The basic rules for using ${SITE_HOST}.`,
    sections: [
      {
        heading: '1. Purpose',
        paragraphs: [
          `These terms set out the conditions for using the retro game information, guides, browser play environment and community boards provided by gembrother (${SITE_URL}/, the "site").`,
        ],
      },
      {
        heading: '2. What the service provides',
        list: [
          'Per-platform retro game information and control guides',
          'A browser environment for launching games',
          'Game request board, free board and game comments',
          'Extras such as favorites, aspect ratio and CRT settings',
        ],
        paragraphs: [
          'The site may change or suspend the service; significant changes are announced on the site.',
        ],
      },
      {
        heading: '3. Members and guests',
        paragraphs: [
          'Guests can read part of the game library and the guides. Members can browse the full library and post comments and board entries. You are responsible for keeping your account details safe.',
        ],
      },
      {
        heading: '4. Copyright and ROM files',
        paragraphs: [
          'Game names, trademarks and copyrights belong to their respective owners. The site provides information and guides and claims no rights over ROM files.',
          'You must upload and use only material you are entitled to use, and you are responsible for any infringement. On a rights holder’s request the material is removed or made private immediately.',
        ],
      },
      {
        heading: '5. Prohibited conduct',
        list: [
          'Abuse, harassment, discrimination or adult content',
          'Spam, advertising floods or repeated promotion',
          'Distributing malicious or illegal software',
          'Using another person’s account or posting their personal information',
          'Interfering with the operation of the service',
          'Posting material that infringes copyright or other rights',
        ],
      },
      {
        heading: '6. Moderation',
        paragraphs: [
          'The operator may remove or hide content that violates these terms without prior notice, and may restrict access for repeated violations.',
        ],
      },
      {
        heading: '7. Disclaimer',
        paragraphs: [
          'The site tries to keep its information accurate but is not responsible for the outcome of actions taken in reliance on it. External links and third-party services are governed by their own terms.',
        ],
      },
      {
        heading: '8. Advertising',
        paragraphs: [
          'The site displays Google AdSense advertisements. Ad content and delivery follow the policies of the advertiser and Google.',
        ],
      },
      {
        heading: '9. Contact and governing law',
        paragraphs: [
          `Contact: ${CONTACT_EMAIL}`,
          'These terms are interpreted under the laws of the Republic of Korea. Effective date: December 16, 2026.',
        ],
      },
    ],
  },
  contact: {
    title: 'Contact',
    subtitle: 'How to reach the person who runs this site.',
    sections: [
      {
        heading: 'Email',
        paragraphs: [
          `Contact email: ${CONTACT_EMAIL} (gembrother team)`,
          'Replies usually arrive within 2–3 business days. It may take longer when there are many messages or when something needs checking.',
        ],
      },
      {
        heading: 'What to include',
        list: [
          'Bug reports or display problems (please add your browser and device)',
          'Corrections to game information or guide content',
          'Copyright or rights complaints and removal requests (with the basis of your rights)',
          'Requests to access, correct or delete personal information',
          'Advertising, partnership or other operational questions',
        ],
      },
      {
        heading: 'Using the boards',
        paragraphs: [
          'For non-urgent game requests or general feedback you can also post on the game request board or the free board. Posting requires a member login.',
        ],
      },
      {
        heading: 'Operator details',
        paragraphs: [
          'Operator: gembrother team',
          `Domain: ${SITE_URL}/`,
          'Site type: retro game guide and web archive (individually operated information site)',
        ],
      },
    ],
  },
  guide: {
    title: 'Retro Game Guide',
    subtitle: 'Platform notes and how to play in a browser.',
    sections: [
      {
        heading: 'About this guide',
        paragraphs: [
          'This guide explains 8-bit and 16-bit consoles and arcade classics in plain terms: what made each generation distinctive, how the controls work, and how to set up the screen. The cards below summarise each platform.',
        ],
      },
      {
        heading: 'Basic controls',
        list: [
          'Arrow keys: move your character, move through menus',
          'Z / X (or A / S): main action, jump, attack',
          'Enter: start the game',
          'Shift: select, insert coin',
          'Bottom toolbar of the player: save state, load state, key mapping, fullscreen',
        ],
      },
      {
        heading: 'Browser play tips',
        list: [
          'Pixel art looks most natural in the original 4:3; switch to 16:9 if you prefer a wider picture.',
          'CRT scanlines add period atmosphere, but turn them off if your eyes tire.',
          'For short sessions, save states let you pick up where you stopped.',
          'A gamepad makes arcade and fighting games easier than a keyboard.',
        ],
      },
      {
        heading: 'Supported file types',
        paragraphs: [
          'Major retro console formats are supported: .nes, .fds, .sfc/.smc, .md/.gen, .pce, .gb, .gbc, .gba, .nds, .n64, .bin/.cue/.iso/.pbp and .zip. The format is detected automatically when you add a file.',
        ],
      },
      {
        heading: 'Frequently asked questions',
        list: [
          'Q. Can I play without signing up? — Guests can preview part of the library; members can browse all of it.',
          'Q. Are uploaded files stored on the server? — Game information and screenshots are stored; files are kept according to the operating policy of the service.',
          'Q. Can I play on a phone? — You can open the site in a mobile browser, but games that need precise input work better with a keyboard or gamepad.',
        ],
      },
    ],
  },
};

export const LEGAL_DOCS: Record<DocLocale, Record<StaticDocPage, DocContent>> = {
  ko: KO_DOCS,
  en: EN_DOCS,
};

/** ja / zh currently fall back to the English document. */
export function getLegalDoc(locale: SiteLocale, page: StaticDocPage): DocContent {
  const docs = LEGAL_DOCS[locale === 'ko' ? 'ko' : 'en'];
  return docs[page];
}

export function legalDocFallbackNotice(locale: SiteLocale): string | null {
  if (locale === 'ja') return 'このページは英語で提供されています。';
  if (locale === 'zh') return '本页以英文提供。';
  return null;
}
