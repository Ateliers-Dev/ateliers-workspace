---
unlisted: true
---

# docs フォルダ

> 作成日: 2026-11-18
> 更新日: 2026-12-22
> 作成者: Codex

このフォルダは、サイトの開発・設計・実装・運用を支える内部文書と配置案内を保管します。Docusaurus の docs plugin は `content/` を入力元とし、このフォルダをサイト生成に使用しません。

## 参照

- [リポジトリ作業規約](../AGENTS.md)：文書の配置、公開範囲、開発時の判断基準。
- [Web 公開コンテンツ](../content/)：Docusaurus が公開ページとして処理する Markdown / MDX。
- [About の配置案内](about/README.md)
- [Development Guidelines の配置案内](development-guidelines/README.md)
- [Products の配置案内](products/README.md)
- [Design の配置案内](design/README.md)
- [Docusaurus Tutorial Basics の配置案内](tutorial-basics/README.md)
- [Docusaurus Tutorial Extras の配置案内](tutorial-extras/README.md)

## 運用

- Web に公開する目的の文書は、主題が開発関連でも `content/` に置きます。
- 内部の開発、設計、実装、運用文書とフォルダ案内は `docs/` に置きます。
- `docs/` と `content/` はいずれも公開リポジトリ内にあるため、秘密情報や非公開情報を記載しません。
- 公開コンテンツの物理パス、相対リンク、画像、Front Matter を変えた場合は、ビルドと生成ルートを確認します。
