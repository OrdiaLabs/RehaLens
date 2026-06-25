export const emotionFactors = [
  {
    id: "emotion-motivation",
    factor: "意欲低下",
    ability: "情動・行動",
    evidence: {
      A: ["意欲低下", "Vitality Index", "Apathy Evaluation Scale", "Starkstein Apathy Scale", "Neuropsychiatric Inventory"],
      B: ["自発的に動き出さない", "行動開始困難", "自発性低下", "促し依存", "やる気が出ない"],
      C: ["活動量低下", "リハビリ参加量低下", "自主練習困難"]
    }
  },
  {
    id: "emotion-regulation",
    factor: "情動調節低下",
    ability: "情動・行動",
    evidence: {
      A: ["HADS", "GAD-7", "GDS", "PHQ-9", "Emotional Lability Questionnaire"],
      B: ["感情の揺れ", "焦りが強い", "怒りやすい"],
      C: ["練習中断", "対人交流低下", "活動回避"]
    }
  },
  {
    id: "emotion-anxiety-fear",
    factor: "不安・恐怖",
    ability: "情動・行動",
    evidence: {
      A: ["不安・恐怖", "HADS", "GAD-7", "Falls Efficacy Scale", "ABC Scale"],
      B: ["不安を訴える", "心配が強い", "活動を避ける", "怖い"],
      C: ["歩行開始困難", "立位練習回避", "活動参加制限"]
    }
  },
  {
    id: "emotion-depression",
    factor: "抑うつ傾向",
    ability: "情動・行動",
    evidence: {
      A: ["抑うつ傾向", "GDS", "PHQ-9", "HADS"],
      B: ["気分が落ち込む", "表情変化が乏しい", "悲観的な発言が多い"],
      C: ["活動量低下", "参加の受動化", "離床時間短縮"]
    }
  },
  {
    id: "emotion-fear-falling",
    factor: "転倒恐怖",
    ability: "情動・行動",
    evidence: {
      A: ["転倒恐怖", "Falls Efficacy Scale", "FES-I", "ABC Scale"],
      B: ["怖くて立てない", "転倒が怖い", "歩くのが怖い"],
      C: ["歩行回避", "荷重回避", "活動量低下"]
    }
  },
  {
    id: "emotion-self-efficacy",
    factor: "自己効力感低下",
    ability: "情動・行動",
    evidence: {
      A: ["自己効力感", "ABC Scale", "General Self-Efficacy Scale", "Stroke Self-Efficacy Questionnaire"],
      B: ["自信がない", "できる気がしない", "自分には無理"],
      C: ["活動回避", "練習参加低下", "新規課題への参加低下"]
    }
  }
];
