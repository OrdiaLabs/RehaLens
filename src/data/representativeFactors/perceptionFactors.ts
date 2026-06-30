export const perceptionFactors = [
  {
    id: "perception-body-ownership",
    factor: "身体所有感低下",
    ability: "知覚統合",
    evidence: {
      A: ["身体所有感"],
      B: ["患側肢への無関心", "自分の手じゃない", "患側身体への帰属感低下"],
      C: ["患側上肢不使用", "患側下肢荷重回避", "麻痺側参加低下"]
    }
  },
  {
    id: "perception-body-position",
    factor: "身体位置認識低下",
    ability: "知覚統合",
    evidence: {
      A: ["身体位置認識", "肢位再現課題", "姿勢再現課題", "SPV", "SVV"],
      B: ["身体の傾きを認識できない", "正中位を誤認する", "身体位置の自己評価と実際が一致しない"],
      C: ["正中位保持困難", "視覚依存増加", "身体位置確認行動増加"]
    }
  },
  {
    id: "perception-pusher",
    factor: "Pusher傾向",
    ability: "知覚統合",
    evidence: {
      A: ["Pusher傾向", "SCP", "Burke Lateropulsion Scale", "SPV"],
      B: ["非麻痺側で押す", "正中位修正に抵抗する", "身体垂直認識障害"],
      C: ["麻痺側荷重拒否", "歩行時の著明な偏位", "姿勢修正学習困難"]
    }
  },
  {
    id: "perception-spatial",
    factor: "空間認識低下",
    ability: "知覚統合",
    evidence: {
      A: ["空間認識", "図形構成課題", "立方体模写", "Clock Drawing", "VPTA", "Rey-Osterrieth"],
      B: ["距離感の誤認", "方向認識不良", "位置関係の誤認"],
      C: ["障害物接触", "歩行経路誤り", "車椅子操作不良"]
    }
  },
  {
    id: "perception-visual-processing",
    factor: "視覚情報処理低下",
    ability: "知覚統合",
    evidence: {
      A: ["視覚情報処理", "VPTA", "Rey Complex Figure", "Visual Scanning Test", "Cancellation Test"],
      B: ["視覚探索が不十分", "見た情報を解釈できない", "物品を見つけられない"],
      C: ["探索時間延長", "物品配置誤認", "環境把握困難"]
    }
  },
  {
    id: "perception-usn",
    factor: "半側空間無視",
    ability: "知覚統合",
    evidence: {
      A: ["線分抹消", "線分二等分", "星印抹消"],
      B: ["左側を見落とす", "半側を無視", "左側への探索不足"],
      C: ["左側障害物接触", "左側更衣不良", "食事で左側食べ残し"]
    }
  }
];
