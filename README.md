# 化学品価格最適化ダッシュボード

Snowflake App Runtime (SPCS) 上で動作する化学品価格最適化ダッシュボードです。  
Next.js 16 + React + Recharts + Snowflake Cortex AI を活用し、全UIを日本語で提供します。

## 画面構成（7ページ）

| ページ | 説明 |
|--------|------|
| マージン管理 | KPI、カテゴリ別マージン、地域別パフォーマンス |
| 価格設定デスク | 顧客×製品別の価格推奨、コスト内訳、市場要因アラート |
| データサイエンス | 需要予測、特徴量重要度、価格弾力性分析 |
| マーケットインテリジェンス | 市場レポート一覧（化学品/地域フィルタ） |
| Ask Cortex | Snowflake Cortex LLMによる自然言語→SQL変換チャット |
| マーケットデータ | 市場価格指数・原料価格のトレンドチャート |
| 価格最適化 | 制約条件ベースの価格最適化シミュレーション |

## 前提条件

- Snowflake アカウント（Enterprise Edition以上推奨）
- [Snow CLI](https://docs.snowflake.com/en/developer-guide/snowflake-cli) v3.17以上
- Node.js 20+
- Cortex AI が有効なリージョン

## セットアップ手順

### 1. データベースとテーブルを作成

Snowflake Worksheet または Snow CLI で以下を実行します：

```sql
-- テーブル定義
!source setup/01_create_database.sql

-- デモデータ生成（ストアドプロシージャで自動生成）
!source setup/02_generate_data.sql
```

または Snowsight の Worksheet に貼り付けて実行してください。

### 2. snowflake.yml を編集

`snowflake.yml` の `database` と `schema` をご自身の環境に合わせて変更します：

```yaml
entities:
  CHEMICALS_PRICING_REACT:
    type: snowflake-app
    identifier:
      name: CHEMICALS_PRICING_REACT
      database: MFG           # ← 変更可
      schema: SUMMIT2026      # ← 変更可
```

### 3. デプロイ

```bash
# 初回セットアップ（Compute Pool, Code Workspace 等を自動作成）
snow app setup

# ビルド＆デプロイ（リモートビルド、Docker不要）
snow app deploy --verbose
```

デプロイ完了後、以下でアプリURLを確認：

```bash
snow app open
```

## ローカル開発

```bash
npm install
SNOWFLAKE_CONNECTION_NAME=<your_connection> npm run dev
```

`~/.snowflake/config.toml` にSnowflake接続情報が設定されていれば、接続名を指定するだけで動作します。

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router, Turbopack)
- **UI**: React 19, Tailwind CSS 4, Recharts
- **バックエンド**: Snowflake Node.js SDK
- **AI**: Snowflake Cortex COMPLETE (mistral-large2)
- **デプロイ**: Snowflake App Runtime (SPCS) via Snow CLI
- **テスト**: Vitest

## ディレクトリ構成

```
├── app/
│   ├── api/          # API Routes (query, cortex, market, etc.)
│   ├── globals.css   # テーマ変数（ライトモード）
│   ├── layout.tsx    # ルートレイアウト
│   └── page.tsx      # メインページ（サイドバー+コンテンツ）
├── components/
│   └── pages/        # 各画面コンポーネント
├── lib/
│   ├── snowflake.ts  # Snowflake接続ヘルパー
│   └── constants.ts  # アプリ設定
├── setup/
│   ├── 01_create_database.sql
│   └── 02_generate_data.sql
├── snowflake.yml     # Snowflake App Runtime設定
└── app.yml           # アプリプロファイル
```

## Cortex AI (Ask Cortex) について

Ask Cortex ページでは、日本語で自由に質問するとCortex LLMがSQLを自動生成し、結果を返します。

**対応モデル**: mistral-large2, llama3.1-70b, llama3.1-8b, mistral-large 等  
**注意**: GPT/Claudeモデルは Snowflake Cortex では利用不可（Snowflake独自のモデル提供のため）

**質問例**:
- 「アジア太平洋の売上合計は？」
- 「ベンゼンのマージン率はどのくらい？」
- 「ゴールド顧客の取引件数は？」

## ライセンス

このプロジェクトはデモ目的で作成されています。
