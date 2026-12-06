# Website公開・CI設計

> 作成日: 2026-12-06 JST  
> 更新日: 2026-12-06 JST  
> 作成者: Codex

## 所有と公開の境界

Ateliers共通の編集正本はWorkspace `Docs/`、Website固有の公開説明・事例・ブランド・サイト運営情報は `Website/content/` です。WebsiteのGit管理、Docusaurusでのroute生成、機密性は別々に判断します。公開Repository内にあることだけでWebsiteへ掲載しません。

WebsiteはDocusaurus 3.10.2 classic presetのWebsite content docs pluginを維持し、Workspace `Docs/` には `workspaceDocs` plugin instanceを追加します。Website pluginは `path: 'content'` / `routeBasePath: 'docs'` を維持します。Workspace pluginは `path: '../Docs'`、`routeBasePath: 'workspace-docs'`、明示allowlist 7文書を使います。Workspace Docsの公開先を別route baseに分けることで、root routeがサイト全体を捕捉する構成と、Website pluginとの `/docs` route root重複を避けます。従来の `routeBasePath: '/'` はproduction SSRでDocusaurus 404を生成しました。Website content rootからoutside Docsをincludeする案はDocItemの静的描画で `undefined.id` に失敗し、単一root案はWebsite `src/pages/markdown-page.mdx` とMDX loaderが重複しました。Docusaurus公式の[複数docs instance](https://docusaurus.io/docs/docs-multi-instance)機能でsource rootを分離し、WebsiteとWorkspace Docsを直接参照します。選択外Docsはsecondary pluginの `include` にも入れません。

| 旧Website公開path | 編集正本 | canonical route | 旧pathの扱い |
| --- | --- | --- | --- |
| `Website/content/development-guidelines/documentation-guidelines.md` | `Docs/design/document-design-principles.md` | `/workspace-docs/development-guidelines/documentation-guidelines` | 複製を削除。既存pathはredirect pageで維持 |
| `Website/content/development-guidelines/technical-policies/development-process-guidelines.md` | `Docs/workflows/implementation-workflow.md` | `/workspace-docs/development-guidelines/technical-policies/development-process-guidelines` | 複製を削除。既存pathはredirect pageで維持 |
| `Website/content/development-guidelines/technical-policies/review-process-guidelines.md` | `Docs/workflows/review-workflow.md` | `/workspace-docs/development-guidelines/technical-policies/review-process-guidelines` | 複製を削除。既存pathはredirect pageで維持 |
| `Website/content/development-guidelines/technical-policies/quality-guidelines.md` | `Docs/policies/review-quality-policy.md` | `/workspace-docs/development-guidelines/technical-policies/quality-guidelines` | 複製を削除。既存pathはredirect pageで維持 |
| `Website/content/development-guidelines/technical-policies/ai-collaboration-policy.md` | `Docs/policies/ai-collaboration-policy.md` | `/workspace-docs/development-guidelines/technical-policies/ai-collaboration-policy` | 複製を削除。既存pathはredirect pageで維持 |
| `Website/content/development-guidelines/technical-policies/continuous-improvement-guidelines.md` | `Docs/policies/continuous-improvement-policy.md` | `/workspace-docs/development-guidelines/technical-policies/continuous-improvement-guidelines` | 複製を削除。既存pathはredirect pageで維持 |
| — | `Docs/references/document-content-guidance.md` | `/workspace-docs/development-guidelines/document-content-guidance` | 既存公開pathをredirect pageで維持 |

旧pathのredirect pageは `Website/src/pages/docs/` と共有 `WorkspaceDocsRedirect` componentから生成します。redirect pageはWorkspace Docs本文を複製せず、hydration後に正本routeへ遷移し、queryとheading fragmentを引き継ぎます。canonicalは新route、redirect pageは `noindex` とし、sitemapから旧pathを除外して正本routeを掲載します。Website sidebarはcanonical routeへ直接linkし、既存の外部linkとMarkdown参照はredirect pageを通じて利用できます。

`Website/content/` に残した公開Markdownには従来routeを保つ `slug` を付けています。Workspace DocsのsidebarはDocs相対IDを使います。公開URL、SSR本文、redirect target、sitemap、相対Markdown linksを別々に検証します。既存のAbout、Website運営、公開事例、Project Knowledge、保留中のbranch/Issue/visibility/Windows/SQLite資料はWebsiteの公開原文を保持します。保留中候補をWorkspace正本へ移したり、内容をリライトしたりしていません。

実装allowlistと2つのplugin instanceは `Website/docusaurus.config.ts`、Website sidebarは `Website/sidebars.ts`、Workspace Docs sidebarは `Website/workspace-docs-sidebars.ts`、旧route shimは `Website/src/pages/docs/` と `Website/src/components/WorkspaceDocsRedirect.tsx`、URL・SSR・redirect・sitemap・非掲載文書の検証は `Website/scripts/verify-content-separation.mjs` が正本です。選択外の `Docs/` と `Website/docs/` はroute化されません。allowlistは公開・秘密境界ではありません。

## CI変更検出

`dorny/paths-filter` を採用します。GitHubのworkflow-level `paths` は対象外PRで必須Workflow全体を起動せず、required status checkが完了しない可能性があります。step-level検出なら `build` jobを毎回起動し、Websiteに無関係な変更でnpm・build・artifact処理をskipしてもjob自体は成功します。自作diff判定よりPRイベントのGitHub API比較、pushイベントのGit比較、権限・失敗時動作を既存Actionへ委ねる方が小さく保てます。

使用Actionは公式 `dorny/paths-filter` v4.0.3、commit `ceb8a2b8f2d89434be7ff52d3de7ec3738c5cc9d` に固定しています。GitHubのcommit metadataで署名検証済みを確認しました。PR差分取得に `pull-requests: read`、checkoutに `contents: read` を与えます。Workflow内のcheckout、setup-node、artifact、Pages各Actionも確認済みの完全SHAへ固定しています。PRではPages権限を持たず、deploy jobだけに `pages: write` と `id-token: write` を付与します。

検出対象は `Website/**`、`Docs/**`、`.github/workflows/deploy.yml` です。`Website/AGENTS.md` と `Website/README.md` 単独の変更は除外します。非掲載Docsの変更もbuildを走らせる保守的な初期境界で、includeファイル単位の依存解析は行いません。

PRイベントではActionがGitHub APIでbase/head間を比較します。main pushでは `github.event.before` を比較基準にし、複数commit push・rename・deleteを含む差分を取れるようcheckout履歴全体を取得します。workflow_dispatchは変更検出の成否に関わらず全検証を実行します。検出エラーはjob failureにし、安全な全検証や成功へ読み替えません。

## Workflow

```mermaid
flowchart TD
  E[PR / main push / workflow_dispatch] --> C[checkout + path filter]
  C -->|検出失敗| F[build failure]
  C -->|Website変更なし| S[build job success\ninstall/test/build/smoke/artifact skip]
  C -->|Website変更あり| I[npm ci]
  M[workflow_dispatch] --> I
  I --> T[content-separation check]
  T --> B[Docusaurus build]
  B --> H[production build serve route test]
  H --> A[build artifact]
  A --> P{main push and\nPAGES_DEPLOY_ENABLED=true?}
  P -->|no / PR| N[Pages artifact and deploy skip]
  P -->|yes| U[Pages artifact upload]
  U --> D[deploy-pages job]
  T -->|failure| X[build failure; no deploy]
  B -->|failure| X
  H -->|failure| X
```

`build` job自体にWorkflow path filterを置かず、既存のcheck名を維持します。対象変更がなければcheckは正常終了し、必要な検証に失敗した場合、または変更検出に失敗した場合はcheckが失敗します。main pushでも `website=true` と `PAGES_DEPLOY_ENABLED=true` の両方が揃うときだけPages artifactを作り、artifactがないときdeploy jobはskipします。PRは常にdeploy対象外です。既存のPages environment、repo内concurrency、deploy条件を保ちます。

`Docs/**` の非掲載文書のみの変更は初期設計ではbuildします。Website外のWorkspace root `AGENTS.md` や `Website/AGENTS.md` / `Website/README.md` だけの変更はbuild不要です。差分フィルタを変える場合はこの図とWorkflowを一緒に更新します。

## References

- [Docusaurus docs plugin](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs)
- [Docusaurus Markdown links](https://docusaurus.io/docs/markdown-features/links)
- [dorny/paths-filter README](https://github.com/dorny/paths-filter)
- [dorny/paths-filter v4.0.3 release](https://github.com/dorny/paths-filter/releases/tag/v4.0.3)


公開routeの復旧検証では、build出力のファイル存在に加えてWorkspace Docs 7 routeのHTML本文に期待する文書見出しが含まれ、Docusaurus 404 markerがないことを検査します。CI smoke testは開発serverではなくproduction buildを `docusaurus serve` で配信し、既存Website routeとWorkspace Docs 7 routeへのHTTP応答本文を確認します。公開URLでのroute/hydration確認はdeploy後に別途行います。
