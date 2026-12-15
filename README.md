# 私は「　　　」という。

２人用ストーリープレイング（120〜150分）　制作：にゃるめ

## 構成

| 場所 | 中身 |
|---|---|
| `public/` | 物語本体（index.html・背景・画像・音楽） |
| `src/worker.js` | 二人の画面をつなぐ Worker と部屋（Durable Object） |
| `wrangler.jsonc` | Cloudflare Workers の設定 |

二人がそれぞれ自分の端末で同じURLを開き、役を選んだあとに同じ「部屋の番号」を入れると、
文字送り・二人だけの辞典・最後の選択が、二人の画面でつながります。

## Cloudflare への公開（Workers）

1. Cloudflare ダッシュボード →「Workers & Pages」→「作成」→「Workers」→「リポジトリをインポート（Import a repository）」
2. GitHub の `nekomenoko/aitoha` を選ぶ
3. 設定はそのまま（Deploy command：`npx wrangler deploy`）で「デプロイ」

以後、`main` に変更が入るたびに自動で公開し直されます。

## 手元で動かす

```
npm install
npx wrangler dev
```
