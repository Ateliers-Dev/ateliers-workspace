---
slug: /project-knowledge/nuget-package-feed-technical
title: NuGet パッケージ配布基盤の技術解説
description: Sleet 7.2.0 と Cloudflare R2 を用いた PoC の構成、検証結果、保守上の注意をまとめます。
---

# NuGet パッケージ配布基盤の技術解説

> 作成日: 2026-12-01
> 更新日: 2026-12-01
> 作成者: Codex

## 目的と状態

Ateliers の NuGet パッケージ配布基盤を構築・保守する担当者と、同様の静的フィードを検討する技術者向けの PoC 記録です。利用リポジトリでの依存追加は[利用ガイド](./nuget-package-feed-usage)を参照してください。

**正式版は未構築です。** ここに記すのは Sleet 7.2.0 と Cloudflare R2 を使った限定的な PoC の実測・設定です。正式版の公開 URL、キャッシュ方針、認証要件、可用性要件などを確定する設計書や運用手順ではありません。非公開の PoC URL、認証値、秘密値は掲載していません。

## 構成

```mermaid
flowchart LR
  Dev[開発者] -->|workflow_dispatch: main| Actions[GitHub Actions]
  Actions -->|Sleet push/delete<br/>S3 API + scoped credentials| R2[(Cloudflare R2 bucket)]
  R2 -->|public development URL / NuGet v3 index.json| Restore[dotnet restore]
```

この PoC は、手動起動した GitHub Actions からサンプルライブラリを pack し、Sleet で R2 に登録、サンプル consumer から匿名 restore、対象版を Sleet で削除、独立したキャッシュを使って削除後の restore が失敗することを確認します。NuGet.org への検索掲載や読み取り認証は対象外です。

## 動作確認済み設定

### Sleet と R2

- 使用した Sleet の版は **7.2.0** です。
- Sleet 7.2.0 の設定ソースでは `provider` プロパティが読み取られませんでした。PoC は `SLEET_FEED_TYPE=s3` を使い、S3 API 接続先に `serviceURL`、公開フィードに `path` と `baseURI` を指定しました。`SLEET_FEED_PROVIDER=r2` はこの版の R2 選択方法として扱えません。
- Cloudflare R2 の S3 互換 API は書き込みと削除に使い、匿名の読み取りは公開 URL から行いました。PoC で使った公開 URL 自体は非公開情報としてここに記載しません。
- 公開ベース URI は末尾に `/` を含めます。ワークフローが `index.json` を連結するため、末尾スラッシュを欠くと URL の組み立てを誤るおそれがあります。
- PoC バケットでは R2 の Public Development URL（`r2.dev`）を有効にしました。バケット内オブジェクトがインターネットから取得可能になるため、専用バケットとし、機密データや別用途のオブジェクトを置きません。`r2.dev` は開発用途であり、正式版の URL 方針ではありません。

### 権限と秘密管理

- 書き込み用 API token は PoC バケットに限定した Object Read & Write 権限で作成しました。
- 値は GitHub の `r2-poc` Environment secrets に保管し、リポジトリのソースや workflow input に置きません。読み取りは匿名なので、consumer 側に読み取り資格情報は設けません。
- 資格情報を渡すのは Sleet の push / delete step に限定します。公開 endpoint URL や secret の値をログへ出力しません。
- GitHub Environment の deployment branch は `main` のみに限定しました。Workflow は `workflow_dispatch` の手動起動で、job 側でも `main` 以外を実行しない条件を持ちます。
- Workflow concurrency group は feed への書き込みを直列化し、同時実行を待機させます。

**GitHub Free の Private リポジトリ制約:** この PoC の設定時点では Required reviewers とブランチ保護を利用できず、環境保護ルールによる必須レビューを強制できませんでした。承認済みの PoC 限定例外として、手動起動、main 限定、Environment secrets のスコープを維持し、可能な限り Pull Request で変更を確認しました。これは正式版にも同じ例外を適用する判断ではありません。正式版では可視性、プラン、レビュー・保護要件を改めて決める必要があります。

### R2 と AWS SDK の checksum 設定

R2 向け Cloudflare の AWS SDK for .NET 例は payload signing と既定 checksum validation の無効化を説明しています。一方、Sleet 7.2.0 の upload request が設定するのは `DisablePayloadSigning` であり、`DisableDefaultChecksumValidation` は直接設定しませんでした。

この PoC の push / delete step は次を設定しました。

- `SLEET_FEED_DISABLEPAYLOADSIGNING=true`
- `AWS_REQUEST_CHECKSUM_CALCULATION=WHEN_REQUIRED`

後者は AWS SDK の任意の request checksum 計算を抑える互換性設定です。Cloudflare の例にある `DisableDefaultChecksumValidation` と同一の要求プロパティではありません。必須の request checksum は維持されますが、任意の checksum による転送整合性保護は減ります。この組み合わせを正式版へ採用する場合は、利用する Sleet / AWS SDK の版で再検証してください。

## CI/CD の流れ

1. GitHub Actions の `R2 Sleet NuGet PoC` を `main` から手動起動します。
2. .NET SDK 8.0.x をセットアップし、Sleet 7.2.0 をインストールします。
3. サンプルライブラリを `dotnet pack` し、run number を用いた検証用版を付けます。
4. Sleet で R2 へ push します。
5. NuGet source をフィードの `index.json` に限定し、秘密を渡さず consumer を restore します。
6. Sleet で指定 ID・版を削除します。
7. 新しい `NUGET_PACKAGES` と `NUGET_HTTP_CACHE_PATH` を使い、削除対象を restore できないことを確認します。

削除検証では、対象 package ID が見つからない `NU1101`、または ID は見つかるが要求版がない `NU1102` を許容します。`NU1102` の要求版が対象版と一致すること、隣接する `Found ... [ Nearest version: ... ]` が既知形式であることを確認します。通信・認証エラー、別 package / version のエラー、未知形式は失敗です。Run #5 では補足行まで独立した `error NU1102` 行として扱われ失敗しました。PR #7 で対象となる補足行だけを主エラーへ関連付ける修正を行い、他の失敗条件は維持しました。

## 障害調査と観測上の注意

- **URL の組み立て:** 公開 base URI の末尾スラッシュ、`index.json` の位置、Sleet index 内の URL が同じ公開 endpoint に解決されるかを確認します。正式版では URL とキャッシュの設計・検証が別途必要です。
- **公開アクセス:** 読み取りは匿名であるため、認証エラーと公開オブジェクトの欠落を区別します。ログ、設定表示、Issue に秘密値や非公開 URL を貼らないでください。
- **checksum / payload signing:** 署名や checksum の設定と R2 の互換性を確認します。成功した PoC 設定だけから、すべての SDK 版に通用する一般解とは判断できません。
- **ロック待機:** PoC 実行時に Sleet のロック待機が観測されましたが、根本原因は確定していません。実行ログから同時更新、残存ロック、R2 側の応答などのどれが原因か特定できていないため、推定を事実として扱わないでください。Workflow の concurrency は Actions 内の同時実行を直列化する設定であり、原因の特定や別の writer の排除を証明するものではありません。正式版では lock の有効期間、待機時間、失敗時の解放、R2 API 応答を観測できる診断を検討します。
- **削除後の restore:** パッケージキャッシュと HTTP cache を新しい場所へ分けて検証します。`NU1101` と `NU1102` を区別し、補足行を別の根拠なしに正常扱いしないでください。
- **README の状態:** PoC README に残る「まだ workflow を実行していない」という初期警告は Run #6 より前の記述です。検証完了の根拠は更新後の operations 文書と実際の Run #6 の成功結果です。古い警告だけを現在の実行状態として引用しないでください。
- **README 警告:** Pack 時には README 不在の警告が出ました。PoC の pack / publish / restore / delete 成功を妨げませんでしたが、正式パッケージでは README を含めるか確認します。

## 検証結果

2026-12-01 の main 上の GitHub Actions Run #6 は成功し、対象パッケージ版 **0.1.6** で次を確認しました。

- Checkout、.NET SDK 設定、Sleet の導入、パッケージ作成
- R2 への登録と資格情報を使わない匿名 restore
- 指定版の削除
- 削除後に新しいキャッシュで対象版を取得できないこと
- 後処理を含む workflow 全体

削除後の確認では `NU1102` と最寄り版 `0.1.3` を認識し、成功しました。既存の版 `0.1.3` は削除していません。Run #6 は PoC の成功条件を満たす証跡ですが、正式サービスの運用実績や品質保証を示すものではありません。

## 正式版で決める事項

- 正式なフィード URL、DNS / endpoint、キャッシュと無効化方針
- 読み取り公開範囲、認証要否、writer の認証・権限
- GitHub の可視性、利用プラン、必須レビューと保護規則
- 公開・更新・削除権限、承認、版付け、復旧、監査ログ
- Sleet / SDK / .NET の保守版と更新検証
- checksum、lock timeout / stale lock の診断と復旧
- README 等のパッケージメタデータ、保持・削除ポリシー
- 障害対応、監視、バックアップ、復旧・可用性目標

ここでは正式版の構築計画や実装には踏み込みません。関連作業は別フェーズで判断します。

## 参考資料

- [Sleet: Create a Cloudflare R2 feed](https://emgarten.github.io/Sleet/feed-type-cloudflare/)
- [Sleet: Publish from CI](https://emgarten.github.io/Sleet/ci-server/)
- [Cloudflare R2: Public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- [Cloudflare R2: AWS SDK compatibility](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-net/)

Private PoC の URL、認証値、Workflow の実接続先は公開していません。
