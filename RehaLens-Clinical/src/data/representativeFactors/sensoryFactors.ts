export const sensoryFactors = [
  {
    id: "sensory-superficial",
    factor: "表在感覚低下",
    ability: "感覚入力",
    evidence: {
      A: ["表在感覚", "触覚検査", "疼痛覚", "温度覚", "Nottingham Sensory Assessment", "SIAS表在感覚項目", "Fugl-Meyer Sensory"],
      B: ["触れても分からない", "触覚反応低下", "左右の感覚差を訴える"],
      C: ["接地情報不足", "フィードバック低下", "視覚依存増加"]
    }
  },
  {
    id: "sensory-deep",
    factor: "深部感覚低下",
    ability: "感覚入力",
    evidence: {
      A: ["深部感覚", "位置覚", "関節位置覚", "運動覚検査", "Romberg", "Nottingham Sensory Assessment", "Fugl-Meyer Sensory"],
      B: ["足がどこにあるか分からない", "位置再現不良", "閉眼で悪化"],
      C: ["立位不安定", "荷重受け入れ不良", "下方注視増加"]
    }
  },
  {
    id: "sensory-plantar",
    factor: "足底感覚低下",
    ability: "感覚入力",
    evidence: {
      A: ["足底感覚", "足底識別", "触覚検査"],
      B: ["足底接地が分からない", "足底への反応低下"],
      C: ["足部接地不安定", "荷重位置ばらつき"]
    }
  },
  {
    id: "sensory-load",
    factor: "荷重感覚低下",
    ability: "感覚入力",
    evidence: {
      A: ["左右荷重量測定", "荷重比率評価", "荷重認識課題", "荷重再現課題", "足圧評価"],
      B: ["荷重していることが分からない", "左右荷重量を正しく認識できない"],
      C: ["麻痺側荷重不足", "非麻痺側偏重", "立位不安定"]
    }
  },
  {
    id: "sensory-vestibular-processing",
    factor: "前庭感覚処理低下",
    ability: "感覚入力",
    evidence: {
      A: ["前庭感覚処理", "Head Impulse Test", "Dizziness Handicap Inventory"],
      B: ["頭部運動でふらつく", "頭部回旋で症状増悪", "閉眼で動揺増大"],
      C: ["頭部運動回避", "視覚依存増加", "方向転換不安定"]
    }
  }
];
