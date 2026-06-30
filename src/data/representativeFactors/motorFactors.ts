export const motorFactors = [
  {
    id: "motor-low-tone",
    factor: "筋緊張低下",
    ability: "筋緊張",
    evidence: {
      A: ["姿勢保持時の低緊張所見", "筋緊張低下", "低緊張", "hypotonia", "flaccid", "flaccidity", "弛緩性", "弛緩性麻痺", "floppy", "筋緊張が低い", "抵抗感が乏しい", "被動性が高い"],
      B: ["低緊張所見", "姿勢保持時の低緊張所見", "筋緊張低下"],
      C: ["低緊張", "弛緩性", "flaccid", "筋緊張低下"]
    }
  },
  {
    id: "motor-output-hip-extension",
    factor: "股関節伸展筋出力低下",
    ability: "筋出力",
    evidence: {
      A: ["MMT股関節伸展", "HHD股関節伸展", "股関節伸展MMT", "大殿筋"],
      B: ["終末立脚で股関節伸展不足", "股関節伸展不足", "立脚後期の伸展不足"],
      C: ["立ち上がり時の過剰な体幹前傾", "推進力低下", "歩幅短縮"]
    }
  },
  {
    id: "motor-output-knee-extension",
    factor: "膝伸展筋出力低下",
    ability: "筋出力",
    evidence: {
      A: ["MMT膝伸展", "HHD膝伸展", "大腿四頭筋"],
      B: ["膝折れ", "立脚で膝崩れ", "膝伸展保持困難"],
      C: ["手すり依存", "立ち上がり困難", "反張膝で代償"]
    }
  },
  {
    id: "motor-output-trunk",
    factor: "体幹筋出力低下",
    ability: "筋出力",
    evidence: {
      A: ["TIS", "FACT", "体幹筋力テスト"],
      B: ["座位不安定", "体幹保持困難", "骨盤後傾"],
      C: ["体幹動揺増大", "上肢支持依存", "ブリッジ困難"]
    }
  },
  {
    id: "motor-selective-movement",
    factor: "選択・分離運動低下",
    ability: "選択・分離運動",
    evidence: {
      A: ["Fugl-Meyer", "FMA", "BRS", "SIAS motor"],
      B: ["共同運動", "分離運動困難", "随意性低下"],
      C: ["代償動作増加", "動作速度低下", "動作のぎこちなさ"]
    }
  },
  {
    id: "motor-balance-control",
    factor: "姿勢制御・バランス低下",
    ability: "姿勢制御",
    evidence: {
      A: ["BBS", "FBS", "FACT", "TUG", "Functional Gait Assessment", "Functional Reach"],
      B: ["ふらつき", "立位保持不安定", "方向転換不安定"],
      C: ["転倒リスク増加", "見守り依存", "停止保持困難"]
    }
  }
];
