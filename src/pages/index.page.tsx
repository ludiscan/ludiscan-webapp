import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import type { FC } from 'react';

import { JsonLd, LudiscanOrganization, LudiscanWebSite } from '@src/component/atoms/JsonLd';
import { Seo } from '@src/component/atoms/Seo';
import { LandingPage } from '@src/component/organisms/landing/LandingPage';
import { useAuth } from '@src/hooks/useAuth';
import { useLocale } from '@src/hooks/useLocale';
import { LANDING_LOADING, LANDING_LOGO } from '@src/utils/landing/pageConfig';

export type IndexPageProps = {
  className?: string;
};

const Component: FC<IndexPageProps> = ({ className }) => {
  const router = useRouter();
  const { isAuthorized, ready } = useAuth();
  const { t } = useLocale();

  useEffect(() => {
    if (ready && isAuthorized) {
      router.replace('/home');
    }
  }, [isAuthorized, ready, router]);

  // セッション確認の API 応答を待たずに LP を出す（SSR にも LP が載る）。
  // localStorage からログイン済みと分かる場合だけ、LP のチラつきを避けてローディングを出す
  if (isAuthorized) {
    return (
      <div className={`${className}__loading`} role='status' aria-label={t('common.loading')}>
        <Image className={`${className}__loadingLogo`} src={LANDING_LOGO.src} alt='' width={LANDING_LOADING.logoSize} height={LANDING_LOADING.logoSize} />
      </div>
    );
  }

  return (
    <div className={className}>
      <Seo path='/' />
      <JsonLd schema={LudiscanOrganization} />
      <JsonLd schema={LudiscanWebSite} />
      <LandingPage />
    </div>
  );
};

const loadingPulse = keyframes`
  0%, 100% {
    opacity: ${LANDING_LOADING.pulseMinOpacity};
  }
  50% {
    opacity: 1;
  }
`;

const IndexPage = styled(Component)`
  background: ${({ theme }) => theme.colors.background.default};

  &__loading {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    min-height: 100dvh;
    background: ${({ theme }) => theme.colors.background.default};
  }

  &__loadingLogo {
    filter: ${({ theme }) => (theme.mode === 'light' ? 'none' : 'invert(100%)')};
    animation: ${loadingPulse} ${LANDING_LOADING.pulseSeconds}s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &__loadingLogo {
      animation: none;
    }
  }
`;

export default function App(props: IndexPageProps) {
  return <IndexPage {...props} />;
}
