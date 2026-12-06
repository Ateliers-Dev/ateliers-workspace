import {existsSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join(repositoryRoot, 'docusaurus.config.ts');
const contentRoot = path.join(repositoryRoot, 'content');
const internalDocsRoot = path.join(repositoryRoot, 'docs');
const buildRoot = path.join(repositoryRoot, 'build');
const config = readFileSync(configPath, 'utf8');

if (!/docs:\s*\{[\s\S]*?path:\s*['"]content['"]/.test(config)) {
  throw new Error('The Docusaurus docs plugin must read from content/.');
}

if (!existsSync(contentRoot) || !existsSync(internalDocsRoot)) {
  throw new Error('Both content/ and docs/ must exist.');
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
  throw new Error(`Internal folder guidance must stay outside content/: ${publishedReadmes.map((file) => path.relative(repositoryRoot, file)).join(', ')}`);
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
  'docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'docs/intro',
];

for (const route of publishedRoutes) {
  if (!routeExists(route)) {
    throw new Error(`Expected published route was not generated: /${route}`);
  }
}

const legacyRoutes = new Map([
  ['docs/index.html', '/docs/intro'],
  ['docs/about/index.html', '/docs/about/overview'],
  ['docs/development-guidelines/index.html', '/docs/development-guidelines/website-management'],
  ['docs/development-guidelines/continuous-improvement/index.html', '/docs/development-guidelines/continuous-improvement/documentation-and-reporting-granularity-2026'],
  ['docs/development-guidelines/technical-policies/index.html', '/docs/development-guidelines/technical-policies/ai-collaboration-policy'],
  ['docs/development-guidelines/technical-policies/templates/index.html', '/docs/development-guidelines/technical-policies/templates/development-plan-template'],
  ['docs/development-guidelines/technical-policies/windows-local-app-data/index.html', '/docs/development-guidelines/technical-policies/windows-local-app-data/overview'],
  ['docs/development-guidelines/technical-policies/windows-local-app-data/sqlite-reference/index.html', '/docs/development-guidelines/technical-policies/windows-local-app-data/sqlite-reference/storage-and-naming'],
  ['docs/tutorial-basics/index.html', '/docs/tutorial-basics/create-a-document'],
  ['docs/tutorial-extras/index.html', '/docs/tutorial-extras/manage-docs-versions'],
]);

for (const [relativeFile, targetRoute] of legacyRoutes) {
  const redirectFile = path.join(buildRoot, ...relativeFile.split('/'));
  if (!existsSync(redirectFile)) {
    throw new Error(`Legacy URL redirect was not generated: /${relativeFile}`);
  }
  const redirectHtml = readFileSync(redirectFile, 'utf8');
  if (!redirectHtml.includes(targetRoute) || !routeExists(targetRoute.slice(1))) {
    throw new Error(`Legacy URL redirect has an invalid target: /${relativeFile} -> ${targetRoute}`);
  }
  if (/AI Agent Instructions|About の配置案内|継続的改善の記録一覧/.test(redirectHtml)) {
    throw new Error(`Internal folder guidance leaked into a legacy URL: /${relativeFile}`);
  }
}

console.log('Published routes are generated, internal document guides are excluded, and legacy URLs redirect to public pages.');
