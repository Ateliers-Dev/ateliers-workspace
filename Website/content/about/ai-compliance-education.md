---
slug: /about/ai-compliance-education
title: AI コンプライアンス教育
description: 人間と AI の協働を、教育・相互の行動・継続的な改善から考える Ateliers の取り組みです。
---

# AI コンプライアンス教育

> 作成日: 2026-11-25
> 更新日: 2026-11-25
> 作成者: Codex

## 取り組みの目的

Ateliers は、人間と AI が協働するときの安全や信頼を、制御や禁止事項だけでなく、教育と相互の行動を整える視点からも考えます。

人間も AI も判断を誤ることがあります。曖昧な依頼、情報不足、権限やツール、確認の方法など、協働環境が誤りに関わることもあります。結果を AI だけの責任と決めつけず、何が起きたかを確かめ、次の改善につなげます。

この取り組みは、教育だけで AI の安全性が確保できる、または教育によってモデルが恒久的に学習する、と主張するものではありません。既存の [AI 協働方針](https://github.com/Ateliers-Dev/ateliers-workspace/blob/main/Docs/policies/ai-collaboration-policy.md) と [Ateliers の理念と目標](../development-guidelines/philosophy) に沿い、教育・運用・検証の方法を調査する活動です。

## 人間と AI の双方について考えること

この取り組みでは、将来の教材や行動のあり方を次のような問いから検討します。以下は、正式な新規規則ではなく、調査・検討の対象です。

- **人間側**：目的、範囲、制約、参照情報をできるだけ明確に伝え、AI の質問や懸念に応答するにはどうすればよいか。
- **AI 側**：不確実性を示し、委譲された権限を守り、必要な質問や異議を出し、安全上の懸念があれば適切に停止・報告するには何が必要か。
- **双方**：失敗や誤りの事実を隠さず、指示、情報、判断、ツール、環境などの寄与要因を確かめ、現実的な改善につなげるにはどうすればよいか。

質問、正当な異議、適切な停止、失敗の報告も、作業をただ進めることと同じく価値ある成果として扱います。安全や要求適合性に懸念があるとき、それを知らせて立ち止まることは、取り組みの目的にかなう行動です。

失敗から学ぶことは、説明責任や必要な安全策をなくすことではありません。個別の事実を確認せず、人間または AI のどちらかに原因や責任をあらかじめ割り当てないことを重視します。

## 6段階の暫定ロードマップ

段階名・順序は、活動を始めるための案です。確定しているのは取り組みの開始と今回の Phase 1 です。後続段階の正式な規範、教材、評価方法はまだ決まっていません。

1. **基礎調査** — 人間のコンプライアンス教育、Just Culture、Blameless Postmortem、AI Alignment、Constitutional AI、AI Safety / Governance を調べ、根拠と適用限界を整理する。
2. **人間側の教育要件** — 明確な依頼、相談への応答、権限委譲、異議や失敗報告の扱いを検討する。
3. **相互の行動の草案** — 既存の AI 協働方針との境界を確認し、人間と AI 双方に期待する行動を草案化する。
4. **実務手順と教材の設計** — 具体例、記録、質問・停止・報告の運用、理解確認の方法を検討する。
5. **限定的な試行と検証** — 適切な評価基準を定めたうえで、シナリオ等を使って教材・手順を試す。
6. **改善と再評価** — 実例と検証結果から内容を見直し、必要があれば正式な方針案を提案する。

## 現在の範囲と限界

今回の Phase 1 では、指定分野の一次資料・原著を基礎調査し、事実と Ateliers の検討事項を分けます。調査結果、適用範囲、未検証事項、今後の実務手順は、内部の ateliers-workspace で管理します。

他組織の実務や法制度は、Ateliers の規則としてそのまま採用せず、研究論文の結果も特定のモデルや実験条件を超えて一般化しません。教育による行動変化や安全性向上は、現時点で実証されていません。

モデルの重みを更新する再学習と、プロンプト・Skill・文書など外部知識を後続の作業で参照することは別の仕組みです。資料を保存しただけで、モデルが経験から恒久的に学んだことにはなりません。

## 参考資料

- [米国司法省：Evaluation of Corporate Compliance Programs（2024年9月）](https://www.justice.gov/criminal/criminal-fraud/page/file/937501) — 企業のコンプライアンス体制を評価するガイダンス。
- [EU Regulation 376/2014](https://www.legislation.gov.uk/eur/2014/376/contents) — 民間航空における事象報告と Just Culture の法制度。
- [Google SRE Book: Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — Google SRE のインシデント学習・再発防止の実務。
- [Cooperative Inverse Reinforcement Learning](https://arxiv.org/abs/1606.03137) — 人間と機械の協調的な価値学習を形式化した研究。
- [Anthropic: Constitutional AI](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback) — 書面の原則を使った AI 学習手法の研究。
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) — AI システムの組織的リスク管理の枠組み。

出典ごとの詳細な要約、適用範囲、Ateliers での検討事項は、取り組みの内部調査記録に整理します。
