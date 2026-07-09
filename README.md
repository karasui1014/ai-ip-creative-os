# AI IPクリエイティブOS

**物語から、すべてのコンテンツへ。**

一つの物語(台本)を入力するだけで、絵本・絵コンテ・画像生成プロンプト・読み聞かせ・動画・YouTube公開・Kindle出版・Audible原稿・ショート動画・SNS投稿まで、一つの制作環境で完結させるための「AI IPクリエイティブOS」です。

## 開発理念

> AIは作者ではありません。
> AIは編集者、演出家、プロデューサー、品質管理者、制作アシスタントです。
> 作品の魂はクリエイターが作ります。

本システムのすべての設計判断はこの理念に基づきます。AIは**提案**し、クリエイターが**決定**します。AI提案はすべて「採用・却下・保留」で管理され、勝手に作品を書き換えることはありません。

## 使い方(Phase 1)

1. `index.html` をブラウザで開くだけで動きます(インストール・ビルド・サーバー不要)
2. データはすべてブラウザ内(localStorage)に保存されます — 外部送信は一切ありません
3. 「設定」画面からJSONバックアップの書き出し/読み込みができます
4. Webサーバーにアップロードすれば PWA としてスマホにもインストール可能です

### 制作の流れ

```
台本を書く → 制作開始 → ページ分割 → 絵コンテ → 画像プロンプト
→ ナレーション指示 → AI編集長レビュー → YouTube素材 → 書き出し
```

## 技術方針

| 方針 | 内容 |
|---|---|
| 静的PWA | HTML + CSS + Vanilla JS のみ。ビルドツール・フレームワーク非依存 |
| ローカル保存 | localStorage(Phase 2でIndexedDB併用)。StorageProvider方式で差し替え可能 |
| Provider方式 | 画像AI・音声AI・動画AI・公開サービスはすべて交換可能なProvider構造 |
| Agent方式 | 19のAI Agentが疎結合で存在し、オーケストレーターが工程を管理 |
| コピペAI連携 | Phase 1はAPIキー不要。「AI依頼プロンプト生成 → ChatGPT/Claude/Geminiに貼る → 回答JSONを取り込む」方式 |
| MCP対応前提 | 全データはJSONで完結。将来MCPサーバー経由で外部ツールから参照可能な構造 |

## フォルダ構成

```
AI IPクリエイティブOS/
├── README.md            ← このファイル
├── docs/                ← 設計ドキュメント一式(01〜09)
├── index.html           ← アプリ本体(これを開く)
├── manifest.json        ← PWAマニフェスト
├── sw.js                ← Service Worker(オフライン対応)
├── css/main.css
├── assets/icon.svg
└── js/
    ├── core/            ← 基盤層(データモデル・保存・ストア)
    │   ├── models.js    ← エンティティ定義・スキーマ
    │   ├── storage.js   ← StorageProvider(保存先の抽象化)
    │   └── store.js     ← CRUD・バージョン管理・イベント
    ├── ai/              ← AI層
    │   ├── providers.js ← 画像AIプロンプトProvider(6種)
    │   ├── agents.js    ← AI Agent定義(19種)+実装
    │   └── orchestrator.js ← AI制作オーケストレーター
    ├── features/
    │   └── export.js    ← エクスポート(MD/HTML/CSV/JSON)
    └── ui/              ← 画面層
        ├── components.js
        ├── views_dashboard.js
        ├── views_bible.js
        ├── views_episode.js
        └── views_misc.js
```

## ドキュメント

| ファイル | 内容 |
|---|---|
| [docs/01_要求仕様書.md](docs/01_要求仕様書.md) | 目的・最終目標・機能要件・非機能要件 |
| [docs/02_システム設計書.md](docs/02_システム設計書.md) | レイヤー構成・設計原則・技術選定理由 |
| [docs/03_画面設計.md](docs/03_画面設計.md) | 画面一覧・ワイヤーフレーム・UIルール |
| [docs/04_DB設計.md](docs/04_DB設計.md) | 全エンティティ定義・ER図 |
| [docs/05_クラス設計.md](docs/05_クラス設計.md) | クラス図・モジュール責務 |
| [docs/06_API設計.md](docs/06_API設計.md) | 内部API・Provider/Agent/Pluginインターフェース・MCP設計 |
| [docs/07_AIアーキテクチャ.md](docs/07_AIアーキテクチャ.md) | オーケストレーター・19 Agent・提案承認フロー |
| [docs/08_シーケンス図.md](docs/08_シーケンス図.md) | 制作開始・AI往復・バージョン復元の流れ |
| [docs/09_開発ロードマップ.md](docs/09_開発ロードマップ.md) | Phase 1〜6の計画 |

## 現在のステータス

**Phase 1 実装済み** — 基盤・シリーズ聖書・絵本制作コア(台本→ページ→絵コンテ→画像プロンプト→レビュー→YouTube素材→書き出し)、バージョン管理、AI提案の採用/却下/保留。

詳細は [docs/09_開発ロードマップ.md](docs/09_開発ロードマップ.md) を参照。
