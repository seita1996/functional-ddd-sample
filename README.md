# Widgets Inc. 受注システム (Functional DDD)

本リポジトリは「不正な状態を表現不可能にする」型駆動設計と、Effect の 2 トラックモデルで受注ワークフローを実装するサンプルです。

## 目的
- ドメイン層を永続化やフレームワークから独立させる
- 受注の状態遷移を型で表現し、検証と価格計算を純粋関数として構成する
- ワークフローを Effect によって合成し、例外ではなくエラーチャネルで扱う

## 主要構成
- `packages/domain`: ドメインモデル/ワークフロー/エラー型
- `apps/api`: Hono + Prisma + Effect による API
- `apps/web`: React Router + Vite の SPA

## セットアップ
```
pnpm install
```

Prisma の生成とマイグレーション:
```
pnpm -C apps/api prisma:generate
pnpm -C apps/api prisma migrate dev --name init
```

初期データ投入:
```
pnpm -C apps/api prisma:seed
```

## 開発コマンド
```
# API
pnpm -C apps/api dev

# Web
pnpm -C apps/web dev
```

## ワークフローの概要
`placeOrder` で以下のステップを合成しています。

1. ValidateOrder: 入力 DTO をドメイン型に変換
2. PriceOrder: カタログから価格を取得し、合計算出
3. AcknowledgeOrder: 受注確認の通知を作成
4. CreateEvents: OrderPlaced / BillableOrderPlaced 等のイベント生成

## ドメイン型の例
- `OrderId`: 空でない文字列
- `ProductCode`: `W` + 4 桁、または `G` + 3 桁
- `OrderQuantity`: Unit (1〜1000) / Kilogram (0.05〜100.0)

## 注意
- Prisma の `migrate dev` が `Schema engine error` で失敗する場合は、Node のバージョンを `20.x` に切り替えて再実行してください。
- `apps/api/src/services.ts` はカタログ/住所検証のスタブ実装です。本番環境では実サービスに差し替えてください。
