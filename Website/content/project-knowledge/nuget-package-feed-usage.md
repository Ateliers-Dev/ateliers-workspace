---
slug: /project-knowledge/nuget-package-feed-usage
title: NuGet パッケージ配布基盤の利用ガイド
description: Ateliers のリポジトリで NuGet パッケージを利用・管理する開発者向けガイドです。
---

# NuGet パッケージ配布基盤の利用ガイド

> 作成日: 2026-12-01
> 更新日: 2026-12-13
> 作成者: Codex、リブラ（Claude Duet）

## 対象読者

Ateliers のリポジトリで共通 NuGet パッケージを使う開発者と AI エージェント向けです。配布基盤の内部構成や管理は、[技術解説](./nuget-package-feed-technical)を参照してください。

## 提供状況

正式版の配布基盤は 2026-12-13 から稼働しています。Ateliers-Dev のパッケージ（`Ateliers.` で始まる ID）のプレリリース版を、Cloudflare R2 上の NuGet v3 フィードから匿名で取得できます。正式版は nuget.org へ出す方針で、まだ公開を始めていません。

フィードの URL は積極的には公開していません。使う場合は、Ateliers-Dev の保守担当から個別に受け取ってください。推測した URL を設定へ追加しないでください。

## フィードの登録とパッケージ取得

ソリューションの直下に `nuget.config` を置き、Package Source Mapping で `Ateliers.` で始まる ID だけをこのフィードから取るようにします。`<フィードの URL>` は個別に受け取った URL（末尾の `/` まで含む）に置き換えます。

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" protocolVersion="3" />
    <add key="ateliers" value="<フィードの URL>ateliers/index.json" />
  </packageSources>
  <packageSourceMapping>
    <packageSource key="ateliers">
      <package pattern="Ateliers.*" />
    </packageSource>
    <packageSource key="nuget.org">
      <package pattern="*" />
    </packageSource>
  </packageSourceMapping>
</configuration>
```

- 読み取りに認証は要りません。認証値をリポジトリや設定ファイルへ書く必要もありません。
- 版は `-preview.<番号>` のようなプレリリース版です。参照例: `<PackageReference Include="Ateliers.Core" Version="0.3.0-preview.*" />`
- 設定の原本と、Atelier Yuu のフィードを併用する場合の書き方は[利用側の nuget.config](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/consumer-nuget-config.md)にあります。

設定後は通常どおり `dotnet add package` と `dotnet restore` で取得します。再現できるビルドが必要な場合は、ワイルドカードではなく版を明示してください。

## 公開・更新・削除

公開と削除は、保守担当が [Ateliers-Dev/ateliers-nuget-feed](https://github.com/Ateliers-Dev/ateliers-nuget-feed) の workflow で行います。利用リポジトリに公開用の資格情報や CI 設定を追加しないでください。

- **公開:** パッケージのリポジトリ、ブランチかタグ、プロジェクトを保守担当へ伝えて依頼します。公開時に匿名で取得できることまで確かめます。
- **更新:** 公開済みの版は上書きしません。直す場合は新しい版で公開します。
- **削除:** ID とバージョンを1つずつ指定して削除します。削除すると、その版を参照しているリポジトリは restore できなくなります。利用者端末のパッケージキャッシュにはコピーが残る場合があります。

手順の詳細は[運用手順](https://github.com/Ateliers-Dev/ateliers-nuget-feed/blob/main/docs/operations.md)を参照してください。

## 現在の状態

| 項目 | 状態 |
| --- | --- |
| フィードからの匿名取得 | 正式版で利用可能（2026-12-13 に Smoke test で確認） |
| フィードの URL | 個別に案内 |
| 読み取りの認証 | 不要 |
| 公開・削除の窓口 | 保守担当が ateliers-nuget-feed の workflow で実行 |
| 版の規則 | 公開済みの版は上書きしない。R2 はプレリリース版 |
| nuget.org への正式版の公開 | 準備のみ。開始時期は未定 |
