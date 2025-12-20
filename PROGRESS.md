# Natto プロジェクト進捗記録

OpenTelemetry Trace Viewer for Local/Docker environments

最終更新: 2025-12-20

---

## 実装フェーズ進捗

### ✅ プロジェクト初期化

- [x] package.json更新（Node.js用）
- [x] tsconfig.json更新（Node.js用）
- [x] 依存パッケージインストール
- [x] ディレクトリ構造作成
- [x] Cloudflare関連ファイル削除
- [x] 実装計画作成

---

### フェーズ1: 基盤構築（型定義・ストレージインターフェース・サーバー起動）

**目標コード量**: 約420行
**状態**: 🔲 未着手

#### タスク

- [ ] `src/types.ts` - SpanData, TraceMeta型定義 (約80行)
- [ ] `src/storage/interface.ts` - TraceStorageインターフェース定義 (約60行)
- [ ] `src/storage/memory.ts` - MemoryTraceStorage実装 (約200行)
- [ ] `src/index.ts` - Honoサーバー起動、ヘルスチェック (約80行)

#### テスト

- [ ] サーバー起動確認（`npm run dev`）
- [ ] ヘルスチェック確認（`curl http://localhost:3000/health`）

#### 完了日時


---

### フェーズ2: OTLP受信処理（Protobufデコード・データ変換）

**目標コード量**: 約330行
**状態**: 🔲 未着手

#### タスク

- [ ] `src/proto/decoder.ts` - OTLPデコード、データ変換 (約180行)
- [ ] `src/handlers/ingest.ts` - POST /v1/traces 実装 (約150行)

#### テスト

- [ ] OpenTelemetry Collectorからトレース送信テスト
- [ ] メモリストレージへの保存確認

#### 完了日時


---

### フェーズ3: REST API実装（一覧取得・詳細取得・削除）

**目標コード量**: 約260行
**状態**: 🔲 未着手

#### タスク

- [ ] `src/handlers/api.ts` - REST API実装 (約180行)
- [ ] `src/utils/span-sort.ts` - スパン階層ソート (約80行)

#### テスト

- [ ] `curl http://localhost:3000/api/traces` - 一覧取得
- [ ] `curl http://localhost:3000/api/traces/{traceId}` - 詳細取得
- [ ] `curl -X DELETE http://localhost:3000/api/traces` - 削除

#### 完了日時


---

### フェーズ4: HTMLビュー実装（一覧ページ・詳細ページ）

**目標コード量**: 約450行
**状態**: 🔲 未着手

#### タスク

- [ ] `src/views/index.html.ts` - 一覧ページテンプレート (約150行)
- [ ] `src/views/detail.html.ts` - 詳細ページテンプレート (約200行)
- [ ] `src/handlers/pages.ts` - ページハンドラ (約100行)

#### テスト

- [ ] ブラウザで `http://localhost:3000/` にアクセス
- [ ] トレース一覧表示確認
- [ ] トレース詳細・ウォーターフォール表示確認

#### 完了日時


---

### フェーズ5: ルーティング統合・動作確認

**目標コード量**: 約220行
**状態**: 🔲 未着手

#### タスク

- [ ] `src/index.ts` - ルーティング統合、ミドルウェア (約100行)
- [ ] `README.md` - セットアップ・使用方法ドキュメント (約100行)
- [ ] `.env.example` - 環境変数サンプル (約20行)

#### テスト

- [ ] 全エンドポイントの動作確認
- [ ] エンドツーエンドテスト（Collector → 保存 → 表示）

#### 完了日時


---

## 全体進捗サマリー

| フェーズ | 状態 | 完了日 |
|---------|------|--------|
| プロジェクト初期化 | ✅ 完了 | 2025-12-20 |
| フェーズ1: 基盤構築 | 🔲 未着手 | - |
| フェーズ2: OTLP受信 | 🔲 未着手 | - |
| フェーズ3: REST API | 🔲 未着手 | - |
| フェーズ4: HTMLビュー | 🔲 未着手 | - |
| フェーズ5: ルーティング統合 | 🔲 未着手 | - |

**進捗率**: 1/6 (16.7%)

---

## メモ・課題

### 実装メモ


### 発生した課題


### 今後の拡張案

- SQLite/PostgreSQLストレージ実装
- Docker対応
- 検索・フィルタリング機能
- メモリ上限管理（LRU削除）
