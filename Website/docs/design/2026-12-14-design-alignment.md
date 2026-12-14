# Atelier Yuu を参照基準としたデザイン更新

> 作成日: 2026-12-14
> 更新日: 2026-12-14
> 作成者: Codex

## 目的と範囲

Ateliers と Atelier Yuu のサイトデザインに生じた世代差を縮め、Ateliers Website の表示基盤を現在の Atelier Yuu の実装世代に更新する。今回の比較では Atelier Yuu Website の `main` (`c7d02458c1d871ecc5092519ccf9c09dc5c54e5b`) を参照した。これは今回の更新における参照基準であり、恒久的なデザイン正本を定めるものではない。

対象は `Ateliers-Dev/ateliers-workspace` の `Website/` である。公開履歴と現在の `Build and verify website` Workflow 実行を確認し、`Website/` が現行の Docusaurus ソースであることを確認した。`ateliers-website` はアーカイブ済み旧Repositoryへ転送されるため編集対象にしない。`ateliers-workspace` の共通 `Docs/` は開発方針・設計の正本、`Website/` は公開サイトのソース・公開本文・デプロイ対象として扱う。

対象は Ateliers Website のホームページ、全ページ共通スタイル、Docusaurus テーマ設定とする。ブランド、理念、目的、コンテンツ分類、ナビゲーション項目、既存ページ URL、ロゴ・ブランドカード、公開と CI の仕組みは維持する。Atelier Yuu Website と Workspace は参照のみとし、変更しない。

## 調査結果

| 観点 | Atelier Yuu の参照実装 | Ateliers の変更前 | 更新方針 |
| --- | --- | --- | --- |
| Docusaurus | 3.10.2、`content/` を docs 入力に使用 | 同じく 3.10.2、`Website/content/` を使用 | 構造・ルート設定を維持 |
| ホーム | ブランドカードと説明の2列ヒーロー、目的別の短い行動リンク | 固定色の大きなヒーロー、横並び画像と説明 | 2列ヒーロー、可変余白、背景面とブランド境界線を採用 |
| ナビゲーションカード | 線画 SVG、小さなカード、明確なホバーとフォーカス | 大きな絵文字、カードの境界なし | 既存の3入口・説明・遷移先を保ち、SVG・枠付きカードに変更 |
| 色とテーマ | ブランド色と機能色を分離した CSS 変数、テーマ別の面・リンク・境界色 | Infima 色を少数上書きし、ヒーロー・ヘッダー・フッターを固定色で指定 | Atelier Yuu のトークン構成を移し、Ateliers のブランド色を維持 |
| タイポグラフィ | Noto Sans JP を読み込み、本文行高を1.8に設定 | Noto Sans JP を指定するが読み込みなし、本文行高は既定値 | 同じフォント読み込み・階層を採用 |
| 共通レイアウト | ライト／ダーク両テーマ、リンク下線、明確なフォーカス、共通ボタン規則 | 基本的なテーマカラー上書きのみ | 共通CSSでテーマ・リンク・フォーカス・ボタンを整える |
| ヘッダー・フッター | Docusaurus 標準の明るいヘッダーと濃色フッターをブランド色で調整 | 同じ構成だがホームとの色の切替が強い | ブランド色と面色をトークンから一貫して適用 |
| レスポンシブ | モバイルではヒーローを縦積み、カードを2列にする | ヒーローのみ縦積み、カードは余白を持たない列 | 同じブレークポイントに沿って縦積み・2列化 |
| ブランド素材 | Atelier Yuu 固有カードとロゴ | Ateliers 固有カードとロゴ | Ateliers 素材をそのまま維持し、配置・寸法だけ調整 |

サイト上の情報構造、メニュー、URL、外部リンク、コンテンツ分類、デプロイ Workflow はデザイン統一の対象外として維持する。Activity Log など Atelier Yuu 固有機能は移植しない。

## 更新内容

- ホームのヒーローを、Atelier Yuu の現行実装を参照したブランドカードと紹介文の2列構成へ変更した。Ateliers のブランドカード、キャッチコピー、目的タイトル、説明文を維持した。
- ヒーローから既存の概要ページとサイト運営方針へ移動できるリンクを追加した。
- 既存の3つのホーム入口を絵文字から線画 SVG アイコンへ置き換え、説明・ラベル・リンク先を保ったカードとして表示する。
- Atelier Yuu のトークン設計を参考にライト／ダークの色、リンク、フォーカス、ボタン、角丸、タイポグラフィ、共通余白を整えた。Ateliers のブランドカラー `#88aa99` と `#445555` は維持する。
- Noto Sans JP の読み込み、システムカラースキームへの追従を設定した。既存の手動テーマ切替は維持する。
- Docusaurus の content root、sidebar、navbar 項目、ルート、デプロイ設定、依存パッケージは変更していない。
- `ateliers-workspace/README.md` と `Website/AGENTS.md` の、現行の Website ソースと Repository に関する古い説明を実際の構成に合わせて更新した。今回確認した `Build and verify website` の main push は、Website build と GitHub Pages deploy job の両方が成功していた。

## 検証

- `node node_modules/typescript/bin/tsc --noEmit`: 成功。
- Windows ローカルの Docusaurus production build は完了できなかった。`@swc/html` のネイティブバインディングが、実行環境から安全な SWC キャッシュディレクトリへアクセスできず読み込みに失敗する。`npm ci --ignore-scripts` 後の Docusaurus 直接実行でも同じ制約を確認した。
- PR #14 の GitHub Actions run #76（run ID `49288948611`）では、依存関係の導入、Docusaurus build、コンテンツ分離検証、代表ルートの production smoke test がすべて成功した。
- PR #14 は squash merge 済み。main push run ID `49289297752` の build と deploy が成功し、公開サイト `https://ateliers.dev/` への反映を確認した。
- 公開サイトでトップページのライト／ダーク表示と、代表文書 `/docs/about/overview/` のライト／ダーク表示を目視確認した。Ateliers ブランドカード、ヘッダー、本文、サイドバー、ホームカード、ナビゲーションと対象URLが表示される。
- モバイル向けCSSには、幅996px以下の2列カードと、幅640px以下の縦積みヒーロー・カード余白調整を定義した。今回のブラウザー操作環境では viewport emulation を利用できず、モバイル幅での実画面表示は目視確認できていない。モバイル幅の最終目視確認は未確認事項として残す。

## 今後の改善候補

- Ateliers と Atelier Yuu の両方で継続的に使えるデザイントークンやコンポーネントを Design System として管理する可能性がある。共通化の責務・配布形態・更新主体は別途検討する。本作業では導入しない。
- Website フッターの Website Repository リンクや Docusaurus の `projectName` は、アーカイブ済み旧Repository名を参照している。今回のデザイン変更と既存外部連携の維持範囲から外し、別途実際の Pages 運用設定を確認して整理する。
- Atelier Yuu の参照実装について、今後のデザイン変更・アクセシビリティ検討の中で改善候補が見つかった場合は、Ateliers への移植と分けて判断する。
