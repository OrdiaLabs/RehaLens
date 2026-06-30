export const cognitiveFactors = [
  {
    id: "cognitive-working-memory",
    factor: "ワーキングメモリ低下",
    ability: "認知機能",
    evidence: {
      A: ["Digit Span Forward", "Digit Span Backward", "Serial 7s", "MoCA", "PASAT", "RBMT", "MMSE遅延再生"],
      B: ["指示内容を途中で忘れる", "複数指示を保持できない", "手順を覚えられない"],
      C: ["ADL手順忘れ", "服薬管理困難", "複数工程のADL困難"]
    }
  },
  {
    id: "cognitive-attention",
    factor: "注意機能低下",
    ability: "認知機能",
    evidence: {
      A: ["CAT", "SDMT", "TMT-A", "TMT-B", "MoCA", "PASAT", "CPT"],
      B: ["集中が続かない", "二重課題で低下", "聞き漏らす", "注意が逸れる"],
      C: ["周囲確認不足", "ブレーキ忘れ", "複数課題で能力低下"]
    }
  },
  {
    id: "cognitive-executive",
    factor: "遂行機能低下",
    ability: "認知機能",
    evidence: {
      A: ["TMT-A", "TMT-B", "FAB", "MoCA", "BADS", "WCST", "Tower of London"],
      B: ["段取りが組めない", "手順を修正できない", "エラーに気づかない"],
      C: ["ADL手順抜け", "装具着脱困難", "問題解決困難"]
    }
  },
  {
    id: "cognitive-self-monitoring",
    factor: "自己モニタリング低下",
    ability: "認知機能",
    evidence: {
      A: ["AQ", "自己評価と観察評価の乖離", "自己評価と他者評価の乖離"],
      B: ["ミスに気づかない", "自己評価が実際と一致しない", "フィードバックを活用できない"],
      C: ["同一エラー反復", "安全確認不足", "学習効率低下"]
    }
  },
  {
    id: "cognitive-illness-awareness",
    factor: "病識低下",
    ability: "認知機能",
    evidence: {
      A: ["AQ", "自己評価と観察評価の乖離", "自己評価と他者評価の乖離"],
      B: ["障害を否認する", "能力を過大評価する", "介助の必要性を理解できない"],
      C: ["無断歩行", "無断移乗", "安全行動不足"]
    }
  },
  {
    id: "cognitive-judgement",
    factor: "判断力低下",
    ability: "認知機能",
    evidence: {
      A: ["実生活課題評価", "リスク判断課題", "TMT-B", "FAB", "BADS", "WCST"],
      B: ["危険を判断できない", "状況に合わない判断を行う", "停止判断が遅い"],
      C: ["危険行動", "病棟ルール逸脱", "安全確認不足"]
    }
  },
  {
    id: "cognitive-inhibition",
    factor: "抑制機能低下",
    ability: "認知機能",
    evidence: {
      A: ["Stroop", "Go/No-Go", "FAB", "BADS", "WCST", "CPT"],
      B: ["待つことができない", "指示前に動き出す", "衝動的に立ち上がる"],
      C: ["危険行動反復", "病棟ルール逸脱", "介助拒否"]
    }
  }
];
