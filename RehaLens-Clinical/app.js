const APP_META = {
    name: "RehaLens Clinical",
    version: "v0.8.0",
    releaseDate: "2026-06-16",
    creator: "Shoma Okano",
    status: "病院デモ・評価用"
};
window.APP_META = APP_META;
const MANAGED_ASSESSMENT_APP_NAMES = new Set([APP_META.name,"RehaLens"]);

const fields = [
    "age","sex","diagnosis","diseaseType","lesion","onsetDate","admissionDate","daysAfterOnset","course","mainProblem","hope","familyStructure","background","lifeImage",
    "admissionMainMobility","admissionMainMobilityOther","admissionGaitPattern","admissionGaitPatternOther","admissionCane","admissionCaneOther",
    "admissionOrthosis","admissionOrthosisOther","admissionMobilityRange","admissionMobilityRangeOther","admissionAssistanceLevel","admissionAssistanceLevelOther","admissionNotes",
    "dischargeDate","lengthOfStay","dischargeFim","dischargeFac","dischargeFbs","dischargeTenMeterWalk","dischargeFact",
    "dischargeMainMobility","dischargeMainMobilityOther","dischargeGaitPattern","dischargeGaitPatternOther","dischargeCane","dischargeCaneOther","dischargeOrthosis","dischargeOrthosisOther",
    "dischargeMobilityRange","dischargeMobilityRangeOther","dischargeAssistanceLevel","dischargeAssistanceLevelOther","dischargeIndoorMobility","dischargeIndoorMobilityOther",
    "dischargeOutdoorMobility","dischargeOutdoorMobilityOther","dischargeStairs","dischargeStairsOther","dischargeNotes","transferDestination","transferDestinationOther",
    "familyAssistance","careInsuranceUse","homeModification","dischargeSummaryNotes",
    "preMobility","preAdlIndependence","preIadl","preHouseholdRoles","preWork","preDriving","preHobbies","preCommunity","prePlaces","preDailyRoutine",
    "currentDifficulties","patientAnxiety","familyAnxiety","dischargeConcerns","topProblemToSolve",
    "desiredHomeLife","desiredHomeRole","desiredOutings","desiredHobbies","returnToWorkHope","drivingHope","communityReturnHope","importantGoals",
    "cohabitants","primaryCaregiver","familyCareCapacity","familyCareMotivation","homeEnvironment","stepsEnvironment","stairsEnvironment","handrailEnvironment",
    "toiletEnvironment","bathEnvironment","entranceEnvironment","outdoorEnvironment","slopeEnvironment","winterRoadRisk","transportation","assistiveDevices",
    "careInsuranceServices","postDischargeServices","environmentFacilitators","environmentBarriers",
    "personality","illnessAwareness","orthosisResistance","rehabAttitude","values","lifeHistory","workHistory","familyRoleAttachment","importantPersonalValues",
    "brsUpper","brsFinger","brsLower","brs","fma","sias","siasMotor","bbs","fbs","fact","fac","tug","tenWalk","fim","mmse","fab","cba","kohs",
    "fimEating","fimGrooming","fimBathing","fimDressingUpper","fimDressingLower","fimToileting","fimBladder","fimBowel","fimTransferBed","fimTransferToilet",
    "fimTransferTub","fimWalkWheelchair","fimStairs","fimComprehension","fimExpression","fimSocialInteraction","fimProblemSolving","fimMemory",
    "usn","attention","superficialSensation","deepSensation","plantarSensation","positionSense",
    "fear","selfEfficacy","orthosis","motivation","pain","arousal","sensation","gait","adl","freeText"
];

const fimDefinitions = [
    ["fimEating","食事"],["fimGrooming","整容"],["fimBathing","清拭"],["fimDressingUpper","更衣上半身"],["fimDressingLower","更衣下半身"],
    ["fimToileting","トイレ動作"],["fimBladder","排尿管理"],["fimBowel","排便管理"],["fimTransferBed","ベッド・椅子・車椅子移乗"],
    ["fimTransferToilet","トイレ移乗"],["fimTransferTub","浴槽・シャワー移乗"],["fimWalkWheelchair","歩行／車椅子"],["fimStairs","階段"],
    ["fimComprehension","理解"],["fimExpression","表出"],["fimSocialInteraction","社会的交流"],["fimProblemSolving","問題解決"],["fimMemory","記憶"]
];
window.fimDefinitions = fimDefinitions;

const factorRuntime = window.RehaLensFactorRuntime || {};
const categoryLabels = factorRuntime.categoryLabels || {motor:"Motor",sensory:"Sensory",perception:"Perception",cognitive:"Cognitive",emotion:"Emotion",system:"System",communication:"Communication"};
const step4CategoryOrder = factorRuntime.step4CategoryOrder || ["motor","sensory","perception","cognitive","emotion","system","communication"];
const componentCategoryDictionary = factorRuntime.componentCategoryDictionary || {};
const representativeFactorDictionary = factorRuntime.representativeFactorDictionary || {};
const activityAbilityLinks = factorRuntime.activityAbilityLinks || {};

const icfLayout = [
    ["health","健康状態"],
    ["function","心身機能・身体構造"],
    ["activity","活動"],
    ["participation","参加"],
    ["environment","環境因子"],
    ["personal","個人因子"]
];

let walkingCauseDictionaryPromise = null;
let currentAnalysis = null;
const orderStorageKey = "rehalens-clinical-manual-orders-v2";
const manualOrders = loadManualOrders();
const candidateState = {};
let step4DrillState = {fimId:"",component:"",category:"",factorId:""};
let dragState = null;
let functionColumnFlipped = false;
let editMode = false;
const patientStorageKey = "rehalens-clinical-managed-assessments-v1";
const samplePatientId = "RL-000";
const assessmentCategoryOrder = ["FIM項目別","必須評価","Motor","Sensory","Perception","Cognitive","Emotion","System","Communication"];
const cerebrovascularKeywords = ["脳梗塞","脳出血","くも膜下出血","SAH","被殻出血","視床出血","小脳出血","脳幹出血","脳卒中","脳血管疾患"];
const coreCommonAssessmentIds = ["core_fim_status","core_cba","core_mmse_j","motor_a_fbs","motor_ten_meter_walk","motor_a_fact","core_fac"];
const coreCerebrovascularAssessmentIds = ["core_kohs","sias_quick_virtual","core_fma"];
const assessmentLegacyFieldMap = {
    basic_age:"age",basic_sex:"sex",basic_diagnosis:"diagnosis",basic_lesion:"lesion",basic_days_after_onset:"daysAfterOnset",basic_goal:"hope",
    fim_eating:"fimEating",fim_grooming:"fimGrooming",fim_bathing:"fimBathing",fim_dressing_upper:"fimDressingUpper",fim_dressing_lower:"fimDressingLower",
    fim_toileting:"fimToileting",fim_bladder:"fimBladder",fim_bowel:"fimBowel",fim_transfer_bed:"fimTransferBed",fim_transfer_toilet:"fimTransferToilet",
    fim_transfer_tub:"fimTransferTub",fim_walk_wheelchair:"fimWalkWheelchair",fim_stairs:"fimStairs",fim_comprehension:"fimComprehension",
    fim_expression:"fimExpression",fim_social_interaction:"fimSocialInteraction",fim_problem_solving:"fimProblemSolving",fim_memory:"fimMemory",
    motor_a_brs:"brsLower",motor_a_sias_motor:"siasMotor",motor_a_fact:"fact",motor_a_tug:"tug",motor_ten_meter_walk:"tenWalk",
    cognitive_attention:"attention",sensory_superficial:"superficialSensation",sensory_deep:"deepSensation",sensory_plantar:"plantarSensation",
    sensory_a_position_sense:"positionSense",perception_usn:"usn",emotion_fear_falling:"fear",emotion_self_efficacy:"selfEfficacy",
    emotion_motivation:"motivation",system_pain:"pain",system_orthosis_cane:"orthosis"
};
Object.assign(assessmentLegacyFieldMap,{
    core_mmse_j:"mmse",
    core_cba:"cba",
    core_kohs:"kohs",
    core_fma:"fma",
    core_fac:"fac",
    motor_a_fbs:"fbs"
});
const assessmentLegacyValueMap = {
    none:"なし",normal:"正常",mild:"軽度",moderate:"中等度",severe:"重度",mild_low:"軽度低下",low:"中等度低下",very_low:"重度低下",
    good:"正常",fair:"正常",trial:"軽度不安定",fit:"安定",not_fit:"中等度不安定",refusal:"重度不安定"
};
const motorFactorAliases = {
    motor_hypotonia:{displayName:"筋緊張低下",aliases:["筋緊張低下","motor-low-tone","motor_low_tone","姿勢保持時の低緊張所見","低緊張","hypotonia","flaccid","flaccidity","弛緩性","弛緩性麻痺","floppy","筋緊張が低い","抵抗感が乏しい","被動性が高い"]},
    motor_hypertonia:{displayName:"筋緊張亢進",aliases:["筋緊張亢進","motor-high-tone","motor_high_tone","他動運動時抵抗","MAS足関節底屈筋","Modified Ashworth Scale","Ashworth","Tardieu Scale","Tardieu","MTS","MAS","クローヌス","clonus","痙縮","spasticity","伸張反射亢進","腱反射亢進","抵抗感あり","clasp knife","折りたたみ現象"]},
    motor_upper_limb_power_low:{displayName:"上肢筋筋力低下",aliases:["上肢筋筋力低下","上肢筋力低下","上肢筋出力低下","上肢MMT低下","MMT上肢","SIAS Knee-Mouth Test","SIAS Finger Function Test"]},
    motor_lower_limb_power_low:{displayName:"下肢筋筋力低下",aliases:["下肢筋筋力低下","下肢筋力低下","下肢筋出力低下","下肢MMT低下","MMT下肢","SIAS Hip Flexion Test","SIAS Knee Extension Test","SIAS Foot Pat Test"]},
    motor_trunk_power_low:{displayName:"体幹筋筋力低下",aliases:["体幹筋筋力低下","体幹筋力低下","体幹筋出力低下","体幹筋出力","TIS","FACT","体幹筋力テスト","SIAS垂直性","SIAS腹筋力","motor-output-trunk","motor_trunk_output"]},
    motor_rom_restriction:{displayName:"関節可動域制限",aliases:["関節可動域制限","関節可動性低下","ROM制限","ROM低下","可動域制限","可動域低下","SIAS 肩関節可動域"]},
    motor_speed_low:{displayName:"運動速度低下",aliases:["運動速度低下","10m歩行","10m歩行速度低下","TUG","TUG遅延","動作時間延長"]},
    motor_initiation_low:{displayName:"運動開始困難",aliases:["運動開始困難","動き出せない","開始困難","歩き出し困難","歩き出しに時間がかかる","立ち上がり開始困難","すくみ足","初動が出ない","一歩目が出ない","動作開始に時間がかかる","freezing","akinesia"]},
    motor_hip_extension_power_low:{displayName:"股関節伸展筋出力低下",aliases:["股関節伸展筋出力低下","股関節伸展筋出力","MMT股関節伸展","HHD股関節伸展","股関節伸展MMT","大殿筋","motor-output-hip-extension","motor_hip_extension_output"]},
    motor_knee_extension_power_low:{displayName:"膝伸展筋出力低下",aliases:["膝伸展筋出力低下","膝伸展筋出力","MMT膝伸展","HHD膝伸展","大腿四頭筋","motor-output-knee-extension","motor_knee_extension_output"]},
    motor_selective_isolated_movement_low:{displayName:"選択・分離運動低下",aliases:["選択・分離運動低下","選択・分離運動","BRS","SIAS motor","Fugl-Meyer","FMA","Fugl-Meyer Assessment（FMA）","motor-selective-movement","motor_selective_movement"]},
    motor_postural_control_low:{displayName:"姿勢制御低下",aliases:["姿勢制御低下","姿勢制御・バランス低下","バランス機能低下","姿勢制御・バランス","FBS","FACT","Functional Gait Assessment","Functional Reach","motor-balance-control","motor_balance_control"]},
    motor_coordination_low:{displayName:"協調性低下",aliases:["協調性低下","運動失調","失調","小脳失調","SARA","Scale for the Assessment and Rating of Ataxia","ataxia","coordination"]},
    motor_shoulder_flexion_power_low:{displayName:"肩関節屈曲筋出力低下",aliases:["肩関節屈曲筋出力低下","肩関節屈曲筋出力","MMT肩関節屈曲","HHD肩関節屈曲","motor_shoulder_flexion_output"]},
    motor_shoulder_abduction_power_low:{displayName:"肩関節外転筋出力低下",aliases:["肩関節外転筋出力低下","肩関節外転筋出力","MMT肩関節外転","HHD肩関節外転","motor_shoulder_abduction_output"]},
    motor_elbow_flexion_power_low:{displayName:"肘関節屈曲筋出力低下",aliases:["肘関節屈曲筋出力低下","肘関節屈曲筋出力","MMT肘関節屈曲","HHD肘関節屈曲","motor_elbow_flexion_output"]},
    motor_elbow_extension_power_low:{displayName:"肘関節伸展筋出力低下",aliases:["肘関節伸展筋出力低下","肘関節伸展筋出力","MMT肘関節伸展","HHD肘関節伸展","motor_elbow_extension_output"]},
    motor_wrist_extension_power_low:{displayName:"手関節背屈筋出力低下",aliases:["手関節背屈筋出力低下","手関節背屈筋出力","MMT手関節背屈","HHD手関節背屈","motor_wrist_extension_output"]},
    motor_finger_extension_power_low:{displayName:"手指伸展筋出力低下",aliases:["手指伸展筋出力低下","手指伸展筋出力","MMT手指伸展","motor_finger_extension_output"]},
    motor_grip_power_low:{displayName:"手指把持筋出力低下",aliases:["手指把持筋出力低下","手指把持筋出力","MMT手指屈曲","握力","Pinch力","motor_grip_output"]}
};
const integratedFunctionFactorNames = new Set(["姿勢制御低下","姿勢制御・バランス低下","下肢支持性低下","重心移動能力低下","筋出力低下"]);
const motorFactorAliasIndex = {};
Object.entries(motorFactorAliases).forEach(([factorId,config])=>{
    [factorId,config.displayName,...config.aliases].forEach(alias=>{
        motorFactorAliasIndex[normalizeText(alias)] = factorId;
    });
});

const mmtQuickOptions = ["未入力","0","1","2","3","4","5"];
const mmtQuickItems = [
    {id:"mmt_shoulder_flexion", label:"肩関節屈曲 MMT", shortLabel:"屈曲", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_shoulder_extension", label:"肩関節伸展 MMT", shortLabel:"伸展", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_shoulder_abduction", label:"肩関節外転 MMT", shortLabel:"外転", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_shoulder_adduction", label:"肩関節内転 MMT", shortLabel:"内転", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_shoulder_external_rotation", label:"肩関節外旋 MMT", shortLabel:"外旋", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_shoulder_internal_rotation", label:"肩関節内旋 MMT", shortLabel:"内旋", joint:"shoulder", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_elbow_flexion", label:"肘関節屈曲 MMT", shortLabel:"屈曲", joint:"elbow", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_elbow_extension", label:"肘関節伸展 MMT", shortLabel:"伸展", joint:"elbow", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_forearm_pronation", label:"前腕回内 MMT", shortLabel:"回内", joint:"forearm", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_forearm_supination", label:"前腕回外 MMT", shortLabel:"回外", joint:"forearm", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_wrist_extension", label:"手関節背屈 MMT", shortLabel:"背屈", joint:"wrist", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_wrist_flexion", label:"手関節掌屈 MMT", shortLabel:"掌屈", joint:"wrist", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_finger_flexion", label:"手指屈曲 MMT", shortLabel:"屈曲", joint:"finger", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_finger_extension", label:"手指伸展 MMT", shortLabel:"伸展", joint:"finger", tab:"upper", factor:"上肢筋筋力低下"},
    {id:"mmt_hip_flexion", label:"股関節屈曲 MMT", shortLabel:"屈曲", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_hip_extension", label:"股関節伸展 MMT", shortLabel:"伸展", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_hip_abduction", label:"股関節外転 MMT", shortLabel:"外転", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_hip_adduction", label:"股関節内転 MMT", shortLabel:"内転", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_hip_external_rotation", label:"股関節外旋 MMT", shortLabel:"外旋", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_hip_internal_rotation", label:"股関節内旋 MMT", shortLabel:"内旋", joint:"hip", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_knee_flexion", label:"膝関節屈曲 MMT", shortLabel:"屈曲", joint:"knee", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_knee_extension", label:"膝関節伸展 MMT", shortLabel:"伸展", joint:"knee", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_ankle_dorsiflexion", label:"足関節背屈 MMT", shortLabel:"背屈", joint:"ankle", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_ankle_plantarflexion", label:"足関節底屈 MMT", shortLabel:"底屈", joint:"ankle", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_toe_flexion", label:"足趾屈曲 MMT", shortLabel:"屈曲", joint:"toe", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_toe_extension", label:"足趾伸展 MMT", shortLabel:"伸展", joint:"toe", tab:"lower", factor:"下肢筋筋力低下"},
    {id:"mmt_trunk_flexion", label:"体幹屈曲 MMT", shortLabel:"屈曲", joint:"trunk", tab:"trunk", factor:"体幹筋筋力低下", sides:["center"]},
    {id:"mmt_trunk_extension", label:"体幹伸展 MMT", shortLabel:"伸展", joint:"trunk", tab:"trunk", factor:"体幹筋筋力低下", sides:["center"]}
];
const mmtQuickLegacyMap = {
    motor_a_mmt_shoulder_flexion:"mmt_shoulder_flexion",
    motor_a_mmt_shoulder_abduction:"mmt_shoulder_abduction",
    motor_a_mmt_elbow_extension:"mmt_elbow_extension",
    motor_a_mmt_wrist_extension:"mmt_wrist_extension",
    motor_a_mmt_knee_extension:"mmt_knee_extension",
    motor_a_mmt_hip_extension:"mmt_hip_extension",
    motor_a_hip_extension_mmt:"mmt_hip_extension"
};
let mmtQuickState = {};
let mmtQuickDraft = {};
let mmtQuickActiveTab = "upper";
let mmtQuickSelectedRegion = {joint:"shoulder",side:"right"};

const siasAssessmentGroups = [
    ["Motor",["motor_a_sias_knee_mouth","motor_a_sias_finger_function","motor_a_sias_hip_flexion","motor_a_sias_knee_extension","motor_a_sias_foot_pat"]],
    ["Sensory",["sensory_a_sias_upper_touch","sensory_a_sias_lower_touch","sensory_a_sias_upper_position","sensory_a_sias_lower_position"]],
    ["Muscle Tone",["motor_a_sias_upper_tone","motor_a_sias_lower_tone"]],
    ["ROM / Pain",["motor_a_sias_shoulder_rom","sensory_a_sias_pain"]],
    ["Trunk",["motor_a_sias_verticality","motor_a_sias_abdominal_strength"]],
    ["Higher Cortical Function",["perception_a_sias_visuospatial","communication_a_sias_language"]]
];
const siasAssessmentIds = new Set(siasAssessmentGroups.flatMap(([,ids])=>ids));
const hiddenSiasDuplicateIds = new Set(["system_a_sias_pain"]);
const coreRelocatedAssessmentIds = new Set([
    "core_cba","core_mmse_j","motor_a_fbs","motor_ten_meter_walk","motor_a_fact","core_fac","core_kohs","core_fma",
    "motor_selective_movement",
    ...siasAssessmentIds
]);

const mmtQuickRegions = {
    upper:[
        {joint:"shoulder",side:"left",label:"左肩関節",x:4,y:20,anchor:"left"},
        {joint:"shoulder",side:"right",label:"右肩関節",x:72,y:20,anchor:"right"},
        {joint:"elbow",side:"left",label:"左肘関節",x:4,y:36,anchor:"left"},
        {joint:"elbow",side:"right",label:"右肘関節",x:72,y:36,anchor:"right"},
        {joint:"forearm",side:"left",label:"左前腕",x:4,y:49,anchor:"left"},
        {joint:"forearm",side:"right",label:"右前腕",x:72,y:49,anchor:"right"},
        {joint:"wrist",side:"left",label:"左手関節",x:4,y:62,anchor:"left"},
        {joint:"wrist",side:"right",label:"右手関節",x:72,y:62,anchor:"right"},
        {joint:"finger",side:"left",label:"左手指",x:4,y:73,anchor:"left"},
        {joint:"finger",side:"right",label:"右手指",x:72,y:73,anchor:"right"}
    ],
    lower:[
        {joint:"hip",side:"left",label:"左股関節",x:5,y:36,anchor:"left"},
        {joint:"hip",side:"right",label:"右股関節",x:71,y:36,anchor:"right"},
        {joint:"knee",side:"left",label:"左膝関節",x:5,y:53,anchor:"left"},
        {joint:"knee",side:"right",label:"右膝関節",x:71,y:53,anchor:"right"},
        {joint:"ankle",side:"left",label:"左足関節",x:5,y:70,anchor:"left"},
        {joint:"ankle",side:"right",label:"右足関節",x:71,y:70,anchor:"right"},
        {joint:"toe",side:"left",label:"左足趾",x:5,y:83,anchor:"left"},
        {joint:"toe",side:"right",label:"右足趾",x:71,y:83,anchor:"right"}
    ],
    trunk:[
        {joint:"trunk",side:"center",label:"体幹",x:38,y:42,anchor:"center"}
    ]
};

mmtQuickItems.forEach(item=>{
    (item.sides || ["right","left"]).forEach(side=>{
        mmtQuickState[`${item.id}_${side}`] = "";
    });
});

function loadManualOrders(){
    try{
        return JSON.parse(localStorage.getItem(orderStorageKey) || "{}");
    }catch{
        return {};
    }
}

function saveManualOrders(){
    try{
        localStorage.setItem(orderStorageKey,JSON.stringify(manualOrders));
    }catch{
        // 並び順保存に失敗しても、画面上の操作は継続できる。
    }
}

function value(id){
    return (document.getElementById(id)?.value || "").trim();
}

function normalizeLifeMobilityRange(text){
    const raw = String(text ?? "").trim();
    if(!raw) return "";
    if(raw === "平地中心" || raw === "屋内") return "病棟内";
    if(raw === "階段可" || /階段/.test(raw)) return "院内";
    const allowed = new Set(["ベッド周囲","病室内","トイレまで","病棟内","院内","屋外","その他"]);
    if(allowed.has(raw)) return raw;
    if(/ベッド/.test(raw)) return "ベッド周囲";
    if(/病室/.test(raw)) return "病室内";
    if(/トイレ/.test(raw)) return "トイレまで";
    if(/病棟/.test(raw)) return "病棟内";
    if(/院内/.test(raw)) return "院内";
    if(/屋外|屋内外/.test(raw)) return "屋外";
    return "その他";
}

function normalizeFieldValue(id,val){
    return id === "admissionMobilityRange" || id === "dischargeMobilityRange" ? normalizeLifeMobilityRange(val) : val;
}

function normalizeGaitProfileMobilityRange(profile){
    if(!profile) return profile;
    return {
        ...profile,
        mobilityRange:toNullable(normalizeLifeMobilityRange(profile.mobilityRange))
    };
}

function numberValue(id){
    const n = Number(value(id));
    return Number.isFinite(n) ? n : 0;
}

function dataNumber(data,id){
    const n = Number(data?.[id]);
    return Number.isFinite(n) ? n : 0;
}

function esc(text){
    return String(text ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
}

function openAboutModal(){
    const modal = document.getElementById("aboutModal");
    if(!modal) return;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden","false");
    document.body.classList.add("modal-open");
    document.getElementById("aboutCloseButton")?.focus();
}

function closeAboutModal(){
    const modal = document.getElementById("aboutModal");
    if(!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden","true");
    document.body.classList.remove("modal-open");
}

function initializeAppMetaDisplay(){
    const setText = (id,text)=>{
        const el = document.getElementById(id);
        if(el) el.textContent = text;
    };
    setText("appMetaVersion",`${APP_META.name} ${APP_META.version}`);
    setText("appMetaCreator",`Created by ${APP_META.creator}`);
    setText("aboutTitle",APP_META.name);
    setText("aboutVersion",APP_META.version);
    setText("aboutReleaseDate",APP_META.releaseDate);
    setText("aboutCreator",APP_META.creator);
    setText("aboutStatus",APP_META.status);
}

function filledLabel(label,text){
    return text ? `${label}: ${text}` : "";
}

function getInputs(){
    const data = Object.fromEntries(fields.map(id=>[id,value(id)]));
    Object.assign(data,collectAssessmentMasterInputs());
    const assessmentRawInputs = collectAssessmentRawInputs();
    const normalizedAssessment = normalizeAssessmentInputsToClinicalData(assessmentRawInputs,window.assessmentInputMaster || {});
    Object.assign(data,normalizedAssessment.data);
    data.structuredAssessmentRawInputs = assessmentRawInputs;
    data.structuredAssessmentCandidates = normalizedAssessment.candidateFactors;
    data.structuredAssessmentSummary = normalizedAssessment.summary;
    if(!data.fim){
        const fimTotal = fimDefinitions.reduce((sum,[id])=>sum + dataNumber(data,id),0);
        if(fimTotal) data.fim = String(fimTotal);
    }
    return data;
}

function renderAssessmentBatteryFromMaster(){
    const mount = document.getElementById("batteryMasterMount");
    const master = window.assessmentInputMaster;
    if(!mount || !master){
        if(mount) mount.innerHTML = `<div class="simple-box">評価入力マスターが未読み込みです。既存入力欄を確認してください。</div>`;
        return;
    }
    const previousInputs = mount.querySelector("[data-assessment-id]") ? collectAssessmentRawInputs() : null;
    mount.innerHTML = `
        <section class="assessment-progress-panel">
            <div class="progress-ring" id="assessmentProgressRing" style="--progress:0">
                <span id="assessmentProgressPercent">0%</span>
            </div>
            <div>
                <strong>評価入力率</strong>
                <p id="assessmentProgressText">Core 0/0 / Optional 0 / Conditional 0</p>
            </div>
        </section>
        ${assessmentCategoryOrder.filter(category=>master[category]?.length).map((category,index)=>
            renderAssessmentCategory(category,master[category],index < 2)
        ).join("")}
        ${renderSupplementalAssessmentNotes()}
    `;
    hydrateAssessmentInputsFromLegacy();
    if(previousInputs) hydrateAssessmentRawEntries(previousInputs);
    updateAssessmentCompletion();
}

window.renderAssessmentBatteryFromMaster = renderAssessmentBatteryFromMaster;

function renderAssessmentCategory(category,items,open=false){
    if(category === "必須評価") return renderCoreAssessmentCategory(items,open);
    const isMotor = normalizeCategory(category) === "motor";
    const isSiasHost = isMotor;
    const representative = items.filter(item=>!isRelocatedCoreAssessment(item) && !isSiasAssessment(item) && item.inputRole !== "levelA" && !(isMotor && isMotorPowerCoreAssessment(item)));
    const levelA = items.filter(item=>!isRelocatedCoreAssessment(item) && !isSiasAssessment(item) && item.inputRole === "levelA" && !(isMotor && isMmtQuickLegacyAssessment(item)));
    const visibleCount = representative.length + levelA.length + (isMotor ? 1 : 0);
    return `
        <details class="input-section assessment-section" ${open ? "open" : ""}>
            <summary><span>${esc(category)}</span><small data-assessment-summary="${esc(category)}">0/${esc(visibleCount)}</small></summary>
            <div class="assessment-section-body">
                <div class="assessment-field-grid">
                    ${isMotor ? renderMmtQuickCard("core") : ""}
                    ${representative.map(renderAssessmentField).join("")}
                </div>
                ${(levelA.length || isMotor) ? `
                    <details class="assessment-detail-fold">
                        <summary>詳細評価を開く <span>${esc(levelA.length)}項目</span></summary>
                        <div class="assessment-field-grid detail">
                            ${levelA.map(renderAssessmentField).join("")}
                        </div>
                    </details>
                ` : ""}
                <label class="wide assessment-note-field">補足メモ
                    <textarea id="assessmentMemo-${esc(category)}" data-assessment-memo="${esc(category)}" placeholder="${esc(category)}の補足所見"></textarea>
                </label>
            </div>
        </details>
    `;
}

function renderCoreAssessmentCategory(items,open=false){
    const byId = assessmentItemsById(window.assessmentInputMaster || {},true);
    const commonItems = coreCommonAssessmentIds.map(id=>byId[id]).filter(Boolean);
    const cerebroItems = coreCerebrovascularAssessmentIds.map(id=>byId[id]).filter(Boolean);
    const cerebrovascularApplicable = isCerebrovascularCase();
    const totals = coreCompletionStats();
    return `
        <details class="input-section assessment-section core-assessment-section" ${open ? "open" : ""}>
            <summary>
                <span>${esc("必須評価")}</span>
                <small data-assessment-summary="必須評価">${esc(totals.completed)}/${esc(totals.total)}</small>
            </summary>
            <div class="assessment-section-body">
                <div class="core-subsection-head">
                    <strong>共通Core</strong>
                    <span id="coreCommonSummary">0/7</span>
                </div>
                <div class="assessment-field-grid">
                    ${renderFimCoreStatusCard()}
                    ${commonItems.filter(item=>item.id !== "core_fim_status").map(renderAssessmentField).join("")}
                </div>
                <div class="core-subsection-head">
                    <strong>脳血管Core</strong>
                    <span id="coreCerebrovascularSummary">${cerebrovascularApplicable ? "0/3" : "対象外"}</span>
                </div>
                ${cerebrovascularApplicable ? `
                    <div class="assessment-field-grid">
                        ${cerebroItems.map(item=>item.id === "sias_quick_virtual" ? renderSiasQuickCard("core") : renderAssessmentField(item)).join("")}
                    </div>
                ` : `<div class="simple-box core-not-applicable">脳血管疾患のみ対象</div>`}
                <label class="wide assessment-note-field">補足メモ
                    <textarea id="assessmentMemo-必須評価" data-assessment-memo="必須評価" placeholder="必須評価の補足所見"></textarea>
                </label>
            </div>
        </details>
    `;
}

function renderFimCoreStatusCard(){
    const stats = fimCompletionStats();
    return `
        <section class="assessment-field core-fim-status-card level-core">
            <div>
                <span class="assessment-label">FIM項目別入力 <em>core</em></span>
                <small>FIM項目別 18項目の入力完了をCoreに反映</small>
            </div>
            <div class="mmt-quick-summary" id="coreFimStatusSummary">入力済み ${esc(stats.completed)}/${esc(stats.total)}項目</div>
            <button type="button" class="secondary" onclick="focusAssessmentCategory('FIM項目別')">FIM項目別へ</button>
        </section>
    `;
}

function isCerebrovascularCase(){
    const text = `${value("diagnosis")} ${value("diseaseType")}`.toLowerCase();
    return cerebrovascularKeywords.some(keyword=>text.includes(keyword.toLowerCase()));
}

function isRelocatedCoreAssessment(item={}){
    return coreRelocatedAssessmentIds.has(item.id);
}

function isSiasAssessment(item={}){
    return siasAssessmentIds.has(item.id) || hiddenSiasDuplicateIds.has(item.id);
}

function isMmtQuickLegacyAssessment(item={}){
    return Boolean(mmtQuickLegacyMap[item.id]) || /MMT(股関節伸展|膝伸展|肩関節屈曲|肩関節外転|肘関節屈曲|肘関節伸展|手関節背屈|手指伸展|手指屈曲)|股関節伸展MMT/.test(item.label || "");
}

function isMotorPowerCoreAssessment(item={}){
    return item.inputRole !== "levelA" && /筋出力/.test(item.label || "");
}

function renderMmtQuickCard(level="levelA"){
    const summary = mmtQuickSummary(mmtQuickState);
    return `
        <section class="assessment-field mmt-quick-card level-${esc(level)}">
            <div>
                <span class="assessment-label">MMT <em>${esc(level)}</em></span>
                <small>人体イラストから左右別にMMTを入力</small>
            </div>
            <div class="mmt-quick-summary" id="mmtQuickCardSummary">${esc(summary.cardText)}</div>
            <button type="button" class="primary" onclick="openMmtQuickModal()">MMT</button>
        </section>
    `;
}

function renderSiasQuickCard(level="levelA"){
    const summary = siasQuickSummary();
    return `
        <section class="assessment-field sias-quick-card level-${esc(level)}">
            <div>
                <span class="assessment-label">SIAS <em>${esc(level)}</em></span>
                <small>SIAS各項目をまとめて入力</small>
            </div>
            <div class="mmt-quick-summary" id="siasQuickCardSummary">${esc(summary.cardText)}</div>
            <button type="button" class="primary" onclick="openSiasModal()">SIASを入力</button>
        </section>
    `;
}

function renderAssessmentField(item){
    const levelClass = `level-${item.requiredLevel || "optional"}`;
    return `
        <label class="assessment-field ${levelClass}">
            <span class="assessment-label">${esc(item.label)} <em>${esc(item.requiredLevel || "")}</em></span>
            ${renderAssessmentControl(item)}
            ${item.note ? `<details class="assessment-field-note"><summary>詳細</summary><p>${esc(item.note)}</p></details>` : ""}
        </label>
    `;
}

function renderAssessmentControl(item){
    const common = `id="assessment-${esc(item.id)}" data-assessment-id="${esc(item.id)}" data-assessment-category="${esc(item.category)}" onchange="updateAssessmentCompletion()" oninput="updateAssessmentCompletion()"`;
    if(item.inputRole === "activityOutcome"){
        return `
            <select ${common}><option value="">未入力</option>${(item.options || []).map(option=>`<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>
            <textarea class="fim-observation-input" id="assessment-${esc(item.id)}-observation" data-assessment-observation="${esc(item.id)}" placeholder="行動観察" oninput="updateAssessmentCompletion()"></textarea>
        `;
    }
    if(item.inputType === "select" || item.inputType === "multiSelect"){
        const multiple = item.inputType === "multiSelect" ? " multiple" : "";
        return `<select ${common}${multiple}><option value="">未入力</option>${(item.options || []).map(option=>`<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>`;
    }
    if(item.inputType === "number"){
        return `<input ${common} type="number" step="0.1" placeholder="数値">`;
    }
    if(item.inputType === "text"){
        return `<input ${common} type="text" placeholder="入力">`;
    }
    if(/groupedNumber/.test(item.inputType || "")){
        return `
            <div class="grouped-assessment-control">
                <input id="assessment-${esc(item.id)}-systolic" data-assessment-raw="${esc(item.id)}" type="number" step="1" placeholder="収縮期" oninput="updateAssessmentCompletion()">
                <input id="assessment-${esc(item.id)}-diastolic" data-assessment-raw="${esc(item.id)}" type="number" step="1" placeholder="拡張期" oninput="updateAssessmentCompletion()">
                <select ${common}><option value="">未入力</option>${(item.options || []).map(option=>`<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>
            </div>
        `;
    }
    if(/numberWithInterpretation/.test(item.inputType || "")){
        return `
            <div class="grouped-assessment-control">
                <input id="assessment-${esc(item.id)}-raw" data-assessment-raw="${esc(item.id)}" type="number" step="0.1" placeholder="数値" oninput="updateAssessmentCompletion()">
                <select ${common}><option value="">未入力</option>${(item.options || []).map(option=>`<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>
            </div>
        `;
    }
    if(/textWithInterpretation/.test(item.inputType || "")){
        return `
            <div class="grouped-assessment-control">
                <input id="assessment-${esc(item.id)}-raw" data-assessment-raw="${esc(item.id)}" type="text" placeholder="結果メモ" oninput="updateAssessmentCompletion()">
                <select ${common}><option value="">未入力</option>${(item.options || []).map(option=>`<option value="${esc(option)}">${esc(option)}</option>`).join("")}</select>
            </div>
        `;
    }
    return `<input ${common} type="text" placeholder="入力">`;
}

function openSiasModal(){
    ensureSiasModal();
    renderSiasModal();
    document.body.classList.add("modal-open");
    document.getElementById("siasModal")?.classList.remove("hidden");
}

function closeSiasModal(){
    document.getElementById("siasModal")?.classList.add("hidden");
    document.body.classList.remove("modal-open");
    updateSiasQuickCardSummary();
    updateAssessmentCompletion();
}

function ensureSiasModal(){
    if(document.getElementById("siasModal")) return;
    document.body.insertAdjacentHTML("beforeend", `
        <div id="siasModal" class="mmt-modal hidden" role="dialog" aria-modal="true" aria-labelledby="siasModalTitle">
            <div class="mmt-modal-backdrop" onclick="closeSiasModal()"></div>
            <div class="mmt-modal-panel sias-modal-panel">
                <header class="mmt-modal-head">
                    <div>
                        <p class="eyebrow">脳卒中評価バッテリー</p>
                        <h3 id="siasModalTitle">SIAS</h3>
                    </div>
                    <button type="button" class="icon-button" aria-label="閉じる" onclick="closeSiasModal()">×</button>
                </header>
                <div id="siasModalBody"></div>
                <footer class="mmt-modal-actions">
                    <button type="button" class="primary" onclick="closeSiasModal()">完了</button>
                </footer>
            </div>
        </div>
    `);
}

function renderSiasModal(){
    const body = document.getElementById("siasModalBody");
    if(!body) return;
    const previousInputs = collectAssessmentRawInputs();
    const itemsById = assessmentItemsById(window.assessmentInputMaster || {});
    body.innerHTML = `
        <div class="sias-modal-summary" id="siasModalSummary">${esc(siasQuickSummary().cardText)}</div>
        <div class="sias-group-grid">
            ${siasAssessmentGroups.map(([group,ids])=>`
                <section class="sias-input-group">
                    <h4>${esc(group)}</h4>
                    <div class="sias-field-list">
                        ${ids.map(id=>itemsById[id]).filter(Boolean).map(renderAssessmentField).join("")}
                    </div>
                </section>
            `).join("")}
        </div>
    `;
    hydrateSiasModalInputs(previousInputs);
    updateSiasQuickCardSummary();
}

function hydrateSiasModalInputs(rawInputs){
    [...siasAssessmentIds].forEach(id=>{
        const entry = rawInputs?.[id];
        if(!entry) return;
        const control = document.querySelector(`[data-assessment-id="${cssEscape(id)}"]`);
        const rawControls = [...document.querySelectorAll(`[data-assessment-raw="${cssEscape(id)}"]`)];
        if(control && entry.value !== undefined) control.value = entry.value;
        if(rawControls.length && entry.raw){
            String(entry.raw).split("/").forEach((value,index)=>{
                if(rawControls[index]) rawControls[index].value = value;
            });
        }
    });
}

function hydrateAssessmentRawEntries(rawInputs){
    Object.entries(rawInputs || {}).forEach(([id,entry])=>{
        if(id.startsWith("mmt_")){
            mmtQuickState[id] = entry?.value || "";
            return;
        }
        const control = document.querySelector(`[data-assessment-id="${cssEscape(id)}"]`);
        const rawControls = [...document.querySelectorAll(`[data-assessment-raw="${cssEscape(id)}"]`)];
        const observationControl = document.querySelector(`[data-assessment-observation="${cssEscape(id)}"]`);
        if(control && entry?.value !== undefined) control.value = entry.value;
        if(observationControl && entry?.observation !== undefined) observationControl.value = entry.observation;
        if(rawControls.length && entry?.raw){
            String(entry.raw).split("/").forEach((value,index)=>{
                if(rawControls[index]) rawControls[index].value = value;
            });
        }
    });
}

function siasQuickSummary(){
    const entries = siasAssessmentEntries();
    const entered = entries.filter(entry=>entry.value || entry.raw);
    const abnormal = entries.filter(entry=>siasEntryIsAbnormal(entry));
    const abnormalGroups = siasAssessmentGroups
        .map(([group,ids])=>[group,entries.filter(entry=>ids.includes(entry.item?.id) && siasEntryIsAbnormal(entry)).length])
        .filter(([,count])=>count)
        .map(([group])=>group);
    const abnormalText = abnormal.length ? `低下または異常あり: ${abnormalGroups.join("、") || `${abnormal.length}項目`}` : "異常なしまたは未入力";
    return {
        enteredCount:entered.length,
        totalCount:siasAssessmentIds.size,
        abnormalCount:abnormal.length,
        abnormalGroups,
        cardText:`入力済み ${entered.length}/${siasAssessmentIds.size}項目 / ${abnormalText}`
    };
}

function siasAssessmentEntries(){
    const rawInputs = collectAssessmentRawInputs();
    return [...siasAssessmentIds].map(id=>rawInputs[id]).filter(Boolean);
}

function siasEntryIsAbnormal(entry){
    const selected = entry?.value || "";
    const raw = entry?.raw || "";
    if(!selected && !raw) return false;
    const severity = assessmentSeverity(entry.item,selected,raw);
    return ["mild","moderate","severe"].includes(severity);
}

function updateSiasQuickCardSummary(){
    const summary = siasQuickSummary();
    const card = document.getElementById("siasQuickCardSummary");
    const modal = document.getElementById("siasModalSummary");
    if(card) card.textContent = summary.cardText;
    if(modal) modal.textContent = summary.cardText;
}

function openMmtQuickModal(){
    mmtQuickDraft = {...mmtQuickState};
    ensureMmtQuickModal();
    renderMmtQuickModal();
    document.body.classList.add("modal-open");
    document.getElementById("mmtQuickModal")?.classList.remove("hidden");
}

function closeMmtQuickModal(){
    document.getElementById("mmtQuickModal")?.classList.add("hidden");
    document.body.classList.remove("modal-open");
}

function applyMmtQuickModal(){
    mmtQuickState = {...mmtQuickDraft};
    closeMmtQuickModal();
    updateMmtQuickCardSummary();
    updateAssessmentCompletion();
}

function ensureMmtQuickModal(){
    if(document.getElementById("mmtQuickModal")) return;
    document.body.insertAdjacentHTML("beforeend", `
        <div id="mmtQuickModal" class="mmt-modal hidden" role="dialog" aria-modal="true" aria-labelledby="mmtQuickTitle">
            <div class="mmt-modal-backdrop" onclick="closeMmtQuickModal()"></div>
            <div class="mmt-modal-panel">
                <header class="mmt-modal-head">
                    <div>
                        <p class="eyebrow">Motor 詳細評価</p>
                        <h3 id="mmtQuickTitle">MMT</h3>
                    </div>
                    <button type="button" class="icon-button" aria-label="閉じる" onclick="closeMmtQuickModal()">×</button>
                </header>
                <div id="mmtQuickModalBody"></div>
                <footer class="mmt-modal-actions">
                    <button type="button" class="secondary" onclick="closeMmtQuickModal()">キャンセル</button>
                    <button type="button" class="primary" onclick="applyMmtQuickModal()">適用</button>
                </footer>
            </div>
        </div>
    `);
}

function renderMmtQuickModal(){
    const body = document.getElementById("mmtQuickModalBody");
    if(!body) return;
    body.innerHTML = `
        <div class="mmt-tabs" role="tablist" aria-label="MMT部位">
            ${[
                ["upper","上肢"],
                ["lower","下肢"],
                ["trunk","体幹"]
            ].map(([tab,label])=>`
                <button type="button" class="${mmtQuickActiveTab === tab ? "active" : ""}" onclick="setMmtQuickTab('${tab}')">${label}</button>
            `).join("")}
        </div>
        <div class="mmt-modal-grid">
            <div class="mmt-body-map">
                ${renderMmtBodyMap(mmtQuickActiveTab)}
                <div class="mmt-state-legend">
                    <span><i class="not-entered"></i>未入力</span>
                    <span><i class="entered"></i>入力済み</span>
                    <span><i class="asymmetry"></i>左右差</span>
                    <span><i class="low"></i>低下</span>
                </div>
            </div>
            <aside class="mmt-input-panel">
                ${renderMmtRegionEditor()}
            </aside>
        </div>
    `;
}

function setMmtQuickTab(tab){
    mmtQuickActiveTab = tab;
    const first = mmtQuickItems.find(item=>item.tab === tab);
    if(first){
        mmtQuickSelectedRegion = {joint:first.joint,side:(first.sides || ["right"])[0]};
    }
    renderMmtQuickModal();
}

function selectMmtQuickRegion(joint,side){
    mmtQuickSelectedRegion = {joint,side};
    renderMmtQuickModal();
}

function setMmtQuickValue(key,value){
    mmtQuickDraft[key] = value === "未入力" ? "" : value;
    renderMmtQuickModal();
}

function renderMmtBodyMap(tab){
    const region = ({joint,side,label,x,y,anchor})=>{
        const state = mmtRegionState(joint,side,mmtQuickDraft);
        const active = mmtQuickSelectedRegion.joint === joint && mmtQuickSelectedRegion.side === side ? " active" : "";
        const badge = mmtRegionBadge(joint,side,mmtQuickDraft);
        return `
            <button type="button" class="mmt-region ${anchor} ${state}${active}" style="left:${x}%;top:${y}%;" onclick="selectMmtQuickRegion('${joint}','${side}')" aria-label="${esc(label)}">
                <span>${esc(label)}</span>
                ${badge ? `<b>${esc(badge)}</b>` : ""}
            </button>
        `;
    };
    return `
        <div class="mmt-figure full-body ${esc(tab)}">
            ${renderMmtFigureSvg(tab)}
            ${(mmtQuickRegions[tab] || []).map(region).join("")}
        </div>
    `;
}

function renderMmtFigureSvg(tab){
    if(tab === "lower") return renderMmtLowerBodySvg();
    return renderMmtUpperBodySvg();
}

function renderMmtUpperBodySvg(){
    return `
        <svg viewBox="0 0 448 500" aria-hidden="true" class="mmt-full-body-svg mmt-upper-body-svg">
            <circle class="mmt-silhouette-head" cx="224" cy="58" r="48"></circle>
            <path class="mmt-silhouette-outline" d="
                M139 129
                C102 131 72 151 56 185
                C45 210 43 235 43 274
                L43 365
                C43 388 59 405 81 405
                C103 405 118 388 118 365
                L118 241
                C118 232 124 226 132 226
                C140 226 146 233 146 242
                L146 470
                L302 470
                L302 242
                C302 233 308 226 316 226
                C324 226 330 232 330 241
                L330 365
                C330 388 345 405 367 405
                C389 405 405 388 405 365
                L405 274
                C405 235 403 210 392 185
                C376 151 346 131 309 129
                C268 124 180 124 139 129
                Z
            "></path>
        </svg>
    `;
}

function renderMmtLowerBodySvg(){
    return `
        <svg viewBox="0 0 448 500" aria-hidden="true" class="mmt-full-body-svg mmt-lower-body-svg">
            <path class="mmt-silhouette-outline" d="
                M132 44
                C154 24 294 24 316 44
                C334 63 344 98 338 128
                C333 154 318 178 303 202
                L303 270
                C303 302 314 334 319 366
                L329 434
                C333 462 313 486 286 486
                C263 486 247 468 246 443
                L238 309
                C237 296 211 296 210 309
                L202 443
                C201 468 185 486 162 486
                C135 486 115 462 119 434
                L129 366
                C134 334 145 302 145 270
                L145 202
                C130 178 115 154 110 128
                C104 98 114 63 132 44
                Z
            "></path>
        </svg>
    `;
}

function renderMmtRegionEditor(){
    const {joint,side} = mmtQuickSelectedRegion;
    const items = mmtQuickItems.filter(item=>item.joint === joint && (item.sides || ["right","left"]).includes(side));
    const sideLabel = side === "right" ? "右" : side === "left" ? "左" : "";
    const title = side === "center" ? mmtJointLabel(joint) : `${sideLabel}${mmtJointLabel(joint)}`;
    return `
        <div class="mmt-panel-title">
            <strong>${esc(title)}</strong>
            <span>${esc(items.length ? "0〜5で選択" : "部位を選択してください")}</span>
        </div>
        <div class="mmt-score-list">
            ${items.map(item=>{
                const key = `${item.id}_${side}`;
                const value = mmtQuickDraft[key] || "";
                return `
                    <label class="mmt-score-row">
                        <span>${esc(item.label)}</span>
                        <select onchange="setMmtQuickValue('${key}',this.value)">
                            ${mmtQuickOptions.map(option=>`<option value="${esc(option)}" ${(!value && option === "未入力") || value === option ? "selected" : ""}>${esc(option)}</option>`).join("")}
                        </select>
                    </label>
                `;
            }).join("")}
        </div>
    `;
}

function mmtJointLabel(joint){
    return {shoulder:"肩関節",elbow:"肘関節",forearm:"前腕",wrist:"手関節",finger:"手指",hip:"股関節",knee:"膝関節",ankle:"足関節",toe:"足趾",trunk:"体幹"}[joint] || joint;
}

function mmtRegionState(joint,side,state){
    const items = mmtQuickItems.filter(item=>item.joint === joint && (item.sides || ["right","left"]).includes(side));
    const values = items.map(item=>state[`${item.id}_${side}`]).filter(Boolean);
    if(values.some(value=>Number(value) <= 2)) return "low";
    if(side === "right" || side === "left"){
        const opposite = side === "right" ? "left" : "right";
        const asymmetry = items.some(item=>{
            const value = state[`${item.id}_${side}`];
            const pair = state[`${item.id}_${opposite}`];
            return value && pair && value !== pair;
        });
        if(asymmetry) return "asymmetry";
    }
    return values.length ? "entered" : "not-entered";
}

function mmtRegionBadge(joint,side,state){
    const values = mmtQuickItems
        .filter(item=>item.joint === joint && (item.sides || ["right","left"]).includes(side))
        .map(item=>state[`${item.id}_${side}`])
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite);
    if(!values.length) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    return min === max ? String(min) : `${min}-${max}`;
}

function mmtQuickSummary(state){
    const enteredItems = mmtQuickItems.flatMap(item=>(item.sides || ["right","left"]).map(side=>({item,side,value:state[`${item.id}_${side}`]}))).filter(row=>row.value);
    const enteredRegions = new Set(enteredItems.map(row=>`${row.item.joint}_${row.side}`));
    const asymmetry = mmtQuickItems.filter(item=>{
        if(item.sides?.includes("center")) return false;
        const right = state[`${item.id}_right`];
        const left = state[`${item.id}_left`];
        return right && left && right !== left;
    }).length;
    const low = enteredItems.filter(row=>Number(row.value) <= 2).length;
    return {
        enteredCount:enteredItems.length,
        enteredRegions:enteredRegions.size,
        asymmetry,
        low,
        cardText:enteredItems.length ? `入力済み ${enteredRegions.size}部位 / 左右差 ${asymmetry}項目 / 低下 ${low}項目` : "未入力"
    };
}

function updateMmtQuickCardSummary(){
    const el = document.getElementById("mmtQuickCardSummary");
    if(el) el.textContent = mmtQuickSummary(mmtQuickState).cardText;
}

function resetMmtQuickState(){
    Object.keys(mmtQuickState).forEach(key=>{
        mmtQuickState[key] = "";
    });
}

function migrateLegacyMmtRawToQuickState(rawInputs){
    Object.entries(mmtQuickLegacyMap).forEach(([legacyId,quickBaseId])=>{
        const value = rawInputs?.[legacyId]?.value || "";
        if(!value || value === "未評価") return;
        ["right","left"].forEach(side=>{
            const key = `${quickBaseId}_${side}`;
            if(key in mmtQuickState && !mmtQuickState[key]) mmtQuickState[key] = value;
        });
    });
}

function renderSupplementalAssessmentNotes(){
    return `
        <details class="input-section assessment-section" open>
            <summary>補足自由記載</summary>
            <div class="form-grid battery-grid">
                <label class="wide">歩行観察<textarea id="gait" placeholder="例：麻痺側立脚短縮、膝折れ不安、方向転換でふらつき"></textarea></label>
                <label class="wide">ADL観察<textarea id="adl" placeholder="例：トイレ移乗は手すり使用で見守り"></textarea></label>
                <label class="wide">観察所見・自由記載<textarea id="freeText" placeholder="例：Tstで骨盤後退、非麻痺側偏重、本人・家族発言など"></textarea></label>
                <label class="wide">特記事項<textarea id="assessmentSpecialNotes" placeholder="セレクトでは表現しきれない評価上の注意点"></textarea></label>
            </div>
        </details>
    `;
}

function collectAssessmentRawInputs(){
    const master = window.assessmentInputMaster || {};
    const byId = assessmentItemsById(master);
    const rawInputs = Object.fromEntries(Object.keys(byId).map(id=>{
        const control = document.querySelector(`[data-assessment-id="${cssEscape(id)}"]`);
        const rawControls = [...document.querySelectorAll(`[data-assessment-raw="${cssEscape(id)}"]`)];
        const raw = rawControls.map(input=>input.value).filter(Boolean).join("/");
        const observation = document.querySelector(`[data-assessment-observation="${cssEscape(id)}"]`)?.value?.trim() || "";
        return [id,{item:byId[id],value:control?.value || "",raw,observation}];
    }));
    Object.assign(rawInputs,collectMmtQuickRawInputs());
    return rawInputs;
}

function collectMmtQuickRawInputs(){
    const entries = {};
    mmtQuickItems.forEach(item=>{
        (item.sides || ["right","left"]).forEach(side=>{
            const id = `${item.id}_${side}`;
            const value = mmtQuickState[id] || "";
            entries[id] = {
                item:mmtQuickAssessmentItem(item,side),
                value,
                raw:""
            };
        });
    });
    return entries;
}

function mmtQuickAssessmentItem(item,side){
    const sideLabel = side === "right" ? "右" : side === "left" ? "左" : "";
    const label = side === "center" ? item.label : `${sideLabel}${item.label}`;
    return {
        id:`${item.id}_${side}`,
        category:"Motor",
        label,
        inputRole:"levelA",
        requiredLevel:"optional",
        inputType:"select",
        options:mmtQuickOptions,
        severityMap:{未入力:"unknown",0:"severe",1:"severe",2:"severe",3:"moderate",4:"mild",5:"none"},
        mapsToFactors:[item.factor],
        evidenceTerms:[label],
        normalValues:["5"],
        unknownValues:["未入力","未評価"],
        positiveValues:["0","1","2","3","4"],
        factorId:canonicalMotorFactorId(item.factor,{category:"Motor"})
    };
}

function collectAssessmentMasterInputs(){
    const data = {};
    const rawInputs = collectAssessmentRawInputs();
    Object.entries(rawInputs).forEach(([id,entry])=>{
        const legacyId = assessmentLegacyFieldMap[id];
        if(!legacyId) return;
        const value = bridgeAssessmentValueToLegacy(entry);
        if(value !== "") data[legacyId] = value;
    });
    const memoText = [...document.querySelectorAll("[data-assessment-memo]")].map(el=>el.value.trim()).filter(Boolean).join("\n");
    const special = value("assessmentSpecialNotes");
    if(memoText || special){
        data.sensation = [data.sensation, memoText, special].filter(Boolean).join("\n");
    }
    return data;
}

function bridgeAssessmentValueToLegacy(entry){
    const selected = entry.value || "";
    const raw = entry.raw || "";
    if(entry.item?.id?.startsWith("mmt_")) return "";
    if(raw && !selected) return raw;
    if(!selected) return "";
    if(/fim_/.test(entry.item.id)) return selected === "未評価" ? "" : selected;
    if(entry.item.inputRole === "representative" || entry.item.inputRole === "levelA"){
        const severity = assessmentSeverity(entry.item,selected,raw);
        if(severity === "unknown") return "";
        if(["none","mild","moderate","severe"].includes(severity)) return severity;
    }
    return assessmentLegacyValueMap[selected] || selected;
}

function normalizeAssessmentInputsToClinicalData(assessmentInputs,master){
    const data = {};
    const candidateFactors = [];
    const summary = {positive:0,normal:0,unknown:0};
    Object.values(assessmentInputs || {}).forEach(entry=>{
        const item = entry.item;
        if(!item) return;
        const selected = entry.value || "";
        const raw = entry.raw || "";
        if(!selected && !raw) return;
        if(selected === "未入力") return;
        const severity = assessmentSeverity(item,selected,raw);
        if(severity === "none") summary.normal += 1;
        if(severity === "unknown") summary.unknown += 1;
        if(["mild","moderate","severe"].includes(severity)) summary.positive += 1;
        if(item.inputRole === "activityOutcome") return;
        if(!["mild","moderate","severe"].includes(severity)) return;
        resolveAssessmentFactorNames(item,selected).forEach(factorName=>{
            candidateFactors.push(buildStructuredAssessmentCandidate(item,factorName,severity,selected,raw));
        });
    });
    candidateFactors.push(...buildCrossCategoryPerceptionCandidates(assessmentInputs));
    applyVestibularAssessmentConfidence(candidateFactors,assessmentInputs);
    applyPerceptionAssessmentConfidence(candidateFactors);
    applyCognitiveAssessmentConfidence(candidateFactors);
    applySystemAssessmentRules(candidateFactors,assessmentInputs);
    applyCommunicationAssessmentConfidence(candidateFactors);
    data.fimObservations = Object.fromEntries(Object.values(assessmentInputs || {})
        .filter(entry=>entry.item?.inputRole === "activityOutcome" && entry.observation)
        .map(entry=>[assessmentLegacyFieldMap[entry.item.id] || entry.item.id,entry.observation]));
    candidateFactors.push(...buildFimObservationCandidates(assessmentInputs));
    data.structuredAssessmentEvidence = candidateFactors.map(item=>item.evidence[0]).join("\n");
    return {data,candidateFactors,summary};
}

function buildCrossCategoryPerceptionCandidates(assessmentInputs){
    const crossLinks = [
        ["sensory_a_sias_upper_position","身体位置認識低下"],
        ["sensory_a_sias_lower_position","身体位置認識低下"],
        ["motor_a_sias_verticality","Pusher傾向"]
    ];
    return crossLinks.flatMap(([id,factor])=>{
        const entry = assessmentInputs?.[id];
        if(!entry?.item) return [];
        const selected = entry.value || "";
        const raw = entry.raw || "";
        const severity = assessmentSeverity(entry.item,selected,raw);
        if(!["mild","moderate","severe"].includes(severity)) return [];
        return [buildCrossCategoryAssessmentCandidate(entry,factor,"perception",severity)];
    });
}

function buildCrossCategoryAssessmentCandidate(entry,factorName,categoryKey,severity){
    const item = entry.item;
    const selected = entry.value || "";
    const raw = entry.raw || "";
    const evidenceLabel = item.label || factorName;
    const evidenceText = `${evidenceLabel}: ${selected || raw}${raw && selected ? ` (${raw})` : ""}`;
    return {
        id:`assessment-${categoryKey}-${normalizeText(factorName)}-${normalizeText(item.id)}`,
        category:categoryLabels[categoryKey] || categoryKey,
        categoryKey,
        factor:factorName,
        label:factorName,
        sourceActivityComponent:"評価バッテリー",
        sourceAbility:evidenceLabel,
        relatedActivityLimitations:[],
        relatedComponents:[],
        relatedFimCandidates:[],
        evidenceLevel:"A",
        matchedEvidence:[{level:"A",text:evidenceText,term:factorName}],
        evidence:[evidenceText],
        evidenceObjects:[{level:"A",matchedText:evidenceText,term:factorName}],
        supplementalEvidence:[],
        supplementalEvidenceObjects:[],
        assessments:[evidenceLabel],
        status:"弱採用",
        confidence:"medium",
        reason:`${evidenceLabel}の異常を${factorName}の根拠評価としてPerceptionへ反映。`,
        severity,
        source:"assessmentInputMaster"
    };
}

function applyVestibularAssessmentConfidence(candidates,assessmentInputs){
    const isPositive = id=>{
        const entry = assessmentInputs?.[id] || {};
        const selected = entry.value || "";
        const raw = entry.raw || "";
        return ["mild","moderate","severe"].includes(assessmentSeverity(entry.item,selected,raw));
    };
    const hit = isPositive("sensory_a_head_impulse");
    const dhi = isPositive("sensory_a_dhi");
    candidates.forEach(candidate=>{
        if(candidate.factor !== "前庭感覚処理低下") return;
        const source = candidate.sourceAbility || "";
        if(/Head Impulse|Dizziness Handicap|DHI/.test(source)){
            candidate.confidence = hit && dhi ? "high" : "medium";
            candidate.status = "弱採用";
            candidate.reason = hit && dhi
                ? "Head Impulse TestとDHIの異常から前庭感覚処理低下の根拠として採用。"
                : `${source}の異常から前庭感覚処理低下の根拠として採用。`;
            return;
        }
        if(/Romberg/.test(source)){
            candidate.confidence = "low";
            candidate.status = "追加確認";
            candidate.evidenceLevel = "B";
            candidate.matchedEvidence = (candidate.matchedEvidence || []).map(item=>({...item,level:"B"}));
            candidate.evidenceObjects = (candidate.evidenceObjects || []).map(item=>({...item,level:"B"}));
            candidate.reason = "Romberg陽性のみでは前庭感覚処理低下は追加確認として扱う。";
        }
    });
}

function applyPerceptionAssessmentConfidence(candidates){
    const targets = new Set(["身体位置認識低下","身体所有感低下","空間認識低下","視覚情報処理低下","半側空間無視","Pusher傾向"]);
    const byFactor = candidates.reduce((acc,candidate)=>{
        if((candidate.categoryKey || normalizeCategory(candidate.category)) !== "perception" || !targets.has(candidate.factor)) return acc;
        (acc[candidate.factor] ||= []).push(candidate);
        return acc;
    },{});
    Object.values(byFactor).forEach(group=>{
        const evidenceCount = new Set(group.flatMap(candidate=>candidate.evidence || []).filter(Boolean)).size;
        group.forEach(candidate=>{
            if(candidate.sourceActivityComponent === "観察所見・自由記載"){
                candidate.confidence = candidate.confidence || "low";
                candidate.status = candidate.status || "追加確認";
                return;
            }
            candidate.confidence = evidenceCount >= 2 ? "high" : "medium";
            if(candidate.status !== "採用") candidate.status = "弱採用";
            if(evidenceCount >= 2) candidate.reason = `${candidate.factor}に複数の根拠評価があるため信頼度高として扱う。`;
        });
    });
}

function applyCognitiveAssessmentConfidence(candidates){
    const targets = new Set(["注意機能低下","ワーキングメモリ低下","遂行機能低下","病識低下","判断力低下","抑制機能低下","認知的柔軟性低下","自己モニタリング低下"]);
    const byFactor = candidates.reduce((acc,candidate)=>{
        if((candidate.categoryKey || normalizeCategory(candidate.category)) !== "cognitive" || !targets.has(candidate.factor)) return acc;
        (acc[candidate.factor] ||= []).push(candidate);
        return acc;
    },{});
    Object.values(byFactor).forEach(group=>{
        const evidenceCount = new Set(group.flatMap(candidate=>candidate.evidence || []).filter(Boolean)).size;
        group.forEach(candidate=>{
            if(candidate.sourceActivityComponent === "観察所見・自由記載"){
                candidate.confidence = "low";
                candidate.status = "追加確認";
                return;
            }
            candidate.confidence = evidenceCount >= 2 ? "high" : "medium";
            if(candidate.status !== "採用") candidate.status = "弱採用";
            if(evidenceCount >= 2) candidate.reason = `${candidate.factor}に複数の根拠評価があるため信頼度高として扱う。`;
        });
    });
}

function applySystemAssessmentRules(candidates,assessmentInputs){
    const hasPainImpact = Object.values(assessmentInputs || {}).some(entry=>{
        const item = entry.item;
        if(!item || normalizeCategory(item.category) !== "system") return false;
        const text = `${item.label || ""} ${entry.value || ""} ${entry.raw || ""}`;
        return /疼痛.*(睡眠|活動量|疲労|全身|生活)|睡眠.*疼痛|活動量.*疼痛|易疲労.*疼痛/.test(text);
    });
    candidates.forEach(candidate=>{
        if((candidate.categoryKey || normalizeCategory(candidate.category)) !== "system") return;
        if(candidate.factor === "疼痛関連全身反応" && /^(NRS|VAS|SIAS 疼痛)$/.test(candidate.sourceAbility || "") && !hasPainImpact){
            candidate.status = "追加確認";
            candidate.confidence = "low";
            candidate.reason = "NRS/VAS単独では局所疼痛の可能性があるため、Systemでは全身反応・生活影響の追加確認として扱う。";
        }
    });
    applyGenericCategoryConfidence(candidates,"system",new Set(["呼吸機能低下","循環機能低下","易疲労性","全身持久力低下","自律神経機能障害","嚥下機能低下","排泄機能障害","睡眠障害","栄養状態不良","疼痛関連全身反応"]));
}

function applyCommunicationAssessmentConfidence(candidates){
    const targets = new Set(["失語症","構音障害","発語失行","言語理解障害","言語表出障害"]);
    const byFactor = candidates.reduce((acc,candidate)=>{
        if((candidate.categoryKey || normalizeCategory(candidate.category)) !== "communication" || !targets.has(candidate.factor)) return acc;
        (acc[candidate.factor] ||= []).push(candidate);
        return acc;
    },{});
    Object.values(byFactor).forEach(group=>{
        const evidence = group.flatMap(candidate=>candidate.evidence || []).filter(Boolean);
        const evidenceCount = new Set(evidence).size;
        const hasSias = evidence.some(text=>/SIAS\s*言語/.test(text));
        const hasSpecialTest = evidence.some(text=>/(SLTA|WAB|失語症検査|Token Test|構音評価|発話明瞭度|AMSD|発語失行評価|口腔顔面失行評価|呼称課題|復唱課題)/i.test(text));
        group.forEach(candidate=>{
            if(candidate.sourceActivityComponent === "観察所見・自由記載"){
                candidate.confidence = "low";
                candidate.status = "追加確認";
                return;
            }
            candidate.confidence = evidenceCount >= 2 || (hasSias && hasSpecialTest) ? "high" : "medium";
            if(candidate.status !== "採用") candidate.status = "弱採用";
            if(hasSias && hasSpecialTest) candidate.reason = `${candidate.factor}にSIAS言語と専門評価の複数根拠があるため信頼度高として扱う。`;
        });
    });
}

function applyGenericCategoryConfidence(candidates,categoryKey,targets){
    const byFactor = candidates.reduce((acc,candidate)=>{
        if((candidate.categoryKey || normalizeCategory(candidate.category)) !== categoryKey || !targets.has(candidate.factor)) return acc;
        (acc[candidate.factor] ||= []).push(candidate);
        return acc;
    },{});
    Object.values(byFactor).forEach(group=>{
        const evidenceCount = new Set(group.flatMap(candidate=>candidate.evidence || []).filter(Boolean)).size;
        group.forEach(candidate=>{
            if(candidate.status === "追加確認") return;
            candidate.confidence = evidenceCount >= 2 ? "high" : "medium";
            if(candidate.status !== "採用") candidate.status = "弱採用";
            if(evidenceCount >= 2) candidate.reason = `${candidate.factor}に複数の根拠評価があるため信頼度高として扱う。`;
        });
    });
}

function buildFimObservationCandidates(assessmentInputs){
    const candidates = [];
    Object.values(assessmentInputs || {}).forEach(entry=>{
        const item = entry.item;
        const observation = entry.observation || "";
        const score = entry.value || "";
        if(item?.inputRole !== "activityOutcome" || !observation || !score || ["6","7","未評価"].includes(score)) return;
        const baseEvidence = `${item.label} 行動観察: ${observation}`;
        const addCandidate = ({categoryKey,factor,status="追加確認",confidence="low",severity="mild"})=>{
            candidates.push({
                id:`fim-observation-${categoryKey}-${normalizeText(factor)}-${normalizeText(item.id)}`,
                category:categoryLabels[categoryKey] || item.category,
                categoryKey,
                factor,
                label:factor,
                sourceActivityComponent:`FIM ${item.label}`,
                sourceAbility:"行動観察",
                relatedActivityLimitations:[item.label],
                relatedComponents:fimComponents(item.label),
                relatedFimCandidates:[item.label],
                evidenceLevel:"B",
                matchedEvidence:[{level:"B",text:baseEvidence,term:factor}],
                evidence:[baseEvidence],
                evidenceObjects:[{level:"B",matchedText:baseEvidence,term:factor}],
                supplementalEvidence:[],
                supplementalEvidenceObjects:[],
                assessments:["FIM行動観察"],
                status,
                confidence,
                reason:`FIM減点理由の行動観察から${factor}の候補として追加確認。`,
                severity,
                source:"fimObservation"
            });
        };
        if(/左側|左を|左の|左.*(ぶつ|接触|見落|無視)|見落とす|見落し|ぶつかる|接触/.test(observation)){
            addCandidate({categoryKey:"perception",factor:"半側空間無視",status:"弱採用",confidence:"medium"});
            addCandidate({categoryKey:"perception",factor:"空間認識低下",status:"追加確認",confidence:"low"});
        }
        if(/注意|安全確認|確認不足|逸れる|集中|危険予測|判断/.test(observation)){
            addCandidate({categoryKey:"cognitive",factor:"注意機能低下"});
            if(/判断|危険予測|安全確認/.test(observation)) addCandidate({categoryKey:"cognitive",factor:"判断力低下"});
        }
        if(/疲労|疲れる|後半|持久|ふらつきが増える|息切れ/.test(observation)){
            addCandidate({categoryKey:"system",factor:"易疲労性"});
            addCandidate({categoryKey:"system",factor:"全身持久力低下"});
        }
    });
    return candidates;
}

function resolveAssessmentFactorNames(item,selected){
    if(/sias_.*_tone/.test(item?.id || "")){
        if(selected === "低下") return ["筋緊張低下"];
        if(selected === "亢進") return ["筋緊張亢進"];
        return [];
    }
    return item.mapsToFactors || [];
}

function assessmentSeverity(item,selected,raw=""){
    if(!item) return "unknown";
    if(item.severityMap?.[selected]) return item.severityMap[selected];
    if(item.unknownValues?.includes(selected)) return "unknown";
    if(item.normalValues?.includes(selected)) return "none";
    if(item.positiveValues?.includes(selected)) return "mild";
    if(/(NRS|VAS|疼痛)/.test(item.label || "")){
        const painScore = Number(String(raw).trim());
        if(Number.isFinite(painScore)){
            if(painScore <= 0) return "none";
            if(painScore >= 7) return "severe";
            if(painScore >= 4) return "moderate";
            return "mild";
        }
    }
    if(selected || raw) return "unknown";
    return "";
}

function buildStructuredAssessmentCandidate(item,factorName,severity,selected,raw){
    const categoryKey = normalizeCategory(item.category);
    const motorFactorId = categoryKey === "motor" ? aggregateMotorFactorId(canonicalMotorFactorId(factorName,item) || factorName,item) : "";
    const displayName = motorFactorId ? motorFactorAliases[motorFactorId].displayName : factorName;
    const evidenceLabel = canonicalMotorEvidenceLabel(item.label);
    const evidenceText = `${evidenceLabel}: ${selected || raw}${raw && selected ? ` (${raw})` : ""}`;
    const status = item.inputRole === "representative" ? "採用" : "弱採用";
    return {
        id:`assessment-${categoryKey}-${normalizeText(motorFactorId || factorName)}-${normalizeText(item.id)}`,
        factorId:motorFactorId || undefined,
        category:categoryLabels[categoryKey] || item.category,
        categoryKey,
        factor:displayName,
        label:displayName,
        sourceActivityComponent:"評価バッテリー",
        sourceAbility:evidenceLabel,
        relatedActivityLimitations:[],
        relatedComponents:[],
        relatedFimCandidates:[],
        evidenceLevel:"A",
        matchedEvidence:[{level:"A",text:evidenceText,term:displayName}],
        evidence:[evidenceText],
        evidenceObjects:[{level:"A",matchedText:evidenceText,term:displayName}],
        supplementalEvidence:[],
        supplementalEvidenceObjects:[],
        assessments:item.evidenceTerms || [item.label],
        status,
        confidence:item.inputRole === "representative" ? "high" : "medium",
        reason:`評価者が${evidenceLabel}を${selected || raw}と構造化入力。`,
        severity,
        source:"assessmentInputMaster"
    };
}

function mergeStructuredAssessmentFactors(representativeFactorAnalysis,data){
    const base = representativeFactorAnalysis || {activityLimitations:[],activityComponents:[],candidateFactors:[]};
    const structured = [...(data.structuredAssessmentCandidates || []),...buildDirectTextAssessmentCandidates(data)];
    const merged = new Map();
    [...(base.candidateFactors || []),...structured].forEach(item=>{
        const normalized = normalizeMotorFactorCandidate(item);
        const key = normalized.factorId && (normalized.categoryKey || normalizeCategory(normalized.category)) === "motor"
            ? `motor:${normalized.factorId}`
            : `${normalized.categoryKey || normalizeCategory(normalized.category)}:${normalized.factor}:${normalized.sourceActivityComponent}:${normalized.sourceAbility}`;
        merged.set(key,mergeFactorCandidate(merged.get(key),normalized));
    });
    if(hasHypertoniaTrigger(allText(data)) && !isMasZeroOnlyToneText(allText(data))){
        merged.delete("motor:motor_hypotonia");
    }
    return {...base,candidateFactors:[...merged.values()]};
}

function buildDirectTextAssessmentCandidates(data){
    const text = clinicalNarrativeText(data);
    const candidates = [];
    const add = ({categoryKey,factor,evidence,status="弱採用",confidence="medium",severity="mild"})=>{
        if(!evidence) return;
        candidates.push({
            id:`direct-text-${categoryKey}-${normalizeText(factor)}-${normalizeText(evidence).slice(0,36)}`,
            category:categoryLabels[categoryKey] || categoryKey,
            categoryKey,
            factor,
            label:factor,
            sourceActivityComponent:"観察所見・自由記載",
            sourceAbility:evidence,
            relatedActivityLimitations:[],
            relatedComponents:[],
            relatedFimCandidates:[],
            evidenceLevel:status === "追加確認" ? "B" : "A",
            matchedEvidence:[{level:status === "追加確認" ? "B" : "A",text:evidence,term:factor}],
            evidence:[evidence],
            evidenceObjects:[{level:status === "追加確認" ? "B" : "A",matchedText:evidence,term:factor}],
            supplementalEvidence:[],
            supplementalEvidenceObjects:[],
            assessments:["観察所見","自由記載"],
            status,
            confidence,
            reason:`観察所見・自由記載から${factor}の根拠を抽出。`,
            severity,
            source:"directText"
        });
    };
    const lineFor = pattern=>findClinicalLine(text,pattern);
    add({categoryKey:"motor",factor:"運動開始困難",evidence:lineFor(/動き出せない|開始困難|歩き出し困難|歩き出しに時間がかかる|立ち上がり開始困難|すくみ足|初動が出ない|一歩目が出ない|動作開始に時間がかかる|freezing|akinesia/i)});
    add({categoryKey:"motor",factor:"運動速度低下",evidence:lineFor(/(10m歩行|TUG).*(低下|重度|中等度|軽度|遅延|時間延長|速度低下)/i)});
    add({categoryKey:"sensory",factor:"疼痛",evidence:lineFor(/痛い|疼痛|動作時痛|安静時痛|圧痛|夜間痛|荷重時痛|膝痛|腰痛|肩痛|股関節痛|NRS|VAS|SIAS 疼痛/i)});
    add({categoryKey:"sensory",factor:"しびれ",evidence:lineFor(/しびれ|痺れ|じんじん|びりびり|ピリピリ|感覚が変|違和感|異常感覚|paresthesia|dysesthesia/i)});
    add({categoryKey:"sensory",factor:"感覚過敏",evidence:lineFor(/感覚過敏|触ると痛い|軽く触れても痛い|アロディニア|allodynia|hyperalgesia|hyperesthesia|刺激に過剰反応/i)});
    add({categoryKey:"system",factor:"嚥下機能低下",evidence:lineFor(/嚥下低下|嚥下障害|むせ|とろみ|湿性嗄声|食形態|誤嚥|咳込み|MWST|RSST|VE|VF|ST評価/i)});
    add({categoryKey:"system",factor:"排泄機能障害",evidence:lineFor(/排尿障害|排便障害|失禁|尿失禁|便失禁|尿意低下|便秘|頻尿|導尿|おむつ|トイレ誘導|排泄管理/i)});
    return candidates;
}

function clinicalNarrativeText(data){
    return [
        allText(data),
        data?.structuredAssessmentEvidence,
        ...(Object.values(data?.fimObservations || {}))
    ].filter(Boolean).join("\n");
}

function findClinicalLine(text,pattern){
    const source = String(text || "");
    return source
        .split(/[。．\n]/)
        .map(item=>item.trim())
        .find(item=>pattern.test(item)) || "";
}

function canonicalMotorFactorId(factorName,item={}){
    if(normalizeCategory(item.category) !== "motor" && item.categoryKey !== "motor") return "";
    return motorFactorAliasIndex[normalizeText(item.factorId)] ||
        motorFactorAliasIndex[normalizeText(factorName)] ||
        motorFactorAliasIndex[normalizeText(item.id)] ||
        motorFactorAliasIndex[normalizeText(item.label)] ||
        "";
}

function aggregateMotorFactorId(factorIdOrName,item={}){
    const raw = String(factorIdOrName || "");
    const factorId = motorFactorAliasIndex[normalizeText(raw)] || raw;
    if(/^motor_(upper|lower)_limb_power_low$|^motor_trunk_power_low$/.test(factorId)) return factorId;
    const text = `${raw} ${item.id || ""} ${item.label || ""} ${item.factor || ""}`;
    if(/運動速度|10m歩行|TUG|動作時間延長/i.test(text)) return "motor_speed_low";
    if(/運動開始|開始困難|歩き出し|すくみ|初動|一歩目|freezing|akinesia/i.test(text)) return "motor_initiation_low";
    if(/関節可動|ROM|可動域/i.test(text)) return "motor_rom_restriction";
    if(/体幹|trunk|FACT|TIS|SIAS垂直性|SIAS腹筋力/i.test(text)) return "motor_trunk_power_low";
    if(/肩|肘|前腕|手関節|手指|握力|Pinch|上肢|shoulder|elbow|wrist|finger|grip|Knee-Mouth|Finger Function/i.test(text)) return "motor_upper_limb_power_low";
    if(/股関節|膝|足関節|足趾|下肢|大殿筋|大腿四頭筋|hip|knee|ankle|toe|Hip Flexion|Knee Extension|Foot Pat/i.test(text)) return "motor_lower_limb_power_low";
    return motorFactorAliases[factorId] ? factorId : "";
}

function isIntegratedFunctionFactorName(name){
    const text = String(name || "");
    return integratedFunctionFactorNames.has(text) || /^(姿勢制御低下|姿勢制御・バランス低下|下肢支持性低下|重心移動能力低下|筋出力低下)$/.test(text);
}

function decorateIntegratedFactor(candidate){
    const label = candidate?.factor || candidate?.label || candidate?.name || "";
    if(!isIntegratedFunctionFactorName(label)) return candidate;
    return {
        ...candidate,
        integratedFactor:true,
        hiddenInLens:true,
        movedToScope:true
    };
}

function normalizeMotorFactorCandidate(candidate){
    const categoryKey = candidate.categoryKey || normalizeCategory(candidate.category);
    if(categoryKey !== "motor") return candidate;
    const factorId = aggregateMotorFactorId(candidate.factorId ||
        motorFactorAliasIndex[normalizeText(candidate.id)] ||
        motorFactorAliasIndex[normalizeText(candidate.factor)] ||
        motorFactorAliasIndex[normalizeText(candidate.label)] ||
        motorFactorAliasIndex[normalizeText(candidate.sourceAbility)] ||
        "",candidate);
    if(!factorId) return decorateIntegratedFactor(candidate);
    const displayName = motorFactorAliases[factorId].displayName;
    return decorateIntegratedFactor({
        ...candidate,
        id:factorId,
        factorId,
        factor:displayName,
        label:displayName,
        name:displayName,
        categoryKey:"motor",
        category:categoryLabels.motor || "Motor",
        sourceAbility:canonicalMotorEvidenceLabel(candidate.sourceAbility)
    });
}

function canonicalMotorEvidenceLabel(label){
    const normalized = normalizeText(label);
    const map = {
        [normalizeText("股関節伸展MMT")]:"MMT股関節伸展",
        [normalizeText("Fugl-Meyer")]:"Fugl-Meyer Assessment（FMA）",
        [normalizeText("FMA")]:"Fugl-Meyer Assessment（FMA）",
        [normalizeText("Modified Ashworth Scale")]:"MAS",
        [normalizeText("MAS足関節底屈筋")]:"MAS"
    };
    return map[normalized] || label || "";
}

function mergeFactorCandidate(existing,next){
    if(!existing) return next;
    const status = statusRank(existing.status) <= statusRank(next.status) ? existing.status : next.status;
    const confidence = higherConfidence(existing.confidence,next.confidence);
    return {
        ...existing,
        ...next,
        status,
        confidence,
        evidence:mergeUniqueStrings(existing.evidence,next.evidence),
        matchedEvidence:mergeUniqueEvidenceObjects(existing.matchedEvidence,next.matchedEvidence),
        evidenceObjects:mergeUniqueEvidenceObjects(existing.evidenceObjects,next.evidenceObjects),
        supplementalEvidence:mergeUniqueStrings(existing.supplementalEvidence,next.supplementalEvidence),
        supplementalEvidenceObjects:mergeUniqueEvidenceObjects(existing.supplementalEvidenceObjects,next.supplementalEvidenceObjects),
        assessments:mergeUniqueStrings(existing.assessments,next.assessments),
        sourceAbility:mergeUniqueStrings([existing.sourceAbility],[next.sourceAbility]).join("、"),
        reason:mergeUniqueStrings([existing.reason],[next.reason]).join(" / ")
    };
}

function mergeUniqueStrings(...lists){
    const seen = new Set();
    return lists.flatMap(list=>Array.isArray(list) ? list : list ? [list] : [])
        .filter(item=>{
            const key = normalizeText(item);
            if(!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}

function mergeUniqueEvidenceObjects(...lists){
    const seen = new Set();
    return lists.flatMap(list=>Array.isArray(list) ? list : list ? [list] : [])
        .filter(item=>{
            const key = normalizeText(`${item.level || ""}:${item.text || item.matchedText || ""}:${item.term || ""}`);
            if(!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}

function higherConfidence(a,b){
    const rank = {high:3,高:3,medium:2,中:2,low:1,低:1};
    return (rank[b] || 0) > (rank[a] || 0) ? b : a;
}

function updateAssessmentCompletion(){
    const master = window.assessmentInputMaster || {};
    const items = assessmentCompletionItems(master);
    const values = collectAssessmentRawInputs();
    const filled = item=>{
        if(item.id === "core_fim_status") return fimCompletionStats().completed === fimCompletionStats().total;
        if(item.id === "mmt_quick_virtual") return mmtQuickSummary(mmtQuickState).enteredCount > 0;
        if(item.id === "sias_quick_virtual") return siasQuickSummary().enteredCount > 0;
        const entry = values[item.id] || {};
        return Boolean(entry.value || entry.raw);
    };
    const core = items.filter(item=>item.requiredLevel === "core");
    const coreFilled = core.filter(filled);
    const coreStats = coreCompletionStats();
    const optionalFilled = items.filter(item=>item.requiredLevel === "optional" && filled(item)).length;
    const conditionalFilled = items.filter(item=>item.requiredLevel === "conditional" && filled(item)).length;
    const percent = core.length ? Math.round(coreFilled.length / core.length * 100) : 0;
    const ring = document.getElementById("assessmentProgressRing");
    const percentEl = document.getElementById("assessmentProgressPercent");
    const text = document.getElementById("assessmentProgressText");
    if(ring) ring.style.setProperty("--progress",percent);
    if(percentEl) percentEl.textContent = `${percent}%`;
    if(text) text.textContent = `全体入力率 ${coreFilled.length}/${core.length} / Core入力率 ${coreStats.completed}/${coreStats.total} / Optional ${optionalFilled} / Conditional ${conditionalFilled}`;
    updateSiasQuickCardSummary();
    updateCoreAssessmentSummaries();
    updateAssessmentCategoryStats();
    updateCaseProfilePanels();
}

window.updateAssessmentCompletion = updateAssessmentCompletion;

function updateAssessmentCategoryStats(){
    const master = window.assessmentInputMaster || {};
    const values = collectAssessmentRawInputs();
    assessmentCategoryOrder.forEach(category=>{
        const items = visibleAssessmentItemsForStats(category,master[category] || []);
        const summary = document.querySelector(`[data-assessment-summary="${cssEscape(category)}"]`);
        if(!summary || !items.length) return;
        const filled = items.filter(item=>{
            if(item.id === "core_fim_status") return fimCompletionStats().completed === fimCompletionStats().total;
            if(item.id === "mmt_quick_virtual") return mmtQuickSummary(mmtQuickState).enteredCount > 0;
            if(item.id === "sias_quick_virtual") return siasQuickSummary().enteredCount > 0;
            const entry = values[item.id] || {};
            return entry.value || entry.raw;
        }).length;
        summary.textContent = `${filled}/${items.length}`;
    });
}

function assessmentMasterItems(master,includeVirtual=false){
    const items = assessmentCategoryOrder.flatMap(category=>master[category] || []);
    if(!includeVirtual) return items;
    return items.concat([
        {id:"core_fim_status",category:"必須評価",label:"FIM項目別入力",requiredLevel:"core"},
        {id:"sias_quick_virtual",category:"必須評価",label:"SIAS",requiredLevel:"core"}
    ]);
}

function assessmentItemsById(master,includeVirtual=false){
    return assessmentMasterItems(master,includeVirtual).reduce((acc,item)=>{
        if(item?.id && !acc[item.id]) acc[item.id] = item;
        return acc;
    },{});
}

function assessmentCompletionItems(master){
    return assessmentCategoryOrder.flatMap(category=>visibleAssessmentItemsForStats(category,master[category] || []));
}

function visibleAssessmentItemsForStats(category,items){
    if(category === "必須評価"){
        const byId = assessmentItemsById(window.assessmentInputMaster || {},true);
        const common = coreCommonAssessmentIds.map(id=>byId[id]).filter(Boolean);
        const cerebro = isCerebrovascularCase() ? coreCerebrovascularAssessmentIds.map(id=>byId[id]).filter(Boolean) : [];
        return common.concat(cerebro).map(item=>({...item,requiredLevel:"core"}));
    }
    const isMotor = normalizeCategory(category) === "motor";
    const visible = items.filter(item=>!isRelocatedCoreAssessment(item) && !isSiasAssessment(item) && !(isMotor && (isMmtQuickLegacyAssessment(item) || isMotorPowerCoreAssessment(item))));
    return isMotor ? visible.concat([{
        id:"mmt_quick_virtual",
        category:"Motor",
        requiredLevel:"core"
    }]) : visible;
}

function fimCompletionStats(){
    const values = collectAssessmentRawInputs();
    const completed = fimDefinitions.filter(([legacyId])=>{
        const assessmentId = Object.entries(assessmentLegacyFieldMap).find(([,mapped])=>mapped === legacyId)?.[0];
        const entry = values[assessmentId] || {};
        return Boolean(entry.value && entry.value !== "未評価");
    }).length;
    return {completed,total:fimDefinitions.length};
}

function coreCompletionStats(){
    const values = collectAssessmentRawInputs();
    const byId = assessmentItemsById(window.assessmentInputMaster || {},true);
    const isFilled = id=>{
        if(id === "core_fim_status") return fimCompletionStats().completed === fimDefinitions.length;
        if(id === "sias_quick_virtual") return siasQuickSummary().enteredCount > 0;
        const entry = values[id] || {};
        return Boolean(entry.value || entry.raw);
    };
    const commonTotal = coreCommonAssessmentIds.length;
    const commonCompleted = coreCommonAssessmentIds.filter(id=>byId[id] && isFilled(id)).length;
    const cerebroApplicable = isCerebrovascularCase();
    const cerebroTotal = cerebroApplicable ? coreCerebrovascularAssessmentIds.length : 0;
    const cerebroCompleted = cerebroApplicable ? coreCerebrovascularAssessmentIds.filter(id=>byId[id] && isFilled(id)).length : 0;
    const total = commonTotal + cerebroTotal;
    const completed = commonCompleted + cerebroCompleted;
    return {
        commonCompleted,
        commonTotal,
        cerebroCompleted,
        cerebroTotal,
        cerebroApplicable,
        completed,
        total,
        rate:total ? Math.round(completed / total * 100) : 0
    };
}

function updateCoreAssessmentSummaries(){
    const stats = coreCompletionStats();
    const fim = fimCompletionStats();
    const categorySummary = document.querySelector(`[data-assessment-summary="必須評価"]`);
    const commonSummary = document.getElementById("coreCommonSummary");
    const cerebroSummary = document.getElementById("coreCerebrovascularSummary");
    const fimSummary = document.getElementById("coreFimStatusSummary");
    if(categorySummary) categorySummary.textContent = `${stats.completed}/${stats.total}`;
    if(commonSummary) commonSummary.textContent = `${stats.commonCompleted}/${stats.commonTotal}`;
    if(cerebroSummary) cerebroSummary.textContent = stats.cerebroApplicable ? `${stats.cerebroCompleted}/${stats.cerebroTotal}` : "対象外";
    if(fimSummary) fimSummary.textContent = `入力済み ${fim.completed}/${fim.total}項目`;
}

function focusAssessmentCategory(category){
    const section = [...document.querySelectorAll(".assessment-section")].find(details=>
        details.querySelector("summary span")?.textContent === category
    );
    if(!section) return;
    section.open = true;
    section.scrollIntoView({behavior:"smooth",block:"start"});
}

function hydrateAssessmentInputsFromLegacy(){
    Object.entries(assessmentLegacyFieldMap).forEach(([assessmentId,legacyId])=>{
        const legacyValue = value(legacyId);
        if(!legacyValue) return;
        setAssessmentControlValue(assessmentId,legacyValue);
    });
}

function setAssessmentControlValue(assessmentId,legacyValue){
    const control = document.querySelector(`[data-assessment-id="${cssEscape(assessmentId)}"]`);
    const raw = document.querySelector(`[data-assessment-raw="${cssEscape(assessmentId)}"]`);
    if(raw && /^\\d+(\\.\\d+)?$/.test(String(legacyValue))) raw.value = legacyValue;
    if(!control) return;
    const item = collectAssessmentRawInputs()[assessmentId]?.item;
    const normalized = legacyToAssessmentValue(legacyValue,item);
    const options = control.options ? [...control.options] : [];
    if(options.some(option=>option.value === normalized)) control.value = normalized;
}

function legacyToAssessmentValue(legacyValue,item){
    const text = String(legacyValue || "");
    if(item?.inputRole === "activityOutcome") return text;
    const map = {none:"なし",normal:"正常",mild:"軽度",moderate:"中等度",severe:"重度",good:"正常",fit:"安定",not_fit:"中等度不安定",refusal:"重度不安定",trial:"軽度不安定"};
    if(item?.options?.includes(map[text])) return map[text];
    if(item?.options?.includes(`${map[text]}低下`)) return `${map[text]}低下`;
    if(item?.options?.includes(text)) return text;
    return "";
}

function cssEscape(text){
    if(window.CSS?.escape) return CSS.escape(text);
    return String(text).replace(/["\\]/g,"\\$&");
}

async function generateLens(targetStep = "icf"){
    const data = getInputs();
    const dictionary = await loadWalkingCauseDictionary();
    const analysis = analyzeCase(data,dictionary);
    renderAll(analysis);
    switchStep(targetStep);
}

function switchStep(step){
    if(step === "summary" && !shouldShowSummaryStep()) step = "patient";
    if(step === "battery") renderAssessmentBatteryFromMaster();
    if(step === "summary") updateCaseProfilePanels();
    document.querySelectorAll(".stage-panel").forEach(panel=>{
        panel.classList.toggle("active",panel.dataset.panel === step);
    });
    document.querySelectorAll(".nav-item").forEach(button=>{
        button.classList.toggle("active",button.dataset.step === step);
    });
}

async function loadWalkingCauseDictionary(){
    if(!walkingCauseDictionaryPromise) walkingCauseDictionaryPromise = Promise.resolve(embeddedWalkingCauseDictionary);
    return walkingCauseDictionaryPromise;
}

function analyzeCase(data,dictionary){
    const representativeFactorAnalysisBase = window.generateRepresentativeFactors
        ? window.generateRepresentativeFactors({data})
        : {activityLimitations:[],activityComponents:[],candidateFactors:[]};
    const representativeFactorAnalysis = mergeStructuredAssessmentFactors(normalizeToneCandidates(filterProhibitedAssessmentMislinks(representativeFactorAnalysisBase),data),data);
    const factors = extractFactors(data,representativeFactorAnalysis);
    const activity = inferActivity(data,factors);
    const participation = inferParticipation(data,activity);
    const icfCards = buildIcfCards(data,factors,activity,participation);
    const generatedBodyFunctionFactors = extractGeneratedBodyFunctionFactors(icfCards);
    const icf = {
        health:summary([
            data.diagnosis || "診断名は未入力",
            data.course || "経過は未入力",
            data.mainProblem ? `主訴: ${data.mainProblem}` : ""
        ]),
        function:summary(factors.map(f=>f.label)),
        activity:summary(activity.items),
        participation:summary(participation.items),
        environment:summary(inferEnvironment(data)),
        personal:summary(inferPersonal(data))
    };
    return {data,factors,activity,participation,icf,icfCards,generatedBodyFunctionFactors,representativeFactorAnalysis};
}

function buildLegacyRelationDisplayFactors(generatedBodyFunctionFactors,factors){
    const integrated = (factors || [])
        .filter(factor=>isHiddenInLensFunctionFactor(factor))
        .map((factor,index)=>({
            id:`scope-${factor.category}-${normalizeText(factor.label) || index}`,
            label:factor.label,
            name:factor.label,
            category:factor.category,
            parentFactor:factor.parentFactor || "",
            sourceActivityComponent:factor.sourceActivityComponent || "",
            sourceAbility:factor.sourceAbility || "",
            relatedActivityLimitations:factor.relatedActivityLimitations || [],
            evidenceLevel:factor.evidenceLevel || "none",
            confidence:factor.confidence || "low",
            status:factor.status || "追加確認",
            evidenceItems:factor.evidence || [],
            evidence:factor.evidence || [],
            integratedFactor:true,
            hiddenInLens:true,
            movedToScope:true,
            source:"scope-integrated-factor"
        }));
    return uniqueByClinicalFactor([...(generatedBodyFunctionFactors || []),...integrated]);
}

function filterProhibitedAssessmentMislinks(representativeFactorAnalysis){
    const base = representativeFactorAnalysis || {activityLimitations:[],activityComponents:[],candidateFactors:[]};
    const prohibitedFactors = /^(注意機能低下|判断力低下|病識低下|失語症|言語理解障害|言語表出障害)$/;
    const filtered = (base.candidateFactors || []).filter(factor=>{
        if(!prohibitedFactors.test(factor.factor || factor.label || "")) return true;
        const activityText = (factor.relatedActivityLimitations || []).join(" ");
        const evidenceText = [
            ...(factor.evidence || []),
            ...(factor.matchedEvidence || []).map(item=>item.text || item.matchedText || ""),
            ...(factor.evidenceObjects || []).map(item=>item.matchedText || "")
        ].join(" ");
        const fimOnly = /理解困難|表出困難|問題解決困難|記憶困難|社会的交流困難|FIM/.test(`${activityText} ${evidenceText}`);
        const hasDirectNonFimEvidence = evidenceText && !/^(\s|FIM|理解|表出|問題解決|記憶|社会的交流|困難|[0-9/])+$/.test(evidenceText.replace(/[年月日:：.-]/g,""));
        return !(fimOnly && !hasDirectNonFimEvidence);
    });
    return {...base,candidateFactors:filtered};
}

function normalizeToneCandidates(representativeFactorAnalysis,data){
    const base = representativeFactorAnalysis || {activityLimitations:[],activityComponents:[],candidateFactors:[]};
    const text = allText(data);
    const toneEvidence = extractToneEvidenceLine(text);
    const filtered = (base.candidateFactors || []).filter(factor=>{
        const label = factor.factor || factor.label || "";
        const evidenceText = factorEvidenceText(factor);
        const directEvidenceText = factorDirectEvidenceText(factor);
        if(label === "筋緊張低下"){
            const hasDirectHypotonia = hasHypotoniaTrigger(directEvidenceText) || hasHypotoniaTrigger(text);
            if(!hasDirectHypotonia || hasHypertoniaTrigger(evidenceText) || hasHypertoniaTrigger(text)){
                return false;
            }
        }
        return true;
    });
    if(hasHypertoniaTrigger(text) && !isMasZeroOnlyToneText(text) && !hasToneCandidate(filtered,"筋緊張亢進")){
        filtered.push(buildToneAssessmentCandidate("筋緊張亢進",toneEvidence || "筋緊張亢進所見", "motor_hypertonia"));
    }
    if(hasHypotoniaTrigger(text) && !hasHypertoniaTrigger(text) && !hasToneCandidate(filtered,"筋緊張低下")){
        filtered.push(buildToneAssessmentCandidate("筋緊張低下",toneEvidence || "低緊張所見", "motor_hypotonia"));
    }
    return {...base,candidateFactors:filtered};
}

function hasToneCandidate(candidateFactors,label){
    return (candidateFactors || []).some(factor=>(factor.factor || factor.label || "") === label);
}

function factorEvidenceText(factor){
    return [
        factor.factor,
        factor.label,
        factor.sourceAbility,
        ...(factor.evidence || []),
        ...(factor.matchedEvidence || []).map(item=>item.text || item.matchedText || ""),
        ...(factor.evidenceObjects || []).map(item=>item.matchedText || "")
    ].filter(Boolean).join(" ");
}

function factorDirectEvidenceText(factor){
    return [
        ...(factor.evidence || []),
        ...(factor.matchedEvidence || []).map(item=>item.text || item.matchedText || ""),
        ...(factor.evidenceObjects || []).map(item=>item.matchedText || ""),
        ...(factor.supplementalEvidence || []),
        ...(factor.supplementalEvidenceObjects || []).map(item=>item.matchedText || "")
    ].filter(Boolean).join(" ");
}

function hasHypertoniaTrigger(text){
    return /(MAS|Modified Ashworth Scale|Ashworth|Tardieu|MTS|クローヌス|clonus|痙縮|spasticity|筋緊張亢進|伸張反射亢進|腱反射亢進|抵抗感あり|clasp knife|折りたたみ現象|足関節MAS|肘関節MAS|膝関節MAS|手関節MAS)/i.test(text || "");
}

function hasHypotoniaTrigger(text){
    return /(筋緊張低下|低緊張|hypotonia|flaccid|flaccidity|弛緩性|弛緩性麻痺|floppy|筋緊張が低い|抵抗感が乏しい|被動性が高い)/i.test(text || "");
}

function isMasZeroOnlyToneText(text){
    const value = String(text || "");
    if(!/(MAS|Ashworth)/i.test(value)) return false;
    const positiveTone = /(MAS|Ashworth)\s*(1\+?|2|3|4)\b|Tardieu|MTS|クローヌス|clonus|痙縮|spasticity|筋緊張亢進|伸張反射亢進|腱反射亢進|抵抗感あり|clasp knife|折りたたみ現象/i.test(value);
    return /(MAS|Ashworth)\s*0\b/i.test(value) && !positiveTone;
}

function extractToneEvidenceLine(text){
    return String(text || "")
        .split(/[。．\n]/)
        .map(item=>item.trim())
        .find(item=>hasHypertoniaTrigger(item) || hasHypotoniaTrigger(item)) || "";
}

function buildToneAssessmentCandidate(label,evidenceText,id){
    const factorId = canonicalMotorFactorId(label,{category:"Motor"});
    return {
        id:`assessment-tone-${normalizeText(label)}-${normalizeText(evidenceText)}`,
        factorId,
        category:categoryLabels.motor || "Motor",
        categoryKey:"motor",
        factor:label,
        label,
        sourceActivityComponent:"評価バッテリー",
        sourceAbility:evidenceText,
        relatedActivityLimitations:[],
        evidenceLevel:"A",
        matchedEvidence:[{level:"A",text:evidenceText,term:label}],
        evidence:[evidenceText],
        evidenceObjects:[{level:"A",matchedText:evidenceText,term:label}],
        supplementalEvidence:[],
        supplementalEvidenceObjects:[],
        assessments:[evidenceText],
        status:"採用",
        confidence:"high",
        reason:`${evidenceText}を${label}の根拠として採用。`,
        severity:label === "筋緊張亢進" ? "moderate" : "mild",
        source:"toneSafetyRule"
    };
}

function extractFactors(data,representativeFactorAnalysis){
    const routed = (representativeFactorAnalysis?.candidateFactors || [])
        .filter(factor=>factor.status !== "除外")
        .map((factor,index)=>({
            id:`${factor.id}-${normalizeText(factor.sourceActivityComponent)}-${normalizeText(factor.sourceAbility)}`,
            factorId:factor.factorId,
            dictionaryFactorId:factor.dictionaryFactorId || factor.id,
            label:factor.factor,
            factor:factor.factor,
            name:factor.factor,
            category:factor.categoryKey || normalizeCategory(factor.category),
            categoryLabel:factor.category,
            parentFactor:`${factor.sourceActivityComponent} / ${factor.sourceAbility}`,
            sourceActivityComponent:factor.sourceActivityComponent,
            sourceAbility:factor.sourceAbility,
            relatedActivityLimitations:factor.relatedActivityLimitations || [],
            evidence:factor.evidence || [],
            matchedEvidence:factor.matchedEvidence || [],
            evidenceObjects:factor.evidenceObjects || [],
            reason:factor.reason,
            assessments:factor.assessments || [],
            confidence:factor.confidence,
            evidenceLevel:factor.evidenceLevel,
            status:factor.status,
            weight:(factor.status === "採用" ? 100 : factor.status === "弱採用" ? 60 : 20) - index
        }));
    if(routed.length) return uniqueByRepresentativeRoute(routed).slice(0,80);
    return [{
        id:"missing",
        label:"主要阻害因子は未確定",
        category:"system",
        parentFactor:"",
        evidence:["入力情報が少ない"],
        evidenceObjects:[{level:"needsAssessment",matchedText:"入力情報が少ない"}],
        reason:"まずは歩行・ADL観察と基本評価から全体像を作る。",
        assessments:["FBS","TUG","10m歩行","FIM下位項目","歩行観察","本人希望の確認"],
        confidence:"low",
        status:"needsAssessment",
        weight:0
    }];
}

function uniqueByRepresentativeRoute(factors){
    const seen = new Set();
    return factors.filter(factor=>{
        const key = factor.category === "motor" && factor.factorId
            ? `motor:${factor.factorId}`
            : `${factor.category}:${factor.label}:${factor.sourceActivityComponent}:${factor.sourceAbility}`;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
    }).sort((a,b)=>statusRank(a.status) - statusRank(b.status) || b.weight - a.weight);
}

function scoreRepresentativeFactor(factor,category,data){
    const sources = representativeEvidenceSources(data);
    const evidenceObjects = [
        ...matchTermsForLevel("A",factor.evidenceLevels.A,sources.levelA),
        ...matchTermsForLevel("B",factor.evidenceLevels.B,sources.levelB),
        ...matchTermsForLevel("C",factor.evidenceLevels.C,sources.levelC),
        ...matchTermsForLevel("推論ワード",factor.evidenceLevels.inference,sources.inference)
    ];
    const uniqueEvidence = uniqueEvidenceObjects(evidenceObjects);
    if(!uniqueEvidence.length) return null;
    const levels = new Set(uniqueEvidence.map(item=>item.level));
    const hasA = levels.has("A");
    const hasB = levels.has("B");
    const hasC = levels.has("C");
    const hasInference = levels.has("推論ワード");
    const clearA = hasA && uniqueEvidence.some(item=>item.level === "A" && hasClearAssessmentValue(item.matchedText));
    const parentWithGenericSupport = hasC && hasInference && (factor.children || []).length;
    const status = hasA && hasB || clearA || hasB && hasC || hasA && hasC || parentWithGenericSupport
        ? "confirmed"
        : hasC || hasInference || hasB
            ? "candidate"
            : "needsAssessment";
    const confidence = hasA && hasB
        ? "high"
        : status === "confirmed" && (clearA || hasB && hasC || hasA && hasC || parentWithGenericSupport)
            ? "medium"
            : "low";
    const weight = (hasA ? 5 : 0) + (hasB ? 4 : 0) + (hasC ? 2 : 0) + (hasInference ? 1 : 0) + factor.depth;
    return {
        ...factor,
        category,
        evidence:uniqueEvidence.map(item=>item.matchedText),
        evidenceObjects:uniqueEvidence,
        reason:representativeFactorReason(factor,status),
        confidence,
        status,
        weight
    };
}

function representativeEvidenceSources(data){
    const fimItems = fimDefinitions.map(([id,label])=>{
        const score = dataNumber(data,id);
        return score ? `FIM ${label} ${score}/7` : "";
    });
    const assessment = [
        brsEvidence(data),siasEvidence(data),filledLabel("FMA",data.fma),
        dataNumber(data,"fbs") ? `FBS ${dataNumber(data,"fbs")}` : "",
        dataNumber(data,"fact") ? `FACT ${dataNumber(data,"fact")}` : "",
        dataNumber(data,"tug") ? `TUG ${dataNumber(data,"tug")}秒` : "",
        dataNumber(data,"tenWalk") ? `10m歩行 ${dataNumber(data,"tenWalk")}秒` : "",
        dataNumber(data,"mmse") ? `MMSE ${dataNumber(data,"mmse")}/30` : "",
        dataNumber(data,"fab") ? `FAB ${dataNumber(data,"fab")}/18` : "",
        severityEvidence("USN",data.usn),
        severityEvidence("注意機能",data.attention),
        severityEvidence("表在感覚",data.superficialSensation),
        severityEvidence("深部感覚",data.deepSensation),
        severityEvidence("足底感覚",data.plantarSensation),
        severityEvidence("位置覚",data.positionSense),
        severityEvidence("転倒恐怖",data.fear),
        severityEvidence("自己効力感",data.selfEfficacy),
        severityEvidence("意欲",data.motivation),
        severityEvidence("疼痛",data.pain),
        severityEvidence("覚醒",data.arousal),
        orthosisEvidence(data.orthosis)
    ].filter(Boolean);
    const observation = [data.gait,data.adl,data.sensation,data.freeText].filter(Boolean);
    const functionSigns = [data.mainProblem,data.currentDifficulties,data.topProblemToSolve,data.freeText,data.gait,data.adl,...fimItems].filter(Boolean);
    const inference = [data.freeText,data.mainProblem,data.patientAnxiety,data.familyAnxiety,data.hope,data.currentDifficulties,data.rehabAttitude,data.values].filter(Boolean);
    return {levelA:assessment.concat(extractExplicitAssessmentLines(data)),levelB:observation,levelC:functionSigns,inference};
}

function extractExplicitAssessmentLines(data){
    return allText(data).split(/[。．\n]/).map(item=>item.trim()).filter(item=>
        /(MMT|HHD|SIAS|FMA|FBS|FACT|TIS|TUG|10m|6MWT|CPX|BNP|EF|心エコー|心電図|RPP|BMI|Alb|体重減少|食事摂取量|睡眠所見|Schellong|FSS|MIP|MEP|FEV1|FVC|VC|FIM|MMSE|FAB|CAT|SDMT|Digit Span|PASAT|Serial 7|TMT|BADS|WCST|Tower of London|Stroop|Go\/No-Go|RBMT|CPT|MoCA|BIT|CBS|SCP|SPV|SVV|SLTA|WAB|Token Test|AMSD|構音評価|発話明瞭度|発語失行評価|口腔顔面失行|呼称課題|復唱課題|FES|NRS|VAS|Head Impulse|DHI|Dizziness Handicap|Romberg|Borg|SpO2|SpO₂|mMRC|HDS|ROM|MWST|RSST|VE|VF|ST評価|筋力|感覚|位置覚|疼痛|しびれ|痺れ|嚥下|排尿|排便|失禁)/i.test(item)
    );
}

function matchTermsForLevel(level,terms,sources){
    return (terms || []).flatMap(term=>{
        const normalizedTerm = normalizeText(term);
        if(!normalizedTerm || normalizedTerm.length < 2) return [];
        return (sources || [])
            .filter(source=>source && termMatchesSource(term,source))
            .map(source=>({level,matchedText:shorten(source,120),term}));
    });
}

function termMatchesSource(term,source){
    const normalizedTerm = normalizeText(term);
    const normalizedSource = normalizeText(source);
    if(!normalizedTerm || !normalizedSource.includes(normalizedTerm)) return false;
    if(normalizedTerm === "不安" && /不安定/.test(source) && !/(不安を|不安が|不安あり|不安感|心配|怖)/.test(source)) return false;
    if(normalizedTerm === "痛" && /痛覚/.test(source)) return false;
    return true;
}

function hasClearAssessmentValue(text){
    return /(MMT|HHD|SIAS|FMA|FBS|FACT|TIS|TUG|10m|6MWT|CPX|BNP|EF|心エコー|心電図|RPP|BMI|Alb|体重減少|食事摂取量|睡眠所見|Schellong|FSS|MIP|MEP|FEV1|FVC|VC|FIM|MMSE|FAB|CAT|SDMT|Digit Span|PASAT|Serial 7|TMT|BADS|WCST|Tower of London|Stroop|Go\/No-Go|RBMT|CPT|MoCA|BIT|CBS|SLTA|WAB|Token Test|AMSD|構音評価|発話明瞭度|発語失行評価|口腔顔面失行|呼称課題|復唱課題|FES|NRS|VAS|Head Impulse|DHI|Dizziness Handicap|Romberg|Borg|SpO2|SpO₂|mMRC|HDS|ROM|MWST|RSST|VE|VF|ST評価|筋力|感覚|位置覚|疼痛|しびれ|痺れ|嚥下|排尿|排便|失禁).*(\d|低下|重度|中等度|軽度|陽性|陰性|異常|困難|不可|あり|なし)/i.test(text);
}

function uniqueEvidenceObjects(items){
    const seen = new Set();
    return items.filter(item=>{
        const key = `${item.level}:${item.matchedText}`;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function selectRepresentativeFactorMatches(matches){
    const relevant = matches.filter(item=>item.status !== "needsAssessment");
    const selected = [];
    relevant.sort((a,b)=>b.weight - a.weight).forEach(item=>{
        if(item.status !== "confirmed" && item.parentId && relevant.some(other=>other.id === item.parentId)) return;
        const hasConfirmedChild = relevant.some(other=>other.parentId === item.id && other.status === "confirmed");
        const hasDisplayedDescendant = selected.some(other=>isDescendantFactor(other,item,matches) && (other.status === "confirmed" || item.status !== "confirmed"));
        if(hasConfirmedChild || hasDisplayedDescendant) return;
        selected.push(item);
    });
    return selected.sort((a,b)=>statusRank(a.status) - statusRank(b.status) || b.weight - a.weight);
}

function isDescendantFactor(child,parent,allFactors){
    let current = child;
    const byId = new Map(allFactors.map(item=>[item.id,item]));
    while(current?.parentId){
        if(current.parentId === parent.id) return true;
        current = byId.get(current.parentId);
    }
    return false;
}

function statusRank(status){
    return {"採用":0,"弱採用":1,"追加確認":2,confirmed:0,candidate:1,needsAssessment:2}[status] ?? 3;
}

function representativeFactorReason(factor,status){
    if(status === "採用") return "動作の要素、必要能力、関連因子、評価根拠に基づき採用。";
    if(status === "弱採用") return "動作の要素と必要能力から候補化され、観察または活動根拠が一致。";
    if(status === "追加確認") return "動作の要素と必要能力から候補化されたが、直接根拠は追加確認が必要。";
    if(status === "confirmed") return "正式代表因子辞書のLevel A/B/C根拠に基づき採用。";
    if(status === "candidate") return "根拠がLevel Cまたは推論ワード中心のため、確定カードではなく追加評価候補。";
    return "根拠が不足しているため追加評価が必要。";
}

function buildIcfCards(data,factors,activity,participation){
    return {
        health:[
            card("health-diagnosis",data.diagnosis || "診断名は未入力",["診断名入力"]),
            ...(data.diseaseType ? [card("health-type",`病型: ${data.diseaseType}`,["病型入力"])] : []),
            ...(data.lesion ? [card("health-lesion",`病巣部位: ${data.lesion}`,["病巣部位入力"])] : []),
            card("health-course",data.course || (data.daysAfterOnset ? `発症後${data.daysAfterOnset}日` : "経過は未入力"),["発症日または経過入力"]),
            ...(data.mainProblem ? [card("health-problem",`主訴: ${shorten(data.mainProblem,80)}`,["現在の主な困りごと"])] : [])
        ],
        function:buildFunctionCards(data,factors),
        activity:buildActivityCards(data,activity),
        participation:buildParticipationCards(data,participation),
        environment:buildEnvironmentCards(data),
        personal:buildPersonalCards(data)
    };
}

function card(id,title,evidence=[],group=""){
    return {id,title,evidence:evidence.filter(Boolean),group};
}

function buildFunctionCards(data,factors){
    const groups = Object.fromEntries(Object.keys(categoryLabels).map(key=>[key,[]]));
    const add = (factor)=>{
        if(!groups[factor.category] || factor.id === "missing") return;
        if(isHiddenInLensFunctionFactor(factor)) return;
        if(isProhibitedUnconfirmedFunctionFactor(factor)) return;
        let evidence = factor.evidenceObjects?.length
            ? factor.evidenceObjects.map(item=>`${item.level}: ${item.matchedText}`)
            : factor.evidence;
        const accepted = ["採用","弱採用","confirmed"].includes(factor.status);
        const motorFactorId = factor.category === "motor" ? (factor.factorId || canonicalMotorFactorId(factor.label,{category:"Motor",id:factor.dictionaryFactorId || factor.id,label:factor.sourceAbility})) : "";
        const title = motorFactorId ? motorFactorAliases[motorFactorId].displayName : factor.label;
        if(motorFactorId) evidence = mergeUniqueStrings(evidence,motorAssessmentEvidenceForFactor(data,motorFactorId));
        const nextCard = {
            ...card(`${factor.category}-${factor.id}`,title,evidence,categoryLabels[factor.category]),
            category:categoryLabels[factor.category],
            factorId:motorFactorId || factor.factorId,
            parentFactor:factor.parentFactor,
            sourceActivityComponent:factor.sourceActivityComponent,
            sourceAbility:factor.sourceAbility,
            relatedActivityLimitations:factor.relatedActivityLimitations || [],
            evidenceLevel:factor.evidenceLevel,
            status:factor.status,
            confidence:factor.confidence,
            integratedFactor:factor.integratedFactor || false,
            hiddenInLens:factor.hiddenInLens || false,
            movedToScope:factor.movedToScope || false,
            cardTitle:factor.label,
            sourceFactorId:factor.id,
            sourceFactorLabel:factor.label,
            evidenceObjects:factor.evidenceObjects || []
        };
        if(motorFactorId){
            const existingIndex = groups[factor.category].findIndex(item=>item.factorId === motorFactorId);
            if(existingIndex >= 0){
                groups[factor.category][existingIndex] = mergeFunctionCards(groups[factor.category][existingIndex],nextCard);
                return;
            }
        }else{
            const existingIndex = groups[factor.category].findIndex(item=>item.title === title);
            if(existingIndex >= 0){
                groups[factor.category][existingIndex] = mergeFunctionCards(groups[factor.category][existingIndex],nextCard);
                return;
            }
        }
        groups[factor.category].push(nextCard);
    };
    factors.forEach(add);
    return groups;
}

function isHiddenInLensFunctionFactor(factor){
    const label = factor?.label || factor?.factor || factor?.name || "";
    return Boolean(factor?.hiddenInLens) || isIntegratedFunctionFactorName(label);
}

function motorAssessmentEvidenceForFactor(data,factorId){
    return Object.values(data.structuredAssessmentRawInputs || {}).flatMap(entry=>{
        const item = entry.item;
        if(!item || normalizeCategory(item.category) !== "motor") return [];
        const selected = entry.value || "";
        const maps = resolveAssessmentFactorNames(item,selected);
        if(!maps.some(name=>aggregateMotorFactorId(canonicalMotorFactorId(name,item) || name,item) === factorId)) return [];
        const raw = entry.raw || "";
        if(!selected && !raw) return [];
        if(["未評価","実施なし"].includes(selected)) return [];
        const label = canonicalMotorEvidenceLabel(item.label);
        const result = selected && raw ? `${selected} (${raw})` : selected || raw;
        return [`A: ${label}: ${result}`];
    });
}

function mergeFunctionCards(existing,next){
    return {
        ...existing,
        status:statusRank(existing.status) <= statusRank(next.status) ? existing.status : next.status,
        confidence:higherConfidence(existing.confidence,next.confidence),
        evidence:mergeUniqueStrings(existing.evidence,next.evidence),
        evidenceObjects:mergeUniqueEvidenceObjects(existing.evidenceObjects,next.evidenceObjects),
        sourceAbility:mergeUniqueStrings([existing.sourceAbility],[next.sourceAbility]).join("、"),
        parentFactor:mergeUniqueStrings([existing.parentFactor],[next.parentFactor]).join(" / "),
        relatedActivityLimitations:mergeUniqueStrings(existing.relatedActivityLimitations,next.relatedActivityLimitations)
    };
}

function isProhibitedUnconfirmedFunctionFactor(factor){
    const label = factor.label || factor.factor || "";
    if(!/^(注意機能低下|判断力低下|病識低下|失語症|言語理解障害|言語表出障害)$/.test(label)) return false;
    if(["採用","弱採用","confirmed"].includes(factor.status)) return false;
    const evidenceText = [
        ...(factor.evidence || []),
        ...(factor.evidenceObjects || []).map(item=>item.matchedText || ""),
        ...(factor.matchedEvidence || []).map(item=>item.text || item.matchedText || "")
    ].join(" ").trim();
    return !evidenceText || /FIM|根拠評価は追加入力|直接根拠は追加確認/.test(evidenceText);
}

function extractGeneratedBodyFunctionFactors(icfCards){
    const groups = icfCards?.function || {};
    return Object.entries(groups).flatMap(([category,cards])=>
        (cards || [])
            .filter(card=>card.title && ["採用","弱採用","confirmed"].includes(card.status) && !/未確定|未入力|追加確認|追加評価候補/.test(card.title))
            .filter(card=>!isHiddenInLensFunctionFactor({label:card.title,hiddenInLens:card.hiddenInLens}))
            .map((card,index)=>({
                id:`step3-${category}-${normalizeText(card.title) || index}`,
                label:card.title,
                name:card.title,
                category,
                parentFactor:card.parentFactor || "",
                sourceActivityComponent:card.sourceActivityComponent || "",
                sourceAbility:card.sourceAbility || "",
                relatedActivityLimitations:card.relatedActivityLimitations || [],
                evidenceLevel:card.evidenceLevel || "none",
                confidence:card.confidence || "medium",
                status:card.status || "採用",
                evidenceItems:card.evidence || [],
                evidence:card.evidence || [],
                source:"step3-body-function"
            }))
    );
}

function buildActivityCards(data,activity){
    const capable = [];
    const limited = [];
    const fim = dataNumber(data,"fim");
    const text = allText(data);
    const addCapable = (title,evidence)=>capable.push(card(`capable-${capable.length}`,title,evidence,"○できる活動"));
    const addLimited = (title,evidence)=>limited.push(card(`limited-${limited.length}`,title,evidence,"＃制限される活動"));

    if(/食事自立/.test(text)) addCapable("食事自立",[data.adl]);
    if(/整容自立/.test(text)) addCapable("整容自立",[data.adl]);
    if(/更衣自立/.test(text)) addCapable("更衣自立",[data.adl]);
    if(fim >= 100) addCapable("基本ADLは概ね自立に近い",[`${fim}/126`]);
    if(fim >= 80 && fim < 100) addCapable("一部ADLは見守りで実施可能",[`${fim}/126`,data.adl]);
    fimDefinitions.forEach(([id,label])=>{
        const score = dataNumber(data,id);
        if(!score) return;
        const observation = fimObservationFor(data,id);
        const evidence = [`FIM ${label} ${score}/7`, observation ? `行動観察: ${observation}` : ""].filter(Boolean);
        const activityTitle = label === "歩行／車椅子" ? "歩行" : label;
        if(score >= 6) addCapable(`${activityTitle}自立`,evidence);
        else addLimited(activityTitle,evidence);
    });

    if((/病棟.*歩行|歩行.*病棟/.test(text)) && !reducedFimLabelExists(data,"歩行／車椅子")){
        addLimited(shorten(data.mainProblem || data.gait || "病棟内歩行に制限",58),[data.mainProblem,data.gait]);
    }
    if(/トイレ/.test(text) && !reducedFimLabelExists(data,"トイレ移乗") && !reducedFimLabelExists(data,"トイレ動作")){
        addLimited("トイレ移動・移乗に見守りまたは介助が必要",[data.adl,data.mainProblem]);
    }
    if(/屋外/.test(text)) addLimited("屋外歩行困難",[data.lifeImage,data.mainProblem]);
    if(/階段|段差/.test(text)) addLimited("階段・段差昇降に制限",[data.background,data.lifeImage]);
    if(!limited.length && activity.items[0]) addLimited(activity.items[0],[data.mainProblem,data.gait,data.adl]);
    if(!capable.length) addCapable("できる活動はADL観察から追加整理",["ADL観察が未入力または不足"]);
    return {capable:uniqueCards(capable), limited:uniqueCards(limited)};
}

function buildParticipationCards(data,participation){
    const before = [];
    const current = [];
    const addBefore = (title,evidence)=>before.push(card(`before-${before.length}`,title,evidence,"○発症前"));
    const addCurrent = (title,evidence)=>current.push(card(`current-${current.length}`,title,evidence,"＃現在"));
    const text = allText(data);
    if(/散歩/.test(text)) addBefore("発症前は散歩をしていた",[data.background,data.lifeImage,data.hope]);
    if(/町内会/.test(text)) addBefore("町内会活動に参加していた",[data.background,data.lifeImage]);
    if(/買い物/.test(text)) addBefore("買い物へ行く生活役割があった",[data.hope,data.lifeImage]);
    if(/仕事|復職/.test(text)) addBefore("仕事・社会役割があった",[data.background,data.hope]);
    [
        ["preMobility","発症前の移動手段"],
        ["preIadl","発症前のIADL"],
        ["preHouseholdRoles","発症前の家事役割"],
        ["preWork","発症前の仕事・職業"],
        ["preHobbies","発症前の趣味"],
        ["preCommunity","発症前の地域活動"],
        ["prePlaces","発症前によく行っていた場所"],
        ["preDailyRoutine","発症前の1日の過ごし方"]
    ].forEach(([id,label])=>{
        if(data[id]) addBefore(`${label}: ${shorten(data[id],48)}`,[data[id]]);
    });
    if(!before.length) addBefore("発症前の参加状況は生活背景から追加確認",["生活背景入力"]);
    if(data.hope) current.push(card("current-hope",shorten(data.hope,70),["本人の希望"],"＃現在"));
    if(/困難|中止|できない|付き添い|見守り|介助|不安/.test(text)) addCurrent("希望する参加に制限がある",[data.mainProblem,data.lifeImage,data.freeText]);
    [
        ["currentDifficulties","現在できなくなって困っていること"],
        ["desiredHomeLife","自宅で再開したい生活"],
        ["desiredHomeRole","家庭内で戻りたい役割"],
        ["desiredOutings","外出したい場所"],
        ["desiredHobbies","再開したい趣味"],
        ["importantGoals","本人にとって重要な目標"]
    ].forEach(([id,label])=>{
        if(data[id]) addCurrent(`${label}: ${shorten(data[id],48)}`,[data[id]]);
    });
    if(data.returnToWorkHope === "あり") addCurrent("復職希望がある",[severityEvidence("復職希望",data.returnToWorkHope),data.preWork]);
    if(data.drivingHope === "あり") addCurrent("運転再開希望がある",[severityEvidence("運転再開希望",data.drivingHope),data.preDriving]);
    if(data.communityReturnHope === "あり") addCurrent("地域活動再開希望がある",[severityEvidence("地域活動再開希望",data.communityReturnHope),data.preCommunity]);
    if(!current.length) addCurrent(participation.items[0] || "現在の参加状況は追加確認",["本人希望・生活イメージ入力"]);
    return {before:uniqueCards(before), current:uniqueCards(current)};
}

function buildEnvironmentCards(data){
    const facilitators = [];
    const barriers = [];
    const addFacilitator = (title,evidence)=>facilitators.push(card(`facilitator-${facilitators.length}`,title,evidence,"○促進因子"));
    const addBarrier = (title,evidence)=>barriers.push(card(`barrier-${barriers.length}`,title,evidence,"＃阻害因子"));
    const text = allText(data);
    if(/妻|夫|家族|娘|息子/.test(data.background)) addFacilitator("家族支援が得られる可能性",[data.background]);
    if(data.cohabitants || data.primaryCaregiver) addFacilitator("同居家族・主介護者が確認されている",[filledLabel("同居家族",data.cohabitants),filledLabel("主介護者",data.primaryCaregiver)]);
    if(/高い|一部可能/.test(`${data.familyCareCapacity} ${data.familyCareMotivation}`)) addFacilitator("家族の介護力・介護意欲が促進因子",[severityEvidence("介護力",data.familyCareCapacity),severityEvidence("介護意欲",data.familyCareMotivation)]);
    if(data.environmentFacilitators) addFacilitator(shorten(data.environmentFacilitators,60),["○促進因子として入力"]);
    if(data.handrailEnvironment || data.assistiveDevices || data.careInsuranceServices || data.postDischargeServices) addFacilitator("福祉用具・サービス調整が利用可能",[data.handrailEnvironment,data.assistiveDevices,data.careInsuranceServices,data.postDischargeServices]);
    if(/介護意欲|協力|付き添い/.test(text)) addFacilitator("家族の介護意欲・付き添いが促進因子",[data.background,data.lifeImage]);
    if(/手すり.*可能|設置可能|平屋/.test(text)) addFacilitator("住環境調整が可能",[data.background,data.lifeImage]);
    if(/段差|階段|坂|凍結|狭い|手すりなし/.test(text)) addBarrier("住環境・屋外環境が移動範囲を制限",[data.background,data.lifeImage]);
    if(/家族.*心配|転倒.*心配|介助困難|独居/.test(text)) addBarrier("家族不安または介助量の制約",[data.background,data.freeText]);
    if(/低い|不安/.test(`${data.familyCareCapacity} ${data.familyCareMotivation}`)) addBarrier("家族介護力・介護不安が阻害因子",[severityEvidence("介護力",data.familyCareCapacity),severityEvidence("介護意欲",data.familyCareMotivation)]);
    if(data.environmentBarriers) addBarrier(shorten(data.environmentBarriers,60),["＃阻害因子として入力"]);
    [
        ["homeEnvironment","家屋環境"],["stepsEnvironment","段差"],["stairsEnvironment","階段"],["toiletEnvironment","トイレ環境"],
        ["bathEnvironment","浴室環境"],["entranceEnvironment","玄関環境"],["outdoorEnvironment","屋外環境"],["transportation","交通手段"]
    ].forEach(([id,label])=>{ if(data[id]) addBarrier(`${label}: ${shorten(data[id],42)}`,[data[id]]); });
    if(data.slopeEnvironment && data.slopeEnvironment !== "なし") addBarrier(`坂道: ${data.slopeEnvironment}`,[severityEvidence("坂道",data.slopeEnvironment)]);
    if(data.winterRoadRisk && data.winterRoadRisk !== "なし") addBarrier(`冬季路面凍結: ${data.winterRoadRisk}`,[severityEvidence("冬季路面凍結",data.winterRoadRisk)]);
    if(!facilitators.length) addFacilitator("促進因子は家族・住環境から追加確認",["家族・生活背景入力"]);
    if(!barriers.length) addBarrier("阻害因子は生活導線から追加確認",["住環境・屋外環境入力"]);
    return {facilitators:uniqueCards(facilitators), barriers:uniqueCards(barriers)};
}

function buildPersonalCards(data){
    const items = [];
    const add = (title,evidence)=>items.push(card(`personal-${items.length}`,title,evidence,"個人因子"));
    if(data.age || data.sex) add(`${data.age || "年齢未入力"} / ${data.sex || "性別未入力"}`,["患者情報"]);
    if(data.familyStructure) add(`家族構成: ${data.familyStructure}`,["家族構成入力"]);
    if(data.hope) add("自宅退院・生活再開への希望がある",[data.hope]);
    if(data.motivation) add(`意欲: ${severityText(data.motivation)}`,[severityEvidence("意欲",data.motivation)]);
    if(data.personality) add(`性格傾向: ${shorten(data.personality,42)}`,[data.personality]);
    if(data.illnessAwareness) add(`病識: ${severityText(data.illnessAwareness)}`,[severityEvidence("病識",data.illnessAwareness)]);
    if(data.rehabAttitude) add(`リハビリへの姿勢: ${shorten(data.rehabAttitude,42)}`,[data.rehabAttitude]);
    if(data.values) add(`価値観: ${shorten(data.values,46)}`,[data.values]);
    if(data.lifeHistory) add(`生活歴: ${shorten(data.lifeHistory,46)}`,[data.lifeHistory]);
    if(data.workHistory) add(`職業歴: ${shorten(data.workHistory,46)}`,[data.workHistory]);
    if(data.familyRoleAttachment) add(`家族内役割へのこだわり: ${shorten(data.familyRoleAttachment,42)}`,[data.familyRoleAttachment]);
    if(data.importantPersonalValues) add(`大切にしていること: ${shorten(data.importantPersonalValues,42)}`,[data.importantPersonalValues]);
    if(hasProblem(data.fear) || /不安|怖/.test(allText(data))) add("転倒への不安が強い可能性",[severityEvidence("転倒恐怖",data.fear),data.freeText]);
    if(data.orthosis === "refusal" || data.orthosisResistance === "あり" || data.orthosisResistance === "少しあり") add("装具使用への抵抗あり",[orthosisEvidence(data.orthosis),severityEvidence("装具使用への抵抗",data.orthosisResistance)]);
    if(!items.length) add("個人因子は本人希望・価値観から追加確認",["本人の希望入力"]);
    return uniqueCards(items);
}

function inferActivity(data,factors){
    const items = [];
    const bbs = dataNumber(data,"bbs");
    const fim = dataNumber(data,"fim");
    if(data.adl) items.push(shorten(data.adl));
    if(data.gait) items.push(shorten(data.gait));
    if(data.mainProblem) items.push(shorten(data.mainProblem));
    if(!items.length && bbs && bbs < 45) items.push("歩行・立位ADLは見守り条件の確認が必要");
    if(!items.length && fim) items.push(fim < 90 ? "ADLは一部介助または見守りが残る" : "基本ADLは概ね自立に近い");
    if(!items.length) items.push("活動レベルは追加入力で具体化");
    return {items:unique(items).slice(0,3), current:items[0]};
}

function inferParticipation(data,activity){
    const items = [];
    if(data.hope) items.push(shorten(data.hope));
    if(data.lifeImage) items.push(shorten(data.lifeImage));
    if(/退院|自宅|家/.test(`${data.mainProblem} ${data.background} ${data.lifeImage}`)) items.push("自宅生活での移動範囲が焦点");
    if(!items.length) items.push("参加目標は本人希望の確認で具体化");
    return {items:unique(items).slice(0,3), target:items[0]};
}

function inferEnvironment(data){
    const items = [];
    if(data.background) items.push(shorten(data.background));
    if(/家族|妻|夫|娘|息子|独居|介護/.test(data.background)) items.push("家族支援と介助可能量の確認が必要");
    if(/段差|階段|手すり|玄関|屋外/.test(`${data.background} ${data.lifeImage}`)) items.push("住環境調整が活動範囲を左右");
    if(!items.length) items.push("生活背景は未入力");
    return unique(items).slice(0,3);
}

function inferPersonal(data){
    const items = [];
    if(data.age || data.sex) items.push(`${data.age || "年齢未入力"} / ${data.sex || "性別未入力"}`);
    if(data.hope) items.push(`希望: ${shorten(data.hope)}`);
    if(/意欲|不安|怖|自信/.test(`${data.hope} ${data.freeText}`)) items.push(shorten(data.freeText || data.hope));
    if(!items.length) items.push("本人の価値観・希望は未入力");
    return unique(items).slice(0,3);
}

function buildCauseChains(data,dictionary,factors,activity,participation){
    const chains = dictionary?.chains || [];
    return chains.map((chain,index)=>{
        const contextualChain = contextualizeCauseChain(chain,data,activity,participation);
        return {
            ...contextualChain,
            displayOrder:index
        };
    })
        .filter(chain=>causeChainMatchesCase(chain,data,factors,activity,participation))
        .slice(0,8);
}

function contextualizeCauseChain(chain,data,activity,participation){
    const caseParticipation = inferCaseParticipationText(data,participation);
    const caseActivity = inferCaseActivityText(data,activity,chain);
    return {
        ...chain,
        dictionary_participation:chain.participation,
        dictionary_activity:chain.activity,
        participation:caseParticipation || chain.participation,
        activity:caseActivity || chain.activity
    };
}

function inferCaseParticipationText(data,participation){
    const text = [data.hope,data.lifeImage].find(item=>item && /(退院|自宅|家|病棟|外出|屋外|散歩|買い物|家族|妻|夫|娘|息子|生活)/.test(item));
    return shorten(text || participation.target || "");
}

function inferCaseActivityText(data,activity,chain){
    const candidates = [data.mainProblem,data.gait,data.adl,activity.current].filter(Boolean);
    const mobilityText = candidates.find(item=>/(歩行|移動|車椅子|杖|装具|方向転換|屋外|病棟|トイレ|食堂|起立|立位|段差)/.test(item));
    if(mobilityText) return normalizeActivityDifficulty(mobilityText);
    return chain.activity;
}

function normalizeActivityDifficulty(text){
    const clean = shorten(text,42);
    if(/困難|不安|見守り|介助|ふらつき|転倒|膝折れ|つまずき|接触/.test(clean)) return clean;
    if(/屋外|外出/.test(clean) && /歩行|移動/.test(clean)) return `${clean}の安全性低下`;
    if(/歩行|移動|方向転換/.test(clean)) return `${clean}に課題`;
    return clean;
}

function causeChainMatchesCase(chain,data,factors,activity,participation){
    const text = normalizeText([
        data.mainProblem,data.hope,data.background,data.lifeImage,data.brsUpper,data.brsFinger,data.brsLower,data.brs,data.fma,data.sias,data.siasMotor,
        data.bbs,data.tug,data.fim,data.mmse,data.fab,data.attention,data.sensation,
        data.usn,data.superficialSensation,data.deepSensation,data.plantarSensation,data.positionSense,
        data.fear,data.selfEfficacy,data.orthosis,data.motivation,data.pain,data.arousal,
        data.gait,data.adl,data.freeText,activity.items.join(" "),participation.items.join(" ")
    ].join(" "));
    const factorIds = factors.map(f=>f.id).join(" ");
    const factorCategories = new Set(factors.filter(f=>f.id !== "missing").map(f=>f.category));
    const aliases = chain.body_function_aliases || bodyFunctionAliases[chain.body_function] || [];

    return factorCategories.has(chain.category) ||
        textIncludesAny(text,keywordMap[chain.category] || []) ||
        textIncludesAny(text,aliases) ||
        textIncludesAny(text,(chain.evidence_assessments || []).map(normalizeText)) ||
        (/paretic-support/.test(factorIds) && /麻痺|支持|分離/.test(chain.body_function)) ||
        (/balance/.test(factorIds) && /バランス|方向転換/.test(chain.body_function)) ||
        (/sensory/.test(factorIds) && chain.category === "sensory") ||
        (/cognitive/.test(factorIds) && chain.category === "cognitive") ||
        (/emotion/.test(factorIds) && chain.category === "emotion") ||
        (/system/.test(factorIds) && chain.category === "system");
}

function buildPriorities(causeChains,factors,activity,participation,data){
    const chainItems = causeChains.map((chain,index)=>enrichCandidate({
        id:`chain-${chain.chain_id || index}`,
        name:chain.body_function,
        category:categoryLabels[chain.category] || chain.category,
        reason:chain.clinical_rationale,
        assessments:(chain.recommended_additional_assessments || []).slice(0,5),
        evidence:(chain.evidence_assessments || []).slice(0,5),
        displayOrder:index,
        source:"dictionary",
        chain
    },data,activity,participation));
    const factorItems = factors
        .filter(factor=>factor.id !== "missing" && !chainItems.some(item=>sameClinicalFactor(item.name,factor.label)))
        .map((factor,index)=>enrichCandidate({
            id:`factor-${factor.id}`,
            name:factor.label,
            category:categoryLabels[factor.category] || factor.category,
            reason:factor.reason,
            assessments:factor.assessments,
            evidence:factor.evidence,
            displayOrder:chainItems.length + index,
            source:"case-factor",
            factor
        },data,activity,participation));
    const ranked = [...chainItems,...factorItems]
        .filter(item=>item.relatedActivities.length && item.relatedParticipationGoals.length)
        .map((item,index)=>({...item,displayOrder:item.displayOrder ?? index}));
    return ranked.length ? ranked : factors.slice(0,3).map((factor,index)=>enrichCandidate({
        id:`fallback-${factor.id}`,
        name:factor.label,
        category:categoryLabels[factor.category] || factor.category,
        reason:factor.reason,
        assessments:factor.assessments,
        evidence:factor.evidence,
        displayOrder:index,
        source:"fallback",
        factor
    },data,activity,participation));
}

function buildRelations(priorities,activity,participation,fimLegacyRelations=[]){
    const participationGoal = priorities[0]?.relatedParticipationGoals?.[0] || participation.items[0] || "参加目標を本人希望から確認";
    const blockedActivities = unique(priorities.flatMap(item=>item.relatedActivities)).slice(0,6);
    const components = unique(priorities.flatMap(item=>item.relatedComponents)).slice(0,8);
    const capabilities = unique(priorities.flatMap(item=>item.relatedCapabilities)).slice(0,8);
    return {
        participationGoal,
        blockedActivities:blockedActivities.length ? blockedActivities : [activity.items[0] || "活動レベルを追加評価で確認"],
        components,
        capabilities,
        candidates:priorities,
        evidenceItems:unique(priorities.flatMap(item=>item.evidenceItems)).slice(0,10),
        fimLegacyRelations
    };
}

function enrichCandidate(base,data,activity,participation){
    const chainActivity = base.chain?.dictionary_activity || base.chain?.activity;
    const nodeText = [base.name,chainActivity,base.chain?.clinical_rationale,base.factor?.reason].filter(Boolean).join(" ");
    const relatedComponents = inferRelatedComponents(base.name,base.category,nodeText);
    const relatedCapabilities = inferRelatedCapabilities(base.name,base.category,relatedComponents,nodeText);
    const relatedActivities = inferRelatedActivities(base.name,base.category,relatedComponents,data,activity,chainActivity);
    const relatedParticipationGoals = inferRelatedParticipationGoals(relatedActivities,data,participation,base.chain?.participation);
    const evidenceItems = unique([...(base.evidence || []), ...(base.factor?.evidence || [])]).slice(0,8);
    const assessments = Array.isArray(base.assessments) ? base.assessments : String(base.assessments || "").split("、").filter(Boolean);
    const relatedFimItems = inferRelatedFimItems(relatedActivities,data,{
        category:base.category,
        relatedComponents,
        relatedCapabilities,
        relatedActivities
    });
    return {
        ...base,
        id:base.id || `candidate-${normalizeText(base.name)}`,
        relatedComponents,
        relatedCapabilities,
        relatedActivities,
        relatedFimItems,
        relatedActivityComponents:relatedComponents,
        relatedParticipationGoals,
        evidenceItems,
        assessments,
        assessmentsText:assessments.slice(0,6).join("、"),
        impactedActivity:relatedActivities.join("、"),
        impactedParticipation:relatedParticipationGoals.join("、"),
        impact:`${relatedComponents.join("、")} → ${relatedActivities.join("、")}`,
        status:candidateState[base.id]?.status || "保留",
        memo:candidateState[base.id]?.memo || ""
    };
}

function sameClinicalFactor(a,b){
    const left = normalizeText(a);
    const right = normalizeText(b);
    return left.includes(right) || right.includes(left) || (
        /感覚/.test(a) && /感覚/.test(b)
    ) || (
        /バランス/.test(a) && /バランス/.test(b)
    ) || (
        /支持/.test(a) && /支持|麻痺/.test(b)
    );
}

function inferRelatedComponents(name,category,text){
    const source = `${name} ${text}`;
    const items = [];
    const add = (...values)=>items.push(...values);
    if(/pusher|プッシャー|垂直|身体軸/.test(source)) add("座位保持","立位保持","重心移動","姿勢変換");
    if(/感覚|足底|深部|位置覚/.test(source)) add("重心移動","立位保持","方向転換");
    if(/股関節伸展|殿筋|推進/.test(source)) add("立ち上がり","立位保持","重心移動","耐久性");
    if(/支持|麻痺|立脚/.test(source)) add("立位保持","重心移動","方向転換");
    if(/バランス|ふらつき|方向転換/.test(source)) add("立位保持","重心移動","方向転換","着座制御");
    if(/空間|無視|探索|接触|危険回避/.test(source)) add("環境認識","方向転換","危険回避");
    if(/注意|判断|遂行|停止/.test(source)) add("危険回避","手順遂行","方向転換","注意配分");
    if(/分離|足尖|クリアランス/.test(source)) add("姿勢変換","重心移動","方向転換");
    if(/疼痛|疲労|耐久|息切れ/.test(source)) add("耐久性","立位保持","姿勢変換");
    if(/恐怖|不安|自己効力|意欲/.test(source)) add("安全管理","耐久性","立位保持");
    if(/装具|杖/.test(source)) add("操作","安全管理","方向転換");
    if(!items.length && category === "motor") add("立位保持","重心移動","歩行");
    if(!items.length && category === "sensory") add("荷重認識","立位保持");
    if(!items.length) add("動作の要素は追加評価で確認");
    return unique(items).slice(0,5);
}

function inferRelatedCapabilities(name,category,components,text){
    const source = `${name} ${components.join(" ")} ${text}`;
    const items = [];
    const add = (...values)=>items.push(...values);
    if(/支持|筋力|股関節|立脚|推進|分離/.test(source)) add("M1 筋出力","M3 選択的運動","姿勢制御");
    if(/感覚|荷重認識|足底|深部|位置覚/.test(source)) add("M5 感覚入力","荷重フィードバック","姿勢制御");
    if(/pusher|プッシャー|垂直|身体軸/.test(source)) add("Pusher制御","垂直認知","姿勢制御");
    if(/バランス|重心|方向転換|停止/.test(source)) add("姿勢制御","予測的姿勢調整","反応的バランス");
    if(/空間|探索|接触/.test(source)) add("空間探索","危険認識","視覚注意");
    if(/注意|判断|遂行|手順/.test(source)) add("注意配分","停止判断","手順記憶");
    if(/恐怖|不安|自己効力/.test(source)) add("自己効力感","恐怖制御","活動参加量");
    if(/疲労|疼痛|耐久/.test(source)) add("耐久性","疼痛制御","負荷調整");
    if(!items.length) add(category === "motor" ? "M1 筋出力" : "必要能力は追加評価で確認");
    return unique(items).slice(0,5);
}

function inferRelatedActivities(name,category,components,data,activity,chainActivity){
    const fimLimited = limitedFimActivities(data);
    const source = `${name} ${category} ${components.join(" ")} ${chainActivity || ""}`;
    const caseText = allText(data);
    const allowed = new Set();
    const add = (...labels)=>labels.forEach(label=>allowed.add(label));
    if(/トイレ|移乗|立ち上がり|立位|荷重|重心|pusher|プッシャー|感覚|支持|バランス/.test(source)) add("立ち上がり","ベッド・椅子・車椅子移乗","トイレ移乗","トイレ動作","歩行／車椅子");
    if(/歩行|方向転換|立脚|推進|足尖|杖|装具|疲労|屋外|段差/.test(source)) add("歩行／車椅子","方向転換","階段","屋外歩行");
    if(/座位|体幹|上半身/.test(source)) add("ベッド・椅子・車椅子移乗","更衣上半身");
    if(/空間|無視|注意|判断|接触|探索|停止/.test(source)) add("歩行／車椅子","方向転換","病棟内移動","トイレ移乗");
    if(/疼痛|浴槽|入浴/.test(source)) add("浴槽・シャワー移乗","清拭","歩行／車椅子");
    if(/更衣|下衣/.test(source)) add("更衣下半身","立位更衣");
    const fromFim = fimLimited.filter(label=>{
        if(label === "階段" && !/階段|段差|屋外|玄関/.test(`${source} ${caseText}`)) return false;
        return allowed.has(label) || [...allowed].some(a=>label.includes(a) || a.includes(label));
    });
    const fromCase = activity.items
        .map(canonicalActivityLabel)
        .filter(item=>isActivityClinicallyRelated(item,allowed,`${source} ${caseText}`));
    const fromChain = splitClinicalNode(chainActivity).filter(item=>isActivityClinicallyRelated(item,allowed,source));
    const result = unique([...fromFim,...fromChain,...fromCase]);
    return result.length ? result.slice(0,5) : unique([...allowed]).slice(0,4);
}

function inferRelatedParticipationGoals(activities,data,participation,chainParticipation){
    const source = `${activities.join(" ")} ${chainParticipation || ""} ${data.hope} ${data.lifeImage} ${data.importantGoals} ${data.desiredHomeLife} ${data.desiredOutings}`;
    const goals = [];
    const add = text=>{ if(text) goals.push(shorten(text,70)); };
    if(/トイレ|屋内|自宅|家|歩/.test(source)) add(data.hope || data.desiredHomeLife || participation.items[0]);
    if(/外出|屋外|買い物|散歩|地域/.test(source)) add(data.importantGoals || data.desiredOutings || data.lifeImage);
    add(chainParticipation);
    add(participation.items[0]);
    return unique(goals).slice(0,3);
}

function limitedFimActivities(data){
    return fimDefinitions
        .map(([id,label])=>({label,score:dataNumber(data,id)}))
        .filter(item=>item.score && item.score < 6)
        .map(item=>item.label);
}

function limitedFimItems(data){
    return fimDefinitions
        .map(([id,label])=>({id,label,score:dataNumber(data,id)}))
        .filter(item=>item.score && item.score < 6);
}

function reducedFimLabelExists(data,label){
    return limitedFimItems(data).some(item=>item.label === label);
}

function inferRelatedFimItems(activities,data,candidate=null){
    return limitedFimItems(data)
        .filter(fimItem=>isFimCandidateRelated(fimItem,candidate,activities))
        .map(item=>`${item.label} FIM${item.score}`);
}

function fimItemMatchesActivity(fimLabel,activity){
    if(fimLabel === activity || fimLabel.includes(activity) || activity.includes(fimLabel)) return true;
    if(isCognitiveFimLabel(fimLabel)) return /理解|表出|社会的交流|問題解決|記憶|注意|判断|手順|認知|遂行/.test(activity);
    if(/トイレ/.test(fimLabel)) return /トイレ|移乗|立位|方向転換/.test(activity);
    if(/歩行|車椅子/.test(fimLabel)) return /歩行|車椅子|移動|方向転換|立位|停止|階段/.test(activity);
    if(/ベッド|椅子/.test(fimLabel)) return /移乗|立ち上がり|座位|立位/.test(activity);
    if(/清拭|浴槽|シャワー/.test(fimLabel)) return /清拭|浴槽|シャワー|入浴/.test(activity);
    if(/更衣/.test(fimLabel)) return /更衣|立位更衣/.test(activity);
    if(/階段/.test(fimLabel)) return /階段|段差/.test(activity);
    return false;
}

function isCognitiveFimLabel(label){
    return /理解|表出|社会的交流|問題解決|記憶/.test(label);
}

function isMotorFimLabel(label){
    return !isCognitiveFimLabel(label);
}

function componentCapabilities(components){
    const text = components.join(" ");
    const items = [];
    const add = (...values)=>items.push(...values);
    if(/立ち上がり|姿勢変換|方向転換|重心移動|起き上がり|着座制御/.test(text)) add("M1 筋出力","M3 選択的運動","姿勢制御");
    if(/立位保持|座位保持|重心移動|方向転換|停止保持|着座制御/.test(text)) add("姿勢制御","予測的姿勢調整","反応的バランス");
    if(/重心移動|立位保持|姿勢変換/.test(text)) add("M5 感覚入力","荷重フィードバック");
    if(/危険回避|手順遂行|安全管理|意思伝達|注意配分|環境認識/.test(text)) add("注意配分","停止判断","手順記憶","危険認識");
    if(/耐久性/.test(text)) add("耐久性","負荷調整");
    return unique(items);
}

function representativeFactorProfile(factor){
    const category = factor.category || "system";
    const label = factor.label || factor.name || factor.title || "";
    const evidenceText = (factor.evidenceItems || factor.evidence || []).join(" ");
    const relatedComponents = inferRelatedComponents(label,category,evidenceText);
    const relatedCapabilities = inferRelatedCapabilities(label,category,relatedComponents,evidenceText);
    return {...factor,relatedComponents,relatedCapabilities};
}

function categoryMatchesFimDomain(fimLabel,category,components){
    if(isCognitiveFimLabel(fimLabel)){
        return ["cognitive","perception"].includes(category);
    }
    if(category === "cognitive"){
        return /危険時停止|手順保持|注意配分|危険判断/.test(components.join(" "));
    }
    return true;
}

function isGeneratedFactorRelatedToFim(fimItem,factor){
    const components = fimComponents(fimItem.label);
    if(!categoryMatchesFimDomain(fimItem.label,factor.category,components)) return false;

    const capabilities = componentCapabilities(components);
    const profiled = representativeFactorProfile(factor);
    const factorComponentText = profiled.relatedComponents.join(" ");
    const factorCapabilityText = profiled.relatedCapabilities.join(" ");
    const componentLinked = components.some(component=>factorComponentText.includes(component));
    const capabilityLinked = capabilities.some(capability=>factorCapabilityText.includes(capability));
    const labelText = `${profiled.label} ${factorComponentText} ${factorCapabilityText}`;
    const fimComponentText = components.join(" ");

    if(factor.category === "perception"){
        if(/pusher|プッシャー|垂直/.test(labelText)) return componentLinked;
        return componentLinked && /方向転換|危険時停止|周囲探索|接触回避|ルート移動/.test(`${fimComponentText} ${factorComponentText}`);
    }
    if(factor.category === "cognitive"){
        return /危険時停止|手順保持|注意配分|危険判断|意思疎通/.test(fimComponentText) && (componentLinked || capabilityLinked);
    }
    if(factor.category === "system"){
        if(/装具|杖|歩行機能/.test(labelText)) return /歩行|階段|移乗/.test(fimItem.label) && (componentLinked || capabilityLinked);
        if(/疼痛|疲労|耐久|全身状態/.test(labelText)) return /疲労管理|歩行距離|反復立位/.test(`${fimComponentText} ${factorComponentText}`);
        return componentLinked;
    }

    if(/清拭|浴槽|シャワー|更衣|トイレ|歩行|階段|移乗/.test(fimItem.label) && /支持|バランス|感覚|pusher|プッシャー|垂直|恐怖|不安|自己効力|股関節|筋力|麻痺/.test(labelText)){
        return componentLinked || capabilityLinked || /立位保持|座位保持|重心移動|下肢荷重/.test(`${components.join(" ")} ${factorComponentText}`);
    }
    return componentLinked || capabilityLinked;
}

function matchStep3FactorsForFimItem(fimItem,generatedBodyFunctionFactors){
    const matched = (generatedBodyFunctionFactors || [])
        .filter(factor=>isGeneratedFactorRelatedToFim(fimItem,factor))
        .filter(factor=>isFactorClinicallyUsefulForFim(fimItem.label,factor));
    return uniqueByClinicalFactor(matched)
        .slice(0,6);
}

function isFactorClinicallyUsefulForFim(fimLabel,factor){
    const label = factor.label || factor.name || "";
    if(/半側空間|空間認識/.test(label)) return /歩行|車椅子|移乗|階段|トイレ動作|浴槽|シャワー/.test(fimLabel);
    if(/注意|判断|遂行|手順/.test(label)) return isCognitiveFimLabel(fimLabel) || /歩行|車椅子|階段|浴槽|シャワー|移乗/.test(fimLabel);
    if(/装具|杖|歩行機能|全身状態/.test(label)) return /歩行|車椅子|階段|移乗|浴槽|シャワー/.test(fimLabel);
    if(/転倒恐怖|不安|自己効力/.test(label)) return /歩行|車椅子|階段|移乗|トイレ|浴槽|シャワー|清拭|更衣/.test(fimLabel);
    return true;
}

function buildMmtImpactLegacyRelationCandidates(data,generatedBodyFunctionFactors,participation){
    const generated = generatedBodyFunctionFactors || [];
    const byLabel = new Map(generated.map(factor=>[normalizeText(factor.label),factor]));
    const candidates = new Map();
    Object.values(data.structuredAssessmentRawInputs || {}).forEach(entry=>{
        const item = entry.item;
        if(!item?.id?.startsWith("mmt_")) return;
        const value = entry.value || "";
        if(!value || value === "未入力" || value === "5") return;
        const factorLabel = item.mapsToFactors?.[0] || "";
        const link = mmtLegacyRelationLinks[factorLabel];
        if(!link) return;
        const evidenceLabel = canonicalMotorEvidenceLabel(item.label);
        const evidence = `A: ${evidenceLabel}: ${value}`;
        const generatedFactor = byLabel.get(normalizeText(factorLabel));
        const factor = generatedFactor || {
            id:`mmt-step4-${normalizeText(factorLabel)}`,
            label:factorLabel,
            name:factorLabel,
            category:"motor",
            evidenceItems:[evidence],
            evidence:[evidence],
            source:"mmt-quick-input"
        };
        const key = normalizeText(factorLabel);
        if(!candidates.has(key)){
            candidates.set(key,{
                factorLabel,
                label:factorLabel,
                components:[...link.components],
                relatedFimCandidates:[...link.fimCandidates],
                relatedFactors:[],
                evidenceItems:[],
                participationGoals:participation.items.slice(0,3)
            });
        }
        const candidate = candidates.get(key);
        candidate.relatedFactors = uniqueByClinicalFactor([...candidate.relatedFactors,factor]);
        candidate.evidenceItems = mergeUniqueStrings(candidate.evidenceItems,[evidence]);
    });
    return [...candidates.values()];
}

function mmtFimCandidateMatches(fimLabel,candidateLabel){
    if(!fimLabel || !candidateLabel) return false;
    if(fimLabel === candidateLabel || fimLabel.includes(candidateLabel) || candidateLabel.includes(fimLabel)) return true;
    if(candidateLabel === "歩行") return /歩行|車椅子/.test(fimLabel);
    if(candidateLabel === "移乗") return /移乗|ベッド|椅子|車椅子|トイレ移乗/.test(fimLabel);
    if(candidateLabel === "更衣") return /更衣/.test(fimLabel);
    if(candidateLabel === "更衣上半身") return /更衣上半身|更衣上衣/.test(fimLabel);
    if(candidateLabel === "更衣下半身") return /更衣下半身|更衣下衣/.test(fimLabel);
    if(candidateLabel === "トイレ動作") return /トイレ動作|トイレ移乗/.test(fimLabel);
    return fimItemMatchesActivity(fimLabel,candidateLabel);
}

function factorFimRelevance(factor,fimLabel){
    const label = factor.label || factor.name || "";
    let score = 0;
    if(/麻痺|支持|筋出力/.test(label)) score += 5;
    if(/バランス/.test(label)) score += 5;
    if(/感覚/.test(label)) score += 4;
    if(/Pusher|pusher|垂直/.test(label)) score += 4;
    if(/股関節|筋力/.test(label)) score += 3;
    if(/半側空間|空間認識/.test(label) && /歩行|車椅子|移乗|階段|方向転換|トイレ/.test(fimLabel)) score += 3;
    if(/注意|判断/.test(label) && (isCognitiveFimLabel(fimLabel) || /危険|歩行|階段|浴槽|シャワー/.test(fimLabel))) score += 3;
    if(/転倒恐怖|不安|自己効力/.test(label)) score += 2;
    if(/装具|杖|歩行機能|全身状態/.test(label)) score += /歩行|階段/.test(fimLabel) ? 2 : 0;
    if(/清拭|更衣/.test(fimLabel) && /半側空間|空間認識|装具|杖|歩行機能|全身状態|注意|判断/.test(label)) score -= 4;
    return score;
}

function uniqueByClinicalFactor(factors){
    const result = [];
    factors.forEach(factor=>{
        const existing = result.find(item=>sameClinicalFactor(item.label,factor.label));
        if(!existing) result.push(factor);
    });
    return result;
}

function isFimCandidateRelated(fimItem,candidate,activityHints=[]){
    if(!candidate){
        return activityHints.some(activity=>fimItemMatchesActivity(fimItem.label,activity));
    }
    if(isCognitiveFimLabel(fimItem.label) && candidate.category !== "cognitive") return false;
    if(isMotorFimLabel(fimItem.label) && candidate.category === "cognitive" && !/危険時停止|手順保持|注意配分|危険判断/.test(fimComponents(fimItem.label).join(" "))) return false;

    const fimComponentList = fimComponents(fimItem.label);
    const fimCapabilityList = componentCapabilities(fimComponentList);
    const candidateComponentText = (candidate.relatedComponents || []).join(" ");
    const candidateCapabilityText = (candidate.relatedCapabilities || []).join(" ");
    const specificComponents = fimComponentList.filter(component=>!/立位保持|座位保持|重心移動|方向転換|危険時停止|手順保持/.test(component));
    const componentLinked = specificComponents.some(component=>candidateComponentText.includes(component));
    const capabilityLinked = fimCapabilityList.some(capability=>candidateCapabilityText.includes(capability));
    const activityLinked = (candidate.relatedActivities || activityHints).some(activity=>fimItemMatchesActivity(fimItem.label,activity));
    const sameDomain = isCognitiveFimLabel(fimItem.label) ? candidate.category === "cognitive" : candidate.category !== "cognitive";
    const exactActivityLinked = activityLinked && (candidate.relatedActivities || activityHints).some(activity=>activity === fimItem.label);
    if(isCognitiveFimLabel(fimItem.label)) return sameDomain && (componentLinked || capabilityLinked || exactActivityLinked);
    return sameDomain && (componentLinked || exactActivityLinked || (capabilityLinked && activityLinked));
}

function fimComponents(label){
    const rules = [
        [/トイレ移乗/,["起き上がり","座位保持","立ち上がり","立位保持","方向転換","重心移動","着座制御","安全管理"]],
        [/トイレ動作/,["立位保持","重心移動","操作","手順遂行","安全管理","着座制御"]],
        [/歩行|車椅子/,["立位保持","重心移動","方向転換","耐久性","危険回避","注意配分","環境認識","安全管理"]],
        [/ベッド|椅子|車椅子移乗/,["起き上がり","座位保持","立ち上がり","立位保持","方向転換","重心移動","着座制御","安全管理"]],
        [/浴槽|シャワー/,["立位保持","重心移動","方向転換","着座制御","危険回避","環境認識"]],
        [/清拭/,["座位保持","立位保持","到達","操作","姿勢変換","耐久性"]],
        [/更衣上半身/,["座位保持","到達","把持","操作","手順遂行"]],
        [/更衣下半身/,["座位保持","立位保持","重心移動","立ち上がり","操作","手順遂行"]],
        [/階段/,["立位保持","重心移動","耐久性","危険回避","注意配分","環境認識"]],
        [/食事/,["座位保持","到達","把持","操作","注意配分"]],
        [/整容/,["座位保持","立位保持","到達","把持","操作","手順遂行"]],
        [/排尿|排便/,["手順遂行","安全管理","意思伝達"]],
        [/理解|表出|社会的交流|問題解決|記憶/,["注意配分","手順遂行","安全管理","危険回避","環境認識","意思伝達"]]
    ];
    return rules.find(([pattern])=>pattern.test(label))?.[1] || ["動作の要素は追加評価で確認"];
}

function buildFimLegacyRelations(data,generatedBodyFunctionFactors,activity,participation){
    const mmtImpactCandidates = buildMmtImpactLegacyRelationCandidates(data,generatedBodyFunctionFactors,participation);
    const items = limitedFimItems(data).map((fimItem,index)=>{
        const relatedMmtCandidates = mmtImpactCandidates.filter(candidate=>
            candidate.relatedFimCandidates.some(label=>mmtFimCandidateMatches(fimItem.label,label))
        );
        const components = unique([...fimComponents(fimItem.label),...relatedMmtCandidates.flatMap(candidate=>candidate.components)]);
        const relatedFactors = uniqueByClinicalFactor([
            ...matchStep3FactorsForFimItem(fimItem,generatedBodyFunctionFactors),
            ...relatedMmtCandidates.flatMap(candidate=>candidate.relatedFactors)
        ]);
        const drillGraph = components.map(component=>buildComponentDrill(component,data,relatedFactors));
        const evidenceItems = unique([
            ...fimEvidenceItems(fimItem,data),
            ...relatedFactors.flatMap(factor=>factor.evidenceItems || factor.evidence || []),
            ...relatedMmtCandidates.flatMap(candidate=>candidate.evidenceItems)
        ]).slice(0,8);
        const relatedParticipationGoals = unique([
            ...fimParticipationGoals(fimItem.label,data,participation),
        ]).slice(0,3);
        const needsSupplementalConfirmation = components.length > 0 && !relatedFactors.length && !hasSpecificEvidence(evidenceItems);
        return {
            id:`fim-${fimItem.id}`,
            label:fimItem.label,
            score:fimItem.score,
            components,
            drillGraph,
            relatedCandidates:relatedFactors.map(factor=>factor.label),
            relatedFactorIds:relatedFactors.map(factor=>factor.id),
            evidenceItems,
            relatedParticipationGoals,
            participationGoals:relatedParticipationGoals,
            supplementalNotes:unique([
                ...fimSupplementalNotes(fimItem.label,data),
                ...relatedMmtCandidates.map(candidate=>`${candidate.label}は${candidate.components.join("・")}に影響する可能性`)
            ]),
            needsSupplementalConfirmation,
            displayOrder:index
        };
    });
    if(items.length) return items;
    if(mmtImpactCandidates.length) return mmtImpactCandidates.map((candidate,index)=>({
        id:`mmt-impact-${normalizeText(candidate.factorLabel) || index}`,
        label:`${candidate.factorLabel}（活動影響候補）`,
        score:"候補",
        components:candidate.components,
        drillGraph:candidate.components.map(component=>buildComponentDrill(component,data,candidate.relatedFactors)),
        relatedCandidates:candidate.relatedFactors.map(factor=>factor.label),
        relatedFactorIds:candidate.relatedFactors.map(factor=>factor.id),
        evidenceItems:unique([
            ...candidate.evidenceItems,
            `関連FIM候補: ${candidate.relatedFimCandidates.join("、")}`
        ]).slice(0,8),
        relatedParticipationGoals:participation.items.slice(0,3),
        participationGoals:participation.items.slice(0,3),
        supplementalNotes:["FIM減点項目との対応は追加確認。活動影響候補として表示しています。"],
        needsSupplementalConfirmation:true,
        displayOrder:index
    }));
    return [{
        id:"fim-empty",
        label:activity.items[0] || "FIM減点項目は未入力",
        score:"",
        components:["FIM下位項目の入力で構成要素を整理"],
        drillGraph:[buildComponentDrill("FIM下位項目の入力で構成要素を整理",data,[])],
        relatedCandidates:[],
        relatedFactorIds:[],
        evidenceItems:["FIM項目別入力"],
        relatedParticipationGoals:participation.items.slice(0,3),
        participationGoals:participation.items.slice(0,3),
        supplementalNotes:[],
        needsSupplementalConfirmation:false,
        displayOrder:0
    }];
}

function buildComponentDrill(component,data,relatedFactors=[]){
    const categories = getComponentCategories(component);
    return {
        component,
        categories:categories.map(category=>({
            id:category,
            label:categoryLabels[category] || category,
            factors:getRepresentativeFactorsForComponent(component,category,data,relatedFactors)
        }))
    };
}

function getComponentCategories(component){
    const direct = componentCategoryDictionary[component];
    if(direct?.length) return direct;
    if(/疲労|耐久|環境|呼吸|循環/.test(component)) return ["system","emotion","cognitive"];
    if(/注意|手順|危険|意思/.test(component)) return ["cognitive","perception","emotion"];
    if(/到達|把持|操作|支持|振出し|歩行推進|クリアランス|段差昇降|上肢挙上/.test(component)) return ["motor","sensory","perception","cognitive"];
    if(/座位|立位|荷重|重心|方向|歩行|上肢|下肢|体幹|起き上がり|着座/.test(component)) return ["motor","sensory","perception","cognitive"];
    return ["motor","sensory","perception","cognitive","emotion","system"];
}

function getRepresentativeFactorsForComponent(component,category,data,relatedFactors=[]){
    const base = representativeFactorDictionary[category] || [];
    const label = categoryLabels[category] || category;
    const linkedNames = factorRuntime.activityFactorLinks?.[component]?.[label] || [];
    const linkedBase = linkedNames
        .map(name=>base.find(factor=>factor.label === name || factor.factor === name))
        .filter(Boolean)
        .map(factor=>({...factor,sourceActivityComponent:component,sourceAbility:factor.ability || ""}));
    const step3Linked = relatedFactors.filter(factor=>normalizeCategory(factor.category) === category);
    const step3Items = step3Linked
        .filter(factor=>base.every(baseFactor=>!sameClinicalFactor(baseFactor.label,factor.label)))
        .map((factor,index)=>({
            id:`step3-${category}-${normalizeText(factor.label) || index}`,
            label:factor.label,
            assessments:factor.evidenceItems || factor.evidence || ["Step3判断評価"],
            keywords:new RegExp(escapeRegExp(factor.label),"i"),
            source:"step3",
            sourceActivityComponent:factor.sourceActivityComponent || component,
            sourceAbility:factor.sourceAbility || ""
        }));
    return uniqueFactorsByLabel([...linkedBase,...step3Items]);
}

function uniqueFactorsByLabel(factors){
    const seen = new Set();
    return (factors || []).filter(factor=>{
        const key = factor.label || factor.name || factor.id;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function normalizeCategory(category){
    const text = String(category || "").toLowerCase();
    return step4CategoryOrder.find(key=>text === key || text === categoryLabels[key].toLowerCase()) || text;
}

function factorMatchesComponent(factor,source,category){
    if(factor.keywords?.test(source)) return true;
    if(/座位|立位|荷重|重心|起き上がり|着座/.test(source) && /motor|sensory|perception|cognitive/.test(category)) return true;
    if(/上肢|下肢|体幹|歩行|方向|段差|またぎ/.test(source) && /motor|sensory|perception|cognitive/.test(category)) return true;
    if(/疲労|耐久|環境/.test(source) && /system|emotion|cognitive/.test(category)) return true;
    if(/注意|手順|危険|意思/.test(source) && /cognitive|perception|emotion/.test(category)) return true;
    return false;
}

function escapeRegExp(text){
    return String(text || "").replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
}

function hasSpecificEvidence(evidenceItems){
    return (evidenceItems || []).some(item=>item && !/FIM|追加|未入力/.test(item));
}

function buildFimFactorSummary(fimLegacyRelations,generatedBodyFunctionFactors){
    const factorLookup = new Map((generatedBodyFunctionFactors || []).map(factor=>[factor.id,factor]));
    const summary = new Map();
    (fimLegacyRelations || []).forEach(item=>{
        (item.relatedFactorIds || []).forEach((factorId,index)=>{
            const factor = factorLookup.get(factorId);
            if(!factor) return;
            if(!summary.has(factorId)){
                const state = candidateState[factorId] || {};
                summary.set(factorId,{
                    id:factorId,
                    name:factor.label,
                    label:factor.label,
                    category:categoryLabels[factor.category] || factor.category,
                    relatedFimItems:[],
                    relatedComponents:[],
                    evidenceItems:factor.evidenceItems || factor.evidence || [],
                    status:state.status || "保留",
                    memo:state.memo || ""
                });
            }
            const entry = summary.get(factorId);
            entry.relatedFimItems.push(`${item.label} FIM${item.score}`);
            entry.relatedComponents.push(...(item.components || []));
        });
    });
    return [...summary.values()]
        .map(item=>({
            ...item,
            relatedFimItems:unique(item.relatedFimItems),
            relatedComponents:unique(item.relatedComponents)
        }))
        .sort((a,b)=>b.relatedFimItems.length - a.relatedFimItems.length || a.name.localeCompare(b.name,"ja"));
}

function fimEvidenceItems(fimItem,data){
    const evidence = [`FIM ${fimItem.label} ${fimItem.score}/7`];
    const observation = fimObservationFor(data,fimItem.id);
    if(observation) evidence.push(`行動観察: ${observation}`);
    const addIf = (condition,...items)=>{ if(condition) evidence.push(...items.filter(Boolean)); };
    addIf(/歩行|車椅子/.test(fimItem.label),data.gait,orthosisEvidence(data.orthosis),dataNumber(data,"tenWalk") ? `10m歩行 ${dataNumber(data,"tenWalk")}秒` : "");
    addIf(/トイレ|ベッド|椅子|浴槽|シャワー/.test(fimItem.label),data.adl,data.gait);
    addIf(/階段/.test(fimItem.label),data.stepsEnvironment,data.stairsEnvironment,data.outdoorEnvironment,data.gait);
    addIf(/更衣|清拭|整容|食事/.test(fimItem.label),data.adl);
    addIf(isCognitiveFimLabel(fimItem.label),severityEvidence("注意機能",data.attention),dataNumber(data,"mmse") ? `MMSE ${dataNumber(data,"mmse")}/30` : "",dataNumber(data,"fab") ? `FAB ${dataNumber(data,"fab")}/18` : "");
    return unique(evidence).filter(Boolean);
}

function fimObservationFor(data,fimId){
    return data?.fimObservations?.[fimId] || "";
}

function fimSupplementalNotes(label,data){
    const notes = [];
    const text = `${data.mainProblem} ${data.gait} ${data.adl} ${data.freeText}`;
    if(label === "歩行／車椅子" && /病棟.*歩行|歩行.*病棟|杖|装具|pusher|Pusher|方向転換/.test(text)){
        if(/病棟.*歩行|歩行.*病棟|杖|装具/.test(text)) notes.push(shorten(data.gait || data.mainProblem || "病棟内歩行は杖装具で見守り",70));
        if(/pusher|Pusher|方向転換|トイレ移動/.test(text)) notes.push("Pusher傾向があり、トイレ移動と方向転換に不安がある");
    }
    if(label === "トイレ移乗" && /トイレ.*(移動|移乗|見守り|介助)|移乗.*トイレ/.test(text)){
        notes.push(shorten(data.adl || data.mainProblem || "トイレ移動・移乗に見守りまたは介助が必要",70));
    }
    return unique(notes);
}

function fimParticipationGoals(label,data,participation){
    const goals = [];
    const add = text=>{ if(text) goals.push(shorten(text,70)); };
    if(/トイレ|ベッド|椅子|歩行|車椅子/.test(label)) add(data.topProblemToSolve || data.desiredHomeLife || data.hope);
    if(/階段|浴槽|シャワー/.test(label)) add(data.dischargeConcerns || data.desiredHomeLife || data.hope);
    if(/更衣|清拭|整容|排尿|排便/.test(label)) add(data.desiredHomeLife || data.currentDifficulties || data.hope);
    if(isCognitiveFimLabel(label)) add(data.patientAnxiety || data.dischargeConcerns || data.importantGoals);
    if(/歩行|車椅子|階段/.test(label)) add(data.importantGoals || data.desiredOutings || data.lifeImage);
    add(participation.items[0]);
    return unique(goals);
}

function splitClinicalNode(text){
    return String(text || "")
        .split(/[、，・\/／,]/)
        .map(item=>item.trim())
        .filter(Boolean);
}

function isActivityClinicallyRelated(text,allowed,source){
    if(!text) return false;
    if([...allowed].some(label=>text.includes(label) || label.includes(text))) return true;
    if(/食事|整容|排尿|排便|理解|表出|社会的交流|記憶/.test(text)) return /食事|整容|排尿|排便|理解|表出|社会的交流|記憶/.test(source);
    if(/更衣/.test(text)) return /更衣|立位|バランス|感覚|支持/.test(source);
    if(/清拭|浴槽|シャワー/.test(text)) return /浴槽|入浴|疼痛|耐久|立位/.test(source);
    return /歩行|移動|トイレ|移乗|立位|方向転換|階段|段差|屋外/.test(text);
}

function canonicalActivityLabel(text){
    const value = String(text || "");
    if(/トイレ/.test(value) && /移乗|移動/.test(value)) return "トイレ移乗";
    if(/トイレ/.test(value)) return "トイレ動作";
    if(/方向転換/.test(value)) return "方向転換";
    if(/病棟|歩行|杖|装具|車椅子|移動/.test(value)) return "歩行／車椅子";
    if(/立ち上がり|起立/.test(value)) return "立ち上がり";
    if(/階段|段差/.test(value)) return "階段";
    if(/更衣/.test(value)) return "更衣下半身";
    if(/浴槽|入浴|シャワー/.test(value)) return "浴槽・シャワー移乗";
    return "";
}

function buildScopeOutput(priorities,activity,participation,data){
    const blocker = priorities[0]?.name || "主要阻害因子未確定";
    const next = inferNextTransition(activity.items[0],participation.items[0]);
    return {
        "目標参加":participation.items[0] || "本人希望から設定",
        "目標活動":next.targetActivity,
        "現在の活動レベル":activity.items[0] || "未整理",
        "次に進めたい活動遷移":next.transition,
        "遷移を止めている主要阻害因子":blocker,
        "必要な追加評価":priorities.flatMap(p=>Array.isArray(p.assessments) ? p.assessments : String(p.assessments || "").split("、")).slice(0,6),
        "ショートゴール案":`1〜2週: ${blocker}を評価し、病棟内で安全に反復できる条件を決める`,
        "ミッドゴール案":`1ヶ月: ${next.targetActivity}を見守りまたは条件付き自立へ近づける`,
        "ロングゴール案":`退院時: ${participation.items[0] || "希望する生活場面"}に必要な活動範囲を確保する`
    };
}

function inferNextTransition(current,target){
    const text = `${current || ""} ${target || ""}`;
    if(/車椅子/.test(text)) return {targetActivity:"病棟内移動の安全性向上",transition:"車椅子移動の見守り → 自立"};
    if(/歩行|杖|装具/.test(text)) return {targetActivity:"病棟内歩行の安定化",transition:"歩行見守り → 条件付き自立"};
    if(/トイレ|移乗/.test(text)) return {targetActivity:"トイレ動作の再現性向上",transition:"トイレ動作見守り → 日中自立"};
    return {targetActivity:"生活に必要な基本活動の安定化",transition:"現在の活動 → 退院後に必要な活動"};
}

function renderAll(analysis){
    currentAnalysis = analysis;
    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("result").classList.remove("hidden");
    document.getElementById("caseLabel").textContent = [analysis.data.diagnosis, analysis.data.course].filter(Boolean).join(" / ") || "未入力ケース";
    renderIcf(analysis.icfCards,[]);
    updateCaseProfilePanels();
}

function orderedItems(key,items){
    const list = Array.isArray(items) ? items : [];
    if(!manualOrders[key]) manualOrders[key] = list.map(item=>item.id || item.name || item.label || item.title);
    const known = new Set(manualOrders[key]);
    list.forEach((item,index)=>{
        const id = item.id || item.name || item.label || item.title;
        if(!known.has(id)) manualOrders[key].push(id);
        item.displayOrder = manualOrders[key].indexOf(id);
        if(item.displayOrder < 0) item.displayOrder = index;
    });
    return [...list].sort((a,b)=>{
        const aId = a.id || a.name || a.label || a.title;
        const bId = b.id || b.name || b.label || b.title;
        return manualOrders[key].indexOf(aId) - manualOrders[key].indexOf(bId);
    });
}

function orderedEntries(key,object){
    const entries = Object.entries(object || {});
    if(!manualOrders[key]) manualOrders[key] = entries.map(([id])=>id);
    const known = new Set(manualOrders[key]);
    entries.forEach(([id])=>{ if(!known.has(id)) manualOrders[key].push(id); });
    return entries.sort(([a],[b])=>manualOrders[key].indexOf(a) - manualOrders[key].indexOf(b));
}

function moveItem(orderKey,itemId,direction){
    const order = manualOrders[orderKey] || [];
    const index = order.indexOf(itemId);
    const next = index + direction;
    if(index < 0 || next < 0 || next >= order.length) return;
    [order[index],order[next]] = [order[next],order[index]];
    manualOrders[orderKey] = order;
    saveManualOrders();
    if(currentAnalysis) renderAll(currentAnalysis);
}

function moveItemTo(orderKey,itemId,targetId,position){
    const order = manualOrders[orderKey] || [];
    const from = order.indexOf(itemId);
    if(from < 0) return;
    order.splice(from,1);
    let target = order.indexOf(targetId);
    if(target < 0) target = order.length;
    const insertAt = position === "after" ? target + 1 : target;
    order.splice(insertAt,0,itemId);
    manualOrders[orderKey] = order;
    saveManualOrders();
    if(currentAnalysis) renderAll(currentAnalysis);
}

function handleDragStart(event,orderKey,itemId){
    dragState = {orderKey,itemId};
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain",itemId);
    event.currentTarget.classList.add("dragging");
}

function handleDragOver(event,orderKey,itemId){
    if(!dragState || dragState.orderKey !== orderKey || dragState.itemId === itemId) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const position = event.clientY > rect.top + rect.height / 2 ? "after" : "before";
    event.currentTarget.classList.toggle("drop-before",position === "before");
    event.currentTarget.classList.toggle("drop-after",position === "after");
}

function handleDragLeave(event){
    event.currentTarget.classList.remove("drop-before","drop-after");
}

function handleDrop(event,orderKey,itemId){
    if(!dragState || dragState.orderKey !== orderKey) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const position = event.clientY > rect.top + rect.height / 2 ? "after" : "before";
    document.querySelectorAll(".drop-before,.drop-after,.dragging").forEach(el=>el.classList.remove("drop-before","drop-after","dragging"));
    moveItemTo(orderKey,dragState.itemId,itemId,position);
    dragState = null;
}

function handleDragEnd(event){
    event.currentTarget.classList.remove("dragging");
    document.querySelectorAll(".drop-before,.drop-after").forEach(el=>el.classList.remove("drop-before","drop-after"));
    dragState = null;
}

function setCandidateStatus(candidateId,status){
    candidateState[candidateId] = {...candidateState[candidateId],status};
    if(currentAnalysis?.priorities){
        currentAnalysis.priorities = currentAnalysis.priorities.map(item=>{
            const itemId = item.id || item.name;
            return itemId === candidateId ? {...item,status} : item;
        });
    }
    if(currentAnalysis?.fimFactorSummary){
        currentAnalysis.fimFactorSummary = currentAnalysis.fimFactorSummary.map(item=>
            item.id === candidateId ? {...item,status} : item
        );
    }
    if(currentAnalysis) renderAll(currentAnalysis);
}

function setCandidateMemo(candidateId,memo){
    candidateState[candidateId] = {...candidateState[candidateId],memo};
    if(currentAnalysis?.priorities){
        currentAnalysis.priorities = currentAnalysis.priorities.map(item=>{
            const itemId = item.id || item.name;
            return itemId === candidateId ? {...item,memo} : item;
        });
    }
    if(currentAnalysis?.fimFactorSummary){
        currentAnalysis.fimFactorSummary = currentAnalysis.fimFactorSummary.map(item=>
            item.id === candidateId ? {...item,memo} : item
        );
    }
}

function renderMoveControls(orderKey,itemId){
    if(!editMode) return "";
    return `
        <div class="move-controls" aria-label="表示順の変更">
            <button type="button" title="上へ" onclick="moveItem('${esc(orderKey)}','${esc(itemId)}',-1)">↑</button>
            <button type="button" title="下へ" onclick="moveItem('${esc(orderKey)}','${esc(itemId)}',1)">↓</button>
        </div>
    `;
}

function renderPrimaryCauseChain(chain){
    const el = document.getElementById("primaryCauseChain");
    if(!el) return;
    el.innerHTML = "";
}

function causeNode(label,text,type){
    return `
        <article class="cause-node ${type}">
            <span>${esc(label)}</span>
            <strong>${esc(text)}</strong>
        </article>
    `;
}

function renderIcf(icfCards,priorities=[]){
    document.getElementById("icfMap").innerHTML = `
        <div class="icf-grid">
            ${icfLayout.map(([key,label])=>`
        ${key === "function" ? renderFunctionFlipColumn(icfCards?.[key]) : `
        <article class="icf-card ${key}">
            <div class="icf-title"><span class="picto"></span>${esc(label)}</div>
            <div class="icf-card-body">${renderIcfContent(key,icfCards?.[key])}</div>
        </article>`}
            `).join("")}
        </div>
    `;
}

function toggleFunctionColumnFlip(){
    functionColumnFlipped = !functionColumnFlipped;
    if(currentAnalysis) renderIcf(currentAnalysis.icfCards,currentAnalysis.priorities);
}

function renderFunctionFlipColumn(content){
    const {confirmed,suspected} = splitFunctionCards(content);
    return `
        <article class="icf-card function function-flip-card ${functionColumnFlipped ? "is-flipped" : ""}">
            <div class="function-flip-scene">
                <div class="function-flip-inner">
                    <section class="function-flip-face function-flip-front">
                        ${renderFunctionFaceHeader("心身機能・身体構造","ICF表示用：根拠のある因子","追加評価候補を見る")}
                        <div class="icf-card-body">${renderFunctionFaceContent(confirmed,"根拠のある心身機能・身体構造因子はまだありません")}</div>
                    </section>
                    <section class="function-flip-face function-flip-back">
                        ${renderFunctionFaceHeader("追加評価候補","評価不足により確認が必要な因子","ICF表示に戻る")}
                        <div class="icf-card-body">${renderFunctionFaceContent(suspected,"追加評価候補はありません")}</div>
                    </section>
                </div>
            </div>
        </article>
    `;
}

function renderFunctionFaceHeader(title,subtitle,buttonLabel){
    return `
        <div class="function-face-head">
            <div>
                <div class="icf-title"><span class="picto"></span>${esc(title)}</div>
                <p>${esc(subtitle)}</p>
            </div>
            <button type="button" class="flip-toggle" onclick="toggleFunctionColumnFlip()">${esc(buttonLabel)}</button>
        </div>
    `;
}

function renderFunctionFaceContent(content,emptyText){
    const entries = orderedEntries("icf-function-categories",content || {})
        .map(([category,cards])=>[category,orderedItems(`icf-function-${category}`,cards || [])])
        .filter(([,cards])=>cards.length);
    if(!entries.length) return `<p class="icf-empty">${esc(emptyText)}</p>`;
    return entries.map(([category,cards])=>`
        <section class="icf-group">
            <div class="group-head">
                <h3>${esc(categoryLabels[category] || category)}</h3>
                ${renderMoveControls("icf-function-categories",category)}
            </div>
            ${renderFunctionFactorCards(category,cards,`icf-function-${category}`)}
        </section>
    `).join("");
}

function splitFunctionCards(content){
    const confirmed = Object.fromEntries(Object.keys(categoryLabels).map(key=>[key,[]]));
    const suspected = Object.fromEntries(Object.keys(categoryLabels).map(key=>[key,[]]));
    Object.entries(content || {}).forEach(([category,cards])=>{
        if(!confirmed[category]){
            confirmed[category] = [];
            suspected[category] = [];
        }
        (cards || []).forEach(card=>{
            if(isSuspectedFunctionCard(card)) suspected[category].push(card);
            else if(isConfirmedFunctionCard(card)) confirmed[category].push(card);
            else suspected[category].push(card);
        });
    });
    return {confirmed,suspected};
}

function isConfirmedFunctionCard(card){
    const status = normalizedFunctionStatus(card);
    const confidence = normalizedFunctionConfidence(card);
    return (
        (status === "採用" && hasFunctionEvidence(card)) ||
        ((confidence === "高" || confidence === "中") && hasFunctionEvidence(card))
    );
}

function isSuspectedFunctionCard(card){
    const status = normalizedFunctionStatus(card);
    const confidence = normalizedFunctionConfidence(card);
    return (
        status === "追加確認" ||
        confidence === "低" ||
        !hasFunctionEvidence(card)
    );
}

function normalizedFunctionStatus(card){
    const status = String(card?.status || "").trim();
    if(["confirmed","採用"].includes(status)) return "採用";
    if(["needsAssessment","candidate","追加確認"].includes(status)) return "追加確認";
    return status;
}

function normalizedFunctionConfidence(card){
    const confidence = String(card?.confidence || "").trim();
    return {high:"高",medium:"中",low:"低"}[confidence] || confidence;
}

function hasFunctionEvidence(card){
    const evidenceLevel = String(card?.evidenceLevel || "").trim().toLowerCase();
    if(evidenceLevel) return evidenceLevel !== "none";
    const evidence = card?.evidence ?? card?.evidenceItems ?? [];
    const items = Array.isArray(evidence) ? evidence : [evidence];
    return items.some(item=>{
        const text = String(item || "").trim().toLowerCase();
        return text && text !== "none";
    });
}

function renderIcfContent(key,content){
    if(key === "function") return orderedEntries("icf-function-categories",content || {}).map(([category,cards])=>`
        <section class="icf-group">
            <div class="group-head">
                <h3>${esc(categoryLabels[category] || category)}</h3>
                ${renderMoveControls("icf-function-categories",category)}
            </div>
            ${renderFunctionFactorCards(category,orderedItems(`icf-function-${category}`,cards),`icf-function-${category}`)}
        </section>
    `).join("");
    if(key === "activity") return `
        ${renderIcfGroup("＃制限される活動",content?.limited,"icf-activity-limited",true)}
        <details class="icf-fold-group">
            <summary>できる活動を表示（${content?.capable?.length || 0}件）</summary>
            ${renderEvidenceCards(orderedItems("icf-activity-capable",content?.capable || []),"icf-activity-capable")}
        </details>
    `;
    if(key === "participation") return `
        ${renderIcfGroup("＃現在",content?.current,"icf-participation-current",true)}
        <details class="icf-fold-group prelife-fold">
            <summary>発症前の生活背景（${content?.before?.length || 0}件）</summary>
            ${renderEvidenceCards(orderedItems("icf-participation-before",content?.before || []),"icf-participation-before",true)}
        </details>
    `;
    if(key === "environment") return `
        ${renderIcfGroup("○促進因子",content?.facilitators)}
        ${renderIcfGroup("＃阻害因子",content?.barriers)}
    `;
    return renderEvidenceCards(Array.isArray(content) ? content : []);
}

function renderFunctionFactorCards(category,cards,orderKey){
    const items = cards || [];
    if(!items.length) return `<p class="icf-empty">追加入力で整理</p>`;
    const groupedParents = new Set();
    const parentCounts = items.reduce((map,item)=>{
        if(item.status === "confirmed" && item.parentFactor){
            map[item.parentFactor] = (map[item.parentFactor] || 0) + 1;
        }
        return map;
    },{});
    Object.entries(parentCounts).forEach(([parent,count])=>{
        if(count >= 3) groupedParents.add(parent);
    });
    const grouped = [];
    const loose = [];
    items.forEach(item=>{
        if(groupedParents.has(item.parentFactor)){
            let group = grouped.find(entry=>entry.parent === item.parentFactor);
            if(!group){
                group = {parent:item.parentFactor,items:[]};
                grouped.push(group);
            }
            group.items.push(item);
        }else{
            loose.push(item);
        }
    });
    return [
        ...grouped.map(group=>`
            <section class="icf-subgroup">
                <h4>${esc(group.parent)}</h4>
                ${renderEvidenceCards(group.items,orderKey,true)}
            </section>
        `),
        loose.length ? renderEvidenceCards(loose,orderKey,true) : ""
    ].filter(Boolean).join("");
}

function renderIcfGroup(title,cards,orderKey="",draggable=false){
    const ordered = orderKey ? orderedItems(orderKey,cards || []) : (cards || []);
    return `
        <section class="icf-group">
            <h3>${esc(title)}</h3>
            ${renderEvidenceCards(ordered,orderKey,draggable)}
        </section>
    `;
}

function renderEvidenceCards(cards,orderKey="",draggable=false){
    if(!cards?.length) return `<p class="icf-empty">追加入力で整理</p>`;
    const canDrag = editMode && draggable && orderKey;
    return cards.map(item=>`
        <details class="evidence-card ${canDrag ? "draggable-card" : ""}" ${canDrag ? `draggable="true" data-order-key="${esc(orderKey)}" data-item-id="${esc(item.id || item.title)}" ondragstart="handleDragStart(event,'${esc(orderKey)}','${esc(item.id || item.title)}')" ondragover="handleDragOver(event,'${esc(orderKey)}','${esc(item.id || item.title)}')" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event,'${esc(orderKey)}','${esc(item.id || item.title)}')" ondragend="handleDragEnd(event)"` : ""}>
            <summary>
                <span>${esc(item.title)}${renderSummaryRoute(item)}</span>
                ${orderKey ? renderMoveControls(orderKey,item.id || item.title) : ""}
            </summary>
            <div class="evidence-body">
                ${renderFunctionCardMeta(item)}
                <strong>判断に使った評価</strong>
                <ul>${(item.evidence?.length ? item.evidence : ["判断に使う評価は追加入力で確認"]).map(e=>`<li>${esc(e)}</li>`).join("")}</ul>
            </div>
        </details>
    `).join("");
}

function renderSummaryRoute(item){
    return "";
}

function renderFunctionCardMeta(item){
    return "";
}

function renderPriorities(items){
    const ordered = orderedItems("candidate-order",items || []);
    document.getElementById("priorityList").innerHTML = ordered.length ? `
        <section class="candidate-group">
            <h3>原因候補の整理 <span>${ordered.length}件</span></h3>
            <div class="candidate-list">
                ${ordered.map(item=>renderCandidateCard(item)).join("")}
            </div>
        </section>
    ` : `<div class="simple-box">FIM減点項目または評価結果を入力すると、原因候補を整理します。</div>`;
}

function renderCandidateCard(item){
    const itemId = item.id || item.name;
    return `
        <article class="priority-card candidate-card">
            <div class="candidate-head">
                <strong>${esc(item.name)}</strong>
                ${renderMoveControls("candidate-order",itemId)}
            </div>
            <div class="tag-row"><span class="tag">${esc(item.category)}</span></div>
            <dl>
                <div><dt>判断に使った評価</dt><dd>${esc(item.evidenceItems.join("、") || "追加評価で確認")}</dd></div>
                <div><dt>関連するFIM減点項目</dt><dd>${esc(item.relatedFimItems.join("、") || "FIM項目別入力で確認")}</dd></div>
                <div><dt>関連する動作の要素</dt><dd>${esc(item.relatedActivityComponents.join("、"))}</dd></div>
                <div><dt>臨床メモ用の説明</dt><dd>${esc(item.reason || "関連性は評価結果と観察所見から確認")}</dd></div>
            </dl>
            <div class="decision-row">
                ${["採用","保留","今回は扱わない"].map(label=>`
                    <button type="button" onclick="setCandidateStatus('${esc(itemId)}','${esc(label)}')" class="${item.status === label ? "selected" : ""}">${label}</button>
                `).join("")}
            </div>
            <label class="memo-field">メモ
                <textarea oninput="setCandidateMemo('${esc(itemId)}',this.value)" placeholder="臨床判断、追加確認、介入方針など">${esc(item.memo || "")}</textarea>
            </label>
        </article>
    `;
}

function renderRelations(map,factorSummary=[]){
    const fimItems = orderedItems("fim-legacy-relation-order",map.fimLegacyRelations || []);
    syncStep4Selection(fimItems);
    document.getElementById("relationFlow").innerHTML = fimItems.length ? `
        <section class="legacy-relation-board">
            <div class="legacy-relation-card-grid">
                ${fimItems.map(item=>renderFimDrillCard(item)).join("")}
            </div>
        </section>
    ` : `<div class="simple-box">FIM項目別の減点が入力されると、動作の要素と関連因子を整理します。</div>`;
}

function syncStep4Selection(fimItems){
    if(!fimItems.length) return;
    const fim = fimItems.find(item=>item.id === step4DrillState.fimId);
    if(!fim){
        step4DrillState = {fimId:"",component:"",category:"",factorId:""};
        return;
    }
    const component = fim.drillGraph?.find(item=>item.component === step4DrillState.component) || fim.drillGraph?.[0];
    const category = component?.categories?.find(item=>item.id === step4DrillState.category) || component?.categories?.[0];
    const factor = category?.factors?.find(item=>item.id === step4DrillState.factorId) || category?.factors?.[0];
    step4DrillState = {
        fimId:fim.id,
        component:component?.component || "",
        category:category?.id || "",
        factorId:factor?.id || ""
    };
}

function selectStep4Component(fimId,component){
    step4DrillState = {fimId,component,category:"",factorId:""};
    if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
}

function selectStep4Category(category){
    step4DrillState = {...step4DrillState,category,factorId:""};
    if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
}

function selectStep4Factor(factorId){
    step4DrillState = {...step4DrillState,factorId};
    if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
}

function renderFimSummaryCard(item){
    const isActive = item.id === step4DrillState.fimId;
    const componentCount = item.drillGraph?.length || 0;
    const factorCount = (item.drillGraph || []).reduce((sum,component)=>
        sum + (component.categories || []).reduce((inner,category)=>inner + (category.factors || []).length,0),0);
    return `
        <button type="button" class="legacy-relation-summary-card ${isActive ? "active" : ""}" onclick="selectStep4Fim('${esc(item.id)}')">
            <span class="summary-icon">${esc(String(item.score || "-"))}</span>
            <strong>${esc(item.label)}</strong>
            <small>${esc(componentCount)}構成要素 / ${esc(factorCount)}候補</small>
            <em>詳細を見る</em>
        </button>
    `;
}

function selectStep4Fim(fimId){
    if(step4DrillState.fimId === fimId){
        step4DrillState = {fimId:"",component:"",category:"",factorId:""};
        if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
        return;
    }
    const fim = currentAnalysis?.relations?.fimLegacyRelations?.find(item=>item.id === fimId);
    const component = fim?.drillGraph?.[0];
    const category = component?.categories?.[0];
    const factor = category?.factors?.[0];
    step4DrillState = {
        fimId,
        component:component?.component || "",
        category:category?.id || "",
        factorId:factor?.id || ""
    };
    if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
}

function closeStep4Fim(){
    step4DrillState = {fimId:"",component:"",category:"",factorId:""};
    if(currentAnalysis) renderRelations(currentAnalysis.relations,currentAnalysis.fimFactorSummary);
}

function renderSelectedLegacyRelationPanel(fimItem,component,category,factor){
    if(!fimItem) return "";
    return `
        <section class="selected-legacy-relation-panel">
            <div class="selected-legacy-relation-head">
                <div>
                    <span>選択中のFIM減点項目</span>
                    <h3>${esc(fimItem.label)}${fimItem.score ? ` FIM${esc(fimItem.score)}` : ""}</h3>
                </div>
                <div class="drill-breadcrumb">
                    <span>動作の要素</span><b>→</b><span>評価領域</span><b>→</b><span>関連因子</span><b>→</b><span>判断に使った評価</span>
                </div>
            </div>
            <div class="component-chip-grid compact">
                ${(fimItem.drillGraph || []).map(item=>`
                    <button type="button" class="${item.component === step4DrillState.component ? "active" : ""}" onclick="selectStep4Component('${esc(fimItem.id)}','${esc(item.component)}')">${esc(item.component)}</button>
                `).join("")}
            </div>
            <section class="category-strip" aria-label="カテゴリー">
                ${(component?.categories || []).map(item=>`
                    <button type="button" class="${item.id === category?.id ? "active" : ""}" onclick="selectStep4Category('${esc(item.id)}')">${esc(item.label)}</button>
                `).join("") || `<span class="empty-inline">カテゴリーは追加入力で確認</span>`}
            </section>
            <section class="factor-drill-grid rehascope-detail">
                <div class="factor-list-panel">
                    <h4>${esc(readableFactorCategoryLabel(category?.label || "カテゴリー"))}</h4>
                    <div class="factor-pill-list">
                        ${(category?.factors || []).map(item=>renderFactorPill(item,factor?.id)).join("") || `<p class="icf-empty">代表因子は追加評価で確認</p>`}
                    </div>
                </div>
                <div class="evidence-panel">
                    ${renderFactorEvidencePanel(factor,fimItem,component,category)}
                </div>
            </section>
        </section>
    `;
}

function renderFimDrillCard(item){
    const isActive = item.id === step4DrillState.fimId;
    const selectedComponent = item.drillGraph?.find(component=>component.component === step4DrillState.component) || item.drillGraph?.[0];
    const selectedCategory = selectedComponent?.categories?.find(category=>category.id === step4DrillState.category) || selectedComponent?.categories?.[0];
    const selectedFactor = selectedCategory?.factors?.find(factor=>factor.id === step4DrillState.factorId) || selectedCategory?.factors?.[0];
    const componentCount = item.drillGraph?.length || 0;
    const factorCount = (item.drillGraph || []).reduce((sum,component)=>
        sum + (component.categories || []).reduce((inner,category)=>inner + (category.factors || []).length,0),0);
    return `
        <article class="fim-drill-card ${isActive ? "active" : ""}">
            <div class="fim-card-head">
                <button type="button" class="fim-card-toggle" aria-expanded="${isActive ? "true" : "false"}" onclick="selectStep4Fim('${esc(item.id)}')">
                    <span class="summary-icon">${esc(String(item.score || "-"))}</span>
                    <strong>${esc(item.label)}</strong>
                    <small>${esc(componentCount)}構成要素 / ${esc(factorCount)}候補</small>
                    <em>${isActive ? "一覧に戻る" : "詳細を見る"}</em>
                </button>
                ${renderMoveControls("fim-legacy-relation-order",item.id || item.label)}
            </div>
            ${isActive ? renderInlineDrillPanel(item,selectedComponent,selectedCategory,selectedFactor) : ""}
        </article>
    `;
}

function renderInlineDrillPanel(fimItem,component,category,factor){
    return `
        <section class="inline-drill-panel">
            <div class="inline-drill-head">
                <div>
                    <span>${esc(fimItem.label)}${fimItem.score ? ` FIM${esc(fimItem.score)}` : ""}</span>
                    <h4>${esc(component?.component || "動作の要素")}</h4>
                </div>
                <button type="button" class="inline-close-button" onclick="closeStep4Fim()">一覧に戻る</button>
                <div class="drill-breadcrumb">
                    <span>動作の要素</span><b>→</b><span>評価領域</span><b>→</b><span>関連因子</span><b>→</b><span>判断に使った評価</span>
                </div>
            </div>
            <section class="drill-step">
                <h5>動作の要素</h5>
                <div class="component-chip-grid">
                    ${(fimItem.drillGraph || []).map(item=>`
                        <button type="button" class="${item.component === step4DrillState.component ? "active" : ""}" onclick="selectStep4Component('${esc(fimItem.id)}','${esc(item.component)}')">${esc(item.component)}</button>
                    `).join("")}
                </div>
            </section>
            <section class="drill-step">
                <h5>関連する評価領域</h5>
            <section class="category-strip" aria-label="カテゴリー">
                ${(component?.categories || []).map(item=>`
                    <button type="button" class="${item.id === category?.id ? "active" : ""}" onclick="selectStep4Category('${esc(item.id)}')">${esc(item.label)}</button>
                `).join("") || `<span class="empty-inline">カテゴリーは追加入力で確認</span>`}
            </section>
            </section>
            <section class="factor-drill-grid">
                <div class="factor-list-panel">
                    <h4>${esc(readableFactorCategoryLabel(category?.label || "カテゴリー"))}</h4>
                    <div class="factor-pill-list">
                        ${(category?.factors || []).map(item=>renderFactorPill(item,factor?.id)).join("") || `<p class="icf-empty">代表因子は追加評価で確認</p>`}
                    </div>
                </div>
                <div class="evidence-panel">
                    ${renderFactorEvidencePanel(factor,fimItem,component,category)}
                </div>
            </section>
            ${fimItem.supplementalNotes?.length ? `
                <section class="supplemental-box">
                    <strong>観察所見メモ</strong>
                    <ul>${fimItem.supplementalNotes.map(note=>`<li>${esc(note)}</li>`).join("")}</ul>
                </section>
            ` : ""}
            <label class="memo-field">臨床メモ
                <textarea placeholder="評価根拠、観察場面、追加確認など"></textarea>
            </label>
        </section>
    `;
}

function renderFactorPill(factor,selectedFactorId){
    const status = factorEvidenceSummary(factor,currentAnalysis?.data || {});
    return `
        <button type="button" class="${factor.id === selectedFactorId ? "active" : ""} ${status.hasEntered ? "has-evidence" : ""}" onclick="selectStep4Factor('${esc(factor.id)}')">
            <span>${esc(factor.label)}</span>
            <small>${status.hasEntered ? "入力あり" : "追加で確認"}</small>
        </button>
    `;
}

function renderFactorEvidencePanel(factor,fimItem,component,category){
    if(!factor) return `<div class="simple-box">関連因子を選択すると判断に使った評価を表示します。</div>`;
    const data = currentAnalysis?.data || {};
    const rows = factor.assessments.map(label=>assessmentEvidenceRow(label,data,factor));
    const enteredRows = rows.filter(row=>row.value);
    const pendingRows = rows.filter(row=>!row.value);
    const ability = factor.sourceAbility || factor.ability || (activityAbilityLinks[component?.component] || []).join("、") || "必要能力は追加確認";
    const status = factorEvidenceDecision(factor,data);
    const evaluationEvidence = enteredRows.filter(row=>/(MMT|HHD|BRS|SIAS|FMA|FBS|FACT|TUG|10m|MMSE|FAB|BIT|CBS|FES|NRS|VAS|Head Impulse|DHI|Dizziness Handicap|Romberg|感覚|位置覚|疼痛|装具)/i.test(row.label));
    const observationEvidence = enteredRows.filter(row=>!evaluationEvidence.includes(row));
    return `
        <div class="evidence-panel-head">
            <span>${esc(category?.label || "")}</span>
            <h4>${esc(factor.label)}</h4>
        </div>
        <dl class="factor-context">
            <div><dt>活動制限</dt><dd>${esc(fimItem?.label || "")}${fimItem?.score ? ` FIM${esc(fimItem.score)}` : ""}</dd></div>
            <div><dt>動作の要素</dt><dd>${esc(component?.component || "")}</dd></div>
            <div><dt>必要能力</dt><dd>${esc(ability)}</dd></div>
            <div><dt>評価領域</dt><dd>${esc(category?.label || "")}</dd></div>
            <div><dt>判定</dt><dd>${esc(status.label)}</dd></div>
        </dl>
        <div class="evidence-result ${enteredRows.length ? "has-entered" : ""}">
            <strong>根拠状態</strong>
            <span>${esc(status.reason)}</span>
        </div>
        ${enteredRows.length ? `
            <section class="evidence-list entered">
                <h5>判断に使った評価</h5>
                ${(evaluationEvidence.length ? evaluationEvidence : enteredRows).map(renderEvidenceRow).join("")}
            </section>
        ` : ""}
        ${observationEvidence.length ? `
            <section class="evidence-list entered">
                <h5>根拠観察所見</h5>
                ${observationEvidence.map(renderEvidenceRow).join("")}
            </section>
        ` : ""}
        <section class="evidence-list">
            <h5>追加で確認したい評価</h5>
            ${pendingRows.length ? pendingRows.map(renderEvidenceRow).join("") : `<p class="icf-empty">候補評価はすべて入力済みです。</p>`}
        </section>
    `;
}

function readableFactorCategoryLabel(label){
    const map = {
        Motor:"関連する運動機能",
        Sensory:"関連する感覚機能",
        Perception:"関連する知覚・認識機能",
        Cognitive:"関連する認知機能",
        Emotion:"関連する情動・行動面",
        System:"関連する全身機能",
        Communication:"関連するコミュニケーション"
    };
    return map[label] || `${label}の関連因子`;
}

function factorEvidenceDecision(factor,data){
    if(currentAnalysis?.representativeFactorAnalysis?.candidateFactors?.length){
        const matched = currentAnalysis.representativeFactorAnalysis.candidateFactors.find(item=>
            item.factor === factor.label &&
            (!factor.sourceActivityComponent || item.sourceActivityComponent === factor.sourceActivityComponent)
        );
        if(matched) return {label:matched.status,reason:`${matched.evidenceLevel}根拠: ${(matched.matchedEvidence || []).map(item=>item.text || item.matchedText).join("、") || "直接根拠は追加確認"}`};
    }
    const summary = factorEvidenceSummary(factor,data);
    return summary.hasEntered
        ? {label:"弱採用",reason:"候補評価に入力済みの根拠があります"}
        : {label:"追加確認",reason:"動作の要素と必要能力から確認候補として整理しています"};
}

function renderEvidenceRow(row){
    return `
        <article class="assessment-row ${row.value ? "entered" : "pending"}">
            <strong>${esc(row.label)}</strong>
            <span>${esc(row.value || "未入力")}</span>
        </article>
    `;
}

function factorEvidenceSummary(factor,data){
    const rows = (factor.assessments || []).map(label=>assessmentEvidenceRow(label,data,factor));
    return {hasEntered:rows.some(row=>row.value)};
}

function assessmentEvidenceRow(label,data,factor){
    const value = assessmentValue(label,data,factor);
    return {label,value};
}

function assessmentValue(label,data,factor){
    const normalized = normalizeText(label);
    const mmtQuick = mmtQuickEvidenceValueForLabel(label,data,factor);
    if(mmtQuick) return mmtQuick;
    const direct = [
        [/BRS下肢|BRS/,brsEvidence(data)],
        [/SIAS motor|SIAS/,siasEvidence(data)],
        [/FMA/,filledLabel("FMA",data.fma)],
        [/FBS/,dataNumber(data,"fbs") ? `FBS ${dataNumber(data,"fbs")}` : ""],
        [/FACT|TIS/,dataNumber(data,"fact") ? `FACT ${dataNumber(data,"fact")}` : ""],
        [/TUG/,dataNumber(data,"tug") ? `TUG ${dataNumber(data,"tug")}秒` : ""],
        [/10m歩行/,dataNumber(data,"tenWalk") ? `10m歩行 ${dataNumber(data,"tenWalk")}秒` : ""],
        [/MMSE/,dataNumber(data,"mmse") ? `MMSE ${dataNumber(data,"mmse")}/30` : ""],
        [/FAB/,dataNumber(data,"fab") ? `FAB ${dataNumber(data,"fab")}/18` : ""],
        [/USN|BIT|CBS/,severityEvidence("USN",data.usn)],
        [/注意|TMT|dual task/,severityEvidence("注意機能",data.attention)],
        [/表在感覚|触覚|疼痛覚|温度覚/,severityEvidence("表在感覚",data.superficialSensation)],
        [/深部感覚|Romberg/,severityEvidence("深部感覚",data.deepSensation)],
        [/足底感覚|足底識別/,severityEvidence("足底感覚",data.plantarSensation)],
        [/位置覚/,severityEvidence("位置覚",data.positionSense)],
        [/FES-I|転倒恐怖/,severityEvidence("転倒恐怖",data.fear)],
        [/自己効力感/,severityEvidence("自己効力感",data.selfEfficacy)],
        [/意欲/,severityEvidence("意欲",data.motivation)],
        [/疼痛|NRS|動作時痛/,severityEvidence("疼痛",data.pain)],
        [/覚醒/,severityEvidence("覚醒",data.arousal)],
        [/装具/,orthosisEvidence(data.orthosis)]
    ].find(([pattern])=>pattern.test(label));
    if(direct?.[1]) return direct[1];
    const observationText = [data.gait,data.adl,data.freeText,data.sensation,data.mainProblem].filter(Boolean).join(" ");
    if(/座位観察|立位観察|歩容観察|ADL観察|更衣観察|動作時|病棟内|接触回数|声かけ/.test(label) && factor?.keywords?.test(observationText)){
        return shorten(observationText,90);
    }
    if(/本人聞き取り|家族聞き取り|不安場面/.test(label)){
        return shorten([data.patientAnxiety,data.familyAnxiety,data.mainProblem,data.freeText].find(Boolean) || "",90);
    }
    if(/活動量|離床時間|休憩|疲労/.test(label) && /疲労|休憩|活動量|離床/.test(observationText)){
        return shorten(observationText,90);
    }
    if(/バイタル|SpO2|血圧|脈拍|呼吸|6MWT|FSS|Borg/.test(label)){
        return "";
    }
    return "";
}

function mmtQuickEvidenceValueForLabel(label,data,factor){
    if(!/MMT|筋出力/.test(label || "") && !factor?.factorId) return "";
    const normalized = normalizeText(label);
    const factorId = factor?.factorId || canonicalMotorFactorId(label,{category:"Motor"});
    const rows = Object.values(data.structuredAssessmentRawInputs || {}).filter(entry=>{
        const item = entry.item;
        if(!item?.id?.startsWith("mmt_")) return false;
        if(!entry.value || entry.value === "未入力") return false;
        const maps = item.mapsToFactors || [];
        return factorId
            ? maps.some(name=>canonicalMotorFactorId(name,item) === factorId)
            : normalizeText(item.label).includes(normalized);
    }).map(entry=>`${entry.item.label}: ${entry.value}`);
    return rows.join(" / ");
}

function renderFactorSummaryCard(item){
    const itemId = item.id || item.name;
    return `
        <article class="factor-summary-card">
            <div class="candidate-head">
                <strong>${esc(item.name)}</strong>
                ${renderMoveControls("fim-factor-summary-order",itemId)}
            </div>
            <div class="tag-row">
                <span class="tag">${esc(item.category)}</span>
                <span class="tag">${esc(item.relatedFimItems.length)}項目に関連</span>
                <span class="tag">${esc(item.relatedComponents.length)}構成要素に関連</span>
            </div>
            <dl>
                <div><dt>関連FIM</dt><dd>${esc(item.relatedFimItems.join("、"))}</dd></div>
                <div><dt>関連する動作の要素</dt><dd>${esc(item.relatedComponents.join("、"))}</dd></div>
                <div><dt>判断に使った評価</dt><dd>${esc((item.evidenceItems || []).join("、") || "Step3の判断評価から確認")}</dd></div>
            </dl>
            <div class="decision-row">
                ${["採用","保留","今回は扱わない"].map(label=>`
                    <button type="button" onclick="setCandidateStatus('${esc(itemId)}','${esc(label)}')" class="${item.status === label ? "selected" : ""}">${label}</button>
                `).join("")}
            </div>
            <label class="memo-field">メモ
                <textarea oninput="setCandidateMemo('${esc(itemId)}',this.value)" placeholder="臨床判断、追加確認、介入方針など">${esc(item.memo || "")}</textarea>
            </label>
        </article>
    `;
}

function renderReasoning(analysis){
    document.getElementById("reasoning").innerHTML = analysis.factors.map(factor=>`
        <div class="detail-card">
            <h3>${esc(factor.label)}</h3>
            <div class="tag-row"><span class="tag">${esc(categoryLabels[factor.category])}</span></div>
            <ul>${factor.evidence.length ? factor.evidence.map(e=>`<li>${esc(e)}</li>`).join("") : "<li>根拠入力は少ない</li>"}</ul>
        </div>
    `).join("");
}

function renderIcfDetail(analysis){
    document.getElementById("icfDetail").innerHTML = icfLayout.map(([key,label])=>`
        <div class="detail-card">
            <h3>${esc(label)}</h3>
            <p>${esc(analysis.icf[key])}</p>
        </div>
    `).join("");
}

function renderCapacityGap(analysis){
    const activity = analysis.activity.items[0] || "活動は未整理";
    const participation = analysis.participation.items[0] || "参加は未整理";
    document.getElementById("capacityGap").innerHTML = `
        <strong>できる活動</strong><br>${esc(activity)}<br><br>
        <strong>している活動</strong><br>病棟・自宅想定での再現性は追加確認が必要<br><br>
        <strong>差が出やすい場面</strong><br>${esc(participation)}に近い環境、疲労後、方向転換、トイレ前後
    `;
}

function renderScope(scope){
    document.getElementById("scopeOutput").innerHTML = Object.entries(scope).map(([key,val])=>`
        <div class="scope-card">
            <h3>${esc(key)}</h3>
            ${Array.isArray(val) ? `<ul>${val.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>` : `<p>${esc(val)}</p>`}
        </div>
    `).join("");
}

function renderGoals(scope){
    document.getElementById("goalIdeas").innerHTML = ["ショートゴール案","ミッドゴール案","ロングゴール案"].map(key=>`
        <div class="goal-card">
            <h3>${esc(key)}</h3>
            <p>${esc(scope[key])}</p>
        </div>
    `).join("");
}

function allText(data){
    return fields.map(id=>data?.[id] || "").join(" ");
}

function brsEvidence(data){
    const parts = [
        data.brsUpper ? `BRS上肢 ${data.brsUpper}` : "",
        data.brsFinger ? `BRS手指 ${data.brsFinger}` : "",
        data.brsLower ? `BRS下肢 ${data.brsLower}` : "",
        data.brs ? `BRS補足 ${data.brs}` : ""
    ].filter(Boolean);
    return parts.join("、");
}

function siasEvidence(data){
    return data.siasMotor ? `SIAS motor ${data.siasMotor}` : filledLabel("SIAS補足",data.sias);
}

function hasProblem(value){
    return ["mild","moderate","severe","fluctuation","drowsy","not_fit","refusal"].includes(value);
}

function hasLowSelfEfficacy(value){
    return ["mild_low","low","very_low"].includes(value);
}

function severityText(value){
    const map = {
        none:"なし",
        normal:"正常",
        mild:"軽度",
        moderate:"中等度",
        severe:"重度",
        good:"良好",
        fair:"普通",
        low:"低下",
        very_low:"著明低下",
        mild_low:"やや低下",
        fluctuation:"変動あり",
        drowsy:"傾眠",
        trial:"調整中",
        fit:"適合良好",
        not_fit:"適合不十分",
        refusal:"使用抵抗あり"
    };
    return map[value] || value || "";
}

function severityEvidence(label,value){
    const text = severityText(value);
    return text ? `${label}: ${text}` : "";
}

function orthosisEvidence(value){
    return severityEvidence("装具使用状況",value);
}

function uniqueCards(cards){
    const seen = new Set();
    return cards.filter(item=>{
        if(seen.has(item.title)) return false;
        seen.add(item.title);
        return true;
    });
}

function summary(items){
    const clean = unique(items.filter(Boolean).map(item=>shorten(item)));
    return clean.slice(0,3).join(" / ") || "追加入力で整理";
}

function shorten(text,max=46){
    const clean = String(text || "").replace(/\s+/g," ").trim();
    return clean.length > max ? `${clean.slice(0,max)}...` : clean;
}

function unique(items){
    return [...new Set(items.filter(Boolean))];
}

function normalizeText(text){
    return String(text || "").toLowerCase().replace(/\s+/g,"");
}

function textIncludesAny(text,keywords){
    return keywords.some(keyword=>keyword && text.includes(normalizeText(keyword)));
}

const keywordMap = {
    motor:["麻痺","支持","立脚","荷重","バランス","ふらつき","膝折れ","反張膝","足尖","方向転換"],
    sensory:["感覚","足底","深部","位置覚","しびれ","閉眼"],
    perception:["無視","半側","左側","空間","pusher","プッシャー","接触","衝突","探索"],
    cognitive:["注意","判断","停止","遂行","手順","記憶","二重課題","dual","ルール"],
    emotion:["不安","怖","恐怖","自信","意欲","自己効力","拒否"],
    system:["疲労","疼痛","痛","装具","杖","家族","妻","夫","段差","環境","介助","退院"]
};

const bodyFunctionAliases = {};
const embeddedWalkingCauseDictionary = {display_policy:{max_display_causes:0},chains:[]};

function readManagedAssessments(){
    try{
        const parsed = JSON.parse(localStorage.getItem(patientStorageKey) || "[]");
        return Array.isArray(parsed) ? parsed.filter(isValidManagedAssessment).map(normalizeManagedAssessmentRecord) : [];
    }catch{
        return [];
    }
}

function writeManagedAssessments(records){
    localStorage.setItem(patientStorageKey,JSON.stringify(records.filter(isValidManagedAssessment).map(normalizeManagedAssessmentRecord)));
}

function normalizeManagedAssessmentRecord(record){
    const normalized = {...record};
    if(record.formData){
        normalized.formData = {
            ...record.formData,
            admissionMobilityRange:normalizeLifeMobilityRange(record.formData.admissionMobilityRange),
            dischargeMobilityRange:normalizeLifeMobilityRange(record.formData.dischargeMobilityRange)
        };
    }
    normalized.admissionGaitProfile = normalizeGaitProfileMobilityRange(record.admissionGaitProfile);
    normalized.dischargeGaitProfile = normalizeGaitProfileMobilityRange(record.dischargeGaitProfile);
    if(record.caseProfile){
        normalized.caseProfile = {
            ...record.caseProfile,
            admissionGaitProfile:normalizeGaitProfileMobilityRange(record.caseProfile.admissionGaitProfile),
            dischargeGaitProfile:normalizeGaitProfileMobilityRange(record.caseProfile.dischargeGaitProfile)
        };
    }
    if(record.caseSummary){
        normalized.caseSummary = {
            ...record.caseSummary,
            admissionMobilitySummary:{
                ...record.caseSummary.admissionMobilitySummary,
                manual:normalizeGaitProfileMobilityRange(record.caseSummary.admissionMobilitySummary?.manual)
            },
            dischargeMobilitySummary:{
                ...record.caseSummary.dischargeMobilitySummary,
                manual:normalizeGaitProfileMobilityRange(record.caseSummary.dischargeMobilitySummary?.manual)
            }
        };
    }
    return normalized;
}

function isValidManagedAssessment(record){
    return Boolean(
        record &&
        MANAGED_ASSESSMENT_APP_NAMES.has(record.app) &&
        typeof record.patientId === "string" &&
        typeof record.assessmentDate === "string" &&
        typeof record.assessmentTiming === "string" &&
        record.patientInfo &&
        typeof record.patientInfo === "object"
    );
}

function nextManagedPatientId(records=readManagedAssessments()){
    const max = records.reduce((largest,record)=>{
        const match = /^RL-(\d+)$/i.exec(record.patientId || "");
        return match ? Math.max(largest,Number(match[1])) : largest;
    },0);
    return `RL-${String(max + 1).padStart(3,"0")}`;
}

function managedRecordId(record){
    return `${record.patientId}__${record.assessmentDate}__${record.assessmentTiming}`;
}

function handleLogoFallback(img){
    const fallbacks = ["assets/logo.png","assets/rehalens-logo.png"];
    const step = Number(img.dataset.fallbackStep || 0);
    if(step < fallbacks.length){
        img.dataset.fallbackStep = String(step + 1);
        img.src = fallbacks[step];
        return;
    }
    img.hidden = true;
    const fallbackText = img.nextElementSibling;
    if(fallbackText) fallbackText.hidden = false;
}

function normalizeManagedPatientId(text){
    return String(text || "").replace(/\s+/g,"").toUpperCase();
}

function initializePatientManager(){
    const dateEl = document.getElementById("managedAssessmentDate");
    const idEl = document.getElementById("managedPatientId");
    if(dateEl && !dateEl.value) dateEl.value = new Date().toISOString().slice(0,10);
    if(idEl && !idEl.value) idEl.value = nextManagedPatientId();
    refreshManagedAssessmentList();
    updatePatientManagerSummary();
}

function handleManagedPatientIdInput(){
    const idEl = document.getElementById("managedPatientId");
    const normalized = normalizeManagedPatientId(idEl?.value);
    updatePatientManagerSummary();
    if(normalized !== samplePatientId) return;
    loadSamplePatientFromId();
}

function loadSamplePatientFromId(){
    const idEl = document.getElementById("managedPatientId");
    const dateEl = document.getElementById("managedAssessmentDate");
    const timingEl = document.getElementById("managedAssessmentTiming");
    fillPatientForm(getTestPatient("p6ToiletWalking"));
    if(idEl) idEl.value = samplePatientId;
    if(dateEl && !dateEl.value) dateEl.value = new Date().toISOString().slice(0,10);
    if(timingEl) timingEl.value = "初回";
    updatePatientManagerSummary();
    setPatientManagerStatus("RL-000の検証用データを読み込みました。");
    generateLens("icf");
}

function updatePatientManagerSummary(){
    const summary = document.getElementById("patientManagerSummary");
    const id = normalizeManagedPatientId(document.getElementById("managedPatientId")?.value) || "未入力";
    const timing = document.getElementById("managedAssessmentTiming")?.value || "初回";
    if(summary) summary.textContent = `${id}　${timing}`;
    updateStepVisibility();
    updateCaseProfilePanels();
}

function isDischargeTiming(timing=document.getElementById("managedAssessmentTiming")?.value){
    return timing === "退院時";
}

function selectedAssessmentTiming(){
    return selectedManagedAssessment()?.assessmentTiming || "";
}

function shouldShowSummaryStep(){
    return isDischargeTiming() || selectedAssessmentTiming() === "退院時";
}

function updateStepVisibility(){
    const showSummary = shouldShowSummaryStep();
    const summaryNav = document.querySelector('[data-step="summary"]');
    const summaryPanel = document.getElementById("panel-summary");
    if(summaryNav) summaryNav.classList.toggle("hidden",!showSummary);
    if(summaryPanel) summaryPanel.classList.toggle("hidden",!showSummary);
    if(!showSummary && summaryPanel?.classList.contains("active")) switchStep("patient");
}

function refreshManagedAssessmentList(selectedId=""){
    const select = document.getElementById("savedAssessmentSelect");
    if(!select) return;
    const records = readManagedAssessments().sort((a,b)=>
        `${b.assessmentDate} ${b.updatedAt || ""}`.localeCompare(`${a.assessmentDate} ${a.updatedAt || ""}`) ||
        a.patientId.localeCompare(b.patientId)
    );
    select.innerHTML = records.length
        ? records.map(record=>`<option value="${esc(managedRecordId(record))}">${esc(record.patientId)} / ${esc(record.assessmentDate)} / ${esc(record.assessmentTiming)}</option>`).join("")
        : `<option value="">保存済みデータなし</option>`;
    if(selectedId && [...select.options].some(option=>option.value === selectedId)) select.value = selectedId;
}

function managedPatientInfo(data=getInputs()){
    return {
        age:data.age || "",
        sex:data.sex || "",
        diagnosis:data.diagnosis || "",
        diseaseType:data.diseaseType || "",
        lesion:data.lesion || "",
        onsetDate:data.onsetDate || "",
        admissionDate:data.admissionDate || "",
        daysFromOnset:data.daysAfterOnset || "",
        chiefComplaint:data.mainProblem || "",
        personalGoal:data.hope || "",
        familyStructure:data.familyStructure || "",
        lifeBackground:data.background || "",
        dischargeImage:data.lifeImage || ""
    };
}

function collectFimData(data=getInputs()){
    return Object.fromEntries(fimDefinitions.map(([id,label])=>[id,{label,value:data[id] || ""}]));
}

function collectAssessmentBatteryData(){
    return {
        raw:collectAssessmentRawInputs(),
        legacy:Object.fromEntries(fields.map(id=>[id,value(id)]).filter(([,v])=>v))
    };
}

function coreAssessmentValue(rawInputs,id){
    const entry = rawInputs?.[id] || {};
    return entry.raw || entry.value || "";
}

function collectCoreAssessments(){
    const rawInputs = collectAssessmentRawInputs();
    const fimStats = fimCompletionStats();
    const stats = coreCompletionStats();
    const cerebrovascularTotalCount = coreCerebrovascularAssessmentIds.length;
    return {
        common:{
            fimCompleted:fimStats.completed === fimStats.total,
            cba:coreAssessmentValue(rawInputs,"core_cba"),
            mmseJ:coreAssessmentValue(rawInputs,"core_mmse_j"),
            fbs:coreAssessmentValue(rawInputs,"motor_a_fbs"),
            tenMeterWalk:coreAssessmentValue(rawInputs,"motor_ten_meter_walk"),
            fact:coreAssessmentValue(rawInputs,"motor_a_fact"),
            fac:coreAssessmentValue(rawInputs,"core_fac")
        },
        cerebrovascular:{
            isApplicable:stats.cerebroApplicable,
            kohs:stats.cerebroApplicable ? coreAssessmentValue(rawInputs,"core_kohs") : "",
            sias:stats.cerebroApplicable ? siasAssessmentEntries().map(entry=>({
                id:entry.item?.id || "",
                label:entry.item?.label || "",
                value:entry.value || "",
                raw:entry.raw || ""
            })).filter(entry=>entry.value || entry.raw) : [],
            fma:stats.cerebroApplicable ? coreAssessmentValue(rawInputs,"core_fma") : ""
        },
        completion:{
            commonCompletedCount:stats.commonCompleted,
            commonTotalCount:stats.commonTotal,
            cerebrovascularCompletedCount:stats.cerebroCompleted,
            cerebrovascularTotalCount,
            coreCompletionRate:stats.rate
        }
    };
}

function fimMobilityItemsFromData(data=getInputs()){
    return Object.fromEntries(
        ["fimTransferBed","fimTransferToilet","fimTransferTub","fimWalkWheelchair","fimStairs"]
            .map(id=>[id,{label:fimDefinitions.find(([fimId])=>fimId === id)?.[1] || id,value:data[id] || ""}])
    );
}

function findInitialAssessmentRecord(patientId=normalizeManagedPatientId(document.getElementById("managedPatientId")?.value)){
    if(!patientId) return null;
    return readManagedAssessments()
        .filter(record=>record.patientId === patientId && record.assessmentTiming === "初回")
        .sort((a,b)=>
            (a.assessmentDate || "").localeCompare(b.assessmentDate || "") ||
            (a.createdAt || "").localeCompare(b.createdAt || "")
        )[0] || null;
}

function fimAssistanceText(score){
    const n = numericValueOrNull(score);
    if(n === null) return "";
    if(n <= 2) return "全介助〜最大介助";
    if(n === 3) return "中等度介助";
    if(n === 4) return "最小介助";
    if(n === 5) return "監視・準備";
    if(n === 6) return "修正自立";
    if(n >= 7) return "完全自立";
    return "";
}

function estimateMobilityFromAssessment(assessment={},fimMobility={}){
    const fac = numericValueOrNull(assessment.fac);
    const fimWalk = numericValueOrNull(fimMobility.fimWalkWheelchair?.value ?? assessment.fimWalkWheelchair);
    const fimToiletTransfer = numericValueOrNull(fimMobility.fimTransferToilet?.value ?? assessment.fimTransferToilet);
    const reasons = [];
    let level = "";
    let assistance = "";
    let range = "";
    if(fac !== null){
        reasons.push(`FAC ${fac}`);
        if(fac <= 1){
            level = "歩行困難 / 車椅子主体";
            assistance = "介助量が大きい可能性";
            range = "ベッド周囲";
        }else if(fac === 2){
            level = "介助歩行";
            assistance = "介助";
            range = "病棟内";
        }else if(fac === 3){
            level = "監視歩行";
            assistance = "見守り";
            range = "病棟内";
        }else if(fac === 4){
            level = "平地歩行自立、階段や不整地に課題あり";
            assistance = "修正自立〜見守り";
            range = "院内";
        }else if(fac >= 5){
            level = "歩行自立";
            assistance = "自立";
            range = "院内";
        }
    }
    if(fimWalk !== null){
        reasons.push(`FIM歩行 ${fimWalk}`);
        assistance = assistance || fimAssistanceText(fimWalk);
        if(fimWalk <= 2) range = "病室内";
        else if(fimWalk >= 3 && fimWalk <= 5) range = range || "病棟内";
        else if(fimWalk >= 6) range = "院内";
        if(!level){
            if(fimWalk <= 2) level = "歩行困難 / 車椅子主体";
            else if(fimWalk === 3) level = "中等度介助での移動";
            else if(fimWalk === 4) level = "軽介助での移動";
            else if(fimWalk === 5) level = "監視下での移動";
            else if(fimWalk === 6) level = "修正自立での移動";
            else if(fimWalk >= 7) level = "移動自立";
        }
    }
    if(fimToiletTransfer !== null && fimToiletTransfer >= 5 && (!range || ["ベッド周囲","病室内"].includes(range))){
        reasons.push(`FIMトイレ移乗 ${fimToiletTransfer}`);
        range = "トイレまで";
    }
    if(!range && numericValueOrNull(fimMobility.fimStairs?.value) !== null){
        range = numericValueOrNull(fimMobility.fimStairs.value) >= 5 ? "院内" : "病棟内";
    }
    return {
        level:level || "",
        assistance:assistance || "",
        range:normalizeLifeMobilityRange(range),
        reason:reasons.length ? `${reasons.join(" / ")}より自動推定` : ""
    };
}

function displayAssessmentValue(value,unit=""){
    return value === null || value === undefined || value === "" ? "未入力" : `${value}${unit}`;
}

function renderMobilityAutoSummary(title,assessment={},fimMobility={},missingMessage=""){
    if(missingMessage) return `<div class="warning-alert">${esc(missingMessage)}</div>`;
    const estimated = estimateMobilityFromAssessment(assessment,fimMobility);
    const rows = [
        ["入力欄への反映",estimated.reason ? "評価結果から一部の入力欄へ自動反映します。手動で変更できます。" : "自動反映に必要な情報が不足しています。"],
        [`${title}FAC`,displayAssessmentValue(assessment.fac)],
        [`${title}FIM移動関連項目`,Object.values(fimMobility || {}).filter(item=>item?.value).map(item=>`${item.label} ${item.value}`).join("、") || "未入力"],
        [`${title}FBS`,displayAssessmentValue(assessment.fbs)],
        [`${title}FACT`,displayAssessmentValue(assessment.fact)],
        [`${title}10m歩行テスト`,displayAssessmentValue(assessment.tenMeterWalk)],
        ["推定移動レベル",estimated.level ? `${estimated.level}（${estimated.reason}）` : "自動推定に必要な情報が不足しています"],
        ["推定介助量",estimated.assistance ? `${estimated.assistance}（自動推定）` : "未推定"],
        ["推定生活内移動範囲",estimated.range ? `${estimated.range}（自動推定）` : "未推定"]
    ];
    return `<dl class="comparison-list">${rows.map(([label,result])=>`
        <div><dt>${esc(label)}</dt><dd>${esc(result)}</dd></div>
    `).join("")}</dl>`;
}

function setAutoSelectValue(id,nextValue){
    if(!nextValue) return false;
    const el = document.getElementById(id);
    if(!el) return false;
    const hasOption = [...el.options].some(option=>option.value === nextValue || option.textContent === nextValue);
    if(!hasOption) return false;
    const current = el.value || "";
    const canReplace = !current || (el.dataset.autoSummaryApplied === "true" && current === el.dataset.autoSummaryValue);
    if(!canReplace) return false;
    el.value = nextValue;
    el.dataset.autoSummaryApplied = "true";
    el.dataset.autoSummaryValue = nextValue;
    toggleOtherInput(id);
    return true;
}

function mobilityLevelToMainMobility(level){
    if(/車椅子|歩行困難/.test(level)) return "車椅子介助";
    if(/歩行自立|移動自立/.test(level)) return "独歩";
    if(/介助歩行|監視歩行|平地歩行|歩行自立|移動自立|修正自立/.test(level)) return "杖歩行";
    return "";
}

function mobilityLevelToGaitPattern(level){
    if(/歩行困難|車椅子/.test(level)) return "歩行不可";
    if(/歩行自立|移動自立/.test(level)) return "杖なし歩行";
    if(/介助歩行|監視歩行|平地歩行|修正自立/.test(level)) return "T-cane歩行";
    return "";
}

function assistanceToSelectValue(assistance){
    if(/全介助|最大介助/.test(assistance)) return "最大介助";
    if(/中等度/.test(assistance)) return "中等度介助";
    if(/最小|軽介助/.test(assistance)) return "軽介助";
    if(/監視|見守り|準備/.test(assistance)) return "見守り";
    if(/修正自立/.test(assistance)) return "修正自立";
    if(/完全自立|自立/.test(assistance)) return "自立";
    return "";
}

function rangeToSelectValue(range){
    return normalizeLifeMobilityRange(range);
}

function dischargeMobilitySelectValue(estimated){
    const assistance = assistanceToSelectValue(estimated.assistance);
    if(assistance) return assistance;
    if(/車椅子/.test(estimated.level)) return "車椅子主体";
    return "";
}

function applyEstimatedSummaryToSelects(caseSummary){
    if(!caseSummary) return;
    const admission = caseSummary.admissionMobilitySummary?.estimated || {};
    setAutoSelectValue("admissionMainMobility",mobilityLevelToMainMobility(admission.level));
    setAutoSelectValue("admissionGaitPattern",mobilityLevelToGaitPattern(admission.level));
    setAutoSelectValue("admissionAssistanceLevel",assistanceToSelectValue(admission.assistance));
    setAutoSelectValue("admissionMobilityRange",rangeToSelectValue(admission.range));

    const discharge = caseSummary.dischargeMobilitySummary?.estimated || {};
    setAutoSelectValue("dischargeMainMobility",mobilityLevelToMainMobility(discharge.level));
    setAutoSelectValue("dischargeGaitPattern",mobilityLevelToGaitPattern(discharge.level));
    setAutoSelectValue("dischargeMobilityRange",rangeToSelectValue(discharge.range));
    setAutoSelectValue("dischargeIndoorMobility",dischargeMobilitySelectValue(discharge));
    setAutoSelectValue("dischargeOutdoorMobility",/屋外|屋内外/.test(discharge.range) ? dischargeMobilitySelectValue(discharge) : "");
}

function resolvedSelectValue(id){
    const selected = value(id);
    const resolved = selected === "その他" ? value(`${id}Other`) || "その他" : selected;
    return normalizeFieldValue(id,resolved);
}

function toNullable(text){
    const value = String(text ?? "").trim();
    return value ? value : null;
}

function numericValueOrNull(text){
    const normalized = String(text ?? "").replace(/[^\d.\-]/g,"");
    if(!normalized) return null;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
}

function dateDiffDays(start,end,{inclusive=false}={}){
    if(!start || !end) return null;
    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T00:00:00`);
    if(Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return null;
    const diff = Math.round((endDate - startDate) / 86400000);
    return diff < 0 ? null : diff + (inclusive ? 1 : 0);
}

function updateLengthOfStay({force=true}={}){
    const lengthEl = document.getElementById("lengthOfStay");
    if(!lengthEl) return;
    if(!force && lengthEl.value) return;
    const days = dateDiffDays(value("admissionDate"),value("dischargeDate"),{inclusive:true});
    if(days !== null) lengthEl.value = String(days);
}

function admissionGaitProfile(){
    return {
        mainMobility:toNullable(resolvedSelectValue("admissionMainMobility")),
        gaitPattern:toNullable(resolvedSelectValue("admissionGaitPattern")),
        cane:toNullable(resolvedSelectValue("admissionCane")),
        orthosis:toNullable(resolvedSelectValue("admissionOrthosis")),
        mobilityRange:toNullable(resolvedSelectValue("admissionMobilityRange")),
        assistanceLevel:toNullable(resolvedSelectValue("admissionAssistanceLevel")),
        notes:toNullable(value("admissionNotes"))
    };
}

function dischargeGaitProfile(){
    return {
        mainMobility:toNullable(resolvedSelectValue("dischargeMainMobility")),
        gaitPattern:toNullable(resolvedSelectValue("dischargeGaitPattern")),
        cane:toNullable(resolvedSelectValue("dischargeCane")),
        orthosis:toNullable(resolvedSelectValue("dischargeOrthosis")),
        mobilityRange:toNullable(resolvedSelectValue("dischargeMobilityRange")),
        assistanceLevel:toNullable(resolvedSelectValue("dischargeAssistanceLevel")),
        indoorMobility:toNullable(resolvedSelectValue("dischargeIndoorMobility")),
        outdoorMobility:toNullable(resolvedSelectValue("dischargeOutdoorMobility")),
        stairs:toNullable(resolvedSelectValue("dischargeStairs")),
        notes:toNullable(value("dischargeNotes"))
    };
}

function collectAdmissionAssessment(){
    const rawInputs = collectAssessmentRawInputs();
    return {
        fim:numericValueOrNull(value("fim")),
        fac:numericValueOrNull(coreAssessmentValue(rawInputs,"core_fac") || value("fac")),
        fbs:numericValueOrNull(coreAssessmentValue(rawInputs,"motor_a_fbs") || value("fbs") || value("bbs")),
        tenMeterWalk:numericValueOrNull(coreAssessmentValue(rawInputs,"motor_ten_meter_walk") || value("tenWalk")),
        fact:numericValueOrNull(coreAssessmentValue(rawInputs,"motor_a_fact") || value("fact"))
    };
}

function collectDischargeAssessment(){
    const currentAssessment = collectAdmissionAssessment();
    return {
        fim:numericValueOrNull(value("dischargeFim")) ?? currentAssessment.fim,
        fac:numericValueOrNull(value("dischargeFac")) ?? currentAssessment.fac,
        fbs:numericValueOrNull(value("dischargeFbs")) ?? currentAssessment.fbs,
        tenMeterWalk:numericValueOrNull(value("dischargeTenMeterWalk")) ?? currentAssessment.tenMeterWalk,
        fact:numericValueOrNull(value("dischargeFact")) ?? currentAssessment.fact
    };
}

function gainValue(admission,discharge){
    return admission === null || discharge === null ? null : discharge - admission;
}

function changeText(from,to){
    if(!from && !to) return null;
    if(from === to) return from ? `${from} → 変化なし` : null;
    return `${from || "未入力"} → ${to || "未入力"}`;
}

function buildOutcomeComparison(){
    const admission = collectAdmissionAssessment();
    const discharge = collectDischargeAssessment();
    const admissionGait = admissionGaitProfile();
    const dischargeGait = dischargeGaitProfile();
    const lengthOfStay = numericValueOrNull(value("lengthOfStay")) ?? dateDiffDays(value("admissionDate"),value("dischargeDate"),{inclusive:true});
    const transferDestination = toNullable(resolvedSelectValue("transferDestination"));
    return {
        fimGain:gainValue(admission.fim,discharge.fim),
        facGain:gainValue(admission.fac,discharge.fac),
        fbsGain:gainValue(admission.fbs,discharge.fbs),
        tenMeterWalkGain:gainValue(admission.tenMeterWalk,discharge.tenMeterWalk),
        factGain:gainValue(admission.fact,discharge.fact),
        gaitPatternChange:changeText(admissionGait.gaitPattern,dischargeGait.gaitPattern),
        caneChange:changeText(admissionGait.cane,dischargeGait.cane),
        orthosisChange:changeText(admissionGait.orthosis,dischargeGait.orthosis),
        mobilityRangeChange:changeText(admissionGait.mobilityRange,dischargeGait.mobilityRange),
        assistanceLevelChange:changeText(admissionGait.assistanceLevel,dischargeGait.assistanceLevel),
        lengthOfStay,
        transferDestination
    };
}

function buildCaseSummary({initialRecord=findInitialAssessmentRecord()}={}){
    const initialProfile = initialRecord ? buildCaseProfileFromRecord(initialRecord) : null;
    const initialForm = initialRecord?.formData || {};
    const currentData = getInputs();
    const admissionAssessment = initialProfile?.admissionAssessment || {};
    const dischargeAssessment = collectDischargeAssessment();
    const admissionFimMobility = initialRecord ? fimMobilityItemsFromData(initialForm) : {};
    const dischargeFimMobility = fimMobilityItemsFromData(currentData);
    return {
        admissionMobilitySummary:{
            sourceRecordId:initialRecord ? managedRecordId(initialRecord) : "",
            sourceAssessmentDate:initialRecord?.assessmentDate || "",
            autoReflectable:Boolean(initialRecord),
            missingMessage:initialRecord ? "" : "初回評価データが保存されていないため、自動反映できません",
            assessment:admissionAssessment,
            fimMobilityItems:admissionFimMobility,
            estimated:estimateMobilityFromAssessment(admissionAssessment,admissionFimMobility),
            manual:admissionGaitProfile()
        },
        dischargeMobilitySummary:{
            assessment:dischargeAssessment,
            fimMobilityItems:dischargeFimMobility,
            estimated:estimateMobilityFromAssessment(dischargeAssessment,dischargeFimMobility),
            manual:dischargeGaitProfile()
        },
        dischargeSummary:{
            dischargeDate:toNullable(value("dischargeDate")),
            lengthOfStay:numericValueOrNull(value("lengthOfStay")) ?? dateDiffDays(value("admissionDate"),value("dischargeDate"),{inclusive:true}),
            transferDestination:toNullable(resolvedSelectValue("transferDestination")),
            familyAssistance:toNullable(value("familyAssistance")),
            careInsuranceUse:toNullable(value("careInsuranceUse")),
            homeModification:toNullable(value("homeModification")),
            notes:toNullable(value("dischargeSummaryNotes"))
        }
    };
}

function assessmentValueObject(value,source=""){
    return {value:value ?? "",source};
}

function buildTier1CoreAssessments(data=getInputs(),core=collectCoreAssessments()){
    const common = core?.common || {};
    const cerebro = core?.cerebrovascular || {};
    return {
        fim:assessmentValueObject(data.fim || "",data.fim ? "FIM合計 / FIM項目別" : ""),
        fac:assessmentValueObject(common.fac || data.fac || "","FAC"),
        fbs:assessmentValueObject(common.fbs || data.fbs || data.bbs || "","FBS"),
        fact:assessmentValueObject(common.fact || data.fact || "","FACT"),
        tenMeterWalk:assessmentValueObject(common.tenMeterWalk || data.tenWalk || "","10m歩行テスト"),
        cba:assessmentValueObject(common.cba || data.cba || "","CBA"),
        mmseJ:assessmentValueObject(common.mmseJ || data.mmse || "","MMSE-J"),
        sias:{
            value:data.siasMotor || data.sias || "",
            items:cerebro.sias || [],
            source:"SIAS"
        },
        fma:assessmentValueObject(cerebro.fma || data.fma || "","FMA"),
        kohs:assessmentValueObject(cerebro.kohs || data.kohs || "","Kohs")
    };
}

function buildTier2ModifierAssessments(rawInputs=collectAssessmentRawInputs()){
    const result = Object.fromEntries(step4CategoryOrder.map(category=>[category,{}]));
    Object.entries(rawInputs || {}).forEach(([id,entry])=>{
        const category = normalizeCategory(entry?.item?.category || "");
        if(!result[category]) return;
        if(!entry?.value && !entry?.raw && !entry?.observation) return;
        result[category][id] = {
            label:entry.item?.label || id,
            value:entry.value || "",
            raw:entry.raw || "",
            observation:entry.observation || ""
        };
    });
    return result;
}

function buildSimilarityFeatures(caseSummary=buildCaseSummary()){
    const data = getInputs();
    const core = collectCoreAssessments();
    return {
        tier1_coreAssessments:buildTier1CoreAssessments(data,core),
        tier2_modifierAssessments:buildTier2ModifierAssessments(data.structuredAssessmentRawInputs || collectAssessmentRawInputs()),
        tier3_clinicalSummary:{
            admissionMobilitySummary:caseSummary.admissionMobilitySummary,
            dischargeMobilitySummary:caseSummary.dischargeMobilitySummary,
            dischargeDestination:caseSummary.dischargeSummary.transferDestination || "",
            gaitPatternAtDischarge:caseSummary.dischargeMobilitySummary.manual.gaitPattern || "",
            assistiveDevice:caseSummary.dischargeMobilitySummary.manual.cane || "",
            orthosis:caseSummary.dischargeMobilitySummary.manual.orthosis || "",
            mobilityRange:caseSummary.dischargeMobilitySummary.manual.indoorMobility || caseSummary.dischargeMobilitySummary.manual.mobilityRange || "",
            assistanceLevel:caseSummary.dischargeMobilitySummary.manual.assistanceLevel || "",
            familyAssistance:caseSummary.dischargeSummary.familyAssistance || "",
            homeModification:caseSummary.dischargeSummary.homeModification || "",
            notes:[caseSummary.admissionMobilitySummary.manual.notes,caseSummary.dischargeMobilitySummary.manual.notes,caseSummary.dischargeSummary.notes].filter(Boolean).join("\n")
        }
    };
}

function buildCaseSummaryFromRecord(record){
    const profile = buildCaseProfileFromRecord(record);
    const form = record?.formData || {};
    const select = id=>{
        const selected = String(form?.[id] ?? "").trim();
        const resolved = selected === "その他" ? String(form?.[`${id}Other`] ?? "").trim() || "その他" : selected;
        return toNullable(normalizeFieldValue(id,resolved));
    };
    const admissionFimMobility = fimMobilityItemsFromData(form);
    const dischargeFimMobility = fimMobilityItemsFromData(form);
    return {
        admissionMobilitySummary:{
            sourceRecordId:"",
            sourceAssessmentDate:"",
            autoReflectable:Boolean(Object.values(profile.admissionAssessment || {}).some(value=>value !== null && value !== "")),
            missingMessage:"",
            assessment:profile.admissionAssessment,
            fimMobilityItems:admissionFimMobility,
            estimated:estimateMobilityFromAssessment(profile.admissionAssessment,admissionFimMobility),
            manual:profile.admissionGaitProfile
        },
        dischargeMobilitySummary:{
            assessment:profile.dischargeAssessment,
            fimMobilityItems:dischargeFimMobility,
            estimated:estimateMobilityFromAssessment(profile.dischargeAssessment,dischargeFimMobility),
            manual:profile.dischargeGaitProfile
        },
        dischargeSummary:{
            dischargeDate:profile.dischargeDate,
            lengthOfStay:profile.lengthOfStay,
            transferDestination:profile.transferDestination,
            familyAssistance:String(form.familyAssistance || "").trim() || null,
            careInsuranceUse:String(form.careInsuranceUse || "").trim() || null,
            homeModification:String(form.homeModification || "").trim() || null,
            notes:String(form.dischargeSummaryNotes || "").trim() || null
        }
    };
}

function buildSimilarityFeaturesFromRecord(record,caseSummary=buildCaseSummaryFromRecord(record)){
    const form = record?.formData || {};
    const raw = record?.assessmentRaw || record?.assessmentBattery?.raw || {};
    const core = record?.coreAssessments || {
        common:{},
        cerebrovascular:{sias:[]}
    };
    return {
        tier1_coreAssessments:buildTier1CoreAssessments(form,core),
        tier2_modifierAssessments:buildTier2ModifierAssessments(raw),
        tier3_clinicalSummary:{
            admissionMobilitySummary:caseSummary.admissionMobilitySummary,
            dischargeMobilitySummary:caseSummary.dischargeMobilitySummary,
            dischargeDestination:caseSummary.dischargeSummary.transferDestination || "",
            gaitPatternAtDischarge:caseSummary.dischargeMobilitySummary.manual.gaitPattern || "",
            assistiveDevice:caseSummary.dischargeMobilitySummary.manual.cane || "",
            orthosis:caseSummary.dischargeMobilitySummary.manual.orthosis || "",
            mobilityRange:caseSummary.dischargeMobilitySummary.manual.indoorMobility || caseSummary.dischargeMobilitySummary.manual.mobilityRange || "",
            assistanceLevel:caseSummary.dischargeMobilitySummary.manual.assistanceLevel || "",
            familyAssistance:caseSummary.dischargeSummary.familyAssistance || "",
            homeModification:caseSummary.dischargeSummary.homeModification || "",
            notes:[caseSummary.admissionMobilitySummary.manual.notes,caseSummary.dischargeMobilitySummary.manual.notes,caseSummary.dischargeSummary.notes].filter(Boolean).join("\n")
        }
    };
}

function buildCaseProfile(){
    const patientId = normalizeManagedPatientId(document.getElementById("managedPatientId")?.value) || null;
    const admissionDate = toNullable(value("admissionDate"));
    const dischargeDate = toNullable(value("dischargeDate"));
    const lengthOfStay = numericValueOrNull(value("lengthOfStay")) ?? dateDiffDays(value("admissionDate"),value("dischargeDate"),{inclusive:true});
    return {
        caseId:patientId,
        diseaseType:toNullable(value("diseaseType")),
        diagnosis:toNullable(value("diagnosis")),
        onsetDate:toNullable(value("onsetDate")),
        admissionDate,
        dischargeDate,
        daysFromOnsetToAdmission:dateDiffDays(value("onsetDate"),value("admissionDate")),
        lengthOfStay,
        admissionAssessment:collectAdmissionAssessment(),
        dischargeAssessment:collectDischargeAssessment(),
        admissionGaitProfile:admissionGaitProfile(),
        dischargeGaitProfile:dischargeGaitProfile(),
        outcome:buildOutcomeComparison(),
        transferDestination:toNullable(resolvedSelectValue("transferDestination"))
    };
}

function buildCaseProfileFromRecord(record){
    const form = record?.formData || reverseManagedPatientInfo(record?.patientInfo || {});
    const pick = id=>String(form?.[id] ?? "").trim() || null;
    const select = id=>{
        const selected = String(form?.[id] ?? "").trim();
        const resolved = selected === "その他" ? String(form?.[`${id}Other`] ?? "").trim() || "その他" : selected;
        return toNullable(normalizeFieldValue(id,resolved));
    };
    const admissionAssessment = {
        fim:numericValueOrNull(form.fim),
        fac:numericValueOrNull(record?.coreAssessments?.common?.fac ?? form.fac),
        fbs:numericValueOrNull(record?.coreAssessments?.common?.fbs ?? form.fbs ?? form.bbs),
        tenMeterWalk:numericValueOrNull(record?.coreAssessments?.common?.tenMeterWalk ?? form.tenWalk),
        fact:numericValueOrNull(record?.coreAssessments?.common?.fact ?? form.fact)
    };
    const dischargeAssessment = record?.dischargeAssessment || {
        fim:numericValueOrNull(form.dischargeFim) ?? numericValueOrNull(form.fim),
        fac:numericValueOrNull(form.dischargeFac) ?? numericValueOrNull(record?.coreAssessments?.common?.fac ?? form.fac),
        fbs:numericValueOrNull(form.dischargeFbs) ?? numericValueOrNull(record?.coreAssessments?.common?.fbs ?? form.fbs ?? form.bbs),
        tenMeterWalk:numericValueOrNull(form.dischargeTenMeterWalk) ?? numericValueOrNull(record?.coreAssessments?.common?.tenMeterWalk ?? form.tenWalk),
        fact:numericValueOrNull(form.dischargeFact) ?? numericValueOrNull(record?.coreAssessments?.common?.fact ?? form.fact)
    };
    const admissionGait = normalizeGaitProfileMobilityRange(record?.admissionGaitProfile) || {
        mainMobility:select("admissionMainMobility"),
        gaitPattern:select("admissionGaitPattern"),
        cane:select("admissionCane"),
        orthosis:select("admissionOrthosis"),
        mobilityRange:select("admissionMobilityRange"),
        assistanceLevel:select("admissionAssistanceLevel"),
        notes:pick("admissionNotes")
    };
    const dischargeGait = normalizeGaitProfileMobilityRange(record?.dischargeGaitProfile) || {
        mainMobility:select("dischargeMainMobility"),
        gaitPattern:select("dischargeGaitPattern"),
        cane:select("dischargeCane"),
        orthosis:select("dischargeOrthosis"),
        mobilityRange:select("dischargeMobilityRange"),
        assistanceLevel:select("dischargeAssistanceLevel"),
        indoorMobility:select("dischargeIndoorMobility"),
        outdoorMobility:select("dischargeOutdoorMobility"),
        stairs:select("dischargeStairs"),
        notes:pick("dischargeNotes")
    };
    const outcome = record?.outcome || {
        fimGain:gainValue(admissionAssessment.fim,dischargeAssessment.fim),
        facGain:gainValue(admissionAssessment.fac,dischargeAssessment.fac),
        fbsGain:gainValue(admissionAssessment.fbs,dischargeAssessment.fbs),
        tenMeterWalkGain:gainValue(admissionAssessment.tenMeterWalk,dischargeAssessment.tenMeterWalk),
        factGain:gainValue(admissionAssessment.fact,dischargeAssessment.fact),
        gaitPatternChange:changeText(admissionGait.gaitPattern,dischargeGait.gaitPattern),
        caneChange:changeText(admissionGait.cane,dischargeGait.cane),
        orthosisChange:changeText(admissionGait.orthosis,dischargeGait.orthosis),
        mobilityRangeChange:changeText(admissionGait.mobilityRange,dischargeGait.mobilityRange),
        assistanceLevelChange:changeText(admissionGait.assistanceLevel,dischargeGait.assistanceLevel),
        lengthOfStay:numericValueOrNull(form.lengthOfStay) ?? dateDiffDays(form.admissionDate,form.dischargeDate,{inclusive:true}),
        transferDestination:select("transferDestination")
    };
    return {
        caseId:record?.patientId || null,
        diseaseType:pick("diseaseType"),
        diagnosis:pick("diagnosis"),
        onsetDate:pick("onsetDate"),
        admissionDate:pick("admissionDate"),
        dischargeDate:pick("dischargeDate"),
        daysFromOnsetToAdmission:dateDiffDays(form.onsetDate,form.admissionDate),
        lengthOfStay:numericValueOrNull(form.lengthOfStay) ?? dateDiffDays(form.admissionDate,form.dischargeDate,{inclusive:true}),
        admissionAssessment,
        dischargeAssessment,
        admissionGaitProfile:admissionGait,
        dischargeGaitProfile:dischargeGait,
        outcome,
        transferDestination:select("transferDestination")
    };
}

function missingCaseProfileItems(profile=buildCaseProfile()){
    const checks = [
        ["疾患分類",profile.diseaseType],
        ["入院日",profile.admissionDate],
        ["発症日",profile.onsetDate],
        ["入院時FIM",profile.admissionAssessment.fim],
        ["入院時FAC",profile.admissionAssessment.fac],
        ["入院時歩行形態",profile.admissionGaitProfile.gaitPattern],
        ["入院時装具",profile.admissionGaitProfile.orthosis],
        ["退院日",profile.dischargeDate],
        ["退院時FIM",profile.dischargeAssessment.fim],
        ["退院時FAC",profile.dischargeAssessment.fac],
        ["退院時歩行形態",profile.dischargeGaitProfile.gaitPattern],
        ["退院時装具",profile.dischargeGaitProfile.orthosis],
        ["転帰先",profile.transferDestination]
    ];
    return checks.filter(([,v])=>v === null || v === "").map(([label])=>label);
}

function renderComparisonRows(outcome){
    const rows = [
        ["FIM改善量",outcome.fimGain],
        ["FAC改善量",outcome.facGain],
        ["FBS改善量",outcome.fbsGain],
        ["10m歩行テスト改善量",outcome.tenMeterWalkGain],
        ["FACT改善量",outcome.factGain],
        ["歩行形態の変化",outcome.gaitPatternChange],
        ["杖の変化",outcome.caneChange],
        ["装具の変化",outcome.orthosisChange],
        ["生活内移動範囲の変化",outcome.mobilityRangeChange],
        ["介助量の変化",outcome.assistanceLevelChange],
        ["入院日数",outcome.lengthOfStay === null ? null : `${outcome.lengthOfStay}日`],
        ["転帰先",outcome.transferDestination]
    ];
    return `<dl class="comparison-list">${rows.map(([label,result])=>`
        <div><dt>${esc(label)}</dt><dd>${esc(result ?? "未入力")}</dd></div>
    `).join("")}</dl>`;
}

function renderMissingAlert(missing){
    if(!missing.length) return `<div class="ok-alert">類似症例検索に必要な情報が入力されています。</div>`;
    return `
        <div class="warning-alert">
            <strong>類似症例検索に必要な情報が不足しています。</strong>
            <span>不足項目：</span>
            <ul>${missing.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>
        </div>
    `;
}

function updateCaseProfilePanels(){
    updateStepVisibility();
    const profile = buildCaseProfile();
    const comparison = document.getElementById("admissionDischargeComparison");
    if(comparison) comparison.innerHTML = renderComparisonRows(profile.outcome);
    const alert = document.getElementById("similarCaseMissingAlert");
    if(alert) alert.innerHTML = renderMissingAlert(missingCaseProfileItems(profile));
    const caseSummary = isDischargeTiming() ? buildCaseSummary() : null;
    applyEstimatedSummaryToSelects(caseSummary);
    const admissionAuto = document.getElementById("admissionSummaryAuto");
    if(admissionAuto && caseSummary){
        admissionAuto.innerHTML = renderMobilityAutoSummary(
            "入院時",
            caseSummary.admissionMobilitySummary.assessment,
            caseSummary.admissionMobilitySummary.fimMobilityItems,
            caseSummary.admissionMobilitySummary.missingMessage
        );
    }
    const dischargeAuto = document.getElementById("dischargeSummaryAuto");
    if(dischargeAuto && caseSummary){
        dischargeAuto.innerHTML = renderMobilityAutoSummary(
            "退院時",
            caseSummary.dischargeMobilitySummary.assessment,
            caseSummary.dischargeMobilitySummary.fimMobilityItems
        );
    }
}

function showRehaScopeCaseProfile(){
    const profile = buildCaseProfile();
    const missing = missingCaseProfileItems(profile);
    const preview = document.getElementById("rehaScopeCasePreview");
    if(preview){
        preview.innerHTML = `
            <h4>現在の症例プロフィール</h4>
            <pre>${esc(JSON.stringify(profile,null,2))}</pre>
            <h4>類似症例検索に使う項目</h4>
            <ul class="compact-list">
                <li>疾患分類、診断名、発症日、入院日、退院日</li>
                <li>入院時/退院時FIM・FAC・FBS・10m歩行テスト・FACT</li>
                <li>入院時/退院時歩行形態、杖、装具、生活内移動範囲、介助量</li>
                <li>入院日数、転帰先、各アウトカム改善量</li>
            </ul>
            <h4>不足項目</h4>
            ${renderMissingAlert(missing)}
            <h4>入退院比較結果</h4>
            ${renderComparisonRows(profile.outcome)}
        `;
    }
    console.log("RehaScope caseProfile",profile);
    setPatientManagerStatus("caseProfileを表示し、コンソールにも出力しました。");
}

function toggleOtherInput(id){
    const other = document.getElementById(`${id}Other`);
    if(!other) return;
    other.classList.toggle("hidden",value(id) !== "その他");
    if(value(id) !== "その他") other.value = "";
}

function refreshOtherInputs(){
    fields.filter(id=>id.endsWith("Other")).forEach(otherId=>{
        const baseId = otherId.replace(/Other$/,"");
        if(document.getElementById(baseId)) toggleOtherInput(baseId);
    });
}

function updateDischargeOutcomeHighlight(){
    const section = document.getElementById("dischargeOutcomeSection");
    const timing = document.getElementById("managedAssessmentTiming")?.value || "";
    if(section) section.classList.toggle("highlight-section",timing === "退院前" || timing === "退院時");
}

function buildManagedAssessmentRecord(){
    const records = readManagedAssessments();
    const idEl = document.getElementById("managedPatientId");
    const dateEl = document.getElementById("managedAssessmentDate");
    const timingEl = document.getElementById("managedAssessmentTiming");
    const now = new Date().toISOString();
    const patientId = normalizeManagedPatientId(idEl?.value) || nextManagedPatientId(records);
    if(idEl) idEl.value = patientId;
    const assessmentDate = dateEl?.value || now.slice(0,10);
    const assessmentTiming = timingEl?.value || "初回";
    const previous = records.find(record=>
        record.patientId === patientId &&
        record.assessmentDate === assessmentDate &&
        record.assessmentTiming === assessmentTiming
    );
    const data = getInputs();
    const caseProfile = buildCaseProfile();
    const dischargeRecord = isDischargeTiming(assessmentTiming);
    const caseSummary = dischargeRecord ? buildCaseSummary() : null;
    const record = {
        app:APP_META.name,
        version:"clinical-demo",
        patientId,
        assessmentDate,
        assessmentTiming,
        patientInfo:managedPatientInfo(data),
        fim:collectFimData(data),
        coreAssessments:collectCoreAssessments(),
        assessmentBattery:collectAssessmentBatteryData(),
        generatedICF:currentAnalysis?.icfCards || {},
        admissionGaitProfile:caseProfile.admissionGaitProfile,
        dischargeGaitProfile:caseProfile.dischargeGaitProfile,
        dischargeAssessment:caseProfile.dischargeAssessment,
        outcome:caseProfile.outcome,
        transferDestination:caseProfile.transferDestination,
        caseProfile,
        formData:Object.fromEntries(fields.map(field=>[field,data[field] || ""])),
        assessmentRaw:collectAssessmentRawInputs(),
        createdAt:previous?.createdAt || now,
        updatedAt:now
    };
    if(dischargeRecord){
        record.caseSummary = caseSummary;
        record.similarityFeatures = buildSimilarityFeatures(caseSummary);
    }
    return record;
}

function saveManagedAssessment(){
    try{
        const record = buildManagedAssessmentRecord();
        const records = readManagedAssessments();
        const withoutSame = records.filter(item=>managedRecordId(item) !== managedRecordId(record));
        writeManagedAssessments([...withoutSame,record]);
        refreshManagedAssessmentList(managedRecordId(record));
        updatePatientManagerSummary();
        setPatientManagerStatus("保存しました。");
    }catch{
        setPatientManagerStatus("保存できませんでした。");
    }
}

async function loadSelectedAssessment(){
    const record = selectedManagedAssessment();
    if(!record){
        setPatientManagerStatus("保存済みデータがありません。");
        return;
    }
    fillPatientForm(record.formData || reverseManagedPatientInfo(record.patientInfo || {}));
    hydrateAssessmentInputsFromManagedRecord(record);
    const idEl = document.getElementById("managedPatientId");
    const dateEl = document.getElementById("managedAssessmentDate");
    const timingEl = document.getElementById("managedAssessmentTiming");
    if(idEl) idEl.value = record.patientId;
    if(dateEl) dateEl.value = record.assessmentDate;
    if(timingEl) timingEl.value = record.assessmentTiming;
    refreshOtherInputs();
    updateLengthOfStay({force:false});
    updatePatientManagerSummary();
    setPatientManagerStatus("読み込みました。");
    await generateLens(record.assessmentTiming === "退院時" ? "summary" : "icf");
}

function selectedManagedAssessment(){
    const select = document.getElementById("savedAssessmentSelect");
    const selectedId = select?.value || "";
    return readManagedAssessments().find(record=>managedRecordId(record) === selectedId) || null;
}

function deleteSelectedAssessment(){
    const record = selectedManagedAssessment();
    if(!record){
        setPatientManagerStatus("削除するデータがありません。");
        return;
    }
    const confirmed = window.confirm("本当にこの保存データを削除しますか？この操作は取り消せません。");
    if(!confirmed){
        setPatientManagerStatus("削除をキャンセルしました。");
        return;
    }
    writeManagedAssessments(readManagedAssessments().filter(item=>managedRecordId(item) !== managedRecordId(record)));
    refreshManagedAssessmentList();
    updatePatientManagerSummary();
    setPatientManagerStatus("削除しました。");
}

function exportManagedAssessments(){
    const records = readManagedAssessments().map(record=>{
        const exported = {
            ...record,
            caseProfile:record.caseProfile || buildCaseProfileFromRecord(record)
        };
        if(record.assessmentTiming === "退院時" && !exported.similarityFeatures){
            const caseSummary = record.caseSummary || buildCaseSummaryFromRecord(record);
            exported.caseSummary = caseSummary;
            exported.similarityFeatures = buildSimilarityFeaturesFromRecord(record,caseSummary);
        }
        return exported;
    });
    const blob = new Blob([JSON.stringify({app:APP_META.name,version:"clinical-demo",records},null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `rehalens-clinical-demo-${new Date().toISOString().slice(0,10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setPatientManagerStatus("JSONを書き出しました。");
}

function importManagedAssessments(file){
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
        try{
            const parsed = JSON.parse(String(reader.result || ""));
            const incoming = Array.isArray(parsed) ? parsed : Array.isArray(parsed.records) ? parsed.records : [parsed];
            const valid = incoming.filter(isValidManagedAssessment);
            if(!valid.length){
                setPatientManagerStatus("読み込めるデータがありません。");
                return;
            }
            const merged = new Map(readManagedAssessments().map(record=>[managedRecordId(record),record]));
            valid.forEach(record=>merged.set(managedRecordId(record),record));
            writeManagedAssessments([...merged.values()]);
            refreshManagedAssessmentList(managedRecordId(valid[0]));
            updatePatientManagerSummary();
            setPatientManagerStatus(`${valid.length}件を読み込みました。`);
        }catch{
            setPatientManagerStatus("JSONを読み込めませんでした。");
        }
    };
    reader.readAsText(file);
}

function hydrateAssessmentInputsFromManagedRecord(record){
    resetMmtQuickState();
    if(Object.keys(record.assessmentRaw || {}).some(id=>siasAssessmentIds.has(id))){
        ensureSiasModal();
        renderSiasModal();
    }
    Object.entries(record.assessmentRaw || {}).forEach(([id,entry])=>{
        if(id.startsWith("mmt_")){
            mmtQuickState[id] = entry?.value || "";
            return;
        }
        const control = document.querySelector(`[data-assessment-id="${cssEscape(id)}"]`);
        const rawControls = [...document.querySelectorAll(`[data-assessment-raw="${cssEscape(id)}"]`)];
        const observationControl = document.querySelector(`[data-assessment-observation="${cssEscape(id)}"]`);
        if(control && entry?.value !== undefined) control.value = entry.value;
        if(observationControl && entry?.observation !== undefined) observationControl.value = entry.observation;
        if(rawControls.length && entry?.raw){
            String(entry.raw).split("/").forEach((value,index)=>{
                if(rawControls[index]) rawControls[index].value = value;
            });
        }
    });
    migrateLegacyMmtRawToQuickState(record.assessmentRaw || {});
    updateMmtQuickCardSummary();
    updateAssessmentCompletion();
}

function reverseManagedPatientInfo(info){
    return {
        age:info.age || "",
        sex:info.sex || "",
        diagnosis:info.diagnosis || "",
        diseaseType:info.diseaseType || "",
        lesion:info.lesion || "",
        onsetDate:info.onsetDate || "",
        admissionDate:info.admissionDate || "",
        daysAfterOnset:info.daysFromOnset || "",
        mainProblem:info.chiefComplaint || "",
        hope:info.personalGoal || "",
        familyStructure:info.familyStructure || "",
        background:info.lifeBackground || "",
        lifeImage:info.dischargeImage || ""
    };
}

function setPatientManagerStatus(message){
    const el = document.getElementById("patientManagerStatus");
    if(el) el.textContent = message;
}

function toggleEditMode(){
    editMode = !editMode;
    document.body.classList.toggle("is-edit-mode",editMode);
    updateEditToggleLabels();
    if(currentAnalysis) renderAll(currentAnalysis);
}

function updateEditToggleLabels(){
    const label = editMode ? "完了" : "並び替え";
    ["icfEditToggle"].forEach(id=>{
        const el = document.getElementById(id);
        if(el) el.textContent = label;
    });
}

const testPatients = {
    p6ToiletWalking: {
        label:"P6検証用：自宅トイレ歩行",
        description:"Pusher傾向、荷重感覚低下、股関節伸展筋力低下がトイレ移動と歩行へどうつながるかを確認する症例。",
        data:{
        age:"72",sex:"男性",diagnosis:"右被殻出血",diseaseType:"脳出血",lesion:"右被殻",daysAfterOnset:"35",course:"発症後35日",
        mainProblem:"病棟内歩行は杖装具で見守り。Pusher傾向があり、トイレ移動と方向転換に不安がある。",
        hope:"自宅トイレまで安全に歩きたい。",
        familyStructure:"妻と二人暮らし",background:"玄関段差あり。家族は転倒を心配している。",
        lifeImage:"退院後は寝室から自宅トイレまで杖と装具で安全に歩く。屋外は家族付き添いで外出。",
        preMobility:"独歩、自家用車運転",preAdlIndependence:"自立",preIadl:"買い物と金銭管理は本人が担当",preHouseholdRoles:"ゴミ出し、買い物",preWork:"退職後",preDriving:"あり",preHobbies:"散歩、園芸",preCommunity:"町内会活動",prePlaces:"近所のスーパー、公民館",preDailyRoutine:"午前に散歩、午後に買い物",
        currentDifficulties:"自宅トイレまでの歩行、トイレ移乗、方向転換、散歩と買い物ができず困っている",patientAnxiety:"トイレまで歩く途中の転倒が不安",familyAnxiety:"妻は夜間トイレと屋外歩行を心配",dischargeConcerns:"トイレ前の方向転換、玄関段差、屋外の坂道",topProblemToSolve:"自宅トイレまで安全に歩き、トイレ移乗を安定させたい",
        desiredHomeLife:"屋内を自分で移動したい",desiredHomeRole:"ゴミ出しを再開したい",desiredOutings:"近所のスーパー",desiredHobbies:"散歩",returnToWorkHope:"なし",drivingHope:"未定",communityReturnHope:"あり",importantGoals:"妻と買い物へ行きたい",
        cohabitants:"妻",primaryCaregiver:"妻",familyCareCapacity:"一部可能",familyCareMotivation:"不安が強い",homeEnvironment:"平屋、玄関段差あり",stepsEnvironment:"玄関段差15cm",stairsEnvironment:"なし",handrailEnvironment:"トイレ手すりあり",toiletEnvironment:"洋式、手すりあり",bathEnvironment:"浴槽またぎ高い",entranceEnvironment:"上がり框あり",outdoorEnvironment:"坂道あり",slopeEnvironment:"あり",winterRoadRisk:"なし",transportation:"家族送迎",assistiveDevices:"T字杖、短下肢装具",careInsuranceServices:"訪問リハ予定",postDischargeServices:"住宅改修検討",environmentFacilitators:"妻の協力あり、トイレ手すりあり",environmentBarriers:"玄関段差、坂道、家族の転倒不安",
        personality:"真面目で慎重",illnessAwareness:"良好",orthosisResistance:"なし",rehabAttitude:"積極的",values:"人に迷惑をかけず自分で歩きたい",lifeHistory:"地域活動に参加していた",workHistory:"元会社員",familyRoleAttachment:"ゴミ出しは自分の役割",importantPersonalValues:"妻と外出すること",
        brsUpper:"V",brsFinger:"V",brsLower:"IV",brs:"上肢V 手指V 下肢IV",fma:"下肢22/34",siasMotor:"2-2-2",
        bbs:"32",fact:"14",tug:"28",tenWalk:"18",fim:"82",mmse:"26",fab:"12",
        fimEating:"7",fimGrooming:"7",fimBathing:"4",fimDressingUpper:"6",fimDressingLower:"5",fimToileting:"4",fimBladder:"6",fimBowel:"6",fimTransferBed:"5",fimTransferToilet:"4",fimTransferTub:"3",fimWalkWheelchair:"4",fimStairs:"2",fimComprehension:"6",fimExpression:"6",fimSocialInteraction:"6",fimProblemSolving:"5",fimMemory:"6",
        usn:"mild",attention:"mild",superficialSensation:"normal",deepSensation:"mild",plantarSensation:"mild",positionSense:"mild",
        fear:"moderate",selfEfficacy:"mild_low",orthosis:"trial",motivation:"good",pain:"none",arousal:"good",
        sensation:"足底・位置覚が軽度低下。麻痺側への荷重感覚が乏しく、荷重量の自己修正に時間がかかる。",
        gait:"Pusher傾向があり、麻痺側立脚が短く、方向転換でふらつき。股関節伸展筋力低下により立脚後期の推進が弱い。疲労後につま先接地が増える。",
        adl:"トイレ移乗は手すり使用で見守り。立ち上がりで骨盤後退があり、立位更衣は軽介助。",
        freeText:"SCPで軽度Pusher傾向。SPVで主観的垂直のずれあり。股関節伸展MMT3。本人の退院意欲は高いが、転倒への不安がある。"
        }
    }
};

window.rehaLensTestPatients = testPatients;

window.addEventListener("DOMContentLoaded",()=>{
    initializeAppMetaDisplay();
    initializePatientManager();
    updateEditToggleLabels();
    refreshOtherInputs();
    updateLengthOfStay({force:false});
    updateCaseProfilePanels();
    ["diagnosis","diseaseType"].forEach(id=>{
        document.getElementById(id)?.addEventListener("input",()=>{
            updateCaseProfilePanels();
            if(document.getElementById("panel-battery")?.classList.contains("active")) renderAssessmentBatteryFromMaster();
        });
    });
    const sample = new URLSearchParams(location.search).get("sample");
    if(sample === "1") fillSample();
    if(sample !== "1") switchStep("patient");
});

window.addEventListener("keydown",event=>{
    if(event.key === "Escape") closeAboutModal();
});

function getTestPatient(key="p6ToiletWalking"){
    return testPatients[key]?.data || testPatients.p6ToiletWalking.data;
}

function loadTestPatient(key="p6ToiletWalking",targetStep="icf"){
    fillPatientForm(getTestPatient(key));
    generateLens(targetStep);
}

function fillSample(){
    loadTestPatient("p6ToiletWalking","icf");
}

function fillPatientForm(patient){
    fields.forEach(id=>{
        const el = document.getElementById(id);
        if(el) el.value = "";
    });
    document.querySelectorAll("[data-assessment-id],[data-assessment-raw],[data-assessment-observation],[data-assessment-memo]").forEach(el=>{
        el.value = "";
    });
    resetMmtQuickState();
    Object.entries(patient).forEach(([id,val])=>{
        const el = document.getElementById(id);
        if(el) el.value = normalizeFieldValue(id,val);
    });
    hydrateAssessmentInputsFromPatient(patient);
    updateMmtQuickCardSummary();
    updateAssessmentCompletion();
    refreshOtherInputs();
    updateLengthOfStay({force:false});
    updateCaseProfilePanels();
}

function hydrateAssessmentInputsFromPatient(patient){
    const reverseMap = Object.entries(assessmentLegacyFieldMap).reduce((acc,[assessmentId,legacyId])=>{
        if(!acc[legacyId]) acc[legacyId] = [];
        acc[legacyId].push(assessmentId);
        return acc;
    },{});
    Object.entries(patient || {}).forEach(([legacyId,val])=>{
        (reverseMap[legacyId] || []).forEach(assessmentId=>setAssessmentControlValue(assessmentId,val));
    });
    const freeTextEl = document.getElementById("freeText");
    if(freeTextEl && patient.freeText) freeTextEl.value = patient.freeText;
    const gaitEl = document.getElementById("gait");
    if(gaitEl && patient.gait) gaitEl.value = patient.gait;
    const adlEl = document.getElementById("adl");
    if(adlEl && patient.adl) adlEl.value = patient.adl;
}
