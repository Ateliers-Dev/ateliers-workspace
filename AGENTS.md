# Ateliers Workspace 共通開発規約

> 作成日: 2026-12-06 JST  
> 更新日: 2026-12-06 JST  
> 作成者: Codex

Ateliers-Dev の複数 repository に共通する開発と文書作成の基準です。Workspaceの役割は[README](README.md)を参照してください。対象Repositoryに固有の規約がある場合は、その範囲で対象Repositoryの規約を優先します。

## 作業の進め方

- 依頼の目的、範囲、完了条件、変更権限、確認方法を把握し、対象Repositoryの `AGENTS.md`、README、設計・運用文書を先に確認します。
- 登録・記録だけで実行を開始しません。自律活動は、既に承認された開始許可と条件の範囲で行えます。開始権限を不明なまま推定しません。
- 事実、判断、報告、仮説、未確認を区別し、失敗や未検証を成功として記しません。重大な問題が見つかった場合は影響する箇所を止め、確認事実、影響、必要な判断を報告します。安全に独立して進められる作業は続けられます。
- 技術的な重大度と、合意済み計画上の停止条件（Block / Non-Block等）を混同しません。対象変更を許されていない独立レビューは読み取り専用とし、レビュー記録への書込み権限は別に確認します。
- 適切な質問、異議、安全停止、失敗や未達の正確な報告も有効な成果です。停止や未完了を、根拠のある記録と次の判断材料を残したことで前進と評価できます。

## 開発プロセスと改善

- 短期のマイルストーン完遂より、問題の原因と構造を理解し、再発を防ぐ開発プロセスの成熟と長期的な発展を重視します。問題の影響に応じて調査の深さを選び、調査や改善自体を目的にしません。
- 失敗は個人やAIの単独責任と決めつけず、指示、情報、規約、手順、ツール、権限、環境などの寄与要因を事実に基づき調べます。非難を避けても、安全確保、説明責任、権限管理は維持します。
- 作業記録は完了・停止・中断時の振り返りとして必要な範囲で残します。リアルタイム記録を一律に要求しません。秘密、不要な個人情報、未加工の機密データ、内部推論を共有文書に保存しません。
- 活動の実行記録と成果物の所有を分け、他者の実行や記録を自分の成果として扱いません。再利用可能な整理済み知見は責務を持つ正本に反映し、実行環境固有の値は共有基準から分離します。

作業に応じた入口は[Docs](Docs/README.md)から選びます。実装活動は[Implementation Workflow](Docs/workflows/implementation-workflow.md)、レビューは[Review Workflow](Docs/workflows/review-workflow.md)と[Review Quality Policy](Docs/policies/review-quality-policy.md)、文書内容の助言は[文書内容ガイダンス](Docs/references/document-content-guidance.md)、情報設計は[文書設計原則](Docs/design/document-design-principles.md)を参照します。各Workflow・Policyは対象Repositoryの具体的な権限・手順を上書きしません。

共有方針の編集正本は本WorkspaceのDocsです。Ateliers Websiteは公開・紹介層です。Websiteの公開本文・設定とDocsの編集正本を区別し、公開・切替を行う場合はその活動の権限と検証条件に従います。ここに列挙していない一律のテンプレート、分類、承認手順を新設することを要求しません。

## mainへの変更経路

変更ファイルと認証主体に基づく直接push / PRの判断は[Main Branch Change Workflow](Docs/workflows/main-branch-change-workflow.md)に従います。認証主体`Yuu503`のみ、一般文書だけをmainへ直接commit・pushできます。その他の認証主体は文書編集でもPR必須です。Docusaurus、実行コード、GitHub Actions、Workflow、混在変更は認証主体を問わずPR必須です。強制pushとmain削除は禁止です。
