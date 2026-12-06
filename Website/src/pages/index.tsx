import type {ReactNode} from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

import styles from './index.module.css';
import customConfig from '../../customConfig';

function HomepageHeader(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const titleImg = require('@site/static/img/webp/ateliers-dev-brand-card.webp').default;

  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className={styles.topContainer}>
        <div className={styles.image}>
          <img
            src={titleImg}
            alt="Ateliers のブランドカード。緑に囲まれたアトリエと ateliers.dev"
            width={1774}
            height={887}
          />
        </div>
        <div className={styles.topTitleContent}>
          <h1>{siteConfig.title}</h1>
          <p>{siteConfig.tagline}</p>
          <hr />
          <div className={styles.topTitleDescription}>
            <h2>{customConfig.sitePurposeTitle}</h2>
            <p>{customConfig.sitePurposeDescription}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout description={customConfig.siteShortDescription}>
      <HomepageHeader />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}

