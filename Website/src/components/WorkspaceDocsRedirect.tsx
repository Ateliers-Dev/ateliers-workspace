import Head from '@docusaurus/Head';
import {useEffect} from 'react';

type WorkspaceDocsRedirectProps = {
  target: string;
  title: string;
};

export default function WorkspaceDocsRedirect({target, title}: WorkspaceDocsRedirectProps) {
  const targetUrl = `${target}/`;

  useEffect(() => {
    window.location.replace(targetUrl);
  }, [targetUrl]);

  return (
    <>
      <Head>
        <title>{title} | Ateliers</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`https://ateliers.dev${targetUrl}`} />
        <meta httpEquiv="refresh" content={`0;url=${targetUrl}`} />
      </Head>
      <main>
        <h1>ページを移動しました</h1>
        <p><a href={targetUrl}>{title}を開く</a></p>
      </main>
    </>
  );
}
