const declineOptions = ["未評価", "正常", "軽度低下", "中等度低下", "重度低下"];
const sensoryOptions = ["未評価", "正常", "軽度低下", "中等度低下", "重度低下", "脱失"];
const symptomOptions = ["未評価", "なし", "軽度", "中等度", "重度"];
const strongSymptomOptions = ["未評価", "なし", "軽度", "中等度", "強い"];
const presenceOptions = ["未評価", "なし", "軽度", "中等度", "重度"];
const mmtOptions = ["未評価", "0", "1", "2", "3", "4", "5"];
const masOptions = ["未評価", "0", "1", "1+", "2", "3", "4"];
const siasOptions = ["未評価", "正常", "軽度低下", "中等度低下", "重度低下"];
const interpretationOptions = ["未評価", "実施なし", "正常または問題なし", "低下または異常あり"];
const fimOptions = ["未評価", "1", "2", "3", "4", "5", "6", "7"];

const declineSeverityMap = {
  "未評価": "unknown",
  "正常": "none",
  "軽度低下": "mild",
  "中等度低下": "moderate",
  "重度低下": "severe"
};

const sensorySeverityMap = {
  ...declineSeverityMap,
  "脱失": "severe"
};

const symptomSeverityMap = {
  "未評価": "unknown",
  "なし": "none",
  "軽度": "mild",
  "中等度": "moderate",
  "重度": "severe"
};

const strongSymptomSeverityMap = {
  "未評価": "unknown",
  "なし": "none",
  "軽度": "mild",
  "中等度": "moderate",
  "強い": "severe",
  "強度": "severe"
};

const mmtSeverityMap = {
  "未評価": "unknown",
  "0": "severe",
  "1": "severe",
  "2": "moderate",
  "3": "moderate",
  "4": "mild",
  "5": "none"
};

const masSeverityMap = {
  "未評価": "unknown",
  "0": "none",
  "1": "mild",
  "1+": "mild",
  "2": "moderate",
  "3": "severe",
  "4": "severe"
};

const interpretationSeverityMap = {
  "未評価": "unknown",
  "実施なし": "unknown",
  "正常または問題なし": "none",
  "低下または異常あり": "mild"
};

const fimSeverityMap = {
  "未評価": "unknown",
  "1": "severe",
  "2": "severe",
  "3": "moderate",
  "4": "moderate",
  "5": "mild",
  "6": "none",
  "7": "none"
};

function representativeInput({id, category, label, inputType="select", options, severityMap, mapsToFactors, evidenceTerms, normalValues, unknownValues=["未評価"], positiveValues, note}) {
  return {
    id,
    category,
    label,
    inputType,
    options,
    mapsToFactors,
    evidenceTerms,
    severityMap,
    normalValues,
    unknownValues,
    positiveValues,
    requiredLevel: "core",
    completionWeight: 1,
    inputRole: "representative",
    note
  };
}

function levelAInput({id, category, label, mapsToFactors, evidenceTerms=[label], inputType="select", options=interpretationOptions, severityMap=interpretationSeverityMap, normalValues=["正常または問題なし"], unknownValues=["未評価", "実施なし"], positiveValues=["低下または異常あり"], requiredLevel="optional", completionWeight=1, note}) {
  return {
    id,
    category,
    label,
    inputType,
    options,
    mapsToFactors,
    evidenceTerms,
    severityMap,
    normalValues,
    unknownValues,
    positiveValues,
    requiredLevel,
    completionWeight,
    inputRole: "levelA",
    note
  };
}

function basicInput(id, label, inputType, options=[]) {
  return {
    id,
    category: "基本情報",
    label,
    inputType,
    options,
    mapsToFactors: [],
    evidenceTerms: [label],
    severityMap: {"未入力": "unknown", "入力あり": "none"},
    normalValues: [],
    unknownValues: ["未入力"],
    positiveValues: [],
    requiredLevel: "core",
    completionWeight: 1,
    inputRole: "context",
    note: "症例背景として保持し、単独で心身機能・身体構造の問題点に接続しない"
  };
}

function fimInput(id, label) {
  return {
    id,
    category: "FIM項目別",
    label,
    inputType: "select",
    options: fimOptions,
    mapsToFactors: [],
    evidenceTerms: [`FIM ${label}`, label],
    severityMap: fimSeverityMap,
    normalValues: ["6", "7"],
    unknownValues: ["未評価"],
    positiveValues: ["1", "2", "3", "4", "5"],
    requiredLevel: "core",
    completionWeight: 1,
    inputRole: "activityOutcome",
    note: "FIM低下は活動制限として扱い、単独で認知・知覚・コミュニケーション因子の直接根拠にしない"
  };
}

const Basic = [
  basicInput("basic_age", "年齢", "number"),
  basicInput("basic_sex", "性別", "select", ["未入力", "男性", "女性", "その他"]),
  basicInput("basic_diagnosis", "疾患名", "text"),
  basicInput("basic_lesion", "病巣部位", "text"),
  basicInput("basic_days_after_onset", "発症からの日数", "number"),
  basicInput("basic_goal", "本人希望・生活目標", "text")
];

const FIM = [
  ["fim_eating", "食事"],
  ["fim_grooming", "整容"],
  ["fim_bathing", "清拭"],
  ["fim_dressing_upper", "更衣上半身"],
  ["fim_dressing_lower", "更衣下半身"],
  ["fim_toileting", "トイレ動作"],
  ["fim_bladder", "排尿管理"],
  ["fim_bowel", "排便管理"],
  ["fim_transfer_bed", "ベッド・椅子・車椅子移乗"],
  ["fim_transfer_toilet", "トイレ移乗"],
  ["fim_transfer_tub", "浴槽・シャワー移乗"],
  ["fim_walk_wheelchair", "歩行／車椅子"],
  ["fim_stairs", "階段"],
  ["fim_comprehension", "理解"],
  ["fim_expression", "表出"],
  ["fim_social_interaction", "社会的交流"],
  ["fim_problem_solving", "問題解決"],
  ["fim_memory", "記憶"]
].map(([id, label]) => fimInput(id, label));

const Motor = [
  representativeInput({
    id: "motor_low_tone",
    category: "Motor",
    label: "筋緊張低下",
    options: symptomOptions,
    severityMap: symptomSeverityMap,
    mapsToFactors: ["筋緊張低下"],
    evidenceTerms: ["姿勢保持時の低緊張所見", "筋緊張低下", "低緊張", "hypotonia", "flaccid", "flaccidity", "弛緩性", "弛緩性麻痺", "floppy", "筋緊張が低い", "抵抗感が乏しい", "被動性が高い"],
    normalValues: ["なし"],
    positiveValues: ["軽度", "中等度", "重度"],
    note: "なし・未評価では筋緊張低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_high_tone",
    category: "Motor",
    label: "筋緊張亢進",
    options: masOptions,
    severityMap: masSeverityMap,
    mapsToFactors: ["筋緊張亢進"],
    evidenceTerms: ["MAS", "Modified Ashworth Scale", "Ashworth", "Tardieu Scale", "Tardieu", "MTS", "クローヌス", "clonus", "痙縮", "spasticity", "筋緊張亢進", "伸張反射亢進", "腱反射亢進", "抵抗感あり", "clasp knife", "折りたたみ現象", "足関節MAS", "肘関節MAS", "膝関節MAS", "手関節MAS"],
    normalValues: ["0"],
    unknownValues: ["未評価"],
    positiveValues: ["1", "1+", "2", "3", "4"],
    note: "MAS0では筋緊張亢進をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_hip_extension_output",
    category: "Motor",
    label: "股関節伸展筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["下肢筋筋力低下"],
    evidenceTerms: ["MMT股関節伸展", "HHD股関節伸展", "股関節伸展MMT", "大殿筋"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では股関節伸展筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_knee_extension_output",
    category: "Motor",
    label: "膝伸展筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["下肢筋筋力低下"],
    evidenceTerms: ["MMT膝伸展", "HHD膝伸展", "大腿四頭筋"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では膝伸展筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_shoulder_flexion_output",
    category: "Motor",
    label: "肩関節屈曲筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT肩関節屈曲", "HHD肩関節屈曲"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では肩関節屈曲筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_shoulder_abduction_output",
    category: "Motor",
    label: "肩関節外転筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT肩関節外転", "HHD肩関節外転"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では肩関節外転筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_elbow_flexion_output",
    category: "Motor",
    label: "肘関節屈曲筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT肘関節屈曲", "HHD肘関節屈曲"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では肘関節屈曲筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_elbow_extension_output",
    category: "Motor",
    label: "肘関節伸展筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT肘関節伸展", "HHD肘関節伸展"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では肘関節伸展筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_wrist_extension_output",
    category: "Motor",
    label: "手関節背屈筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT手関節背屈", "HHD手関節背屈"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では手関節背屈筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_finger_extension_output",
    category: "Motor",
    label: "手指伸展筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT手指伸展"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では手指伸展筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_grip_output",
    category: "Motor",
    label: "手指把持筋出力",
    options: mmtOptions,
    severityMap: mmtSeverityMap,
    mapsToFactors: ["上肢筋筋力低下"],
    evidenceTerms: ["MMT手指屈曲", "握力", "Pinch力"],
    normalValues: ["5"],
    positiveValues: ["0", "1", "2", "3", "4"],
    note: "MMT5相当では手指把持筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_trunk_output",
    category: "Motor",
    label: "体幹筋出力",
    options: declineOptions,
    severityMap: declineSeverityMap,
    mapsToFactors: ["体幹筋筋力低下"],
    evidenceTerms: ["TIS", "FACT", "体幹筋力テスト"],
    normalValues: ["正常"],
    positiveValues: ["軽度低下", "中等度低下", "重度低下"],
    note: "正常・未評価では体幹筋出力低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_selective_movement",
    category: "Motor",
    label: "選択・分離運動低下",
    options: declineOptions,
    severityMap: declineSeverityMap,
    mapsToFactors: ["選択・分離運動低下"],
    evidenceTerms: ["Fugl-Meyer", "FMA", "BRS", "SIAS motor"],
    normalValues: ["正常"],
    positiveValues: ["軽度低下", "中等度低下", "重度低下"],
    note: "正常・未評価では選択・分離運動低下をICF問題点として採用しない"
  }),
  representativeInput({
    id: "motor_movement_initiation",
    category: "Motor",
    label: "運動開始困難",
    inputType: "textWithInterpretation",
    options: ["未入力", "なし", "軽度", "中等度", "重度"],
    severityMap: symptomSeverityMap,
    mapsToFactors: ["運動開始困難"],
    evidenceTerms: ["運動開始困難", "開始遅延", "freezing", "hesitation", "一歩目が出にくい", "一歩目が出ない", "動作開始に時間がかかる"],
    normalValues: ["なし"],
    unknownValues: ["未入力"],
    positiveValues: ["軽度", "中等度", "重度"],
    note: "開始遅延、freezing、hesitation、一歩目が出にくい、動作開始に時間がかかる等を詳細欄に記録する"
  }),
  representativeInput({
    id: "motor_ten_meter_walk",
    category: "Motor",
    label: "10m歩行",
    inputType: "numberWithInterpretation",
    options: ["未入力", "正常", "軽度低下", "中等度低下", "重度低下"],
    severityMap: {"未入力": "unknown", "正常": "none", "軽度低下": "mild", "中等度低下": "moderate", "重度低下": "severe"},
    mapsToFactors: ["運動速度低下"],
    evidenceTerms: ["10m歩行", "10m歩行速度低下"],
    normalValues: ["正常"],
    unknownValues: ["未入力"],
    positiveValues: ["軽度低下", "中等度低下", "重度低下"],
    note: "数値は記録用。ICFカード生成は評価者が選択した低下段階を優先する"
  }),
  representativeInput({
    id: "motor_a_tug",
    category: "Motor",
    label: "TUG",
    inputType: "numberWithInterpretation",
    options: ["未入力", "正常", "軽度低下", "中等度低下", "重度低下"],
    severityMap: {"未入力": "unknown", "正常": "none", "軽度低下": "mild", "中等度低下": "moderate", "重度低下": "severe"},
    mapsToFactors: ["運動速度低下"],
    evidenceTerms: ["TUG", "TUG遅延"],
    normalValues: ["正常"],
    unknownValues: ["未入力"],
    positiveValues: ["軽度低下", "中等度低下", "重度低下"],
    note: "数値は記録用。RehaLens側では段階選択から運動速度低下へ反映する"
  }),
  levelAInput({id: "motor_a_sara", category: "Motor", label: "SARA", mapsToFactors: ["協調性低下"], inputType: "numberWithInterpretation", options: ["未入力", "正常", "軽度失調", "中等度失調", "重度失調"], severityMap: {"未入力": "unknown", "正常": "none", "軽度失調": "mild", "中等度失調": "moderate", "重度失調": "severe"}, normalValues: ["正常"], unknownValues: ["未入力"], positiveValues: ["軽度失調", "中等度失調", "重度失調"], requiredLevel: "conditional", note: "小脳・失調・運動失調・協調性低下が疑われる場合に入力し、協調性低下の根拠として扱う"}),
  levelAInput({id: "motor_a_tardieu_scale", category: "Motor", label: "Tardieu Scale", mapsToFactors: ["筋緊張亢進"], inputType: "numberWithInterpretation", options: ["未入力", "正常", "軽度亢進", "中等度亢進", "重度亢進"], severityMap: {"未入力": "unknown", "正常": "none", "軽度亢進": "mild", "中等度亢進": "moderate", "重度亢進": "severe"}, normalValues: ["正常"], unknownValues: ["未入力"], positiveValues: ["軽度亢進", "中等度亢進", "重度亢進"], requiredLevel: "conditional", note: "筋緊張亢進の補助評価として扱い、筋緊張低下の根拠には使用しない"}),
  levelAInput({id: "motor_a_mmt_hip_extension", category: "Motor", label: "MMT股関節伸展", mapsToFactors: ["下肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_hip_extension_mmt", category: "Motor", label: "股関節伸展MMT", mapsToFactors: ["下肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_mmt_knee_extension", category: "Motor", label: "MMT膝伸展", mapsToFactors: ["下肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_mmt_shoulder_flexion", category: "Motor", label: "MMT肩関節屈曲", mapsToFactors: ["上肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_mmt_shoulder_abduction", category: "Motor", label: "MMT肩関節外転", mapsToFactors: ["上肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_mmt_elbow_extension", category: "Motor", label: "MMT肘関節伸展", mapsToFactors: ["上肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_mmt_wrist_extension", category: "Motor", label: "MMT手関節背屈", mapsToFactors: ["上肢筋筋力低下"], options: mmtOptions, severityMap: mmtSeverityMap, normalValues: ["5"], unknownValues: ["未評価"], positiveValues: ["0", "1", "2", "3", "4"]}),
  levelAInput({id: "motor_a_fact", category: "Motor", label: "FACT", mapsToFactors: ["体幹筋筋力低下"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "motor_a_sias_knee_mouth", category: "Motor", label: "SIAS Knee-Mouth Test", mapsToFactors: ["上肢筋筋力低下", "選択・分離運動低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "SIAS Motorの低下は個別カード化せず、上肢筋筋力低下または選択・分離運動低下の根拠として扱う"}),
  levelAInput({id: "motor_a_sias_finger_function", category: "Motor", label: "SIAS Finger Function Test", mapsToFactors: ["上肢筋筋力低下", "選択・分離運動低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_hip_flexion", category: "Motor", label: "SIAS Hip Flexion Test", mapsToFactors: ["下肢筋筋力低下", "選択・分離運動低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_knee_extension", category: "Motor", label: "SIAS Knee Extension Test", mapsToFactors: ["下肢筋筋力低下", "選択・分離運動低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_foot_pat", category: "Motor", label: "SIAS Foot Pat Test", mapsToFactors: ["下肢筋筋力低下", "選択・分離運動低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_upper_tone", category: "Motor", label: "SIAS 上肢筋緊張", mapsToFactors: ["筋緊張低下", "筋緊張亢進"], options: ["未評価", "正常", "低下", "亢進"], severityMap: {"未評価": "unknown", "正常": "none", "低下": "mild", "亢進": "mild"}, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["低下", "亢進"], note: "低下/亢進の判別は根拠評価に残し、必要に応じて筋緊張低下・亢進へ整理する"}),
  levelAInput({id: "motor_a_sias_lower_tone", category: "Motor", label: "SIAS 下肢筋緊張", mapsToFactors: ["筋緊張低下", "筋緊張亢進"], options: ["未評価", "正常", "低下", "亢進"], severityMap: {"未評価": "unknown", "正常": "none", "低下": "mild", "亢進": "mild"}, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["低下", "亢進"]}),
  levelAInput({id: "motor_a_sias_shoulder_rom", category: "Motor", label: "SIAS 肩関節可動域", mapsToFactors: ["関節可動性低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_verticality", category: "Motor", label: "SIAS 垂直性", mapsToFactors: ["体幹筋筋力低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_sias_abdominal_strength", category: "Motor", label: "SIAS 腹筋力", mapsToFactors: ["体幹筋筋力低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "motor_a_brs", category: "Motor", label: "BRS", mapsToFactors: ["選択・分離運動低下"], options: ["未評価", "I", "II", "III", "IV", "V", "VI"], severityMap: {"未評価": "unknown", "I": "severe", "II": "severe", "III": "moderate", "IV": "moderate", "V": "mild", "VI": "none"}, normalValues: ["VI"], unknownValues: ["未評価"], positiveValues: ["I", "II", "III", "IV", "V"]}),
  levelAInput({id: "motor_a_fbs", category: "Motor", label: "FBS", mapsToFactors: ["姿勢制御・バランス低下"], inputType: "numberWithInterpretation", note: "統合因子はRehaLens心身機能カードでは非表示。FBSは補助根拠として保持する"}),
  levelAInput({id: "motor_a_hhd", category: "Motor", label: "HHD", mapsToFactors: ["上肢筋筋力低下", "下肢筋筋力低下"], inputType: "numberWithInterpretation", note: "筋力低下の補助根拠。数値は記録用、重症度は評価者の解釈選択を優先する"}),
  levelAInput({id: "motor_a_grip_strength", category: "Motor", label: "握力", mapsToFactors: ["上肢筋筋力低下"], inputType: "numberWithInterpretation", note: "上肢筋力低下の補助根拠"}),
  levelAInput({id: "motor_a_pinch_strength", category: "Motor", label: "Pinch力", mapsToFactors: ["上肢筋筋力低下"], inputType: "numberWithInterpretation", note: "手指筋力低下・巧緻性低下の補助根拠"})
];

const Sensory = [
  representativeInput({id: "sensory_superficial", category: "Sensory", label: "表在感覚", options: sensoryOptions, severityMap: sensorySeverityMap, mapsToFactors: ["表在感覚低下"], evidenceTerms: ["表在感覚", "触覚検査", "疼痛覚", "温度覚", "Nottingham Sensory Assessment", "SIAS表在感覚項目", "Fugl-Meyer Sensory"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "正常・未評価では表在感覚低下をICF問題点として採用しない"}),
  representativeInput({id: "sensory_deep", category: "Sensory", label: "深部感覚", options: sensoryOptions, severityMap: sensorySeverityMap, mapsToFactors: ["深部感覚低下"], evidenceTerms: ["深部感覚", "位置覚", "関節位置覚", "運動覚検査", "Romberg", "Nottingham Sensory Assessment", "Fugl-Meyer Sensory"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "正常・未評価では深部感覚低下をICF問題点として採用しない"}),
  representativeInput({id: "sensory_plantar", category: "Sensory", label: "足底感覚", options: sensoryOptions, severityMap: sensorySeverityMap, mapsToFactors: ["足底感覚低下"], evidenceTerms: ["足底感覚", "足底識別", "触覚検査"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "正常・未評価では足底感覚低下をICF問題点として採用しない"}),
  representativeInput({id: "sensory_load", category: "Sensory", label: "荷重感覚", options: sensoryOptions, severityMap: sensorySeverityMap, mapsToFactors: ["荷重感覚低下"], evidenceTerms: ["左右荷重量測定", "荷重比率評価", "荷重認識課題", "荷重再現課題", "足圧評価"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "正常・未評価では荷重感覚低下をICF問題点として採用しない"}),
  representativeInput({id: "sensory_pain", category: "Sensory", label: "疼痛", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["疼痛"], evidenceTerms: ["NRS", "VAS", "SIAS 疼痛", "疼痛", "動作時痛", "安静時痛", "圧痛", "夜間痛", "荷重時痛"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "疼痛そのものはSensory、疼痛による全身反応はSystemで別に整理する"}),
  representativeInput({id: "sensory_numbness", category: "Sensory", label: "しびれ", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["しびれ"], evidenceTerms: ["しびれ", "痺れ", "異常感覚", "paresthesia", "dysesthesia"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価ではしびれをICF問題点として採用しない"}),
  representativeInput({id: "sensory_hypersensitivity", category: "Sensory", label: "感覚過敏", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["感覚過敏"], evidenceTerms: ["感覚過敏", "アロディニア", "allodynia", "hyperalgesia", "hyperesthesia"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "触覚刺激での過剰反応や疼痛過敏を直接因子として整理する"}),
  levelAInput({id: "sensory_a_nottingham", category: "Sensory", label: "Nottingham Sensory Assessment", mapsToFactors: ["表在感覚低下", "深部感覚低下"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "sensory_a_fugl_meyer_sensory", category: "Sensory", label: "Fugl-Meyer Sensory", mapsToFactors: ["表在感覚低下", "深部感覚低下"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "sensory_a_sias_upper_touch", category: "Sensory", label: "SIAS 上肢触覚", mapsToFactors: ["表在感覚低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "sensory_a_sias_lower_touch", category: "Sensory", label: "SIAS 下肢触覚", mapsToFactors: ["表在感覚低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "sensory_a_sias_upper_position", category: "Sensory", label: "SIAS 上肢位置覚", mapsToFactors: ["深部感覚低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "sensory_a_sias_lower_position", category: "Sensory", label: "SIAS 下肢位置覚", mapsToFactors: ["深部感覚低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "sensory_a_position_sense", category: "Sensory", label: "深部感覚：位置覚", mapsToFactors: ["深部感覚低下"], options: sensoryOptions, severityMap: sensorySeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "深部感覚の詳細項目として扱う"}),
  levelAInput({id: "sensory_a_kinesthesia", category: "Sensory", label: "深部感覚：運動覚", mapsToFactors: ["深部感覚低下"], options: sensoryOptions, severityMap: sensorySeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下", "脱失"], note: "深部感覚の詳細項目として扱う"}),
  levelAInput({id: "sensory_a_romberg", category: "Sensory", label: "Romberg", mapsToFactors: ["深部感覚低下", "前庭感覚処理低下"], options: ["未入力", "陰性", "陽性"], severityMap: {"未入力": "unknown", "陰性": "none", "陽性": "mild"}, normalValues: ["陰性"], unknownValues: ["未入力"], positiveValues: ["陽性"], note: "Romberg単独の前庭感覚処理低下は追加確認として扱う"}),
  levelAInput({id: "sensory_a_head_impulse", category: "Sensory", label: "Head Impulse Test", mapsToFactors: ["前庭感覚処理低下"], options: ["未入力", "正常", "異常"], severityMap: {"未入力": "unknown", "正常": "none", "異常": "mild"}, normalValues: ["正常"], unknownValues: ["未入力"], positiveValues: ["異常"], requiredLevel: "conditional"}),
  levelAInput({id: "sensory_a_dhi", category: "Sensory", label: "Dizziness Handicap Inventory（DHI）", mapsToFactors: ["前庭感覚処理低下"], inputType: "numberWithInterpretation", options: ["未入力", "正常", "軽度異常", "中等度異常", "重度異常"], severityMap: {"未入力": "unknown", "正常": "none", "軽度異常": "mild", "中等度異常": "moderate", "重度異常": "severe"}, normalValues: ["正常"], unknownValues: ["未入力"], positiveValues: ["軽度異常", "中等度異常", "重度異常"], requiredLevel: "conditional"}),
  levelAInput({id: "sensory_a_nrs", category: "Sensory", label: "NRS", mapsToFactors: ["疼痛"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "sensory_a_vas", category: "Sensory", label: "VAS", mapsToFactors: ["疼痛"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "sensory_a_sias_pain", category: "Sensory", label: "SIAS 疼痛", mapsToFactors: ["疼痛"], options: ["未評価", "なし", "軽度", "中等度", "重度"], severityMap: symptomSeverityMap, normalValues: ["なし"], unknownValues: ["未評価"], positiveValues: ["軽度", "中等度", "重度"]}),
  levelAInput({id: "sensory_a_numbness_site", category: "Sensory", label: "しびれ部位・異常感覚", mapsToFactors: ["しびれ"], inputType: "textWithInterpretation"}),
  levelAInput({id: "sensory_a_hypersensitivity", category: "Sensory", label: "感覚過敏所見", mapsToFactors: ["感覚過敏"], inputType: "textWithInterpretation"})
];

const Perception = [
  representativeInput({id: "perception_pusher", category: "Perception", label: "Pusher傾向", options: presenceOptions, severityMap: symptomSeverityMap, mapsToFactors: ["Pusher傾向"], evidenceTerms: ["Pusher傾向", "SCP", "Burke Lateropulsion Scale", "SPV"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価ではPusher傾向をICF問題点として採用しない"}),
  representativeInput({id: "perception_usn", category: "Perception", label: "半側空間無視", options: presenceOptions, severityMap: symptomSeverityMap, mapsToFactors: ["半側空間無視"], evidenceTerms: ["線分抹消", "線分二等分", "星印抹消"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価では半側空間無視をICF問題点として採用しない"}),
  levelAInput({id: "perception_a_scp", category: "Perception", label: "SCP", mapsToFactors: ["Pusher傾向"], inputType: "numberWithInterpretation", requiredLevel: "conditional"}),
  levelAInput({id: "perception_a_burke_lateropulsion", category: "Perception", label: "Burke Lateropulsion Scale", mapsToFactors: ["Pusher傾向"], inputType: "numberWithInterpretation", requiredLevel: "conditional"}),
  levelAInput({id: "perception_a_limb_reproduction", category: "Perception", label: "肢位再現課題", mapsToFactors: ["身体位置認識低下"]}),
  levelAInput({id: "perception_a_posture_reproduction", category: "Perception", label: "姿勢再現課題", mapsToFactors: ["身体位置認識低下"]}),
  levelAInput({id: "perception_a_figure_construction", category: "Perception", label: "図形構成課題", mapsToFactors: ["空間認識低下"]}),
  levelAInput({id: "perception_a_cube_copying", category: "Perception", label: "立方体模写", mapsToFactors: ["空間認識低下"]}),
  levelAInput({id: "perception_a_clock_drawing", category: "Perception", label: "Clock Drawing", mapsToFactors: ["空間認識低下"]}),
  levelAInput({id: "perception_a_vpta", category: "Perception", label: "VPTA", mapsToFactors: ["空間認識低下", "視覚情報処理低下"]}),
  levelAInput({id: "perception_a_sias_visuospatial", category: "Perception", label: "SIAS 視空間認知", mapsToFactors: ["半側空間無視", "空間認識低下"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  levelAInput({id: "perception_a_rey_osterrieth", category: "Perception", label: "Rey-Osterrieth", mapsToFactors: ["空間認識低下"]}),
  levelAInput({id: "perception_a_rey_complex_figure", category: "Perception", label: "Rey Complex Figure", mapsToFactors: ["視覚情報処理低下"]}),
  levelAInput({id: "perception_a_visual_scanning", category: "Perception", label: "Visual Scanning Test", mapsToFactors: ["視覚情報処理低下"]}),
  levelAInput({id: "perception_a_cancellation", category: "Perception", label: "Cancellation Test", mapsToFactors: ["半側空間無視", "視覚情報処理低下"]}),
  levelAInput({id: "perception_a_line_cancellation", category: "Perception", label: "線分抹消", mapsToFactors: ["半側空間無視"]}),
  levelAInput({id: "perception_a_line_bisection", category: "Perception", label: "線分二等分", mapsToFactors: ["半側空間無視"]}),
  levelAInput({id: "perception_a_star_cancellation", category: "Perception", label: "星印抹消", mapsToFactors: ["半側空間無視"]}),
  levelAInput({id: "perception_a_spv", category: "Perception", label: "SPV", mapsToFactors: ["身体位置認識低下", "Pusher傾向", "空間認識低下"], inputType: "numberWithInterpretation", requiredLevel: "conditional"}),
  levelAInput({id: "perception_a_svv", category: "Perception", label: "SVV", mapsToFactors: ["身体位置認識低下", "Pusher傾向", "空間認識低下"], inputType: "numberWithInterpretation", requiredLevel: "conditional"})
];

const Cognitive = [
  representativeInput({id: "cognitive_attention", category: "Cognitive", label: "注意機能", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["注意機能低下"], evidenceTerms: ["CAT", "SDMT", "TMT-A", "CPT", "注意機能低下"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "詳細評価や補足所見から注意機能低下を統合判断する"}),
  representativeInput({id: "cognitive_working_memory", category: "Cognitive", label: "ワーキングメモリ", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["ワーキングメモリ低下"], evidenceTerms: ["Digit Span Forward", "Digit Span Backward", "PASAT", "Serial 7s"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "詳細評価や補足所見からワーキングメモリ低下を統合判断する"}),
  representativeInput({id: "cognitive_executive", category: "Cognitive", label: "遂行機能", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["遂行機能低下"], evidenceTerms: ["FAB", "BADS", "Tower of London", "TMT-B", "WCST"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "詳細評価や補足所見から遂行機能低下を統合判断する"}),
  representativeInput({id: "cognitive_awareness", category: "Cognitive", label: "病識", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["病識低下"], evidenceTerms: ["自己評価と観察評価の乖離", "自己評価と他者評価の乖離", "病識低下"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "自己評価の乖離や補足所見から病識低下を統合判断する"}),
  representativeInput({id: "cognitive_judgement", category: "Cognitive", label: "判断力", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["判断力低下"], evidenceTerms: ["実生活課題評価", "リスク判断課題", "判断力低下"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "実生活課題や安全判断の所見から判断力低下を統合判断する"}),
  representativeInput({id: "cognitive_inhibition", category: "Cognitive", label: "抑制機能", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["抑制機能低下"], evidenceTerms: ["Stroop", "Go/No-Go", "FAB", "抑制機能低下"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "詳細評価や補足所見から抑制機能低下を統合判断する"}),
  ...[
    ["cognitive_a_cat", "CAT", ["注意機能低下"], "optional"],
    ["cognitive_a_sdmt", "SDMT", ["注意機能低下"], "optional"],
    ["cognitive_a_digit_span_forward", "Digit Span Forward", ["ワーキングメモリ低下"], "optional"],
    ["cognitive_a_digit_span_backward", "Digit Span Backward", ["ワーキングメモリ低下"], "optional"],
    ["cognitive_a_pasat", "PASAT", ["ワーキングメモリ低下", "注意機能低下"], "optional"],
    ["cognitive_a_serial_7s", "Serial 7s", ["ワーキングメモリ低下"], "optional"],
    ["cognitive_a_tmt_a", "TMT-A", ["注意機能低下"], "optional"],
    ["cognitive_a_tmt_b", "TMT-B", ["遂行機能低下", "認知的柔軟性低下"], "optional"],
    ["cognitive_a_fab", "FAB", ["遂行機能低下", "抑制機能低下"], "optional"],
    ["cognitive_a_bads", "BADS", ["遂行機能低下", "認知的柔軟性低下"], "optional"],
    ["cognitive_a_wcst", "WCST", ["遂行機能低下", "認知的柔軟性低下"], "conditional"],
    ["cognitive_a_tower_of_london", "Tower of London", ["遂行機能低下"], "optional"],
    ["cognitive_a_stroop", "Stroop", ["抑制機能低下"], "optional"],
    ["cognitive_a_go_no_go", "Go/No-Go", ["抑制機能低下"], "optional"],
    ["cognitive_a_rbmt", "RBMT", ["ワーキングメモリ低下"], "optional"],
    ["cognitive_a_cpt", "CPT", ["注意機能低下", "抑制機能低下"], "conditional"],
    ["cognitive_a_moca", "MoCA", ["ワーキングメモリ低下", "注意機能低下", "遂行機能低下"], "optional"],
    ["cognitive_a_aq", "AQ", ["病識低下"], "optional"],
    ["cognitive_a_self_observer_gap", "自己評価と観察評価の乖離", ["病識低下", "自己モニタリング低下"], "optional"],
    ["cognitive_a_self_other_gap", "自己評価と他者評価の乖離", ["病識低下", "自己モニタリング低下"], "optional"],
    ["cognitive_a_real_life_task", "実生活課題評価", ["判断力低下", "自己モニタリング低下"], "optional"],
    ["cognitive_a_risk_judgement", "リスク判断課題", ["判断力低下"], "optional"]
  ].map(([id, label, mapsToFactors, requiredLevel]) => levelAInput({id, category: "Cognitive", label, mapsToFactors, inputType: "numberWithInterpretation", requiredLevel, note: "数値は記録用。正常・未評価ではICF問題点として採用しない"}))
];

const Emotion = [
  representativeInput({id: "emotion_motivation", category: "Emotion", label: "意欲低下", options: strongSymptomOptions, severityMap: strongSymptomSeverityMap, mapsToFactors: ["意欲低下"], evidenceTerms: ["意欲低下", "Vitality Index", "Apathy Evaluation Scale", "Starkstein Apathy Scale"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "強い"], note: "なし・未評価では意欲低下をICF問題点として採用しない"}),
  representativeInput({id: "emotion_regulation", category: "Emotion", label: "情動調節", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["情動調節低下"], evidenceTerms: ["情動調節", "HADS", "GAD-7", "GDS", "PHQ-9", "Emotional Lability Questionnaire"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "正常・未評価では情動調節低下をICF問題点として採用しない"}),
  representativeInput({id: "emotion_anxiety_fear", category: "Emotion", label: "不安・恐怖", options: strongSymptomOptions, severityMap: strongSymptomSeverityMap, mapsToFactors: ["不安・恐怖"], evidenceTerms: ["不安・恐怖", "HADS", "GAD-7", "Falls Efficacy Scale", "ABC Scale"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "強い"], note: "なし・未評価では不安・恐怖をICF問題点として採用しない"}),
  representativeInput({id: "emotion_depression", category: "Emotion", label: "抑うつ傾向", options: strongSymptomOptions, severityMap: strongSymptomSeverityMap, mapsToFactors: ["抑うつ傾向"], evidenceTerms: ["抑うつ傾向", "GDS", "PHQ-9", "HADS"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "強い"], note: "なし・未評価では抑うつ傾向をICF問題点として採用しない"}),
  representativeInput({id: "emotion_fear_falling", category: "Emotion", label: "転倒恐怖", options: strongSymptomOptions, severityMap: strongSymptomSeverityMap, mapsToFactors: ["転倒恐怖"], evidenceTerms: ["転倒恐怖", "Falls Efficacy Scale", "FES-I", "ABC Scale"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "強い"], note: "なし・未評価では転倒恐怖をICF問題点として採用しない"}),
  representativeInput({id: "emotion_self_efficacy", category: "Emotion", label: "自己効力感", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["自己効力感低下"], evidenceTerms: ["自己効力感", "ABC Scale", "General Self-Efficacy Scale", "Stroke Self-Efficacy Questionnaire"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "正常・未評価では自己効力感低下をICF問題点として採用しない"}),
  ...[
    ["emotion_a_vitality_index", "Vitality Index", ["意欲低下"], "optional"],
    ["emotion_a_apathy_evaluation_scale", "Apathy Evaluation Scale", ["意欲低下"], "optional"],
    ["emotion_a_starkstein_apathy", "Starkstein Apathy Scale", ["意欲低下"], "optional"],
    ["emotion_a_hads", "HADS", ["情動調節低下", "不安・恐怖", "抑うつ傾向"], "optional"],
    ["emotion_a_gad7", "GAD-7", ["情動調節低下", "不安・恐怖"], "optional"],
    ["emotion_a_gds", "GDS", ["情動調節低下", "抑うつ傾向"], "optional"],
    ["emotion_a_phq9", "PHQ-9", ["情動調節低下", "抑うつ傾向"], "optional"],
    ["emotion_a_emotional_lability", "Emotional Lability Questionnaire", ["情動調節低下"], "optional"],
    ["emotion_a_falls_efficacy", "Falls Efficacy Scale", ["不安・恐怖", "転倒恐怖"], "optional"],
    ["emotion_a_fes_i", "FES-I", ["転倒恐怖"], "optional"],
    ["emotion_a_abc_scale", "ABC Scale", ["不安・恐怖", "転倒恐怖", "自己効力感低下"], "optional"],
    ["emotion_a_general_self_efficacy", "General Self-Efficacy Scale", ["自己効力感低下"], "optional"],
    ["emotion_a_stroke_self_efficacy", "Stroke Self-Efficacy Questionnaire", ["自己効力感低下"], "optional"],
    ["emotion_a_npi", "Neuropsychiatric Inventory", ["意欲低下", "情動調節低下"], "conditional"]
  ].map(([id, label, mapsToFactors, requiredLevel]) => levelAInput({id, category: "Emotion", label, mapsToFactors, inputType: "numberWithInterpretation", requiredLevel, note: "尺度点は記録用。正常・未評価ではICF問題点として採用しない"}))
];

const System = [
  representativeInput({id: "system_respiratory_function", category: "System", label: "呼吸機能低下", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["呼吸機能低下"], evidenceTerms: ["SpO₂", "呼吸数", "mMRC", "胸郭拡張差", "MIP", "MEP", "VC", "FVC", "FEV1"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "呼吸評価と補足所見から呼吸機能低下を統合判断する"}),
  representativeInput({id: "system_circulatory_function", category: "System", label: "循環機能低下", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["循環機能低下"], evidenceTerms: ["血圧", "心拍数", "BNP", "EF", "心エコー", "心電図", "RPP"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "循環評価と補足所見から循環機能低下を統合判断する"}),
  representativeInput({id: "system_fatigability", category: "System", label: "易疲労性", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["易疲労性"], evidenceTerms: ["Borg Scale", "FSS", "疲労", "易疲労"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "Borg、FSS、補足所見から易疲労性を統合判断する"}),
  representativeInput({id: "system_endurance", category: "System", label: "全身持久力低下", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["全身持久力低下"], evidenceTerms: ["6MWT", "CPX", "全身持久力低下"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "6MWT、CPX、補足所見から全身持久力低下を統合判断する"}),
  representativeInput({id: "system_autonomic_dysfunction", category: "System", label: "自律神経機能障害", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["自律神経機能障害"], evidenceTerms: ["起立性低血圧評価", "Schellong Test", "自律神経機能障害"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "起立性低血圧評価、Schellong Test、補足所見から統合判断する"}),
  representativeInput({id: "system_swallowing", category: "System", label: "嚥下機能低下", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["嚥下機能低下"], evidenceTerms: ["嚥下機能", "嚥下所見", "MWST", "RSST", "嚥下障害", "むせ", "湿性嗄声", "食形態", "誤嚥", "VE", "VF", "ST評価"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "FIM食事低下のみでは確定せず、嚥下関連所見またはST評価を根拠にする"}),
  representativeInput({id: "system_excretion", category: "System", label: "排泄機能障害", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["排泄機能障害"], evidenceTerms: ["排泄機能", "排泄所見", "排尿障害", "排便障害", "失禁", "尿意低下", "便秘", "頻尿", "導尿", "おむつ", "排泄管理"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "トイレ動作FIM低下のみでは確定せず、排尿/排便管理または排泄関連記載を根拠にする"}),
  representativeInput({id: "system_sleep_disorder", category: "System", label: "睡眠障害", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["睡眠障害"], evidenceTerms: ["睡眠所見", "睡眠障害", "不眠", "中途覚醒", "疼痛による睡眠障害"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "睡眠所見と補足所見から睡眠障害を統合判断する"}),
  representativeInput({id: "system_nutrition_low", category: "System", label: "栄養状態不良", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["栄養状態不良"], evidenceTerms: ["栄養状態", "BMI", "Alb", "体重減少", "食事摂取量"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "栄養評価と補足所見から栄養状態不良を統合判断する"}),
  representativeInput({id: "system_pain_related_reaction", category: "System", label: "疼痛関連全身反応", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["疼痛関連全身反応"], evidenceTerms: ["疼痛による睡眠障害", "疼痛による活動量低下", "疼痛による易疲労性", "疼痛による全身状態悪化", "NRS", "VAS"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "局所疼痛ではなく、睡眠・活動量・疲労など全身反応や生活影響がある場合に採用する"}),
  ...[
    ["system_a_6mwt", "6MWT", ["全身持久力低下"], "numberWithInterpretation", "optional"],
    ["system_a_borg", "Borg Scale", ["易疲労性"], "numberWithInterpretation", "optional"],
    ["system_a_fss", "FSS", ["易疲労性"], "numberWithInterpretation", "optional"],
    ["system_a_spo2", "SpO₂", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_respiratory_rate", "呼吸数", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_mmrc", "mMRC", ["呼吸機能低下"], "select", "optional"],
    ["system_a_blood_pressure", "血圧", ["循環機能低下"], "groupedNumberWithInterpretation", "optional"],
    ["system_a_heart_rate", "心拍数", ["循環機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_orthostatic_hypotension", "起立性低血圧評価", ["自律神経機能障害"], "select", "optional"],
    ["system_a_nrs", "NRS", ["疼痛関連全身反応"], "numberWithInterpretation", "optional"],
    ["system_a_vas", "VAS", ["疼痛関連全身反応"], "numberWithInterpretation", "optional"],
    ["system_a_chest_expansion", "胸郭拡張差", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_mip", "MIP", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_mep", "MEP", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_vc", "VC", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_fvc", "FVC", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_fev1", "FEV1", ["呼吸機能低下"], "numberWithInterpretation", "optional"],
    ["system_a_bmi", "BMI", ["栄養状態不良"], "numberWithInterpretation", "optional"],
    ["system_a_alb", "Alb", ["栄養状態不良"], "numberWithInterpretation", "optional"],
    ["system_a_weight_loss", "体重減少", ["栄養状態不良"], "numberWithInterpretation", "optional"],
    ["system_a_food_intake", "食事摂取量", ["栄養状態不良"], "numberWithInterpretation", "optional"],
    ["system_a_sleep_note", "睡眠所見", ["睡眠障害"], "textWithInterpretation", "optional"],
    ["system_a_schellong", "Schellong Test", ["自律神経機能障害"], "select", "conditional"],
    ["system_a_bnp", "BNP", ["循環機能低下"], "numberWithInterpretation", "conditional"],
    ["system_a_ef", "EF", ["循環機能低下"], "numberWithInterpretation", "conditional"],
    ["system_a_echo", "心エコー", ["循環機能低下"], "textWithInterpretation", "conditional"],
    ["system_a_ecg", "心電図", ["循環機能低下"], "textWithInterpretation", "conditional"],
    ["system_a_rpp", "RPP", ["循環機能低下"], "numberWithInterpretation", "conditional"],
    ["system_a_cpx", "CPX", ["全身持久力低下", "呼吸機能低下", "循環機能低下"], "textWithInterpretation", "conditional"]
  ].map(([id, label, mapsToFactors, inputType, requiredLevel]) => levelAInput({id, category: "System", label, mapsToFactors, inputType, requiredLevel, note: requiredLevel === "conditional" ? "心疾患・呼吸器疾患がある場合、または心肺運動負荷評価が必要な場合に使用する" : "値は記録用。正常・なし・NRS0相当は問題点として採用せず、重症度は評価者の解釈選択を優先する"}))
  ,
  levelAInput({id: "system_a_mwst", category: "System", label: "MWST", mapsToFactors: ["嚥下機能低下"], inputType: "numberWithInterpretation", note: "嚥下機能低下の直接根拠として扱う"}),
  levelAInput({id: "system_a_rsst", category: "System", label: "RSST", mapsToFactors: ["嚥下機能低下"], inputType: "numberWithInterpretation"}),
  levelAInput({id: "system_a_swallowing_note", category: "System", label: "嚥下関連所見", mapsToFactors: ["嚥下機能低下"], inputType: "textWithInterpretation"}),
  levelAInput({id: "system_a_urination_management", category: "System", label: "排尿管理所見", mapsToFactors: ["排泄機能障害"], inputType: "textWithInterpretation"}),
  levelAInput({id: "system_a_bowel_management", category: "System", label: "排便管理所見", mapsToFactors: ["排泄機能障害"], inputType: "textWithInterpretation"}),
  levelAInput({id: "system_a_pain_sleep_activity", category: "System", label: "疼痛による睡眠・活動量影響", mapsToFactors: ["疼痛関連全身反応"], inputType: "textWithInterpretation", note: "疼痛による睡眠障害、活動量低下、易疲労性、全身状態悪化を記録する"})
];

const Communication = [
  representativeInput({id: "communication_aphasia", category: "Communication", label: "失語症", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["失語症"], evidenceTerms: ["SLTA", "WAB", "失語症検査"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価では失語症をICF問題点として採用しない"}),
  representativeInput({id: "communication_dysarthria", category: "Communication", label: "構音障害", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["構音障害"], evidenceTerms: ["構音評価", "発話明瞭度", "AMSD"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価では構音障害をICF問題点として採用しない"}),
  representativeInput({id: "communication_apraxia", category: "Communication", label: "発語失行", options: symptomOptions, severityMap: symptomSeverityMap, mapsToFactors: ["発語失行"], evidenceTerms: ["発語失行評価", "口腔顔面失行評価"], normalValues: ["なし"], positiveValues: ["軽度", "中等度", "重度"], note: "なし・未評価では発語失行をICF問題点として採用しない"}),
  representativeInput({id: "communication_comprehension", category: "Communication", label: "言語理解障害", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["言語理解障害"], evidenceTerms: ["SLTA理解課題", "WAB理解課題", "Token Test", "SIAS 言語"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "FIM理解低下から失語症や言語理解障害を自動推定しない"}),
  representativeInput({id: "communication_expression", category: "Communication", label: "言語表出障害", options: declineOptions, severityMap: declineSeverityMap, mapsToFactors: ["言語表出障害"], evidenceTerms: ["SLTA表出課題", "WAB表出課題", "呼称課題", "復唱課題", "SIAS 言語"], normalValues: ["正常"], positiveValues: ["軽度低下", "中等度低下", "重度低下"], note: "FIM表出低下から失語症や言語表出障害を自動推定しない"}),
  levelAInput({id: "communication_a_sias_language", category: "Communication", label: "SIAS 言語", mapsToFactors: ["失語症", "言語理解障害", "言語表出障害"], options: siasOptions, severityMap: declineSeverityMap, normalValues: ["正常"], unknownValues: ["未評価"], positiveValues: ["軽度低下", "中等度低下", "重度低下"]}),
  ...[
    ["communication_a_slta", "SLTA", ["失語症"]],
    ["communication_a_wab", "WAB", ["失語症"]],
    ["communication_a_aphasia_test", "失語症検査", ["失語症"]],
    ["communication_a_articulation", "構音評価", ["構音障害"]],
    ["communication_a_speech_intelligibility", "発話明瞭度", ["構音障害"]],
    ["communication_a_amsd", "AMSD", ["構音障害"]],
    ["communication_a_apraxia_speech", "発語失行評価", ["発語失行"]],
    ["communication_a_oral_facial_apraxia", "口腔顔面失行評価", ["発語失行"]],
    ["communication_a_slta_comprehension", "SLTA理解課題", ["失語症", "言語理解障害"]],
    ["communication_a_wab_comprehension", "WAB理解課題", ["失語症", "言語理解障害"]],
    ["communication_a_token_test", "Token Test", ["言語理解障害"]],
    ["communication_a_slta_expression", "SLTA表出課題", ["失語症", "言語表出障害"]],
    ["communication_a_wab_expression", "WAB表出課題", ["失語症", "言語表出障害"]],
    ["communication_a_naming", "呼称課題", ["失語症", "言語表出障害"]],
    ["communication_a_repetition", "復唱課題", ["失語症", "発語失行", "言語表出障害"]]
  ].map(([id, label, mapsToFactors]) => levelAInput({id, category: "Communication", label, mapsToFactors, inputType: "numberWithInterpretation", requiredLevel: "conditional", note: "検査値は記録用。重症度は代表入力の選択を優先する"}))
];

function coreAssessment(item) {
  return {
    ...item,
    category: "必須評価",
    requiredLevel: "core",
    note: item.note || "Core評価として保存し、ICF生成にも既存評価と同じ経路で反映する"
  };
}

const Core = [
  levelAInput({
    id: "core_cba",
    category: "必須評価",
    label: "CBA",
    mapsToFactors: ["注意機能低下", "遂行機能低下", "ワーキングメモリ低下"],
    evidenceTerms: ["CBA", "Cognitive-related Behavioral Assessment"],
    inputType: "numberWithInterpretation",
    options: interpretationOptions,
    severityMap: interpretationSeverityMap,
    normalValues: ["正常または問題なし"],
    unknownValues: ["未評価", "実施なし"],
    positiveValues: ["低下または異常あり"],
    requiredLevel: "core",
    note: "CBAの結果を認知関連因子のCore根拠として保持する"
  }),
  levelAInput({
    id: "core_mmse_j",
    category: "必須評価",
    label: "MMSE-J",
    mapsToFactors: ["ワーキングメモリ低下", "注意機能低下", "遂行機能低下"],
    evidenceTerms: ["MMSE-J", "MMSE"],
    inputType: "numberWithInterpretation",
    options: interpretationOptions,
    severityMap: interpretationSeverityMap,
    normalValues: ["正常または問題なし"],
    unknownValues: ["未評価", "実施なし"],
    positiveValues: ["低下または異常あり"],
    requiredLevel: "core",
    note: "数値は記録用。低下判定時は認知関連因子の根拠として扱う"
  }),
  coreAssessment(Motor.find(item => item.id === "motor_a_fbs")),
  coreAssessment(Motor.find(item => item.id === "motor_ten_meter_walk")),
  coreAssessment(Motor.find(item => item.id === "motor_a_fact")),
  levelAInput({
    id: "core_fac",
    category: "必須評価",
    label: "FAC",
    mapsToFactors: ["姿勢制御・バランス低下", "運動速度低下"],
    evidenceTerms: ["FAC", "Functional Ambulation Categories"],
    inputType: "numberWithInterpretation",
    options: ["未入力", "自立または問題なし", "見守りまたは介助を要する", "歩行困難"],
    severityMap: {"未入力": "unknown", "自立または問題なし": "none", "見守りまたは介助を要する": "moderate", "歩行困難": "severe"},
    normalValues: ["自立または問題なし"],
    unknownValues: ["未入力"],
    positiveValues: ["見守りまたは介助を要する", "歩行困難"],
    requiredLevel: "core",
    note: "歩行自立度を活動・Motor関連のCore根拠として保持する"
  }),
  levelAInput({
    id: "core_kohs",
    category: "必須評価",
    label: "Kohs",
    mapsToFactors: ["空間認識低下", "遂行機能低下"],
    evidenceTerms: ["Kohs", "Kohs立方体組み合わせテスト", "立方体構成"],
    inputType: "numberWithInterpretation",
    options: interpretationOptions,
    severityMap: interpretationSeverityMap,
    normalValues: ["正常または問題なし"],
    unknownValues: ["未評価", "実施なし"],
    positiveValues: ["低下または異常あり"],
    requiredLevel: "core",
    note: "脳血管Core。構成・視空間課題の低下をICF候補へ反映する"
  }),
  levelAInput({
    id: "core_fma",
    category: "必須評価",
    label: "FMA",
    mapsToFactors: ["選択・分離運動低下", "上肢筋筋力低下", "下肢筋筋力低下"],
    evidenceTerms: ["Fugl-Meyer", "FMA", "Fugl-Meyer Assessment"],
    inputType: "numberWithInterpretation",
    options: interpretationOptions,
    severityMap: interpretationSeverityMap,
    normalValues: ["正常または問題なし"],
    unknownValues: ["未評価", "実施なし"],
    positiveValues: ["低下または異常あり"],
    requiredLevel: "core",
    note: "脳血管Core。FMA低下をMotor因子へ反映する"
  })
].filter(Boolean);

const assessmentInputMaster = {
  "基本情報": Basic,
  "FIM項目別": FIM,
  "必須評価": Core,
  Motor,
  Sensory,
  Perception,
  Cognitive,
  Emotion,
  System,
  Communication
};

const assessmentInputMasterMeta = {
  designPolicy: "評価者が解釈した結果を構造化してICFへ反映する。検査値からRehaLensが自動で軽度・中等度・重度を診断しない。",
  severityPolicy: {
    none: "代表因子に反映しない",
    unknown: "採用しない。必要時のみ追加評価候補にする",
    mild: "代表因子候補として反映する",
    moderate: "代表因子候補として反映する",
    severe: "代表因子候補として反映する"
  },
  normalSuppressionPolicy: "正常・なし・問題なし・MMT5・MAS0・NRS0相当はICF問題点として採用しない。",
  prohibitedDirectLinks: [
    "FBS低下 → 注意機能低下",
    "TUG低下 → 判断力低下",
    "FIM低下 → 病識低下",
    "FBS低下 → Pusher傾向",
    "TUG低下 → 循環機能低下",
    "FIM理解低下 → 失語症"
  ]
};

window.assessmentInputMaster = assessmentInputMaster;
window.assessmentInputMasterMeta = assessmentInputMasterMeta;
window.renderAssessmentBatteryFromMaster?.();
