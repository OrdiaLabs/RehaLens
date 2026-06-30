export const systemFactors = [
  {
    id: "system-endurance",
    factor: "全身持久力低下",
    ability: "全身機能",
    evidence: {
      A: ["6MWT", "CPX"],
      B: ["長く歩けない", "すぐ疲れる", "休憩を要する"],
      C: ["歩行距離短縮", "病棟内移動範囲縮小", "ADL耐久性低下"]
    }
  },
  {
    id: "system-fatigue",
    factor: "易疲労性",
    ability: "全身機能",
    evidence: {
      A: ["Borg Scale", "FSS"],
      B: ["疲れやすい", "少し動くと疲れる", "練習を中断する"],
      C: ["練習量低下", "活動量低下", "休憩依存"]
    }
  },
  {
    id: "system-respiratory",
    factor: "呼吸機能低下",
    ability: "全身機能",
    evidence: {
      A: ["SpO₂", "呼吸数", "mMRC", "胸郭拡張差", "MIP", "MEP", "VC", "FVC", "FEV1", "CPX"],
      B: ["努力呼吸", "活動中のSpO₂低下", "息切れする", "呼吸苦により活動を中断する"],
      C: ["歩行距離短縮", "ADL持続困難", "運動耐容能低下"]
    }
  },
  {
    id: "system-circulatory",
    factor: "循環機能低下",
    ability: "全身機能",
    evidence: {
      A: ["血圧", "心拍数", "起立性低血圧評価", "Schellong Test", "BNP", "EF", "心エコー", "心電図", "RPP", "CPX"],
      B: ["起立時の血圧低下", "頻脈", "徐脈", "運動時の異常な心拍上昇", "動悸がする"],
      C: ["起立保持困難", "歩行距離短縮", "活動範囲縮小"]
    }
  },
  {
    id: "system-pain",
    factor: "疼痛関連全身反応",
    ability: "全身機能",
    evidence: {
      A: ["NRS", "VAS"],
      B: ["動作時痛", "荷重時痛", "痛みを訴える"],
      C: ["荷重回避", "活動量低下", "歩行距離短縮"]
    }
  }
];
