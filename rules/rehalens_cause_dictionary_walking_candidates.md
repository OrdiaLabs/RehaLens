# RehaLens P2 歩行・病棟移動 因果辞書候補

作成日: 2026-06-01

## 対象範囲

- 初回対象: 歩行、病棟内移動、車椅子自走、杖・装具歩行、病棟内の安全移動
- 今後拡張: 排泄、更衣、入浴、調理、復職、運転、買い物

## 再利用元資産

### rules/walking_roadmap_rules.json

- 6分類: motor / sensory / perception / cognitive / emotion / system の基礎分類として再利用可能
- minimum_battery / optional_battery: 根拠評価と追加評価候補として再利用可能
- diagonal_interactions: 複合因子の優先理由として再利用可能
- roadmap_axes: 活動ノードの移動範囲、移動形態、介助量の整理に再利用可能

### rules/evaluation_tables.json

- BBS: バランス低下、歩行安全性、転倒リスクの根拠評価として再利用可能
- FAC: 歩行介助量と活動レベルの根拠評価として再利用可能
- BrunnstromStage: 麻痺側支持性、分離運動低下の根拠評価として再利用可能
- MMSE: 認知・学習・安全管理の根拠評価として一部再利用可能

### crossimpact_adl_transition_draft_2026-05-26.md

- T01-T06: 歩行・病棟移動の活動遷移として再利用可能
- D01-D12: 依存課題ノードとして再利用可能
- CI-01-CI-25: 因子、影響する活動、追加評価、優先理由の候補として再利用可能

### app.js

- buildFactorAnalysis: 6分類ごとの阻害因子抽出ロジックとして再利用可能
- barrierActionTemplates: ボトルネック名、根拠、追加評価、臨床仮説として再利用可能
- dependentTaskDefinitions: 活動ノードの下位課題として再利用可能
- transitionDependentTasks: ロードマップ遷移と依存課題の接続として再利用可能
- transitionSuccessDefinitions: 活動達成条件と進級判断の表現として一部再利用可能

## 辞書候補

| 候補 | category | participation候補 | activity候補 | body_function候補 | evidence候補 | source |
|---|---|---|---|---|---|---|
| 麻痺側支持性低下 | motor | 自宅内移動、家族との外出 | 病棟内歩行、方向転換、杖・装具歩行 | 麻痺側支持性低下 | BRS、SIAS motor、BBS、10m歩行、歩容観察 | CI-06、D06、D07、D09 |
| 分離運動低下 | motor | 屋外移動、活動範囲拡大 | 装具なし歩行、杖条件変更 | 分離運動困難、足尖クリアランス低下 | BRS、SIAS、歩容観察、疲労後歩行 | CI-07、T05、T06 |
| 立位バランス不安定 | motor | 自宅退院、屋内自立 | 起立、立位保持、方向転換 | 動的バランス低下 | BBS、TUG、FACT、Functional Reach | walking_roadmap_rules、evaluation_tables |
| 病棟内空間認識・危険回避低下 | perception | 病棟内自立、退院後の安全移動 | 車椅子自走、病棟内歩行 | 左側探索不足、接触回避低下 | BIT、CBS、接触回数、病棟内観察 | CI-01、CI-14、D04 |
| Pusher / 垂直認知障害 | perception | 移動範囲拡大 | 座位、移乗、起立、歩行開始 | 垂直認知低下、身体軸不安定 | SCP、verticality評価、TIS、座位・立位観察 | CI-04、diagonal_interactions |
| 感覚入力低下 | sensory | 屋内外歩行の安定 | 荷重、方向転換、杖・装具条件変更 | 足底感覚・深部感覚低下 | 深部感覚、足底感覚、Romberg、TUG | CI-08、CI-23、CI-25 |
| 注意・停止判断低下 | cognitive | 病棟内自立、家族の安心 | 危険時停止、方向転換、ルート移動 | 注意障害、危険予測低下 | TMT、dual task TUG、接触回数、声かけ回数 | CI-09、CI-10、CI-12 |
| 手順記憶・遂行機能低下 | cognitive | 安全な自宅生活 | 杖・装具管理、ナースコール、病棟ルール | 手順記憶低下、遂行機能低下 | FAB、TMT、MMSE、装具着脱観察 | CI-11、CI-19、CI-24 |
| 転倒恐怖・自己効力感低下 | emotion | 外出再開、活動参加 | 杖なし歩行、荷重練習、病棟活動量 | 転倒恐怖、自己効力感低下 | FES-I、活動量、歩行観察、本人聞き取り | CI-17、CI-21 |
| 疼痛・疲労・耐久性低下 | system | 生活内移動、外出 | トイレ・食堂往復、日中反復歩行 | 疼痛、疲労、心肺耐久性低下 | 6分間歩行、10m歩行、疼痛NRS、疲労後歩行 | CI-09、CI-20 |
| 杖・装具管理不安定 | system | 自宅退院、屋内自立 | 杖・装具歩行、着座前後の管理 | 環境・用具管理低下 | 装具適合、装具着脱、FIM移乗、着座観察 | CI-18、CI-24 |
| 家族介助困難・環境要因 | system | 自宅退院、家族との外出 | 屋内外移動、段差、生活導線 | 家族支援量・住環境制約 | 家族聞き取り、住環境評価、介助量確認 | walking_roadmap_rules、背景情報 |

## 統合方針

- 因果チェーンは participation → activity → body_function → evidence の4層に整理する。
- 表示上の原因は最大3件に絞るが、辞書内には複数候補を保持する。
- priority_score は impact_score × intervention_score とする。
- 家族介助困難や環境要因は重要課題として保持する。ただし直接的なリハ介入で変化しにくい場合は intervention_score を低めにする。
