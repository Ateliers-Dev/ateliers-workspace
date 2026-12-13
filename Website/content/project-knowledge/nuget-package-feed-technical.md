---
slug: /project-knowledge/nuget-package-feed-technical
title: NuGet パッケージ配布基盤の技術解説
description: Sleet 8.0.0 と Cloudflare R2 を用いた正式版の構成、設計判断、PoC からの変更点をまとめます。
---

# NuGet パッケージ配布基盤の技術解説

> 作成日: 2026-12-01
> 更新日: 2026-12-13
> 作成者: Codex、リブラ（Claude Duet）

## 目的と状態

Ateliers の NuGet パッケージ配布基盤を構築・保守する担当者と、同様の静的フィードを検討する技術者向けの解説です。利用リポジトリでの依存追加は[利用ガイド](./nuget-package-feed-usage)を参照してください。

**正式版は 2026-12-13 から稼働しています。** 構成と運用の原本は各リポジトリの文書で、このページはその要約です。内容が食い違う場合はリポジトリ側を正とします。

| リポジトリ | 役割 |
| --- | --- |
| [Ateliers-Dev/ateliers-nuget-feed-workflows](https://github.com/Ateliers-Dev/ateliers-nuget-feed-workflows) | 公開・削除・バックアップを行う共通の reusable workflow と処理スクリプト |
| [Ateliers-Dev/ateliers-nuget-feed](https://github.com/Ateliers-Dev/ateliers-nuget-feed) | Ateliers-Dev のフィード（`Ateliers.` で始まる ID） |
| [Yuu503/atelier-yuu-nuget-feed](https://github.com/Yuu503/atelier-yuu-nuget-feed) | 同じバケットを間借りする Atelier Yuu のフィード（`AtelierYuu.` などで始まる ID） |

旧設計から変えた点、その理由、受け入れたリスクは[決定記録](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/decisions.md)にまとめています。

## 構成

```mermaid
flowchart LR
  Dev[保守担当] -->|workflow_dispatch: main| Feed[フィード用リポジトリの workflow]
  Feed -->|uses @v1| Shared[ateliers-nuget-feed-workflows]
  Shared -->|Sleet push/delete<br/>S3 API + Environment secrets| R2[(R2 bucket<br/>ateliers/ と atelier-yuu/)]
  Shared -->|週1回と手動| Backup[(バックアップ用 bucket)]
  R2 -->|r2.dev の公開 URL / NuGet v3 index.json| Restore[dotnet restore]
```

- フィードの実体は R2 バケット `ateliers-nuget-feed` の `ateliers/` と `atelier-yuu/` の2フォルダです。バックアップは `ateliers-nuget-feed-backup` の同じフォルダ名の下に置きます。
- 読み取りは r2.dev の公開 URL から匿名で行います。URL は積極的には公開せず、使う人に個別に伝えます。
- 書き込みは各フィード用リポジトリの workflow だけが行います。資格情報は Environment `r2-production` の Secret に置き、main ブランチ以外からは使えません。
- 公開は保守担当が Publish workflow を手動で実行します。パッケージ側のリポジトリから自動で公開する仕組みはまだありません。
- フィード用リポジトリは共通 workflow を `@v1` で参照します。`v1.0.0` のような固定タグは動かさず、`v1` は最新の v1.x へ付け直します（[リリース手順](https://github.com/Ateliers-Dev/ateliers-nuget-feed-workflows/blob/main/docs/release.md)）。

## 公開の取り決め

- ID は各フィードの接頭辞で始まること。2つのフィードに同じ ID は置きません。
- 同じ ID とバージョンは上書きしません。直すときは新しいバージョンで出します。
- 版を指定しない公開では、csproj の版に `-preview.<実行番号>` を付けます。R2 のフィードはプレリリース版を置く場所で、正式版は nuget.org へ出す方針です。nuget.org へ出す workflow は用意していますが、条件がそろうまで動かしません。
- 削除は ID とバージョンを1つずつ指定し、削除後に取得できないことまで確かめます。

## 並行実行とロック

Sleet 8.0.0 はバケット直下の `.feedlock` で書き込みのロックを取り、2つのフィードはこのロックを共有します。8.0.0 は条件付き書き込みでロックを取るため、2つのフィードが同時に動いても壊れません。各リポジトリの中では、Actions の concurrency グループで workflow を直列に動かします。

ロックには期限がないため、ジョブが途中で強制終了すると書き込みが止まり続けます。解除の手順はフィード用リポジトリの[運用手順](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/operations.md)にあります。

## 検証

Smoke test workflow が、試験用パッケージで公開、匿名 restore、同じ版の再公開の拒否、削除、削除後に取得できないことを一通り確かめます。2026-12-13 に、`v1`（`v1.0.0` と同じコミット）を参照した状態で Ateliers-Dev 側の Smoke test が成功しました。Atelier Yuu 側も同日に成功しています。

バックアップから戻せることは、試験用パッケージだけを使う restore-drill で確かめます。

## PoC からの主な変更点

2026-12-01 の PoC では Sleet 7.2.0 で、公開・匿名 restore・削除・削除後の確認が通ることを確かめました。正式版では次を変えています。

- Sleet を 8.0.0 にし、2つのフィードが同じバケットのロックを安全に共有できるようにしました。
- フィードごとにリポジトリを分け、処理は共通の reusable workflow に集めました。
- 公開済みの版を上書きしない、ほかのフィードと ID を重ねない、などの確認を公開処理に組み込みました。
- バックアップ用バケットへの定期コピーと、復元の訓練を加えました。

PoC で得た知見のうち、公開ベース URI の末尾に `/` を付けること、削除後の確認で `NU1101` と `NU1102` を区別することは正式版でも引き継いでいます。

## 残っている検討事項

- 独自ドメイン（r2.dev のレート制限が問題になった場合）
- パッケージ側のリポジトリからの自動公開
- nuget.org への正式版の公開を始める条件の充足

それぞれの判断材料は[決定記録](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/decisions.md)と[運用手順](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/operations.md)にあります。

## 参考資料

- [Sleet: Create a Cloudflare R2 feed](https://emgarten.github.io/Sleet/feed-type-cloudflare/)
- [Sleet: Publish from CI](https://emgarten.github.io/Sleet/ci-server/)
- [Cloudflare R2: Public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)
