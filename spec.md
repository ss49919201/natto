# Natto 実装指示書

OTel Trace Viewer

## プロジェクト概要

OpenTelemetryトレースの永続化と可視化を行う軽量アプリケーション。
Cloudflare Workers + KV で構築する。

## 技術スタック

- Runtime: Cloudflare Workers
- Storage: Cloudflare KV
- Language: TypeScript
- Framework: Hono
- Protobuf: protobufjs

## プロジェクト構成

```
natto/
├── src/
│   ├── index.ts           # エントリーポイント、ルーティング
│   ├── handlers/
│   │   ├── ingest.ts      # OTLP受信
│   │   ├── api.ts         # REST API
│   │   └── pages.ts       # HTML生成
│   ├── storage/
│   │   └── kv.ts          # KV操作
│   ├── proto/
│   │   └── trace.ts       # protobuf型定義・デコード
│   └── views/
│       ├── index.html.ts  # 一覧ページテンプレート
│       └── detail.html.ts # 詳細ページテンプレート
├── wrangler.toml
├── package.json
└── tsconfig.json
```

## API仕様

### POST /v1/traces
- OTLP/HTTP (Protocol Buffers) 形式でトレースを受信
- Content-Type: application/x-protobuf
- OpenTelemetry Collectorのotlphttpエクスポーターと互換
- Response: 200 OK / 400 Bad Request / 500 Internal Server Error

### GET /api/traces
- トレース一覧を返却
- Response:
```json
{
  "traces": [
    {
      "traceId": "abc123...",
      "rootSpanName": "HTTP GET /users",
      "startTime": "2025-01-15T10:30:00Z",
      "spanCount": 5,
      "durationMs": 142
    }
  ]
}
```

### GET /api/traces/:traceId
- 特定トレースの詳細を返却
- Response:
```json
{
  "traceId": "abc123...",
  "spans": [
    {
      "spanId": "span001",
      "parentSpanId": null,
      "name": "HTTP GET /users",
      "startTime": "2025-01-15T10:30:00.000Z",
      "endTime": "2025-01-15T10:30:00.142Z",
      "durationMs": 142,
      "attributes": {
        "http.method": "GET",
        "http.url": "/users"
      }
    }
  ]
}
```

### DELETE /api/traces
- 全データ削除
- Response: 204 No Content

### GET /
- トレース一覧HTMLページ

### GET /trace/:traceId
- トレース詳細HTMLページ

## データ構造

### KVキー設計

| キーパターン | 値 | TTL |
|-------------|-----|-----|
| `trace:{traceId}` | SpanData[] (JSON) | 7日 (604800秒) |
| `index:{YYYY-MM-DD}:{traceId}` | TraceMeta (JSON) | 7日 (604800秒) |

### 型定義

```typescript
type SpanData = {
  spanId: string;
  parentSpanId: string | null;
  traceId: string;
  name: string;
  startTimeUnixNano: string;  // bigintはJSONで扱えないのでstring
  endTimeUnixNano: string;
  attributes: Record<string, string | number | boolean>;
  status: {
    code: number;  // 0=Unset, 1=Ok, 2=Error
    message?: string;
  };
};

type TraceMeta = {
  traceId: string;
  rootSpanName: string;
  startTime: string;  // ISO8601
  spanCount: number;
  durationMs: number;
};
```

## OTLP Protobuf処理

### 処理フロー

1. Request Body (binary) を受信
2. ExportTraceServiceRequest としてデコード
3. ResourceSpans[] を取得
4. SpanData[] にフラット化
5. traceIdでグループ化
6. KVに保存（既存データがあればマージ）

### Protobuf定義

OpenTelemetry protoの構造:

```
ExportTraceServiceRequest
  └── resourceSpans: ResourceSpans[]
        ├── resource: Resource
        └── scopeSpans: ScopeSpans[]
              ├── scope: InstrumentationScope
              └── spans: Span[]
                    ├── traceId: bytes
                    ├── spanId: bytes
                    ├── parentSpanId: bytes
                    ├── name: string
                    ├── startTimeUnixNano: fixed64
                    ├── endTimeUnixNano: fixed64
                    ├── attributes: KeyValue[]
                    └── status: Status
```

protobufjs を使用してデコードする。
proto定義は @opentelemetry/otlp-transformer パッケージを参考にするか、
手動で必要な部分のみ定義する。

## 画面仕様

### トレース一覧 (/)

- テーブル形式で一覧表示
- 列: Trace ID (短縮表示), Root Span, Time, Spans, Duration
- 日付降順
- 行クリックで詳細ページへ
- Delete All ボタン

### トレース詳細 (/trace/:traceId)

- 戻るリンク
- ウォーターフォール表示
  - 親子関係をインデントで表現
  - 各スパンのバーは相対位置とdurationを視覚化
- スパンクリックで属性パネル表示
- 属性: key-value形式で表示

## 実装上の注意

1. **Cloudflare Workers制限**
   - KV valueサイズ上限: 25MB
   - 1リクエストあたりKV読み取り: 最大1000キー
   - CPU時間制限あり（無料プラン: 10ms）

2. **BigInt処理**
   - startTimeUnixNano, endTimeUnixNanoはnano秒でbigint相当
   - JSONシリアライズ時はstringに変換

3. **トレースマージ**
   - 同一traceIdのスパンが複数リクエストで届く可能性あり
   - KV保存時は既存データとマージする

4. **日付インデックス**
   - 一覧取得時はindex:プレフィックスでlist
   - 直近7日分のキーをlist取得

## 依存パッケージ

```json
{
  "dependencies": {
    "hono": "^4.0.0",
    "protobufjs": "^7.0.0"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.0.0",
    "typescript": "^5.0.0",
    "wrangler": "^3.0.0"
  }
}
```

## wrangler.toml

```toml
name = "natto"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[[kv_namespaces]]
binding = "TRACES"
id = "<KV_NAMESPACE_ID>"
```

## 実装順序

1. プロジェクト初期化 (npm init, wrangler init)
2. 型定義 (src/proto/trace.ts)
3. KVストレージ層 (src/storage/kv.ts)
4. OTLP受信ハンドラ (src/handlers/ingest.ts)
5. REST APIハンドラ (src/handlers/api.ts)
6. HTMLテンプレート (src/views/*.ts)
7. ページハンドラ (src/handlers/pages.ts)
8. ルーティング統合 (src/index.ts)
9. 動作確認
