import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type SiteLocale = 'ko' | 'en' | 'ja' | 'zh';

export const LOCALE_OPTIONS: Array<{ code: SiteLocale; label: string; shortLabel: string }> = [
  { code: 'ko', label: '한국어', shortLabel: 'KO' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'ja', label: '日本語', shortLabel: 'JA' },
  { code: 'zh', label: '中文', shortLabel: 'ZH' },
];

const LOCALE_STORAGE_KEY = 'gembrother_locale_v1';

interface PlatformGuideEntry {
  consoleName: string;
  summary: string;
}

interface FaqEntry {
  q: string;
  a: string;
}

interface ControlGuideCol {
  title: string;
  items: Array<{ key: string; desc: string }>;
}

export interface Translations {
  navPlayer: string;
  navUpload: string;
  navCatalog: string;
  navBoards: string;
  navUsersAdmin: string;
  navControls: string;
  login: string;
  register: string;
  logout: string;
  langSelectorLabel: string;

  // CentralPlayer
  playerBadge: string;
  playerHeading: string;
  playerLocalRomLabel: string;
  playerReadyLabel: string;
  playerDefaultHint: string;
  playerConnecting: string;
  playerPowerOnPlay: string;
  playerUploadOtherRom: string;
  playerOpenOriginal: string;
  playerNoRomTitle: string;
  playerNoRomDesc: string;
  playerLiveStatus: string;
  playerPreviewStatus: string;
  playerCrtAspect: string;
  playerWideAspect: string;
  playerCrtEffect: string;
  playerFavorite: string;
  playerReload: string;
  playerFullscreen: string;
  playerBackToPreview: string;
  playerMemberBenefitBadge: string;
  playerMemberBenefitDesc: string;
  playerGuestSummary: string;

  // Comments & Member/Guest
  commentsHeadingSuffix: string;
  commentsMemberOnly: string;
  commentsGuestNotice: string;
  commentsLoginBtn: string;
  commentsNicknamePlaceholder: string;
  commentsInputPlaceholder: string;
  commentsSubmitBtn: string;
  commentsEmpty: string;
  commentsDeleteBtn: string;
  defaultAdminName: string;
  defaultMemberName: string;
  defaultGuestName: string;

  // Community Boards
  boardsEyebrow: string;
  boardsHeading: string;
  boardsDesc: string;
  boardRequestTab: string;
  boardFreeTab: string;
  boardNoticeTab: string;
  boardNewNoticeTitle: string;
  boardNoticeTitlePlaceholder: string;
  boardNoticeBodyPlaceholder: string;
  boardNoticeReadOnlyNotice: string;
  boardErrNoticeAdminOnly: string;
  boardGuestReadOnlyNotice: string;
  boardLoginOrRegisterBtn: string;
  boardNewRequestTitle: string;
  boardNewFreeTitle: string;
  boardAuthorLabel: string;
  boardGuestWritingLabel: string;
  boardGuestNickPlaceholder: string;
  boardPlatformSelectLabel: string;
  boardRequestTitlePlaceholder: string;
  boardFreeTitlePlaceholder: string;
  boardRequestBodyPlaceholder: string;
  boardFreeBodyPlaceholder: string;
  boardSubmittingBtn: string;
  boardSubmitBtn: string;
  boardLoading: string;
  boardEmpty: string;
  boardAuthorPrefix: string;
  boardDeleteBtn: string;
  boardErrLoginRequired: string;
  boardErrTitleContentRequired: string;
  boardErrSaveFailed: string;
  boardErrStatusFailed: string;
  boardErrDeleteFailed: string;
  statusCompleted: string;
  statusInProgress: string;
  statusPending: string;

  // CartridgeCatalog (12 per page)
  catalogHeading: string;
  catalogSubtitle: string;
  catalogCountFormat: string;
  catalogGuestLimitSuffix: string;
  catalogGuestBanner: string;
  catalogGuestBtn: string;
  catalogPreviewBtn: string;
  catalogPlayBtn: string;
  catalogPrevPage: string;
  catalogNextPage: string;
  catalogPageInfo: string;
  catalogEmptyFavorites: string;
  catalogEmptyCategory: string;
  catalogLoading: string;
  catalogSavedRomBadge: string;
  catalogCustomShotBadge: string;
  catalogEditShotBtn: string;
  catalogFavAddLabel: string;
  catalogFavRemoveLabel: string;

  // ControlsGuide
  controlsHeading: string;
  controlsSubtitle: string;
  controlsColumns: ControlGuideCol[];

  // AdSenseInfoSection
  guideBadge: string;
  guideHeading: string;
  guideIntro: string;
  platformGuides: PlatformGuideEntry[];
  policySectionHeading: string;
  tabAbout: string;
  tabPrivacy: string;
  tabTerms: string;
  tabFaq: string;
  aboutTitle: string;
  aboutBody: string;
  aboutDomainNote: string;
  privacyTitle: string;
  privacyItem1: string;
  privacyItem2: string;
  privacyItem3: string;
  termsTitle: string;
  termsItem1: string;
  termsItem2: string;
  faqItems: FaqEntry[];

  // AuthModal & ForgotPasswordPage
  authLoginDialogLabel: string;
  authRegisterDialogLabel: string;
  authLoginTitle: string;
  authRegisterTitle: string;
  authCloseLabel: string;
  authLoginTab: string;
  authRegisterTab: string;
  authCurrentLoginPrefix: string;
  authUsernameLabel: string;
  authUsernamePlaceholder: string;
  authNicknameLabel: string;
  authNicknamePlaceholder: string;
  authEmailLabel: string;
  authEmailPlaceholder: string;
  authPasswordLabel: string;
  authPasswordPlaceholder: string;
  authForgotPasswordBtn: string;
  authSubmittingBtn: string;
  authLoginSubmitBtn: string;
  authRegisterSubmitBtn: string;
  authErrUsernameLen: string;
  authErrAdminReserved: string;
  authErrPasswordLen: string;
  authErrNicknameLen: string;
  authErrEmailInvalid: string;
  authInfoRegisterSuccess: string;
  authErrDuplicateUser: string;
  authErrLoginRequired: string;
  authErrSuspended: string;
  authErrInvalidCredentials: string;
  fpBackToLogin: string;
  fpBackToHome: string;
  fpHeading: string;
  fpSubtitle: string;
  fpUsernameLabel: string;
  fpUsernamePlaceholder: string;
  fpEmailLabel: string;
  fpEmailPlaceholder: string;
  fpSubmittingBtn: string;
  fpSubmitBtn: string;
  fpErrRequired: string;
  fpErrNotFound: string;
  fpSuccessDefault: string;

  // Footer
  footerSummary: string;
  footerBoardsLink: string;
  footerTopLink: string;
  footerHomeLink: string;
  footerAboutLink: string;
  footerPrivacyLink: string;
  footerTermsLink: string;
  footerContactLink: string;
  footerGuideLink: string;
  siteInfoNavLabel: string;
  contactEmailLabel: string;
  backToHome: string;
  lastUpdatedLabel: string;
  otherPagesLabel: string;
}

const TRANSLATIONS: Record<SiteLocale, Translations> = {
  ko: {
    navPlayer: '중앙 플레이어',
    navUpload: 'ROM 업로드',
    navCatalog: '게임 라이브러리',
    navBoards: '요청·자유게시판',
    navUsersAdmin: 'DB 사용자관리',
    navControls: '조작 가이드',
    login: '로그인',
    register: '회원가입',
    logout: '로그아웃',
    langSelectorLabel: '언어 선택',

    playerBadge: '16-BIT PIXEL ARCADE CRT DECK',
    playerHeading: '레트로 게임 프리뷰 & 플레이',
    playerLocalRomLabel: '로컬 ROM',
    playerReadyLabel: 'ROM 실행 준비됨',
    playerDefaultHint:
      '방향키로 이동하고 Z/X 키로 액션, Shift로 코인 투입, Enter로 게임을 시작합니다.',
    playerConnecting: '신호 연결 중...',
    playerPowerOnPlay: 'TV 전원 켜고 게임 실행',
    playerUploadOtherRom: '다른 ROM 파일 올리기',
    playerOpenOriginal: '원본 페이지 열기',
    playerNoRomTitle: '실행할 ROM 파일이 연결되지 않았습니다.',
    playerNoRomDesc:
      '상단 ROM 업로드 영역에서 게임 ROM 파일을 업로드하면 바로 실행됩니다.',
    playerLiveStatus: '실시간 방송/플레이 중',
    playerPreviewStatus: '프리뷰 대기 중',
    playerCrtAspect: '4:3 브라운관',
    playerWideAspect: '16:9 와이드',
    playerCrtEffect: 'CRT 효과',
    playerFavorite: '즐겨찾기',
    playerReload: '재시작',
    playerFullscreen: '전체 화면',
    playerBackToPreview: '프리뷰로',
    playerMemberBenefitBadge: '회원 혜택',
    playerMemberBenefitDesc:
      'GEMBROTHER 레트로게임 & 프리뷰 회원은 기종별 전체 ROM 열람 및 페이지 탐색(페이지당 12개), 게임 댓글 작성, 게임 요청·자유게시판 글쓰기 기능을 모두 이용할 수 있습니다.',
    playerGuestSummary: '비회원: ROM 12개 프리뷰 · 댓글/게시판 읽기 전용',

    commentsHeadingSuffix: '댓글',
    commentsMemberOnly: '회원 전용 작성',
    commentsGuestNotice:
      '게임 댓글은 회원 전용입니다. 로그인 후 한줄평과 공략을 작성할 수 있습니다.',
    commentsLoginBtn: '회원 로그인',
    commentsNicknamePlaceholder: '닉네임',
    commentsInputPlaceholder: '이 게임에 대한 한줄평이나 공략 댓글을 남겨보세요...',
    commentsSubmitBtn: '등록',
    commentsEmpty: '아직 등록된 댓글이 없습니다. 로그인 후 첫 번째 댓글을 남겨보세요.',
    commentsDeleteBtn: '삭제',
    defaultAdminName: '관리자',
    defaultMemberName: '회원',
    defaultGuestName: '비회원',

    boardsEyebrow: 'Community Boards',
    boardsHeading: '게임 요청 게시판 & 자유게시판',
    boardsDesc:
      '운영 공지사항을 확인하고, 원하는 레트로 게임을 요청하거나 자유롭게 공략·잡담 글을 남겨보세요. 요청·자유게시판은 비회원도 닉네임만 입력하면 글을 쓸 수 있으며, 모든 글은 DB에 저장되어 어느 기기에서나 볼 수 있습니다.',
    boardRequestTab: '게임 요청 게시판',
    boardFreeTab: '자유게시판',
    boardNoticeTab: '공지사항',
    boardNewNoticeTitle: '공지사항 작성 (관리자)',
    boardNoticeTitlePlaceholder: '공지 제목을 입력하세요',
    boardNoticeBodyPlaceholder: '사이트 운영, 점검, 업데이트 등 공지 내용을 적어주세요.',
    boardNoticeReadOnlyNotice:
      '공지사항은 운영자(관리자)만 작성할 수 있습니다. 사이트 운영 소식과 점검 안내를 확인해 주세요.',
    boardErrNoticeAdminOnly: '공지사항 작성 권한이 없습니다.',
    boardGuestReadOnlyNotice:
      '비회원도 닉네임만 입력하면 게임 요청 게시판과 자유게시판에 글을 쓸 수 있습니다. 로그인하면 계정 닉네임으로 표시됩니다.',
    boardLoginOrRegisterBtn: '회원 로그인 / 가입',
    boardNewRequestTitle: '새 게임 요청 작성',
    boardNewFreeTitle: '자유게시판 새 글 작성',
    boardAuthorLabel: '작성자:',
    boardGuestWritingLabel: '비회원 작성 ·',
    boardGuestNickPlaceholder: '작성자 닉네임 (기본: 비회원)',
    boardPlatformSelectLabel: '요청 기종 선택',
    boardRequestTitlePlaceholder: '요청할 게임 제목 (예: 슈퍼 마리오 월드 한글판)',
    boardFreeTitlePlaceholder: '게시글 제목을 입력하세요',
    boardRequestBodyPlaceholder:
      '원하는 버전, 지역(북미/일본/한글), 추가 요청 사항을 적어주세요.',
    boardFreeBodyPlaceholder: '레트로 게임 이야기, 추천작, 자유로운 글을 남겨주세요.',
    boardSubmittingBtn: '등록 중...',
    boardSubmitBtn: '게시글 등록',
    boardLoading: '게시글을 불러오는 중...',
    boardEmpty: '아직 등록된 게시글이 없습니다. 첫 번째 글을 작성해 보세요!',
    boardAuthorPrefix: '작성자:',
    boardDeleteBtn: '삭제',
    boardErrLoginRequired: '게시글 작성은 회원만 가능합니다. 로그인 후 이용해 주세요.',
    boardErrTitleContentRequired: '제목과 내용을 모두 입력해 주세요.',
    boardErrSaveFailed: '게시글을 서버에 저장하지 못했습니다.',
    boardErrStatusFailed: '요청 처리 상태를 변경하지 못했습니다.',
    boardErrDeleteFailed: '게시글을 삭제하지 못했습니다.',
    statusCompleted: '등록 완료',
    statusInProgress: '확인 중',
    statusPending: '요청 대기',

    catalogHeading: '아케이드 & 콘솔 게임 라이브러리',
    catalogSubtitle:
      '기종별 레트로 게임 ROM 프리뷰와 실행을 지원합니다. (페이지당 12개 표시 · 비회원 12개 제한 / 회원 전체 공개)',
    catalogCountFormat: '표시 {shown}개 / 전체 {total}개',
    catalogGuestLimitSuffix: '(비회원 12개 제한)',
    catalogGuestBanner:
      '비회원은 기종별 레트로 게임 ROM 12개까지만 미리보기할 수 있습니다. 회원 로그인 시 전체 ROM과 페이지 이동(페이지당 12개)을 이용할 수 있습니다.',
    catalogGuestBtn: '회원 로그인 / 가입',
    catalogPreviewBtn: '프리뷰 선택',
    catalogPlayBtn: '바로 실행',
    catalogPrevPage: '이전 페이지',
    catalogNextPage: '다음 페이지',
    catalogPageInfo: '{current} / {total} 페이지 (페이지당 12개)',
    catalogEmptyFavorites:
      '아직 즐겨찾기한 게임이 없습니다. 중앙 플레이어나 카드에서 별표 버튼을 눌러 추가해 보세요.',
    catalogEmptyCategory:
      '이 카테고리에 등록된 게임이 없습니다. 상단 ROM 업로드 영역에서 게임 파일을 추가해 보세요.',
    catalogLoading: '게임 목록을 불러오는 중입니다...',
    catalogSavedRomBadge: '저장된 ROM',
    catalogCustomShotBadge: '수정된 스크린샷',
    catalogEditShotBtn: '스크린샷 수정',
    catalogFavAddLabel: '즐겨찾기 추가',
    catalogFavRemoveLabel: '즐겨찾기 해제',

    controlsHeading: '플레이어 조작 및 파일 실행 안내',
    controlsSubtitle:
      '보유 중인 레트로 ROM 파일을 업로드해 실행하거나 내장된 클래식 타이틀을 바로 즐길 수 있습니다.',
    controlsColumns: [
      {
        title: '기본 키보드 조작법',
        items: [
          { key: '방향키 (↑ ↓ ← →)', desc: '캐릭터 이동 및 메뉴 커서 조작' },
          { key: 'Z / X / A / S', desc: '주 액션, 점프, 공격 및 보조 버튼' },
          { key: 'Enter / Shift', desc: '게임 시작(Start) 및 Select / 코인 투입' },
        ],
      },
      {
        title: '로컬 ROM 파일 업로드 실행',
        items: [
          {
            key: '지원 확장자 자동 인식',
            desc: '.nes, .snes(.smc/.sfc), .md(.gen), .pce, .ps1(.bin/.iso/.pbp), .gba, .n64, .zip 지원',
          },
          {
            key: '브라우저 내 즉시 구동',
            desc: '업로드한 파일은 브라우저 및 저장소에서 바로 실행할 수 있습니다',
          },
          {
            key: '세이브 & 키 매핑',
            desc: '게임 화면 하단 툴바에서 상태 저장(Save/Load State) 및 게임패드·키 설정 가능',
          },
        ],
      },
      {
        title: '화면 및 라이브러리 활용',
        items: [
          {
            key: '4:3 / 16:9 화면 비율',
            desc: '상단 모니터 제어바에서 오리지널 비율 또는 와이드 화면 및 CRT 스캔라인 전환',
          },
          {
            key: '기본 카트리지 라이브러리',
            desc: '하단 카트리지 목록에서 엄선된 클래식 게임도 원클릭으로 바로 실행 가능',
          },
          {
            key: '브라우저 즐겨찾기',
            desc: '별표 버튼을 눌러 자주 플레이하는 게임을 로컬에 보관',
          },
        ],
      },
    ],

    guideBadge: '레트로 게임 플랫폼 아카이브 가이드 · gembrother.com.de',
    guideHeading: '기종별 특징 및 브라우저 플레이 노하우',
    guideIntro:
      'gembrother(https://gembrother.com.de/)는 고전 게임 문화와 에뮬레이션 환경을 이해하기 쉽게 정리한 레트로 게임 가이드 허브입니다. 각 세대별 하드웨어 특성과 조작 방식을 확인하고 자신의 환경에 맞게 화면 비율과 키 설정을 조정해 보세요.',
    platformGuides: [
      {
        consoleName: 'NES / 패미컴 (8비트)',
        summary:
          '1980년대 콘솔 황금기를 연 대표 기종으로, 직관적인 2버튼 액션과 플랫포머·RPG 장르의 기틀을 마련했습니다. 키보드 방향키와 Z/X 키 조합으로 쾌적하게 플레이할 수 있습니다.',
      },
      {
        consoleName: 'SNES / 슈퍼 패미컴 (16비트)',
        summary:
          '향상된 색감과 사운드 칩을 바탕으로 RPG, 액션, 레이싱 장르의 완성도를 크게 끌어올린 기종입니다. 4:3 비율 유지 및 CRT 필터 옵션을 통해 당시 감성을 살릴 수 있습니다.',
      },
      {
        consoleName: 'GBA / 휴대용 & 아케이드',
        summary:
          '휴대용 콘솔의 기동성과 아케이드 특유의 빠른 템포를 브라우저 환경에서 경험할 수 있습니다. 세이브 스테이트 기능을 활용하면 짧은 시간에도 끊김 없이 이어서 즐길 수 있습니다.',
      },
      {
        consoleName: '메가드라이브 / 세가 제네시스',
        summary:
          'FM 음원 특유의 금속성 사운드와 빠른 스크롤 처리가 돋보이는 16비트 콘솔입니다. 슈팅, 스포츠, 격투 장르에서 뚜렷한 개성을 남겼으며 키 매핑 최적화에 유리합니다.',
      },
      {
        consoleName: '게임보이 / 컬러 (GB · GBC)',
        summary:
          '배터리 효율과 휴대성을 극대화한 모노크롬 및 컬러 휴대용 플랫폼입니다. 턴제 RPG와 퍼즐·어드벤처 장르가 풍부하며 화면 비율 조정 시 선명한 픽셀 아트를 감상할 수 있습니다.',
      },
      {
        consoleName: '닌텐도 64 & 플레이스테이션 1',
        summary:
          '3D 폴리곤 그래픽과 아날로그 조작, CD 미디어 기반 스토리텔링이 본격화된 5세대 전환기 기종입니다. 프레임 안정성과 조작키 배치를 사전에 확인하면 원활하게 즐길 수 있습니다.',
      },
    ],
    policySectionHeading: '사이트 안내 · 정책 · FAQ',
    tabAbout: '사이트 소개',
    tabPrivacy: '개인정보처리방침',
    tabTerms: '이용약관',
    tabFaq: '자주 묻는 질문 (FAQ)',
    aboutTitle: 'gembrother (https://gembrother.com.de/) 프로젝트 소개',
    aboutBody:
      'gembrother는 웹 브라우저에서 레트로 게임 정보 탐색, 기종별 특징 및 조작법 안내, 댓글 소통 및 플레이 환경을 제공하는 독립적인 레트로 게임 정보·커뮤니티 서비스입니다.',
    aboutDomainNote:
      '공식 도메인: https://gembrother.com.de/ · 문의 및 정책 피드백은 게시판 또는 관리자 채널을 이용해 주세요.',
    privacyTitle: '개인정보처리방침',
    privacyItem1:
      '1. 저장소 및 이용 기록: 본 사이트는 즐겨찾기, 화면 비율 및 CRT 설정, 댓글·게시판 기능 제공을 위해 브라우저 스토리지 및 서버 데이터베이스를 사용합니다.',
    privacyItem2:
      '2. Google AdSense 및 쿠키 안내: Google은 제3자 광고 제공업체로서 쿠키를 사용하여 사용자가 본 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 게재합니다.',
    privacyItem3:
      '3. 광고 설정 관리: 사용자는 Google 광고 설정(adssettings.google.com)에서 맞춤형 광고를 비활성화하거나 브라우저 쿠키 설정을 통해 쿠키 저장을 제어할 수 있습니다.',
    termsTitle: '이용약관',
    termsItem1:
      '1. 저작권 및 합법적 이용: 이용자는 관련 법령과 제3자의 저작권·상표권·지식재산권을 존중해야 하며, 자신이 정당한 이용 권한을 가진 자료만 다루어야 합니다.',
    termsItem2:
      '2. 커뮤니티 이용 수칙: 댓글 및 요청·자유게시판에는 욕설, 비방, 스팸, 음란물, 불법 링크 등 타인에게 피해를 주는 콘텐츠를 게시할 수 없습니다.',
    faqItems: [
      {
        q: 'https://gembrother.com.de/는 어떤 서비스인가요?',
        a: '레트로 콘솔과 아케이드 게임의 역사, 기종별 하드웨어 특징, 조작법 가이드, 브라우저 플레이 환경 및 커뮤니티 게시판을 제공하는 정보·커뮤니티 허브입니다.',
      },
      {
        q: '회원과 비회원의 이용 범위는 어떻게 다른가요?',
        a: '비회원은 기종별 게임 목록 미리보기 및 가이드 열람이 가능하며, 회원 로그인 시 전체 목록 탐색과 댓글·게시판 작성 기능을 이용할 수 있습니다.',
      },
      {
        q: '저작권 및 파일 이용 원칙은 무엇인가요?',
        a: '본 사이트는 저작권법 및 관련 법령을 준수하며, 이용자가 정당한 권리 또는 합법적 이용 권한을 보유한 콘텐츠만 다루도록 안내합니다.',
      },
    ],

    authLoginDialogLabel: '로그인',
    authRegisterDialogLabel: '회원가입',
    authLoginTitle: '로그인 (회원 · 관리자 통합)',
    authRegisterTitle: '새 계정 회원가입',
    authCloseLabel: '창 닫기',
    authLoginTab: '로그인',
    authRegisterTab: '회원가입',
    authCurrentLoginPrefix: '현재 로그인:',
    authUsernameLabel: '아이디',
    authUsernamePlaceholder: '회원 아이디 또는 관리자 아이디',
    authNicknameLabel: '닉네임 (게시판·댓글 표시명)',
    authNicknamePlaceholder: '예: 패미컴마스터',
    authEmailLabel: '이메일 (임시 비밀번호 발송용)',
    authEmailPlaceholder: 'example@domain.com',
    authPasswordLabel: '비밀번호',
    authPasswordPlaceholder: '4자 이상 비밀번호',
    authForgotPasswordBtn: '비밀번호 찾기',
    authSubmittingBtn: '처리 중...',
    authLoginSubmitBtn: '로그인하기',
    authRegisterSubmitBtn: '회원가입 완료',
    authErrUsernameLen: '아이디는 3~24자 사이로 입력해 주세요.',
    authErrAdminReserved: 'admin 아이디는 시스템 관리자 전용 계정입니다.',
    authErrPasswordLen: '비밀번호는 4자 이상 입력해 주세요.',
    authErrNicknameLen: '닉네임은 2~20자 사이로 입력해 주세요.',
    authErrEmailInvalid: '비밀번호 찾기 및 초기 비밀번호 수신을 위해 이메일 주소를 입력해 주세요.',
    authInfoRegisterSuccess: '회원가입 및 로그인이 완료되었습니다.',
    authErrDuplicateUser: '이미 사용 중인 아이디입니다.',
    authErrLoginRequired: '아이디와 비밀번호를 모두 입력해 주세요.',
    authErrSuspended: '정지된 계정입니다. 관리자에게 문의해 주세요.',
    authErrInvalidCredentials: '아이디 또는 비밀번호가 일치하지 않습니다.',
    fpBackToLogin: '로그인으로 돌아가기',
    fpBackToHome: '메인 홈으로',
    fpHeading: '비밀번호 찾기',
    fpSubtitle: '가입한 아이디와 이메일을 입력하면 9자리 랜덤 임시 비밀번호를 메일로 발송해 드립니다.',
    fpUsernameLabel: '아이디',
    fpUsernamePlaceholder: '가입한 아이디 입력',
    fpEmailLabel: '등록된 이메일',
    fpEmailPlaceholder: 'example@domain.com',
    fpSubmittingBtn: '임시 비밀번호 발송 중...',
    fpSubmitBtn: '9자리 임시 비밀번호 메일 발송',
    fpErrRequired: '아이디와 가입 시 등록한 이메일을 모두 입력해 주세요.',
    fpErrNotFound: '입력하신 아이디와 일치하는 이메일 계정을 찾을 수 없습니다.',
    fpSuccessDefault: '{email} 주소로 9자리 임시 비밀번호를 발송했습니다. 메일함을 확인한 뒤 로그인해 주세요.',

    footerSummary:
      'gembrother (https://gembrother.com.de/) · 레트로 게임 가이드, 브라우저 플레이 및 커뮤니티',
    footerBoardsLink: '요청·자유게시판',
    footerTopLink: '상단으로 이동',
    footerHomeLink: '홈',
    footerAboutLink: '사이트 소개',
    footerPrivacyLink: '개인정보처리방침',
    footerTermsLink: '이용약관',
    footerContactLink: '문의',
    footerGuideLink: '레트로 게임 가이드',
    siteInfoNavLabel: '사이트 안내 및 정책',
    contactEmailLabel: '문의 이메일',
    backToHome: '홈으로 돌아가기',
    lastUpdatedLabel: '최종 수정일',
    otherPagesLabel: '다른 안내 페이지',
  },

  en: {
    navPlayer: 'Central Player',
    navUpload: 'ROM Upload',
    navCatalog: 'Game Library',
    navBoards: 'Requests & Board',
    navUsersAdmin: 'DB Users',
    navControls: 'Controls Guide',
    login: 'Log In',
    register: 'Sign Up',
    logout: 'Log Out',
    langSelectorLabel: 'Language selector',

    playerBadge: '16-BIT PIXEL ARCADE CRT DECK',
    playerHeading: 'Retro Game Preview & Play',
    playerLocalRomLabel: 'Local ROM',
    playerReadyLabel: 'Ready to Launch',
    playerDefaultHint:
      'Move with Arrow Keys, action with Z/X, insert coin with Shift, and press Enter to start.',
    playerConnecting: 'Connecting signal...',
    playerPowerOnPlay: 'Power On TV & Play',
    playerUploadOtherRom: 'Upload Another ROM',
    playerOpenOriginal: 'Open Original Page',
    playerNoRomTitle: 'No ROM file is linked yet.',
    playerNoRomDesc:
      'Upload a supported ROM file in the ROM Upload section to launch it directly.',
    playerLiveStatus: 'Live Play Active',
    playerPreviewStatus: 'Preview Standby',
    playerCrtAspect: '4:3 CRT',
    playerWideAspect: '16:9 Wide',
    playerCrtEffect: 'CRT Shader',
    playerFavorite: 'Favorite',
    playerReload: 'Restart',
    playerFullscreen: 'Fullscreen',
    playerBackToPreview: 'Preview',
    playerMemberBenefitBadge: 'Member Perks',
    playerMemberBenefitDesc:
      'GEMBROTHER Retro & Preview members get full platform ROM browsing (12 per page), game comments, and posting in Requests & Free Boards.',
    playerGuestSummary: 'Guest: 5 ROM previews · Read-only comments & boards',

    commentsHeadingSuffix: 'Comments',
    commentsMemberOnly: 'Members Only',
    commentsGuestNotice:
      'Game comments are for members only. Sign in to post reviews and gameplay tips.',
    commentsLoginBtn: 'Member Login',
    commentsNicknamePlaceholder: 'Nickname',
    commentsInputPlaceholder: 'Leave a quick review or strategy tip for this game...',
    commentsSubmitBtn: 'Post',
    commentsEmpty: 'No comments yet. Sign in and post the first comment!',
    commentsDeleteBtn: 'Delete',
    defaultAdminName: 'Admin',
    defaultMemberName: 'Member',
    defaultGuestName: 'Guest',

    boardsEyebrow: 'Community Boards',
    boardsHeading: 'Game Requests & Free Board',
    boardsDesc:
      'Read operator notices, request retro games or chat with the community. Guests can post on the request and free boards with just a nickname; every post is stored in the database and visible on any device.',
    boardRequestTab: 'Game Requests',
    boardFreeTab: 'Free Board',
    boardNoticeTab: 'Notices',
    boardNewNoticeTitle: 'New Notice (Admin)',
    boardNoticeTitlePlaceholder: 'Enter the notice title',
    boardNoticeBodyPlaceholder: 'Site operation, maintenance or update notices.',
    boardNoticeReadOnlyNotice:
      'Notices are written only by the operator (admin). Site news and maintenance notices appear here.',
    boardErrNoticeAdminOnly: 'Only the operator can post notices.',
    boardGuestReadOnlyNotice:
      'Guests can post on the request and free boards with just a nickname. Sign in to post under your account nickname.',
    boardLoginOrRegisterBtn: 'Login / Sign Up',
    boardNewRequestTitle: 'New Game Request',
    boardNewFreeTitle: 'New Free Board Post',
    boardAuthorLabel: 'Author:',
    boardGuestWritingLabel: 'Posting as guest ·',
    boardGuestNickPlaceholder: 'Nickname (default: Guest)',
    boardPlatformSelectLabel: 'Select platform',
    boardRequestTitlePlaceholder: 'Requested game title (e.g., Super Mario World)',
    boardFreeTitlePlaceholder: 'Enter post title',
    boardRequestBodyPlaceholder:
      'Specify preferred version, region (US/JP/KR), or additional notes.',
    boardFreeBodyPlaceholder: 'Share retro gaming stories, recommendations, or chat.',
    boardSubmittingBtn: 'Posting...',
    boardSubmitBtn: 'Submit Post',
    boardLoading: 'Loading posts...',
    boardEmpty: 'No posts yet. Be the first to write one!',
    boardAuthorPrefix: 'Author:',
    boardDeleteBtn: 'Delete',
    boardErrLoginRequired: 'Only members can create posts. Please log in first.',
    boardErrTitleContentRequired: 'Please enter both a title and content.',
    boardErrSaveFailed: 'Could not save the post on the server.',
    boardErrStatusFailed: 'Could not change the request status.',
    boardErrDeleteFailed: 'Could not delete the post.',
    statusCompleted: 'Completed',
    statusInProgress: 'In Progress',
    statusPending: 'Pending',

    catalogHeading: 'Arcade & Console Game Library',
    catalogSubtitle:
      'Retro ROM previews and launch across platforms. (12 per page · Guest limited to 12 / Full access for members)',
    catalogCountFormat: 'Showing {shown} / Total {total}',
    catalogGuestLimitSuffix: '(Guest 12-item limit)',
    catalogGuestBanner:
      'Guests can preview up to 5 retro ROMs per category. Sign in for full catalog access and pagination (12 items per page).',
    catalogGuestBtn: 'Login / Sign Up',
    catalogPreviewBtn: 'Select Preview',
    catalogPlayBtn: 'Launch Now',
    catalogPrevPage: 'Previous',
    catalogNextPage: 'Next',
    catalogPageInfo: 'Page {current} / {total} (12 per page)',
    catalogEmptyFavorites:
      'No favorite games yet. Click the star icon on a card or player to save one.',
    catalogEmptyCategory:
      'No games registered in this category yet. Add ROM files in the upload section above.',
    catalogLoading: 'Loading game list...',
    catalogSavedRomBadge: 'Saved ROM',
    catalogCustomShotBadge: 'Custom Art',
    catalogEditShotBtn: 'Edit Art',
    catalogFavAddLabel: 'Add to favorites',
    catalogFavRemoveLabel: 'Remove from favorites',

    controlsHeading: 'Player Controls & File Launch Guide',
    controlsSubtitle:
      'Launch your retro ROM files in the browser or explore featured classic titles and platform guides.',
    controlsColumns: [
      {
        title: 'Basic Keyboard Controls',
        items: [
          { key: 'Arrow Keys (↑ ↓ ← →)', desc: 'Move character and navigate menu cursors' },
          { key: 'Z / X / A / S', desc: 'Primary action, jump, attack, and secondary buttons' },
          { key: 'Enter / Shift', desc: 'Start game, Select, or insert coin' },
        ],
      },
      {
        title: 'Local ROM File Launch',
        items: [
          {
            key: 'Auto Format Detection',
            desc: 'Supports .nes, .snes(.smc/.sfc), .md(.gen), .pce, .ps1(.bin/.iso/.pbp), .gba, .n64, .zip',
          },
          {
            key: 'Instant Browser Play',
            desc: 'Run supported ROM files directly inside your browser and configured storage',
          },
          {
            key: 'Save States & Key Mapping',
            desc: 'Use the bottom toolbar to save/load states and customize keyboard or gamepad bindings',
          },
        ],
      },
      {
        title: 'Display & Library Tips',
        items: [
          {
            key: '4:3 / 16:9 Aspect Ratio',
            desc: 'Toggle original aspect ratio, widescreen, or CRT scanlines from the monitor controls',
          },
          {
            key: 'Curated Game Catalog',
            desc: 'Browse platform tabs and launch classic slots with one click',
          },
          {
            key: 'Browser Favorites',
            desc: 'Bookmark frequently played games for quick access',
          },
        ],
      },
    ],

    guideBadge: 'Retro Game Platform Archive Guide · gembrother.com.de',
    guideHeading: 'Console Highlights & Browser Play Tips',
    guideIntro:
      'gembrother (https://gembrother.com.de/) is a retro gaming guide hub covering console history, hardware traits, and browser emulation tips. Review each generation’s controls and display options to match your setup.',
    platformGuides: [
      {
        consoleName: 'NES / Famicom (8-Bit)',
        summary:
          'A defining 1980s home console that shaped platformers and RPGs with responsive two-button action. Arrow keys plus Z/X provide intuitive keyboard play.',
      },
      {
        consoleName: 'SNES / Super Famicom (16-Bit)',
        summary:
          'Known for rich palettes and sound hardware across RPGs, action games, and racers. 4:3 framing and CRT scanline filters preserve its classic look.',
      },
      {
        consoleName: 'GBA / Handheld & Arcade',
        summary:
          'Combines portable RPG depth with fast arcade pacing in the browser. Save states make short play sessions effortless.',
      },
      {
        consoleName: 'Mega Drive / Sega Genesis',
        summary:
          'Celebrated for FM synthesis audio, crisp scrolling, and arcade-style action, shooters, and sports titles with responsive key mapping.',
      },
      {
        consoleName: 'Game Boy & Game Boy Color (GB · GBC)',
        summary:
          'Portable platforms focused on battery life, turn-based RPGs, and puzzle adventures. Proper scaling keeps pixel art crisp.',
      },
      {
        consoleName: 'Nintendo 64 & PlayStation 1',
        summary:
          'Fifth-generation milestones introducing 3D polygon worlds, analog controls, and CD-based storytelling. Check frame stability and button layout beforehand.',
      },
    ],
    policySectionHeading: 'Site Info · Policies · FAQ',
    tabAbout: 'About',
    tabPrivacy: 'Privacy Policy',
    tabTerms: 'Terms of Use',
    tabFaq: 'FAQ',
    aboutTitle: 'About gembrother (https://gembrother.com.de/)',
    aboutBody:
      'gembrother is an independent retro gaming guide and community hub offering console overviews, control guides, browser play support, and discussion boards.',
    aboutDomainNote:
      'Official Domain: https://gembrother.com.de/ · For inquiries or policy feedback, please use the community boards or admin channel.',
    privacyTitle: 'Privacy Policy',
    privacyItem1:
      '1. Storage & Usage Data: This site uses browser storage and server databases to support favorites, display settings, comments, and community boards.',
    privacyItem2:
      '2. Google AdSense & Cookies: Google, as a third-party vendor, uses cookies to serve ads based on visits to this site and other sites on the internet.',
    privacyItem3:
      '3. Managing Ad Preferences: Users can opt out of personalized advertising in Google Ads Settings (adssettings.google.com) or adjust browser cookie settings.',
    termsTitle: 'Terms of Use',
    termsItem1:
      '1. Copyright & Lawful Use: Users must respect applicable laws and third-party intellectual property rights, using only content they have legitimate rights to handle.',
    termsItem2:
      '2. Community Guidelines: abusive language, harassment, spam, adult content, and unlawful links are prohibited in comments and boards.',
    faqItems: [
      {
        q: 'What is https://gembrother.com.de/?',
        a: 'It is a retro gaming information and community hub featuring console guides, control references, browser play tools, and discussion boards.',
      },
      {
        q: 'How does access differ between guests and members?',
        a: 'Guests can preview catalogs and read guides, while signed-in members can access full views and post in comments or boards.',
      },
      {
        q: 'What is the policy on copyright and files?',
        a: 'We follow applicable copyright laws and remind users to handle only files and materials for which they hold proper rights.',
      },
    ],

    authLoginDialogLabel: 'Sign In',
    authRegisterDialogLabel: 'Sign Up',
    authLoginTitle: 'Sign In (Member · Admin)',
    authRegisterTitle: 'Create New Account',
    authCloseLabel: 'Close modal',
    authLoginTab: 'Sign In',
    authRegisterTab: 'Sign Up',
    authCurrentLoginPrefix: 'Signed in as:',
    authUsernameLabel: 'Username',
    authUsernamePlaceholder: 'Member or admin username',
    authNicknameLabel: 'Nickname (shown on boards & comments)',
    authNicknamePlaceholder: 'e.g. RetroMaster',
    authEmailLabel: 'Email (for password recovery)',
    authEmailPlaceholder: 'example@domain.com',
    authPasswordLabel: 'Password',
    authPasswordPlaceholder: 'At least 4 characters',
    authForgotPasswordBtn: 'Forgot password?',
    authSubmittingBtn: 'Processing...',
    authLoginSubmitBtn: 'Sign In',
    authRegisterSubmitBtn: 'Complete Sign Up',
    authErrUsernameLen: 'Username must be between 3 and 24 characters.',
    authErrAdminReserved: 'The "admin" username is reserved for system administrators.',
    authErrPasswordLen: 'Password must be at least 4 characters long.',
    authErrNicknameLen: 'Nickname must be between 2 and 20 characters.',
    authErrEmailInvalid: 'Please enter a valid email address for password recovery.',
    authInfoRegisterSuccess: 'Registration and sign-in complete.',
    authErrDuplicateUser: 'This username is already taken.',
    authErrLoginRequired: 'Please enter both username and password.',
    authErrSuspended: 'This account is suspended. Please contact an administrator.',
    authErrInvalidCredentials: 'Invalid username or password.',
    fpBackToLogin: 'Back to Sign In',
    fpBackToHome: 'Back to Home',
    fpHeading: 'Reset Password',
    fpSubtitle: 'Enter your registered username and email to receive a 9-character temporary password.',
    fpUsernameLabel: 'Username',
    fpUsernamePlaceholder: 'Enter your username',
    fpEmailLabel: 'Registered Email',
    fpEmailPlaceholder: 'example@domain.com',
    fpSubmittingBtn: 'Sending temporary password...',
    fpSubmitBtn: 'Send 9-Char Temporary Password',
    fpErrRequired: 'Please enter both your username and registered email.',
    fpErrNotFound: 'No account found matching that username and email.',
    fpSuccessDefault: 'A 9-character temporary password has been sent to {email}. Check your inbox and sign in.',

    footerSummary:
      'gembrother (https://gembrother.com.de/) · Retro Game Guides, Browser Play & Community',
    footerBoardsLink: 'Requests & Board',
    footerTopLink: 'Back to Top',
    footerHomeLink: 'Home',
    footerAboutLink: 'About',
    footerPrivacyLink: 'Privacy Policy',
    footerTermsLink: 'Terms of Use',
    footerContactLink: 'Contact',
    footerGuideLink: 'Retro Game Guide',
    siteInfoNavLabel: 'Site information and policies',
    contactEmailLabel: 'Contact email',
    backToHome: 'Back to home',
    lastUpdatedLabel: 'Last updated',
    otherPagesLabel: 'Other pages',
  },

  ja: {
    navPlayer: '中央プレイヤー',
    navUpload: 'ROMアップロード',
    navCatalog: 'ゲームライブラリ',
    navBoards: 'リクエスト・掲示板',
    navUsersAdmin: 'DBユーザー管理',
    navControls: '操作ガイド',
    login: 'ログイン',
    register: '会員登録',
    logout: 'ログアウト',
    langSelectorLabel: '言語選択',

    playerBadge: '16-BIT PIXEL ARCADE CRT DECK',
    playerHeading: 'レトロゲーム プレビュー＆プレイ',
    playerLocalRomLabel: 'ローカルROM',
    playerReadyLabel: '起動準備完了',
    playerDefaultHint:
      '方向キーで移動、Z/Xでアクション、Shiftでコイン投入、Enterでゲーム開始します。',
    playerConnecting: '信号接続中...',
    playerPowerOnPlay: 'TV電源を入れて起動',
    playerUploadOtherRom: '別のROMをアップロード',
    playerOpenOriginal: '元ページを開く',
    playerNoRomTitle: '起動するROMファイルが接続されていません。',
    playerNoRomDesc:
      '上部のROMアップロード欄からROMファイルを追加するとすぐに起動できます。',
    playerLiveStatus: 'プレイ中',
    playerPreviewStatus: 'プレビュー待機中',
    playerCrtAspect: '4:3 CRT',
    playerWideAspect: '16:9 ワイド',
    playerCrtEffect: 'CRT効果',
    playerFavorite: 'お気に入り',
    playerReload: '再起動',
    playerFullscreen: '全画面',
    playerBackToPreview: 'プレビューへ',
    playerMemberBenefitBadge: '会員特典',
    playerMemberBenefitDesc:
      'GEMBROTHER 会員は機種別ROMの全件閲覧・ページ移動（1ページ12件）、コメント投稿、リクエスト・自由掲示板への投稿を利用できます。',
    playerGuestSummary: 'ゲスト：ROM 5件プレビュー・コメント/掲示板は閲覧のみ',

    commentsHeadingSuffix: 'コメント',
    commentsMemberOnly: '会員限定投稿',
    commentsGuestNotice:
      'ゲームコメントは会員限定です。ログインすると感想や攻略コメントを投稿できます。',
    commentsLoginBtn: '会員ログイン',
    commentsNicknamePlaceholder: 'ニックネーム',
    commentsInputPlaceholder: 'このゲームの感想や攻略コメントを残しましょう...',
    commentsSubmitBtn: '投稿',
    commentsEmpty: 'まだコメントはありません。ログインして最初のコメントを投稿しましょう！',
    commentsDeleteBtn: '削除',
    defaultAdminName: '管理者',
    defaultMemberName: '会員',
    defaultGuestName: 'ゲスト',

    boardsEyebrow: 'Community Boards',
    boardsHeading: 'ゲームリクエスト掲示板＆自由掲示板',
    boardsDesc:
      '運営からのお知らせを確認し、リクエストしたいレトロゲームや攻略・雑談を投稿できます。リクエスト・自由掲示板はゲストもニックネームだけで投稿でき、内容はデータベースに保存され各端末から確認できます。',
    boardRequestTab: 'ゲームリクエスト',
    boardFreeTab: '自由掲示板',
    boardNoticeTab: 'お知らせ',
    boardNewNoticeTitle: 'お知らせ作成（管理者）',
    boardNoticeTitlePlaceholder: 'お知らせのタイトルを入力',
    boardNoticeBodyPlaceholder: 'サイト運営・メンテナンス・更新などのお知らせ内容をご記入ください。',
    boardNoticeReadOnlyNotice:
      'お知らせは運営者（管理者）のみ作成できます。サイトの運営情報やメンテナンス案内をご確認ください。',
    boardErrNoticeAdminOnly: 'お知らせを作成する権限がありません。',
    boardGuestReadOnlyNotice:
      'ゲストもニックネームを入力すればリクエスト掲示板と自由掲示板に投稿できます。ログインするとアカウントのニックネームで表示されます。',
    boardLoginOrRegisterBtn: 'ログイン / 会員登録',
    boardNewRequestTitle: '新規ゲームリクエスト作成',
    boardNewFreeTitle: '自由掲示板 新規投稿',
    boardAuthorLabel: '投稿者：',
    boardGuestWritingLabel: 'ゲスト投稿 ·',
    boardGuestNickPlaceholder: 'ニックネーム（既定：ゲスト）',
    boardPlatformSelectLabel: '機種を選択',
    boardRequestTitlePlaceholder: 'リクエストするゲーム名（例：スーパーマリオワールド）',
    boardFreeTitlePlaceholder: '投稿タイトルを入力してください',
    boardRequestBodyPlaceholder:
      '希望バージョン・地域（日本/北米/韓国語）・補足事項をご記入ください。',
    boardFreeBodyPlaceholder: 'レトロゲームの感想やおすすめ、自由な話題を書いてください。',
    boardSubmittingBtn: '送信中...',
    boardSubmitBtn: '投稿する',
    boardLoading: '投稿を読み込み中...',
    boardEmpty: 'まだ投稿がありません。最初の投稿を作成しましょう！',
    boardAuthorPrefix: '投稿者：',
    boardDeleteBtn: '削除',
    boardErrLoginRequired: '投稿は会員限定です。ログインしてからご利用ください。',
    boardErrTitleContentRequired: 'タイトルと本文の両方を入力してください。',
    boardErrSaveFailed: '投稿をサーバーに保存できませんでした。',
    boardErrStatusFailed: 'リクエストの処理状態を変更できませんでした。',
    boardErrDeleteFailed: '投稿を削除できませんでした。',
    statusCompleted: '登録完了',
    statusInProgress: '確認中',
    statusPending: '受付待ち',

    catalogHeading: 'アーケード＆コンソール ゲームライブラリ',
    catalogSubtitle:
      '機種別レトロROMのプレビューと起動に対応しています。（1ページ12件・ゲスト12件制限／会員全件公開）',
    catalogCountFormat: '表示 {shown}件 / 全 {total}件',
    catalogGuestLimitSuffix: '（ゲスト12件制限）',
    catalogGuestBanner:
      'ゲストはカテゴリごとにROM 5件までプレビュー可能です。ログインすると全件閲覧とページ移動（1ページ12件）が利用できます。',
    catalogGuestBtn: 'ログイン / 会員登録',
    catalogPreviewBtn: 'プレビュー選択',
    catalogPlayBtn: 'すぐ起動',
    catalogPrevPage: '前のページ',
    catalogNextPage: '次のページ',
    catalogPageInfo: '{current} / {total} ページ（1ページ12件）',
    catalogEmptyFavorites:
      'お気に入りゲームはまだありません。カードやプレイヤーの星アイコンから追加できます。',
    catalogEmptyCategory:
      'このカテゴリにはまだゲームがありません。上部のROMアップロードから追加できます。',
    catalogLoading: 'ゲーム一覧を読み込み中...',
    catalogSavedRomBadge: '保存済みROM',
    catalogCustomShotBadge: 'カスタム画像',
    catalogEditShotBtn: '画像変更',
    catalogFavAddLabel: 'お気に入りに追加',
    catalogFavRemoveLabel: 'お気に入り解除',

    controlsHeading: 'プレイヤー操作とファイル起動ガイド',
    controlsSubtitle:
      'レトロROMファイルの起動方法や収録クラシックタイトル・操作のコツを確認できます。',
    controlsColumns: [
      {
        title: '基本キーボード操作',
        items: [
          { key: '方向キー (↑ ↓ ← →)', desc: 'キャラクター移動およびメニュー選択' },
          { key: 'Z / X / A / S', desc: 'メインアクション・ジャンプ・攻撃・サブボタン' },
          { key: 'Enter / Shift', desc: 'ゲーム開始（Start）・Select・コイン投入' },
        ],
      },
      {
        title: 'ローカルROMファイルの起動',
        items: [
          {
            key: '対応拡張子の自動判別',
            desc: '.nes, .snes(.smc/.sfc), .md(.gen), .pce, .ps1(.bin/.iso/.pbp), .gba, .n64, .zip に対応',
          },
          {
            key: 'ブラウザですぐにプレイ',
            desc: '対応ROMファイルをブラウザおよび設定済みストレージから起動できます',
          },
          {
            key: 'ステートセーブ＆キー設定',
            desc: '画面下部ツールバーからセーブ/ロードやキー・コントローラー設定が可能',
          },
        ],
      },
      {
        title: '画面表示とライブラリの活用',
        items: [
          {
            key: '4:3 / 16:9 画面比率',
            desc: 'モニター操作バーから純正比率・ワイド表示・CRTスキャンラインを切り替え',
          },
          {
            key: 'カートリッジライブラリ',
            desc: '機種別タブからクラシックタイトルを選択してワンクリック起動',
          },
          {
            key: 'お気に入り登録',
            desc: 'よく遊ぶゲームをお気に入りに保存して素早くアクセス',
          },
        ],
      },
    ],

    guideBadge: 'レトロゲームプラットフォームガイド · gembrother.com.de',
    guideHeading: '機種別の特徴とブラウザプレイのコツ',
    guideIntro:
      'gembrother（https://gembrother.com.de/）は、レトロゲーム文化やブラウザ環境での遊び方をまとめた情報ハブです。各世代のハード特徴と操作を確認して快適に調整しましょう。',
    platformGuides: [
      {
        consoleName: 'NES / ファミコン（8ビット）',
        summary:
          '1980年代の家庭用ゲーム黎明期を牽引した機種で、アクションやRPGの基礎を築きました。方向キーとZ/Xキーで直感的に操作できます。',
      },
      {
        consoleName: 'SNES / スーパーファミコン（16ビット）',
        summary:
          '鮮やかな色彩とサウンド機能でRPG・アクション・レースの名作を生んだ16ビット機です。4:3表示やCRTフィルターで当時の雰囲気を楽しめます。',
      },
      {
        consoleName: 'GBA / 携帯機＆アーケード',
        summary:
          '携帯機ならではのRPGやテンポの良いアーケード体験をブラウザで楽しめます。ステートセーブを使えば短時間でも続けやすくなります。',
      },
      {
        consoleName: 'メガドライブ / セガ ジェネシス',
        summary:
          'FM音源サウンドと高速スクロールが特徴の16ビット機です。アクションやシューティング、スポーツ作品に適したキー配置が役立ちます。',
      },
      {
        consoleName: 'ゲームボーイ / カラー（GB・GBC）',
        summary:
          '携帯性とバッテリー効率に優れた定番携帯ゲーム機です。RPGやパズル作品が豊富で、適切な比率表示によりドット絵が引き立ちます。',
      },
      {
        consoleName: 'NINTENDO64 ＆ PlayStation',
        summary:
          '3Dポリゴン表現やアナログ操作、CDメディアによる演出が広がった第5世代機です。フレームの安定性とボタン配置を事前に確認すると快適です。',
      },
    ],
    policySectionHeading: 'サイト案内・ポリシー・FAQ',
    tabAbout: 'サイト紹介',
    tabPrivacy: 'プライバシーポリシー',
    tabTerms: '利用規約',
    tabFaq: 'よくある質問（FAQ）',
    aboutTitle: 'gembrother（https://gembrother.com.de/）について',
    aboutBody:
      'gembrotherは、レトロゲーム情報の検索、機種別特徴や操作ガイドの閲覧、コメント交流、ブラウザプレイ環境を提供する独立した情報・コミュニティサイトです。',
    aboutDomainNote:
      '公式ドメイン：https://gembrother.com.de/ ／ お問い合わせやご意見は掲示板または管理者窓口をご利用ください。',
    privacyTitle: 'プライバシーポリシー',
    privacyItem1:
      '1. ストレージと利用情報：お気に入り、画面設定、コメントや掲示板機能の提供のためにブラウザストレージおよびサーバーデータベースを利用します。',
    privacyItem2:
      '2. Google AdSenseとCookieについて：Googleは第三者配信事業者としてCookieを使用し、本サイトや他サイトへのアクセス情報に基づいて広告を配信します。',
    privacyItem3:
      '3. 広告設定の管理：ユーザーはGoogle広告設定（adssettings.google.com）でパーソナライズ広告を無効にするか、ブラウザ設定でCookieを制御できます。',
    termsTitle: '利用規約',
    termsItem1:
      '1. 著作権と適法利用：利用者は法令および第三者の著作権・知的財産権を尊重し、正当な利用権限を持つコンテンツのみを取り扱うものとします。',
    termsItem2:
      '2. コミュニティルール：誹謗中傷、スパム、不適切なコンテンツや違法なリンクの投稿は禁止されています。',
    faqItems: [
      {
        q: 'https://gembrother.com.de/ はどのようなサービスですか？',
        a: 'レトロゲーム機の解説、操作ガイド、ブラウザプレイ環境、コミュニティ掲示板を提供する情報・コミュニティハブです。',
      },
      {
        q: '会員とゲストで利用できる機能に違いはありますか？',
        a: 'ゲストはカタログのプレビューやガイド閲覧が可能で、ログインした会員は全体閲覧やコメント・掲示板投稿を利用できます。',
      },
      {
        q: '著作権やファイル利用に関する方針は何ですか？',
        a: '関連法規を遵守し、利用者ご自身が適法な権利や利用権限を有するコンテンツのみを扱うよう案内しています。',
      },
    ],

    authLoginDialogLabel: 'ログイン',
    authRegisterDialogLabel: '会員登録',
    authLoginTitle: 'ログイン（会員・管理者共通）',
    authRegisterTitle: '新規アカウント会員登録',
    authCloseLabel: '閉じる',
    authLoginTab: 'ログイン',
    authRegisterTab: '会員登録',
    authCurrentLoginPrefix: 'ログイン中：',
    authUsernameLabel: 'ユーザーID',
    authUsernamePlaceholder: '会員IDまたは管理者ID',
    authNicknameLabel: 'ニックネーム（掲示板・コメント表示名）',
    authNicknamePlaceholder: '例：ファミコンマスター',
    authEmailLabel: 'メールアドレス（仮パスワード送信先）',
    authEmailPlaceholder: 'example@domain.com',
    authPasswordLabel: 'パスワード',
    authPasswordPlaceholder: '4文字以上のパスワード',
    authForgotPasswordBtn: 'パスワードをお忘れですか？',
    authSubmittingBtn: '処理中...',
    authLoginSubmitBtn: 'ログインする',
    authRegisterSubmitBtn: '会員登録を完了',
    authErrUsernameLen: 'ユーザーIDは3〜24文字で入力してください。',
    authErrAdminReserved: 'admin はシステム管理者専用のIDです。',
    authErrPasswordLen: 'パスワードは4文字以上で入力してください。',
    authErrNicknameLen: 'ニックネームは2〜20文字で入力してください。',
    authErrEmailInvalid: 'パスワード再発行のため有効なメールアドレスを入力してください。',
    authInfoRegisterSuccess: '会員登録およびログインが完了しました。',
    authErrDuplicateUser: 'すでに使用されているユーザーIDです。',
    authErrLoginRequired: 'ユーザーIDとパスワードを両方入力してください。',
    authErrSuspended: '停止されたアカウントです。管理者にお問い合わせください。',
    authErrInvalidCredentials: 'ユーザーIDまたはパスワードが一致しません。',
    fpBackToLogin: 'ログイン画面に戻る',
    fpBackToHome: 'メインホームへ',
    fpHeading: 'パスワード再発行',
    fpSubtitle: '登録したユーザーIDとメールアドレスを入力すると、9桁の仮パスワードを送信します。',
    fpUsernameLabel: 'ユーザーID',
    fpUsernamePlaceholder: '登録済みのIDを入力',
    fpEmailLabel: '登録メールアドレス',
    fpEmailPlaceholder: 'example@domain.com',
    fpSubmittingBtn: '仮パスワード送信中...',
    fpSubmitBtn: '9桁の仮パスワードを送信',
    fpErrRequired: 'ユーザーIDと登録メールアドレスを両方入力してください。',
    fpErrNotFound: '入力されたIDとメールアドレスに一致するアカウントが見つかりません。',
    fpSuccessDefault: '{email} 宛に9桁の仮パスワードを送信しました。メールを確認してログインしてください。',

    footerSummary:
      'gembrother (https://gembrother.com.de/) · レトロゲームガイド・ブラウザプレイ＆コミュニティ',
    footerBoardsLink: 'リクエスト・掲示板',
    footerTopLink: 'ページ上部へ',
    footerHomeLink: 'ホーム',
    footerAboutLink: 'サイト紹介',
    footerPrivacyLink: 'プライバシーポリシー',
    footerTermsLink: '利用規約',
    footerContactLink: 'お問い合わせ',
    footerGuideLink: 'レトロゲームガイド',
    siteInfoNavLabel: 'サイト案内とポリシー',
    contactEmailLabel: 'お問い合わせメール',
    backToHome: 'ホームに戻る',
    lastUpdatedLabel: '最終更新日',
    otherPagesLabel: 'その他のご案内',
  },

  zh: {
    navPlayer: '中央播放器',
    navUpload: 'ROM上传',
    navCatalog: '游戏库',
    navBoards: '请求与讨论区',
    navUsersAdmin: 'DB用户管理',
    navControls: '操作指南',
    login: '登录',
    register: '注册',
    logout: '退出',
    langSelectorLabel: '选择语言',

    playerBadge: '16-BIT PIXEL ARCADE CRT DECK',
    playerHeading: '复古游戏预览与游玩',
    playerLocalRomLabel: '本地 ROM',
    playerReadyLabel: '就绪可启动',
    playerDefaultHint:
      '使用方向键移动，Z/X 键执行动作，Shift 投币，Enter 开始游戏。',
    playerConnecting: '正在连接信号...',
    playerPowerOnPlay: '开启电视并游玩',
    playerUploadOtherRom: '上传其他 ROM',
    playerOpenOriginal: '打开原始页面',
    playerNoRomTitle: '尚未关联可运行的 ROM 文件。',
    playerNoRomDesc:
      '在上方 ROM 上传区域上传支持的 ROM 文件即可直接运行。',
    playerLiveStatus: '正在游玩中',
    playerPreviewStatus: '预览待机中',
    playerCrtAspect: '4:3 显像管',
    playerWideAspect: '16:9 宽屏',
    playerCrtEffect: 'CRT 滤镜',
    playerFavorite: '收藏',
    playerReload: '重新启动',
    playerFullscreen: '全屏模式',
    playerBackToPreview: '返回预览',
    playerMemberBenefitBadge: '会员权益',
    playerMemberBenefitDesc:
      'GEMBROTHER 会员可浏览各平台完整 ROM 列表与翻页（每页 12 个）、发表游戏评论，并在请求与自由讨论区发帖。',
    playerGuestSummary: '访客：仅预览 5 个 ROM · 评论/讨论区只读',

    commentsHeadingSuffix: '评论',
    commentsMemberOnly: '仅限会员发布',
    commentsGuestNotice:
      '游戏评论仅限会员发布。登录后可发表简评与游玩心得。',
    commentsLoginBtn: '会员登录',
    commentsNicknamePlaceholder: '昵称',
    commentsInputPlaceholder: '留下对该游戏的简评或通关技巧...',
    commentsSubmitBtn: '发布',
    commentsEmpty: '暂无评论，登录后抢占首条评论吧！',
    commentsDeleteBtn: '删除',
    defaultAdminName: '管理员',
    defaultMemberName: '会员',
    defaultGuestName: '访客',

    boardsEyebrow: 'Community Boards',
    boardsHeading: '游戏请求讨论区与自由讨论区',
    boardsDesc:
      '查看运营公告，提交想玩的复古游戏请求或分享攻略心得。请求区与自由讨论区访客填写昵称即可发帖，内容将保存至数据库，任何设备都能查看。',
    boardRequestTab: '游戏请求区',
    boardFreeTab: '自由讨论区',
    boardNoticeTab: '公告',
    boardNewNoticeTitle: '发布公告（管理员）',
    boardNoticeTitlePlaceholder: '请输入公告标题',
    boardNoticeBodyPlaceholder: '请填写站点运营、维护或更新等公告内容。',
    boardNoticeReadOnlyNotice:
      '公告仅由运营者（管理员）发布。请查看站点运营消息与维护通知。',
    boardErrNoticeAdminOnly: '没有发布公告的权限。',
    boardGuestReadOnlyNotice:
      '访客只需填写昵称即可在游戏请求区与自由讨论区发帖。登录后将显示账号昵称。',
    boardLoginOrRegisterBtn: '登录 / 注册',
    boardNewRequestTitle: '新建游戏请求',
    boardNewFreeTitle: '发布自由讨论帖',
    boardAuthorLabel: '作者：',
    boardGuestWritingLabel: '访客发帖 ·',
    boardGuestNickPlaceholder: '昵称（默认：访客）',
    boardPlatformSelectLabel: '选择主机平台',
    boardRequestTitlePlaceholder: '请求的游戏名称（例如：超级马里奥世界）',
    boardFreeTitlePlaceholder: '请输入帖子标题',
    boardRequestBodyPlaceholder:
      '请说明期望版本、地区（日版/美版/汉化）及其他补充要求。',
    boardFreeBodyPlaceholder: '分享复古游戏回忆、推荐作品或自由交流。',
    boardSubmittingBtn: '发布中...',
    boardSubmitBtn: '发布帖子',
    boardLoading: '正在加载帖子...',
    boardEmpty: '暂无帖子，快来发布第一篇内容吧！',
    boardAuthorPrefix: '作者：',
    boardDeleteBtn: '删除',
    boardErrLoginRequired: '仅限会员发帖，请先登录后再操作。',
    boardErrTitleContentRequired: '请同时填写标题和内容。',
    boardErrSaveFailed: '无法将帖子保存到服务器。',
    boardErrStatusFailed: '无法更改请求处理状态。',
    boardErrDeleteFailed: '无法删除帖子。',
    statusCompleted: '已收录',
    statusInProgress: '处理中',
    statusPending: '待处理',

    catalogHeading: '街机与主机游戏库',
    catalogSubtitle:
      '支持各平台复古 ROM 预览与启动。（每页显示 12 个 · 访客限看 5 个 / 会员完整开放）',
    catalogCountFormat: '显示 {shown} 个 / 共 {total} 个',
    catalogGuestLimitSuffix: '（访客限 12 个）',
    catalogGuestBanner:
      '访客每个分类最多预览 5 个 ROM。登录后可查看完整游戏库并翻页（每页 12 个）。',
    catalogGuestBtn: '登录 / 注册',
    catalogPreviewBtn: '选择预览',
    catalogPlayBtn: '立即启动',
    catalogPrevPage: '上一页',
    catalogNextPage: '下一页',
    catalogPageInfo: '第 {current} / {total} 页（每页 12 个）',
    catalogEmptyFavorites:
      '还没有收藏的游戏，点击卡片或播放器上的星标即可添加。',
    catalogEmptyCategory:
      '该分类下暂无游戏，可在上方 ROM 上传区域添加文件。',
    catalogLoading: '正在加载游戏列表...',
    catalogSavedRomBadge: '已存 ROM',
    catalogCustomShotBadge: '自定义截图',
    catalogEditShotBtn: '修改截图',
    catalogFavAddLabel: '加入收藏',
    catalogFavRemoveLabel: '取消收藏',

    controlsHeading: '播放器操作与文件运行说明',
    controlsSubtitle:
      '查看按键操作、ROM 文件运行方式以及内置经典游戏与平台使用技巧。',
    controlsColumns: [
      {
        title: '基础键盘操作',
        items: [
          { key: '方向键 (↑ ↓ ← →)', desc: '控制角色移动与菜单光标选择' },
          { key: 'Z / X / A / S', desc: '主动作、跳跃、攻击及辅助按键' },
          { key: 'Enter / Shift', desc: '开始游戏（Start）、Select 或投币' },
        ],
      },
      {
        title: '本地 ROM 文件运行',
        items: [
          {
            key: '自动识别支持格式',
            desc: '支持 .nes, .snes(.smc/.sfc), .md(.gen), .pce, .ps1(.bin/.iso/.pbp), .gba, .n64, .zip',
          },
          {
            key: '浏览器便捷运行',
            desc: '可在浏览器及已配置存储中直接加载并运行受支持的 ROM 文件',
          },
          {
            key: '即时存档与键位映射',
            desc: '通过底部工具栏进行即时存档/读档（Save/Load State）及按键映射',
          },
        ],
      },
      {
        title: '画面与游戏库技巧',
        items: [
          {
            key: '4:3 / 16:9 画面比例',
            desc: '在监视器控制栏切换原始比例、宽屏模式或 CRT 扫描线效果',
          },
          {
            key: '精选卡带库',
            desc: '按主机分类切换标签页，一键选择并启动经典游戏槽位',
          },
          {
            key: '浏览器收藏夹',
            desc: '点击星标收藏常用游戏，方便随时快速找到',
          },
        ],
      },
    ],

    guideBadge: '复古游戏平台档案指南 · gembrother.com.de',
    guideHeading: '各主机特点与浏览器游玩技巧',
    guideIntro:
      'gembrother（https://gembrother.com.de/）是一个整理复古游戏文化、主机硬件特点与浏览器游玩经验的指南枢纽。欢迎根据设备情况调整画面比例与按键设置。',
    platformGuides: [
      {
        consoleName: 'NES / FC 红白机（8位）',
        summary:
          '1980 年代家用机代表平台，奠定了横版动作与 RPG 玩法基础。使用方向键搭配 Z/X 即可流畅操作。',
      },
      {
        consoleName: 'SNES / 超级任天堂（16位）',
        summary:
          '凭借更丰富的色彩表现与音效芯片在 RPG、动作和竞速类型中表现突出。4:3 比例与 CRT 滤镜有助于还原经典观感。',
      },
      {
        consoleName: 'GBA / 掌机与街机',
        summary:
          '在浏览器中兼顾掌机 RPG 深度与街机快节奏体验，配合即时存档可在碎片时间轻松续玩。',
      },
      {
        consoleName: 'Mega Drive / 世嘉五代（MD）',
        summary:
          '以 FM 合成音源与流畅卷轴见长的 16 位主机，适合动作、射击与体育类游戏，合理映射按键体验更佳。',
      },
      {
        consoleName: 'Game Boy / Color（GB · GBC）',
        summary:
          '注重续航与便携性的经典掌机平台，拥有众多回合制 RPG 与解谜佳作，合适缩放可呈现清晰像素画面。',
      },
      {
        consoleName: '任天堂 64 & PlayStation 1',
        summary:
          '迈入 3D 多边形、模拟摇杆与光盘叙事的第五代主机，建议提前确认帧率表现与按键布局。',
      },
    ],
    policySectionHeading: '站点说明 · 政策 · 常见问题（FAQ）',
    tabAbout: '关于站点',
    tabPrivacy: '隐私政策',
    tabTerms: '使用条款',
    tabFaq: '常见问题 (FAQ)',
    aboutTitle: 'gembrother（https://gembrother.com.de/）项目介绍',
    aboutBody:
      'gembrother 是一个独立的复古游戏信息与社区平台，提供主机介绍、操作指南、浏览器游玩支持以及交流讨论区。',
    aboutDomainNote:
      '官方域名：https://gembrother.com.de/ · 咨询或政策反馈可通过讨论区或管理员渠道联系。',
    privacyTitle: '隐私政策',
    privacyItem1:
      '1. 存储与使用记录：本站点使用浏览器存储与服务器数据库以支持收藏夹、画面设置、评论及讨论区功能。',
    privacyItem2:
      '2. Google AdSense 与 Cookie 说明：Google 作为第三方广告商，会使用 Cookie 根据用户对本网站及互联网其他网站的访问记录投放广告。',
    privacyItem3:
      '3. 管理广告偏好：用户可在 Google 广告设置（adssettings.google.com）中停用个性化广告，或通过浏览器设置管理 Cookie。',
    termsTitle: '使用条款',
    termsItem1:
      '1. 版权与合法使用：用户须遵守相关法律法规及第三方知识产权规定，仅处理自己拥有合法使用权限的内容。',
    termsItem2:
      '2. 社区规范：严禁在评论与讨论区发布辱骂、骚扰、垃圾信息、不良内容或违法链接。',
    faqItems: [
      {
        q: 'https://gembrother.com.de/ 是什么类型的网站？',
        a: '这是一个提供复古主机说明、操作指南、浏览器游玩环境及社区讨论区的复古游戏信息枢纽。',
      },
      {
        q: '访客与注册用户的权限有何不同？',
        a: '访客可浏览目录预览与指南内容，登录后可查看完整列表并参与评论与发帖。',
      },
      {
        q: '关于版权与文件使用的原则是什么？',
        a: '站点遵循相关版权法规，提醒用户仅使用自身拥有合法权益或授权的内容。',
      },
    ],

    authLoginDialogLabel: '登录',
    authRegisterDialogLabel: '注册',
    authLoginTitle: '登录（会员 · 管理员通用）',
    authRegisterTitle: '注册新账号',
    authCloseLabel: '关闭窗口',
    authLoginTab: '登录',
    authRegisterTab: '注册',
    authCurrentLoginPrefix: '当前登录：',
    authUsernameLabel: '用户名',
    authUsernamePlaceholder: '会员用户名或管理员账号',
    authNicknameLabel: '昵称（评论与帖子显示名）',
    authNicknamePlaceholder: '例如：红白机大师',
    authEmailLabel: '电子邮箱（用于找回密码）',
    authEmailPlaceholder: 'example@domain.com',
    authPasswordLabel: '密码',
    authPasswordPlaceholder: '至少 4 位密码',
    authForgotPasswordBtn: '忘记密码？',
    authSubmittingBtn: '处理中...',
    authLoginSubmitBtn: '立即登录',
    authRegisterSubmitBtn: '完成注册',
    authErrUsernameLen: '用户名长度需在 3 到 24 个字符之间。',
    authErrAdminReserved: 'admin 为系统管理员专用账号。',
    authErrPasswordLen: '密码长度至少为 4 个字符。',
    authErrNicknameLen: '昵称长度需在 2 到 20 个字符之间。',
    authErrEmailInvalid: '请输入有效的电子邮箱地址以便找回密码。',
    authInfoRegisterSuccess: '注册并登录成功。',
    authErrDuplicateUser: '该用户名已被使用。',
    authErrLoginRequired: '请输入用户名和密码。',
    authErrSuspended: '该账号已被停用，请联系管理员。',
    authErrInvalidCredentials: '用户名或密码错误。',
    fpBackToLogin: '返回登录',
    fpBackToHome: '返回首页',
    fpHeading: '找回密码',
    fpSubtitle: '输入注册时的用户名和邮箱，系统将发送 9 位随机临时密码至您的邮箱。',
    fpUsernameLabel: '用户名',
    fpUsernamePlaceholder: '请输入注册用户名',
    fpEmailLabel: '注册邮箱',
    fpEmailPlaceholder: 'example@domain.com',
    fpSubmittingBtn: '正在发送临时密码...',
    fpSubmitBtn: '发送 9 位临时密码邮件',
    fpErrRequired: '请同时输入用户名和注册邮箱。',
    fpErrNotFound: '未找到与该用户名和邮箱匹配的账号。',
    fpSuccessDefault: '已向 {email} 发送 9 位临时密码，请查收邮件后登录。',

    footerSummary:
      'gembrother (https://gembrother.com.de/) · 复古游戏指南、浏览器游玩与社区',
    footerBoardsLink: '请求与讨论区',
    footerTopLink: '返回顶部',
    footerHomeLink: '首页',
    footerAboutLink: '关于本站',
    footerPrivacyLink: '隐私政策',
    footerTermsLink: '使用条款',
    footerContactLink: '联系我们',
    footerGuideLink: '复古游戏指南',
    siteInfoNavLabel: '站点说明与政策',
    contactEmailLabel: '联系邮箱',
    backToHome: '返回首页',
    lastUpdatedLabel: '最后更新',
    otherPagesLabel: '其他说明页面',
  },
};

interface LanguageContextValue {
  locale: SiteLocale;
  setLocale: (next: SiteLocale) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'ko',
  setLocale: () => {},
  t: TRANSLATIONS.ko,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SiteLocale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as SiteLocale | null;
      if (saved && ['ko', 'en', 'ja', 'zh'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage error
    }
    return 'ko';
  });

  const setLocale = (next: SiteLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = locale;
    } catch {
      // Ignore DOM error
    }
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: TRANSLATIONS[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
