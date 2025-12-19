# Natto 要件定義書

OTel Trace Viewer

## 1. プロジェクト概要

**目的**: OpenTelemetryトレースの永続化と可視化を行う軽量アプリケーションを、Cloudflare Workers上で開発し、OTLPプロトコルとCloudflareエコシステムの理解を深める。

**スコープ**: シングルホスト環境での個人利用。学習・デバッグ用途。

## 2. 機能要件

### FR-1: トレース受信

- OTLP/HTTP (Protocol Buffers) 形式でトレースを受信する
- エンドポイント: `POST /v1/traces`
- OpenTelemetry Collectorのotlphttpエクスポーターと互換

### FR-2: データ永続化

- 受信したスパンをCloudflare KVに保存する
- トレースID単位でスパンをグループ化して保存
- TTL 7日で自動削除

### FR-3: トレース一覧表示

- 保存されたトレースの一覧を表示する
- 表示項目: トレースID、ルートスパン名、開始時刻、スパン数、総duration

### FR-4: トレース詳細表示

- 個別トレースのスパンをウォーターフォール形式で可視化する
- 親子関係をインデントで表現
- 各スパンの名前、duration、属性を表示

### FR-5: データ削除

- 手動での全データ削除機能

## 3. 技術スタック

| 項目 | 技術 |
|------|------|
| ランタイム | Cloudflare Workers |
| ストレージ | Cloudflare KV |
| 言語 | TypeScript |

## 4. 想定データ構造

```
KV Keys:
  trace:{traceId}              → スパン配列JSON
  index:{YYYY-MM-DD}:{traceId} → トレースメタデータ（一覧用）
```

## 5. 画面構成

1. **トレース一覧ページ** (`/`)
2. **トレース詳細ページ** (`/trace/{traceId}`)

## 6. 対象外

- メトリクス・ログの収集
- 複数ユーザー対応
- 検索・フィルタリング機能
- アラート機能
- 認証
