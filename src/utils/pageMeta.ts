import type { SiteLocale } from '../contexts/LanguageContext';
import { SITE_HOST, SITE_URL, getLegalDoc } from '../data/legalPages';
import { isStaticDocPage, pathForPage, type SitePage } from './siteRoutes';

interface PageMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const HOME_META: Record<'ko' | 'en', PageMeta> = {
  ko: {
    title: 'gembrother — 그때 그 오락실, 지금 브라우저에서 | 레트로 게임 플레이',
    description:
      'gembrother(https://gembrother.com.de/)에서 NES, SNES, 메가드라이브, GBA, PS1 등 레트로 게임 기종별 특징, 조작법 가이드, 브라우저 플레이어와 커뮤니티를 확인해 보세요.',
  },
  en: {
    title: 'gembrother — Retro game guides, browser play and community',
    description:
      `gembrother (${SITE_URL}/) covers NES, SNES, Mega Drive, GBA and PS1 classics: platform guides, controls, browser play and community boards.`,
  },
};

const DOC_META_DESCRIPTION: Record<'ko' | 'en', Record<string, string>> = {
  ko: {
    about: `gembrother(${SITE_HOST})는 레트로 게임 가이드와 웹 아카이브입니다. 기종별 특징, 조작법, 브라우저 플레이 안내와 운영 정보를 확인하세요.`,
    privacy: `gembrother(${SITE_HOST})의 개인정보처리방침입니다. 수집 정보, 브라우저 저장소, Google AdSense 쿠키와 광고 설정, 이용자 권리를 안내합니다.`,
    terms: `gembrother(${SITE_HOST}) 이용약관입니다. 서비스 내용, 회원과 비회원, 저작권과 파일 이용, 금지 행위와 게시물 관리 기준을 안내합니다.`,
    contact: `gembrother(${SITE_HOST}) 운영자에게 문의하는 방법입니다. 오류 제보, 정보 정정, 권리 관련 요청, 개인정보 요청을 이메일로 보내주세요.`,
    guide: `기종별 레트로 게임 특징과 조작법, 화면 비율·CRT 설정, 지원 파일 형식을 정리한 gembrother 가이드입니다.`,
  },
  en: {
    about: `gembrother (${SITE_HOST}) is a retro game guide and web archive with platform notes, controls, browser play and operator information.`,
    privacy: `Privacy policy for gembrother (${SITE_HOST}): information we collect, browser storage, Google AdSense cookies, ad settings and your rights.`,
    terms: `Terms of use for gembrother (${SITE_HOST}): service scope, members and guests, copyright and ROM files, prohibited conduct and moderation.`,
    contact: `How to contact the operator of gembrother (${SITE_HOST}): bug reports, corrections, rights requests and privacy requests by email.`,
    guide: `Retro platform notes, controls, aspect ratio and CRT settings, and supported file types on gembrother (${SITE_HOST}).`,
  },
};

function metaForPage(page: SitePage, locale: SiteLocale): PageMeta {
  const lang: 'ko' | 'en' = locale === 'ko' ? 'ko' : 'en';
  if (isStaticDocPage(page)) {
    const doc = getLegalDoc(locale, page);
    return {
      title: `${doc.title} | gembrother (${SITE_HOST})`,
      description: DOC_META_DESCRIPTION[lang][page] ?? doc.subtitle,
    };
  }
  if (page === 'forgot-password') {
    return {
      title: lang === 'ko' ? '비밀번호 찾기 | gembrother' : 'Reset password | gembrother',
      description:
        lang === 'ko'
          ? 'gembrother 계정의 비밀번호를 재설정합니다.'
          : 'Reset the password of your gembrother account.',
      noindex: true,
    };
  }
  if (page === 'change-password') {
    return {
      title: lang === 'ko' ? '비밀번호 변경 | gembrother' : 'Change password | gembrother',
      description:
        lang === 'ko'
          ? 'gembrother 계정의 비밀번호를 변경합니다.'
          : 'Change the password of your gembrother account.',
      noindex: true,
    };
  }
  return HOME_META[lang];
}

function setMeta(attribute: 'name' | 'property', key: string, value: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

function setCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

/** Keeps title, description, canonical and Open Graph tags in step with the current route. */
export function applyPageMeta(page: SitePage, locale: SiteLocale): void {
  const meta = metaForPage(page, locale);
  const path = pathForPage(page);
  const url = `${SITE_URL}${path === '/' ? '/' : path}`;

  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
  setCanonical(url);

  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', 'gembrother');
  setMeta('property', 'og:locale', locale === 'ko' ? 'ko_KR' : locale === 'ja' ? 'ja_JP' : locale === 'zh' ? 'zh_CN' : 'en_US');

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
}
