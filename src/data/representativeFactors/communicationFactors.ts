export const communicationFactors = [
  {
    id: "communication-aphasia",
    factor: "失語症",
    ability: "意思伝達",
    evidence: {
      A: ["SLTA", "WAB", "失語症検査"],
      B: ["言葉が出ない", "呼称困難", "復唱困難"],
      C: ["意思表示困難", "会話参加低下"]
    }
  },
  {
    id: "communication-dysarthria",
    factor: "構音障害",
    ability: "意思伝達",
    evidence: {
      A: ["構音評価", "発話明瞭度", "AMSD"],
      B: ["発音が不明瞭", "呂律が回らない"],
      C: ["聞き返しが多い", "意思伝達に時間を要する"]
    }
  },
  {
    id: "communication-apraxia",
    factor: "発語失行",
    ability: "意思伝達",
    evidence: {
      A: ["発語失行評価", "口腔顔面失行評価"],
      B: ["音の探索", "発話開始困難"],
      C: ["発語に努力を要する", "発話量低下"]
    }
  },
  {
    id: "communication-comprehension",
    factor: "言語理解低下",
    ability: "意思伝達",
    evidence: {
      A: ["SLTA理解課題", "WAB理解課題", "Token Test"],
      B: ["指示理解困難", "聞き返しが多い"],
      C: ["手順理解が不安定", "安全指示が入りにくい"]
    }
  },
  {
    id: "communication-expression",
    factor: "言語表出低下",
    ability: "意思伝達",
    evidence: {
      A: ["SLTA表出課題", "WAB表出課題", "呼称課題", "復唱課題"],
      B: ["言いたいことを言えない", "語想起困難"],
      C: ["希望表出が少ない", "ナースコール内容が伝わりにくい"]
    }
  }
];
