import styled from '@emotion/styled';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';

import type { FC } from 'react';

import { LandingScene } from '@src/component/organisms/landing/LandingScene';
import { APP_INFO } from '@src/config/app';
import { useLocale } from '@src/hooks/useLocale';
import { LANDING_LAYOUT, LANDING_LINKS, LANDING_LOGO, LANDING_MOBILE_MEDIA } from '@src/utils/landing/pageConfig';

export type LandingPageProps = {
  className?: string;
};

/**
 * ランディングページの中身。文字は無地の背景に置き、その下に歩く目線のシーンを低く広げる。
 */
const Component: FC<LandingPageProps> = ({ className }) => {
  const { t } = useLocale();
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className={className}>
      <LandingScene contentRef={contentRef} />
      <div ref={contentRef} className={`${className}__content`}>
        <header className={`${className}__header`}>
          <Link href='/' className={`${className}__brand`}>
            <Image className={`${className}__logo`} src={LANDING_LOGO.src} alt='' width={LANDING_LOGO.size} height={LANDING_LOGO.size} />
            <span>{APP_INFO.name}</span>
          </Link>
          <nav className={`${className}__nav`} aria-label={t('landing.navLabel')}>
            <Link href={LANDING_LINKS.docs} className={`${className}__navLink`}>
              {t('landing.docs')}
            </Link>
            <a href={LANDING_LINKS.github} className={`${className}__navLink`} target='_blank' rel='noopener noreferrer'>
              {t('landing.github')}
            </a>
            <Link href={LANDING_LINKS.login} className={`${className}__navLink ${className}__navLink--strong`}>
              {t('landing.login')}
            </Link>
          </nav>
        </header>
        <section className={`${className}__intro`}>
          <h1 className={`${className}__name`}>{APP_INFO.name}</h1>
          <p className={`${className}__description`}>{t('landing.description')}</p>
          <div className={`${className}__actions`}>
            <Link href={LANDING_LINKS.start} className={`${className}__start`}>
              {t('landing.start')}
            </Link>
            <Link href={LANDING_LINKS.docs} className={`${className}__textLink`}>
              {t('landing.docs')}
            </Link>
            <a href={LANDING_LINKS.github} className={`${className}__textLink`} target='_blank' rel='noopener noreferrer'>
              {t('landing.github')}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export const LandingPage = styled(Component)`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text.primary};
  background: ${({ theme }) => theme.colors.background.default};

  &__content {
    position: relative;
    z-index: 1;
    padding-bottom: ${({ theme }) => theme.spacing.lg};

    /* 文字の下に、シーンが見える高さを必ず残す */
    margin-bottom: ${LANDING_LAYOUT.sceneMinHeight};
  }

  &__header {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.xl};
    align-items: center;
    justify-content: space-between;
    padding: ${({ theme }) => theme.spacing.lg} ${({ theme }) => theme.spacing['2xl']};
  }

  &__brand {
    display: inline-flex;
    gap: ${({ theme }) => theme.spacing.sm};
    align-items: center;
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
    color: ${({ theme }) => theme.colors.text.primary};
    text-decoration: none;
  }

  &__logo {
    /* ロゴは黒い線画なので、ヘッダーと同じく暗い配色では反転する */
    filter: ${({ theme }) => (theme.mode === 'light' ? 'none' : 'invert(100%)')};
  }

  &__nav {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.xl};
    align-items: center;
  }

  &__navLink {
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    color: ${({ theme }) => theme.colors.text.secondary};
    text-decoration: none;
  }

  &__navLink:hover,
  &__navLink--strong {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &__navLink--strong {
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  }

  &__intro {
    padding: ${LANDING_LAYOUT.introOffset} ${({ theme }) => theme.spacing['2xl']} 0;
  }

  &__name {
    margin: 0;
    font-size: clamp(
      ${({ theme }) => theme.typography.fontSize['5xl']},
      ${LANDING_LAYOUT.nameFluidSize},
      calc(${({ theme }) => theme.typography.fontSize['5xl']} * ${LANDING_LAYOUT.nameMaxScale})
    );
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
    line-height: ${({ theme }) => theme.typography.lineHeight.tight};
    letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tight};
  }

  &__description {
    max-width: ${LANDING_LAYOUT.descriptionMaxWidth};
    margin: ${({ theme }) => theme.spacing.lg} 0 0;
    font-size: ${({ theme }) => theme.typography.fontSize.xl};
    line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.xl};
    align-items: center;
    margin-top: ${({ theme }) => theme.spacing.xl};
  }

  &__start {
    display: inline-block;
    padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.xl};
    font-size: ${({ theme }) => theme.typography.fontSize.base};
    font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
    color: ${({ theme }) => theme.colors.primary.contrast};
    text-decoration: none;
    background: ${({ theme }) => theme.colors.primary.main};
    border-radius: ${({ theme }) => theme.borders.radius.md};
  }

  &__start:hover {
    background: ${({ theme }) => theme.colors.primary.dark};
  }

  &__textLink {
    padding-bottom: ${({ theme }) => theme.spacing.xs};
    font-size: ${({ theme }) => theme.typography.fontSize.lg};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};

    /* 明るい配色ではリンク色だと文字が薄くなるので、文字は本文色にして下線だけリンク色にする */
    color: ${({ theme }) => (theme.mode === 'light' ? theme.colors.text.primary : theme.colors.text.link)};
    text-decoration: none;
    border-bottom: ${({ theme }) => theme.borders.width.thin} solid ${({ theme }) => theme.colors.text.link};
  }

  &__textLink:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &__brand:focus-visible,
  &__navLink:focus-visible,
  &__start:focus-visible,
  &__textLink:focus-visible {
    outline: ${({ theme }) => theme.borders.width.default} solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: ${({ theme }) => theme.spacing.xs};
  }

  ${LANDING_MOBILE_MEDIA} {
    &__header,
    &__intro {
      padding-right: ${({ theme }) => theme.spacing.lg};
      padding-left: ${({ theme }) => theme.spacing.lg};
    }

    &__nav {
      gap: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.lg};
    }

    &__description {
      font-size: ${({ theme }) => theme.typography.fontSize.lg};
    }

    &__actions {
      gap: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
    }

    &__start {
      padding-right: ${({ theme }) => theme.spacing.lg};
      padding-left: ${({ theme }) => theme.spacing.lg};
    }

    &__textLink {
      font-size: ${({ theme }) => theme.typography.fontSize.base};
    }
  }
`;
