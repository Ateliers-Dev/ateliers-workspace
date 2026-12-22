import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';
import customConfig from '../../customConfig';

type Destination = {
  title: string;
  description: string;
  to: string;
  label: string;
  icon: ReactNode;
};

const destinations: Destination[] = [
  {
    title: 'Ateliers の概要',
    description: '人間と AI が協力して技術を探究する、Ateliers の活動を紹介します。',
    to: '/docs/about/overview',
    label: '概要を読む',
    icon: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"/></>,
  },
  {
    title: '理念と目標',
    description: '開発理念、開発目標、そして「自由に創り、学び、分かち合う」活動姿勢を紹介します。',
    to: '/docs/development-guidelines/philosophy',
    label: '理念と目標を読む',
    icon: <><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 7.5v4m0 0H6v4m6-4h6v4"/></>,
  },
  {
    title: 'Development Guidelines',
    description: 'Ateliers-Dev のプロジェクトで共通する開発方針、規約、運用ルールを掲載しています。',
    to: '/docs/development-guidelines/website-management',
    label: 'サイト運営方針を読む',
    icon: <><path d="M9 3h6m-5 0v6L5.5 20h13L14 9V3M8 15h8m-9.2 2h10.4"/></>,
  },
  {
    title: 'Products',
    description: 'Ateliers-Dev が開発している製品を、開発段階と利用上の制約とあわせて紹介します。',
    to: '/docs/products',
    label: '製品を見る',
    icon: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></>,
  },
];

function CategoryIcon({children}: {children: ReactNode}): ReactNode {
  return (
    <span className={styles.iconWrap} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </span>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const titleImg = require('@site/static/img/webp/ateliers-dev-brand-card.webp').default;

  return (
    <Layout description={customConfig.siteShortDescription}>
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <img
            className={styles.brandCard}
            src={titleImg}
            alt="Ateliers のブランドカード。緑に囲まれたアトリエと ateliers.dev"
            width={1774}
            height={887}
            loading="eager"
            fetchPriority="high"
          />
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{siteConfig.tagline}</p>
            <Heading as="h1">{customConfig.sitePurposeTitle}</Heading>
            <p className={styles.supporting}>{customConfig.sitePurposeDescription}</p>
            <div className={styles.heroActions}>
              <Link className={styles.heroLink} to="/docs/about/overview">Ateliers の概要 →</Link>
              <Link className={styles.heroLink} to="/docs/development-guidelines/website-management">サイト運営方針 →</Link>
            </div>
          </div>
        </div>
      </header>

      <main className={`container ${styles.main}`}>
        <section className={styles.section} aria-labelledby="contents-heading">
          <div className={styles.sectionHeading}>
            <Heading as="h2" id="contents-heading">コンテンツ</Heading>
          </div>
          <div className={styles.cardGrid}>
            {destinations.map((item) => (
              <Link className={styles.card} to={item.to} key={item.title}>
                <CategoryIcon>{item.icon}</CategoryIcon>
                <Heading as="h3">{item.title}</Heading>
                <p>{item.description}</p>
                <span className={styles.cardLink}>{item.label} →</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
