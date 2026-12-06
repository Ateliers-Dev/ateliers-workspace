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
  'docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'docs/development-guidelines/technical-policies/continuous-improvement-guidelines',
  'docs/development-guidelines/technical-policies/development-process-guidelines',
  'docs/development-guidelines/technical-policies/quality-guidelines',
  'docs/development-guidelines/technical-policies/review-process-guidelines',
  'docs/intro',
];

for (const route of publishedRoutes) {
  if (!routeExists(route)) {
    throw new Error(`Expected published route was not generated: /${route}`);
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

const legacyRoutes = new Map([
  ['docs/index.html', '/docs/intro'],
  ['docs/about/index.html', '/docs/about/overview'],
  ['docs/development-guidelines/index.html', '/docs/development-guidelines/website-management'],
  ['docs/development-guidelines/continuous-improvement/index.html', '/docs/development-guidelines/continuous-improvement/documentation-and-reporting-granularity-2026'],
  ['docs/development-guidelines/technical-policies/index.html', '/docs/development-guidelines/technical-policies/agent-instructions-guidelines'],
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
  const targetSlug = targetRoute.slice(targetRoute.lastIndexOf('/') + 1);
  const redirectContainsTarget = redirectHtml.includes(targetRoute) || redirectHtml.includes(targetSlug);
  if (!redirectContainsTarget || !routeExists(targetRoute.slice(1))) {
    const targetDirectory = path.join(buildRoot, 'docs/development-guidelines/technical-policies');
    const generatedFiles = existsSync(targetDirectory) ? readdirSync(targetDirectory).join(', ') : '(target directory missing)';
    const targetPath = path.join(buildRoot, ...targetRoute.slice(1).split('/'));
    const redirectMetadata = redirectHtml.match(/<(?:meta|link)[^>]+>/gi)?.join(' | ') ?? '(no meta/link elements)';
    throw new Error(`Legacy URL redirect has an invalid target: /${relativeFile} -> ${targetRoute}; redirect target present=${redirectContainsTarget}, index exists=${existsSync(path.join(targetPath, 'index.html'))}, html exists=${existsSync(`${targetPath}.html`)}; redirect metadata: ${redirectMetadata}; generated technical-policy files: ${generatedFiles}`);
  }
  if (/AI Agent Instructions|About の配置案内|継続的改善の記録一覧/.test(redirectHtml)) {
    throw new Error(`Internal folder guidance leaked into a legacy URL: /${relativeFile}`);
  }
}

console.log('Workspace Docs sources, legacy public routes, and internal document exclusion are verified.');

