import { activityAbilityLinks } from "./activityAbilityLinks";
import { activityFactorLinks } from "./activityFactorLinks";

export const factorNetwork = {
  activityAbilityLinks,
  activityFactorLinks,
  evidencePolicy: {
    A: "評価結果または検査名と値が一致",
    B: "観察所見が一致",
    C: "活動制限または本人・家族の訴えが一致",
    none: "根拠未入力"
  },
  statusPolicy: {
    "採用": "A根拠あり、またはBとCがそろう",
    "弱採用": "BまたはCの根拠がある",
    "追加確認": "活動構成要素と必要能力から候補化したが直接根拠が未入力",
    "除外": "代表因子辞書または活動リンクに存在しない"
  }
};
