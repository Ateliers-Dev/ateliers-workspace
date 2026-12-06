---
unlisted: true
---

# Windows ローカルアプリケーションデータ管理

> 作成日: 2026-11-23
> 更新日: 2026-11-30
> 作成者: Codex

このリファレンスは、Windows ユーザー領域に置くアプリケーションデータの分類、保存場所、ライフサイクルと、将来のAI協働向け記録基盤の考え方を複数ページに分けて説明します。Docusaurus の利用者向けサイドバーには表示しません。

- [概要と既存実装の調査結果](../../../../content/development-guidelines/technical-policies/windows-local-app-data/overview.md)
- [保存場所とデータ分類](../../../../content/development-guidelines/technical-policies/windows-local-app-data/storage-layout.md)
- [作成・更新・削除と移行](../../../../content/development-guidelines/technical-policies/windows-local-app-data/lifecycle.md)
- [実行記録と監査データ](../../../../content/development-guidelines/technical-policies/windows-local-app-data/records-and-audit.md)
- [一時データと容量管理](../../../../content/development-guidelines/technical-policies/windows-local-app-data/temporary-data.md)
- [Windows ローカル SQLite データ設計](sqlite-reference/README.md)

SQLite は将来のデータ基盤の候補として扱います。MCP から SQLite へ直接アクセスする案と、ローカル API を介する案はいずれも構想であり、この段階では方式を固定しません。

