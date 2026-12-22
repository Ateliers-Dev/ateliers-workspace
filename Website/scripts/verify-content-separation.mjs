import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const websiteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(websiteRoot, '..');
const buildRoot = path.join(websiteRoot, 'build');
const config = readFileSync(path.join(websiteRoot, 'docusaurus.config.ts'), 'utf8');
const websiteContent = path.join(websiteRoot, 'content');
const websiteDocs = path.join(websiteRoot, 'docs');

if (!/docs:\s*\{[\s\S]*?path:\s*['"]content['"]/.test(config) || !/routeBasePath:\s*['"]docs['"]/.test(config)) {
  throw new Error('The Website docs plugin must publish Website-owned content under /docs.');
}
if (/workspaceDocs|workspace-docs|path:\s*['"]\.\.\/Docs['"]/.test(config)) {
  throw new Error('Workspace Docs must not be a Docusaurus input or route.');
}
if (!existsSync(websiteContent) || !existsSync(websiteDocs) || !existsSync(buildRoot)) {
  throw new Error('Website content, internal docs, and build output must exist. Run the Website build first.');
}

const publishedDocs = [
  'design/document-design-principles.md',
  'policies/ai-collaboration-policy.md',
  'policies/continuous-improvement-policy.md',
  'policies/review-quality-policy.md',
  'references/document-content-guidance.md',
  'workflows/implementation-workflow.md',
  'workflows/review-workflow.md',
];
for (const source of publishedDocs) {
  const file = path.join(workspaceRoot, 'Docs', source);
  if (!existsSync(file)) throw new Error(`A Workspace Docs source was removed: ${source}`);
  if (/^---\s*\r?\nslug:/m.test(readFileSync(file, 'utf8'))) {
    throw new Error(`A Website route slug remains in the Workspace Docs source: ${source}`);
  }
}

function routeExists(route) {
  const routePath = path.join(buildRoot, ...route.split('/'));
  return existsSync(path.join(routePath, 'index.html')) || existsSync(`${routePath}.html`);
}
const websiteRoutes = [
  'docs/about/overview',
  'docs/development-guidelines/website-management',
  'docs/products/folio-roundtable',
  'docs/intro',
];
for (const route of websiteRoutes) {
  if (!routeExists(route)) throw new Error(`An existing Website-owned page is missing: /${route}`);
}
const retiredRoutes = [
  'workspace-docs/development-guidelines/documentation-guidelines',
  'workspace-docs/development-guidelines/document-content-guidance',
  'workspace-docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'workspace-docs/development-guidelines/technical-policies/continuous-improvement-guidelines',
  'workspace-docs/development-guidelines/technical-policies/development-process-guidelines',
  'workspace-docs/development-guidelines/technical-policies/quality-guidelines',
  'workspace-docs/development-guidelines/technical-policies/review-process-guidelines',
  'docs/development-guidelines/documentation-guidelines',
  'docs/development-guidelines/document-content-guidance',
  'docs/development-guidelines/technical-policies/ai-collaboration-policy',
  'docs/development-guidelines/technical-policies/continuous-improvement-guidelines',
  'docs/development-guidelines/technical-policies/development-process-guidelines',
  'docs/development-guidelines/technical-policies/quality-guidelines',
  'docs/development-guidelines/technical-policies/review-process-guidelines',
];
for (const route of retiredRoutes) {
  if (routeExists(route)) throw new Error(`A withdrawn Workspace Docs route was generated: /${route}`);
}

const sitemapPath = path.join(buildRoot, 'sitemap.xml');
if (!existsSync(sitemapPath)) throw new Error('The Website sitemap is missing.');
const sitemap = readFileSync(sitemapPath, 'utf8');
if (sitemap.includes('/workspace-docs/')) throw new Error('The sitemap contains a withdrawn Workspace Docs route.');
console.log('Website-owned routes remain available; Workspace Docs sources are preserved and unpublished.');
