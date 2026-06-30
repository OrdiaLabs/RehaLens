(function(root,factory){
    const api = factory();
    if(typeof module === "object" && module.exports) module.exports = api;
    if(root) root.RehaLensIcfCopy = api;
})(typeof window !== "undefined" ? window : globalThis,function(){
    const sectionDefinitions = [
        {key:"function",label:"心身機能・構造",selector:".icf-card.function .function-flip-front .evidence-card"},
        {key:"activity",label:"活動",selector:".icf-card.activity .evidence-card"},
        {key:"participation",label:"参加",selector:".icf-card.participation .evidence-card"},
        {key:"environment",label:"環境因子",selector:".icf-card.environment .evidence-card"},
        {key:"personal",label:"個人因子",selector:".icf-card.personal .evidence-card"}
    ];
    const excludedValues = new Set(["正常","未評価","該当なし"]);
    const internalLabelPattern = /^(?:採用|信頼度|候補|構成要素|必要能力)(?:\s*[:：]|$)/;

    function normalizeItemText(value){
        return String(value || "")
            .replace(/^[\s#＃]+/,"")
            .replace(/\s+/g," ")
            .trim();
    }

    function isCopyableItem(value){
        const text = normalizeItemText(value);
        return Boolean(text) && !excludedValues.has(text) && !internalLabelPattern.test(text);
    }

    function collectSections(icfRoot){
        return sectionDefinitions.map(section=>{
            const items = icfRoot ? [...icfRoot.querySelectorAll(section.selector)].map(card=>{
                const title = card.querySelector("summary > span");
                return normalizeItemText(title?.textContent);
            }).filter(isCopyableItem) : [];
            return {key:section.key,label:section.label,items};
        });
    }

    function formatText(sections){
        const blocks = (sections || sectionDefinitions.map(({key,label})=>({key,label,items:[]}))).map(section=>{
            const items = (section.items || []).map(normalizeItemText).filter(isCopyableItem);
            return [`■ ${section.label}`,...items.map(item=>`#${item}`)].join("\n");
        });
        return ["【ICF整理】",...blocks].join("\n\n");
    }

    function buildText(icfRoot){
        return formatText(collectSections(icfRoot));
    }

    return {sectionDefinitions,normalizeItemText,isCopyableItem,collectSections,formatText,buildText};
});
