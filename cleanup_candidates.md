# RehaLens cleanup candidates

作成日: 2026-06-24

## 使用状況の確認

### A. 現在アプリ本体で使用中のファイル

| ファイル | 用途 | 参照元 | 判断 |
|---|---|---|---|
| `index.html` | アプリ画面本体 | Electron `main.js` が読み込み | 保持 |
| `styles.css` | メインCSS | `index.html` | 保持 |
| `app.js` | メインJS、ICF生成、患者ID管理、JSON保存/読込、入退院アウトカム、caseProfile生成 | `index.html` | 保持 |
| `main.js` | Electron起動 | `package.json` | 保持 |
| `preload.js` | Electron preload | `main.js` | 保持 |
| `src/data/factorEngine.js` | ICF生成、活動制限、心身機能・構造カード用ランタイム | `index.html` | 保持 |
| `src/data/assessmentInputMaster.js` | 必須評価・評価バッテリー入力マスター | `index.html` / `app.js` | 保持 |
| `assets/rehalens-logo-transparent.png` | 現在UIのロゴ | `index.html` | 保持 |
| `assets/rehalens-logo.png` | ロゴ fallback | `app.js` | 保持 |
| `package.json` / `package-lock.json` | Electron起動・ビルド設定 | npm / Electron | 保持 |
| `README.md` / `CHANGELOG.md` / `CHECKLIST.md` | ドキュメント | 開発・配布 | 保持 |

### G. 削除してはいけないファイル

`index.html`, `app.js`, `styles.css`, `main.js`, `preload.js`, `assets/`, `src/data/factorEngine.js`, `src/data/assessmentInputMaster.js`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `CHECKLIST.md` は削除不可。

## 削除候補

| ファイル | 分類 | 理由 | 参照有無 | 判断 |
|---|---|---|---|---|
| `RehaLens*/` 旧版フォルダ 42件 | C. 古いバックアップ / D. 重複 | 現在の `index.html` / `app.js` から参照されない過去版一式。大量の重複ファイルを含む | なし | 削除可 |
| `RehaLens*.zip` 旧ZIP 44件 | C. 古いバックアップ / E. 一時配布物 | 過去版・作業途中・配布用アーカイブ。アプリ実行には不要 | なし | 削除可 |
| `RehaLens_mmt_bottleneck_links_20260612/` と `.zip` | 不要になったボトルネック関連 | RehaLens側のボトルネック機能移管により不要。本体から参照なし | なし | 削除可 |
| `RehaLens_step4_inline_card_ui_20260609/` と `.zip` | 不要になったボトルネックUI旧版 | Step4/ボトルネックUIの旧版。現在の画面から削除済み | なし | 削除可 |
| `RehaLens_RehaScope_step4_20260605/` と `.zip` | RehaScope/Step4旧連携案 | 現在のcaseProfile連携に置換済み。アプリ本体から参照なし | なし | 削除可 |
| `dist/` | E. ビルド生成物 | 再ビルド可能な出力。起動時には不要 | なし | 削除可 |
| `.build/` | E. ビルド一時ファイル | 再生成可能 | なし | 削除可 |
| `.electron-cache/` | E. Electronキャッシュ | 再生成可能 | なし | 削除可 |
| `.electron-builder-cache/` | E. builderキャッシュ | 再生成可能 | なし | 削除可 |
| `.npm-cache/` | E. npmキャッシュ/ログ | 再生成可能。debugログを含む | なし | 削除可 |
| `.DS_Store`, `src/.DS_Store`, `dist/.DS_Store` など | E. OS一時ファイル | macOSメタデータ。アプリ機能に不要 | なし | 削除可 |

## 保留

| ファイル | 分類 | 理由 | 参照有無 | 判断 |
|---|---|---|---|---|
| `node_modules/` | 依存関係 | 約234MBで最大容量だが、Electron起動・ビルドに必要。削除すると `npm install` まで起動できない可能性がある | あり | 保留 |
| `rules/rehalens_cause_dictionary_walking_v1.json` | 辞書 | 現在は `app.js` 内の埋め込み辞書を使うが、将来の外部辞書復帰や検証に使える可能性あり | 直接参照なし | 保留 |
| `rules/rehalens_cause_dictionary_walking_candidates.md` | 辞書メモ | 現在直接参照なし。ただし辞書検証資料として残す価値あり | 直接参照なし | 保留 |
| `src/data/*.ts` | データソース | `factorEngine.js` に展開済みの元データ。ビルド/検証元として残す | 間接的 | 保留 |

## 実施方針

1. 削除可の候補を `backup_cleanup/` に退避する。
2. 構文チェックと参照チェックを行う。
3. 問題がなければ `backup_cleanup/` を完全削除する。
4. 判断が曖昧な `node_modules/`, `rules/`, `src/data/*.ts` は削除しない。

## 実施結果

実施日: 2026-06-24

| 項目 | 結果 |
|---|---|
| 旧版 `RehaLens*/` フォルダ | `backup_cleanup/` へ退避後、動作前チェックに問題がなかったため完全削除 |
| 旧版 `RehaLens*.zip` | `backup_cleanup/` へ退避後、動作前チェックに問題がなかったため完全削除 |
| `dist/`, `.build/`, `.electron-cache/`, `.electron-builder-cache/`, `.npm-cache/` | 再生成可能なビルド/キャッシュとして完全削除 |
| `.DS_Store` | 完全削除。最終確認で0件 |
| `node_modules/` | Electron起動・ビルドに必要なため保持 |
| `rules/` | 将来の辞書検証用として保持 |
| `src/data/*.ts` | 元データとして保持 |

## 最終確認

| 確認項目 | 結果 |
|---|---|
| `app.js` 構文チェック | OK |
| `main.js` 構文チェック | OK |
| `preload.js` 構文チェック | OK |
| 必須ファイル存在確認 | OK |
| 旧版フォルダ/旧ZIPの残存 | なし |
| `.DS_Store` 残存 | 0件 |
| ボトルネック関連表示文言の残存 | なし |

最終的なルート構成は、アプリ本体・依存関係・必要データ・ドキュメント中心に整理済み。
