# @microgram/ui

管理画面向けの React デザインシステム。npm に `@microgram/ui` として公開する。

## 構成

- `src/<component>/` に部品本体 (`*.tsx`) とストーリー (`*.stories.tsx`)。公開するものは `src/index.ts` から export する
- 振る舞いとアクセシビリティは Base UI (`@base-ui/react`) に任せ、ここでは見た目だけを持つ。Base UI は利用側に露出させない
- スタイルは Tailwind v4 をライブラリ内部だけで使う。クラスは必ず `ui:` prefix を付ける (利用側の CSS と衝突させない)
- デザイントークンは `src/styles.css` の `@theme`。出力では `--ui-*` の CSS 変数になる

## コマンド

Node は `.nvmrc` (24 系)、pnpm は `packageManager` の版を使う。

- `pnpm lint` / `pnpm typecheck` / `pnpm build` / `pnpm check:package` (publint・attw・"use client" の残存)
- `pnpm test`: 全ストーリーを Chromium で描画し、play 関数と a11y (axe) 違反を検査する。新しい部品にはストーリーを必ず付ける
- `pnpm storybook`: ローカルの Storybook

## 変更とリリース

- main は ruleset で保護。PR (squash) でだけ入る
- 利用側に影響する変更は `pnpm changeset` で changeset を足す。main に入ると Version PR ができ、それをマージすると npm に公開される
- 公開は `.github/workflows/release.yaml` (GitHub-hosted 固定・trusted publishing)。NPM_TOKEN は使わない
- CI の `check` は `vars.ARC_ENABLED == 'true'` のとき homelab の ARC (`arc-ui-ci`、非特権・Docker も sudo も無い) で走る。fork の PR と Chromium を使う `test` は常に GitHub-hosted
- GitHub Actions は commit SHA で固定する (リポジトリ設定で必須)
