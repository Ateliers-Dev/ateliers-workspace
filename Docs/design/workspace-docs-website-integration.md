# Workspace Docs を Website で表示する設計

> 作成日: 2026-12-06 JST  
> 更新日: 2026-12-06 JST  
> 作成者: Codex

> 状態: 内容所有者の承認を受けた初期統合を実装済み。実装・URL・公開対象・CIの詳細は[Website公開・CI設計](website-publication-and-ci-design.md)を参照。

## 目的と責務

Workspace Docsは、Ateliersに帰属する共有方針・実践方法の編集正本です。Ateliers Websiteは、そのうち公開する文書を表示・案内する層です。公開用コピーをWebsite内で独立編集せず、WebsiteのビルドがWorkspace Docsを直接入力として読みます。

この設計が対象とするのは、`ateliers-workspace/Docs/` と同じRepositoryに配置された `Website/` です。組織規約の承認、公開対象の決定、Website固有の情報設計・表示はそれぞれの責任者と既存の手順に従います。GitHub上で読めるファイルか、Websiteのrouteから表示されるか、秘密情報かどうかは別々に判断します。

## 情報源とDocusaurus構成

統合前のWebsiteは、`Website/docusaurus.config.ts` のclassic preset docs pluginから `Website/content/` を読み、`Website/sidebars.ts` がAbout、Development Guidelines、Project Knowledgeを編成していました。Workspace Docsは同じRepositoryの `Docs/` にあります。統合前の隔離PoCでは、Website外のDocsを入力として読み、公開subset・Markdown/MDX・relative links・assets・sidebar・slug・build出力を確認しました。

実装時は既存classic presetのdocs pluginを一つの編集・route系統として維持し、その `path` をWebsiteディレクトリからWorkspace rootへ向けます。Websiteをbuildする作業ディレクトリを `Website/` に保つ場合、相対pathは `..` です。`routeBasePath` は現在の公開routeである `docs` を維持します。`include` はpathを基準とするMarkdown/MDXの公開allowlistにし、Websiteの公開contentとWorkspace Docsのうち公開を認めた文書だけを個別に加えます。`exclude` は非公開対象フォルダや下書きの補助的な除外として使います。`Website/content/**` を維持しつつ、必要な `Docs/policies/*.md`、`Docs/workflows/*.md`、文書設計原則などを列挙する形が候補です。全 `Docs/**/*.md` を一括公開する設定は採用しません。`include`/`exclude` はGitHub上のファイル可視性を制限せず、ルート保護・機密境界ではありません。

初期公開候補は、既存Websiteで公開済みのAbout・Project Knowledgeと、Workspaceで編集正本を整えた開発・レビュー・文書設計・AI協働・継続改善の対応文書です。調査中資料、Local文書、未決設計、個人活動・サービス固有の文書はこのAteliers公開対象に含めません。個別の公開判断と原文・権利確認が終わるまではallowlistへ加えません。

`routeBasePath` と各文書の `slug` は現在の公開routeに合わせ、Website contentとWorkspace Docsを一つの編成として扱います。Website contentは plugin root をRepository rootへ広げた後も旧routeを保つslugを指定し、移管する `development-guidelines` の文書にも現行routeを保つslugを与えます。既存の `content/development-guidelines/` にある複製と新しい正本を同時に含めるときは、移管PR内で旧コピーをpluginの `include` から外してrouteの衝突を避けます。既存routeを保持できない文書は、旧routeからのredirectを定義し、切替前に既存リンクとheading anchorを調べます。sidebarは公開対象を明示して構成し、新しいファイルの追加だけで公開範囲が自動拡大しないようにします。

## Markdown、リンク、画像

Workspace DocsのMarkdown/MDXは、既存のDocusaurus 3.10.2と有効なMarkdown機能の範囲で処理します。Mermaidを含む文書はWebsiteで現在有効な設定を引き継ぎます。未導入のremark/rehype pluginや独自変換器は先行条件にしません。

相対ファイルリンクは同じdocs pluginで処理する文書間に限定し、移動後のファイル位置から参照先が解決することを確認します。Website側のMarkdown文書とWorkspace Docsの間はroute URLを使う必要がある場合があります。画像は正本と同じRepositoryの追跡assetを相対参照し、生成物・未追跡ファイル・Localの資産に依存させません。外部リンクはリンク先と公開条件を確認します。

## 公開前の移行確認

Workspace DocsをWebsiteへ直接接続する変更は、公開移行後の別工程で行います。その工程では次を確認します。

- 所有者が各文書の公開範囲を承認し、含めるファイルをallowlistで固定する。
- 各公開文書の現route、front matter、slug、heading ID、incoming links、検索・canonical URLを記録する。
- 重複本文を公開入力から一つにし、新正本へ旧URLを引き継ぐかredirectを定義する。
- sidebarとnavbarはWebsiteの読者向けに編集し、内部Docs分類をそのまま公開ナビにしない。
- 同一Repository checkoutでrelative links、MDX、画像、Mermaid、broken links、route、redirect、sitemap、SEO metadataをbuild確認する。
- PR buildで成果を確認し、main pushのdeploy条件とPages切替状態を別に確認する。公開設定の有効化は別承認の対象とする。
- 問題があればWebsiteの参照・設定変更をrevertし、旧公開route/本文の切替前状態へ戻す。

正本MarkdownはWorkspace Docsに残し、Website内への手動同期・生成コピー・`static/ai/` 配布を追加しません。Website固有の公開説明、法務、ブランド、操作案内、製品/活動の実装契約は、それぞれWebsite側の責務に残します。

## 未決事項

- 各Ateliers文書の所有者、公開承認者、初回allowlist。
- Websiteの既存incoming links、検索index、heading anchorの利用状況と必要なredirect。
- Docusaurus pluginの統合設定とslug対応を実サイトで確認する実装PR。
- Pages/domain切替状態と公開有効化の順序。これは本設計から変更しません。

### 初期統合の実装結果（2026-12-06）

内容所有者と合意した責務・公開範囲に基づき、classic presetのdocs pluginを1つのまま維持し、`path: 'content'`、`routeBasePath: 'docs'`、選択したWorkspace Docsを相対includeするallowlistを実装しています。最初の `path: '..'` 案はPR buildでMDX compilationが失敗しました。Docusaurusのdocs root配下に別コンテンツpluginのMarkdownソースが重なる構成に関する[未解決issue #11607](https://github.com/meta/docusaurus/issues/11607)とbuild結果を照合し、Website/contentをplugin rootに保つ設計へ修正しました。Website固有ページとActivity Log原本はWebsite側に維持し、同一責務の6つの公開コピーを除き、Docs正本へ既存slugとsidebar IDを割り当てます。`Website/docs/`、Docs README、未選択Docsはroute入力にしません。

実際の公開・CI確認、対応する旧path→正本・公開route、保留した候補、Actionの選定とWorkflow図は[Website公開・CI設計](website-publication-and-ci-design.md)に記録します。Branch保護設定を変更せず、CI実行の成功と、GitHub側で必須checkが強制される設定を区別します。

## 参考資料

- [Docusaurus plugin-content-docs 設定](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs): `path`、`routeBasePath`、`include`、`exclude`、複数docs pluginの設定
- [Docusaurus Markdown links](https://docusaurus.io/docs/markdown-features/links): 同じplugin内の相対Markdownリンクとplugin間リンクの扱い
- [Docusaurus assets](https://docusaurus.io/docs/markdown-features/assets): Markdown内画像・静的assetの解決
