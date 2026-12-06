import {existsSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const websiteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(websiteRoot, '..');
const configPath = path.join(websiteRoot, 'docusaurus.config.ts');
const contentRoot = path.join(websiteRoot, 'content');
const internalDocsRoot = path.join(websiteRoot, 'docs');
const buildRoot = path.join(websiteRoot, 'build');
const config = readFileSync(configPath, 'utf8');

if (!/docs:\s*\{[\s\S]*?path:\s*['"]content['"]/.test(config) || !/routeBasePath:\s*['"]docs['"]/.test(config)) {
  throw new Error('The Website docs plugin must keep Website content as its root and preserve the docs route.');
}

const allowlistedDocs = [
  'Docs/design/document-design-principles.md',
  'Docs/policies/ai-collaboration-policy.md',
  'Docs/policies/continuous-improvement-policy.md',
  'Docs/policies/review-quality-policy.md',
  'Docs/references/document-content-guidance.md',
  'Docs/workflows/implementation-workflow.md',
  'Docs/workflows/review-workflow.md',
];
for (const doc of allowlistedDocs) {
  const relativeDoc = doc.replace(/^Docs\//, '');
  if (!config.includes(`'${relativeDoc}'`) || !existsSync(path.join(workspaceRoot, doc))) {
    throw new Error(`The published Docs allowlist is missing its source: ${doc}`);
  }
}
if (!config.includes("'**/*.{md,mdx}'") || !config.includes("path: '../Docs'") || !config.includes("id: 'workspaceDocs'") || config.includes("'Docs/**'")) {
  throw new Error('Website content and individually selected Workspace Docs must use separate, explicit docs plugin roots.');
}

if (!existsSync(contentRoot) || !existsSync(internalDocsRoot)) {
  throw new Error('Both Website/content/ and Website/docs/ must exist.');
}

function findMarkdownFiles(directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory()
      ? findMarkdownFiles(entryPath)
      : /\.mdx?$/i.test(entry.name)
        ? [entryPath]
        : [];
  });
}

const publishedReadmes = findMarkdownFiles(contentRoot).filter((file) => /^readme\.mdx?$/i.test(path.basename(file)));
if (publishedReadmes.length > 0) {
  throw new Error(`Internal folder guidance must stay outside Website/content/: ${publishedReadmes.map((file) => path.relative(workspaceRoot, file)).join(', ')}`);
}

const retiredCopies = [
  'Website/content/development-guidelines/documentation-guidelines.md',
  'Website/content/development-guidelines/technical-policies/ai-collaboration-policy.md',
  'Website/content/development-guidelines/technical-policies/continuous-improvement-guidelines.md',
  'Website/content/development-guidelines/technical-policies/development-process-guidelines.md',
  'Website/content/development-guidelines/technical-policies/quality-guidelines.md',
  'Website/content/development-guidelines/technical-policies/review-process-guidelines.md',
];
for (const copy of retiredCopies) {
  if (existsSync(path.join(workspaceRoot, copy))) {
    throw new Error(`A retired Website copy still competes with its Docs source: ${copy}`);
  }
}

if (!existsSync(buildRoot)) {
  throw new Error('Build output is missing. Run npm run build before this check.');
}

function routeExists(route) {
  const routePath = path.join(buildRoot, ...route.split('/'));
  return existsSync(path.join(routePath, 'index.html')) || existsSync(`${routePath}.html`);
}

const publishedRoutes = [
  'docs/about/overview',
  'docs/development-guidelines/website-management',
  'docs/development-guidelines/documentation-guidelines',
  'docs/development-guidelines/document-content-guidance',
  'docs/development-guidelines/technical-policies/continuous-improvement-guidelines',
  'docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'docs/development-guidelines/technical-policies/quality-guidelines',
  'docs/development-guidelines/technical-policies/review-process-guidelines',
  'docs/development-guidelines/technical-policies/development-process-guidelines',
  'workspace-docs/development-guidelines/documentation-guidelines',
  'workspace-docs/development-guidelines/document-content-guidance',
  'workspace-docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'workspace-docs/development-guidelines/technical-policies/continuous-improvement-guidelines',
  'workspace-docs/development-guidelines/technical-policies/development-process-guidelines',
  'workspace-docs/development-guidelines/technical-policies/quality-guidelines',
  'workspace-docs/development-guidelines/technical-policies/review-process-guidelines',
  'docs/intro',
];

const workspaceRouteTitles = new Map([
  ['workspace-docs/development-guidelines/documentation-guidelines', '文書設計原則'],
  ['workspace-docs/development-guidelines/technical-policies/ai-collaboration-policy', 'AI 協働方針'],
  ['workspace-docs/development-guidelines/technical-policies/continuous-improvement-guidelines', '継続的改善方針'],
  ['workspace-docs/development-guidelines/technical-policies/quality-guidelines', 'レビュー品質方針'],
  ['workspace-docs/development-guidelines/document-content-guidance', '文書内容ガイダンス'],
  ['workspace-docs/development-guidelines/technical-policies/development-process-guidelines', 'Implementation Workflow'],
  ['workspace-docs/development-guidelines/technical-policies/review-process-guidelines', 'Review Workflow'],
]);

const legacyRedirectTargets = new Map([
  ['docs/development-guidelines/documentation-guidelines', '/workspace-docs/development-guidelines/documentation-guidelines/'],
  ['docs/development-guidelines/document-content-guidance', '/workspace-docs/development-guidelines/document-content-guidance/'],
  ['docs/development-guidelines/technical-policies/continuous-improvement-guidelines', '/workspace-docs/development-guidelines/technical-policies/continuous-improvement-guidelines/'],
  ['docs/development-guidelines/technical-policies/ai-collaboration-policy', '/workspace-docs/development-guidelines/technical-policies/ai-collaboration-policy/'],
  ['docs/development-guidelines/technical-policies/quality-guidelines', '/workspace-docs/development-guidelines/technical-policies/quality-guidelines/'],
  ['docs/development-guidelines/technical-policies/review-process-guidelines', '/workspace-docs/development-guidelines/technical-policies/review-process-guidelines/'],
  ['docs/development-guidelines/technical-policies/development-process-guidelines', '/workspace-docs/development-guidelines/technical-policies/development-process-guidelines/'],
]);

for (const route of publishedRoutes) {
  if (!routeExists(route)) {
    throw new Error(`Expected published route was not generated: /${route}`);
  }
  const redirectTarget = legacyRedirectTargets.get(route);
  if (redirectTarget) {
    const routePath = path.join(buildRoot, ...route.split('/'));
    const htmlPath = existsSync(path.join(routePath, 'index.html'))
      ? path.join(routePath, 'index.html')
      : `${routePath}.html`;
    const html = readFileSync(htmlPath, 'utf8');
    const canonicalTag = html.match(/<link\b[^>]*>/gi)?.find((tag) => /\brel=["']?canonical["']?/i.test(tag));
    const canonicalHref = canonicalTag?.match(/\bhref=["']?([^"'\s>]+)["']?/i)?.[1];
    const robotsTag = html.match(/<meta\b[^>]*>/gi)?.find((tag) => /\bname=["']?robots["']?/i.test(tag));
    const robotsContent = robotsTag?.match(/\bcontent=["']?([^"'\s/>]+)["']?/i)?.[1];
    const hasNoIndex = robotsContent?.toLowerCase().split(/\s+/).includes('noindex') ?? false;
    const expectedCanonical = `https://ateliers.dev${redirectTarget}`;
    if (
      canonicalHref !== expectedCanonical ||
      !hasNoIndex ||
      !html.includes(redirectTarget) ||
      /ページが見つかりません|Page Not Found|Page not found/i.test(html)
    ) {
      throw new Error(`Legacy route redirect is incomplete: /${route}; expectedCanonical=${expectedCanonical}; canonical=${canonicalHref ?? '(missing)'}; robots=${robotsContent ?? '(missing)'}; noindex=${hasNoIndex}; metadata=${html.match(/<(?:link|meta)\b[^>]*(?:canonical|robots)[^>]*>/gi)?.join(' | ') ?? '(none)'}`);
    }
  }
  const expectedTitle = workspaceRouteTitles.get(route);
  if (expectedTitle) {
    const routePath = path.join(buildRoot, ...route.split('/'));
    const htmlPath = existsSync(path.join(routePath, 'index.html'))
      ? path.join(routePath, 'index.html')
      : `${routePath}.html`;
    const html = readFileSync(htmlPath, 'utf8');
    if (!html.includes(expectedTitle) || /ページが見つかりません|Page Not Found|Page not found/i.test(html)) {
      const pageTitle = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1] ?? '(missing)';
      const pageHeading = html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]?.replace(/<[^>]+>/g, '').trim() ?? '(missing)';
      const hasNotFoundMarker = /ページが見つかりません|Page Not Found|Page not found/i.test(html);
      throw new Error(`Published route SSR mismatch: /${route}; expected=${expectedTitle}; title=${pageTitle}; h1=${pageHeading}; notFound=${hasNotFoundMarker}`);
    }
  }
}

const sitemapPath = path.join(buildRoot, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  throw new Error('The Website sitemap is missing.');
}
const sitemap = readFileSync(sitemapPath, 'utf8');
const sitemapPaths = new Set(
  sitemap.split('<loc>').slice(1).map((entry) => {
    const pathname = new URL(entry.split('</loc>')[0]).pathname;
    return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  }),
);

for (const route of workspaceRouteTitles.keys()) {
  if (!sitemapPaths.has(`/${route}`)) {
    throw new Error(`Canonical Workspace Docs route is missing from the sitemap: /${route}`);
  }
}
for (const route of legacyRedirectTargets.keys()) {
  if (sitemapPaths.has(`/${route}`)) {
    throw new Error(`Legacy redirect route must not be listed as canonical in the sitemap: /${route}`);
  }
}

for (const route of [
  'docs/Docs/README',
  'docs/Docs/design/workspace-docs-website-integration',
  'docs/Website/docs/README',
  'docs/Website/docs/design/README',
]) {
  if (routeExists(route)) {
    throw new Error(`A non-allowlisted internal document was published: /${route}`);
  }
}

const legacyRoutePages = [
  'docs/index.html',
  'docs/about/index.html',
  'docs/development-guidelines/index.html',
  'docs/development-guidelines/continuous-improvement/index.html',
  'docs/development-guidelines/technical-policies/index.html',
  'docs/development-guidelines/technical-policies/templates/index.html',
  'docs/development-guidelines/technical-policies/windows-local-app-data/index.html',
  'docs/development-guidelines/technical-policies/windows-local-app-data/sqlite-reference/index.html',
  'docs/tutorial-basics/index.html',
  'docs/tutorial-extras/index.html',
];

for (const relativeFile of legacyRoutePages) {
  const pageFile = path.join(buildRoot, ...relativeFile.split('/'));
  if (!existsSync(pageFile)) {
    throw new Error(`An established public route was not generated: /${relativeFile}`);
  }
  const pageHtml = readFileSync(pageFile, 'utf8');
  if (/AI Agent Instructions|About の配置案内|継続的改善の記録一覧/.test(pageHtml)) {
    throw new Error(`Internal folder guidance leaked into an established public route: /${relativeFile}`);
  }
}

console.log('Workspace Docs sources, legacy public routes, and internal document exclusion are verified.');

