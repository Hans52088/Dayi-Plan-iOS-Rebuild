// Resolve the editor's gesture tables into the same native buttons 元書 displays.
function popupItems(skin,id,button,items,settings,ink){
    const popup=id+'StudioHold';
    button.hintSymbolsStyle=popup;
    const original=skin[popup] || {};
    skin[popup]={...original,...settings,symbolStyles:items.map((item,index)=>{
        const ref=popup+'Item'+index, label=item.label || {};
        skin[ref]={action:item.action,foregroundStyle:ref+'Label'};
        skin[ref+'Label']={buttonStyleType:label.systemImageName?'systemImage':'text',...label,
            fontSize:item.fontSize || 14,normalColor:item.normalColor || ink,highlightColor:item.highlightColor || ink};
        return ref;
    })};
}
function applyEditorGestures(skin,type,theme,mode){
    const ink=theme==='dark'?'#ffffff':'#171717';
    const data=type==='alphabetic' && window.swipeDataEn ? window.swipeDataEn : swipeData;
    const rows=demoRows(skin.keyboardLayout);
    const aliases={',':'comma','.':'period','/':'slash',';':'semicolon','~':'tildedirect'};
    rows.forEach((row,r)=>row.forEach((id,k)=>{
        const button=skin[id];
        if(!button) return;
        const edit=layouts[mode]?.rows[r]?.keys[k];
        const code=String(edit?.outCode || edit?.code || button.action?.character || button.action?.symbol || id.replace(/Button$/,'')).toLowerCase();
        const keys=[aliases[code] || code,code,id.replace(/Button$/,'').toLowerCase()];
        const marks=[];
        for(const [direction,prop,vertical] of [['up','swipeUpAction',.18],['down','swipeDownAction',.82]]){
            const table=data?.['swipe_'+direction] || {};
            const node=keys.map(key=>table[key]).find(Boolean);
            if(!node) continue;
            if(node.action) button[prop]=node.action;
            else delete button[prop];
            const label=node.label || {};
            if(label.text || label.systemImageName){
                const ref=id+'Studio'+direction;
                skin[ref]={buttonStyleType:label.systemImageName?'systemImage':'text',...label,
                    center:{x:direction==='up'?.24:.76,y:vertical},fontSize:node.fontSize ?? 13,
                    normalColor:node.normalColor || label.color || '#ED719E',
                    highlightColor:node.highlightColor || node.normalColor || label.color || '#ED719E'};
                marks.push(ref);
            }
        }
        if(marks.length){
            const replace=value=>{
                const refs=Array.isArray(value)?value:[value];
                if(refs.some(ref=>typeof ref==='object' && ref?.conditionKey))
                    return refs.map(ref=>({...ref,styleName:replace(ref.styleName)}));
                return [...refs.filter(ref=>typeof ref==='string' && !/(?:Up|Down|Swipe|Studio(?:up|down))[^/]*Style|Studio(?:up|down)$/i.test(ref.replace('Uppercased','Capital'))),...marks];
            };
            for(const state of ['foregroundStyle','uppercasedStateForegroundStyle','capsLockedStateForegroundStyle']){
                if(button[state]) button[state]=replace(button[state]);
            }
        }
        let hints=keys.map(key=>hintSymbolsData[type]?.[key]).find(Boolean);
        if(!hints && type==='pinyin' && ['comma','period'].includes(keys[0])){
            const first=keys[0]==='comma'?0:5;
            const labels=['時間','日期','中文','民國','日本','英文','農曆','組合','時區','節氣'];
            hints={list:labels.slice(first,first+5).map((text,i)=>({
                label:{text},action:{sendKeys:'``/'+String(first+i+1).padStart(2,'0')}
            }))};
        }
        if(type==='pinyin' && button.action==='space'){
            const label=id+'StudioSpace';
            const previous=styleFor(skin,button.foregroundStyle);
            skin[label]={buttonStyleType:'text',text:'大易輸入法',fontSize:14,center:{x:.5,y:.5},
                normalColor:previous.normalColor || ink,highlightColor:previous.highlightColor || ink};
            button.foregroundStyle=marks.length ? [label,...marks] : label;
            const modes=[['標準','basic'],['連打','continuous'],['聯想','prediction']];
            popupItems(skin,id,button,modes.map(([text,suffix])=>({label:{text},action:{switchRimeSchema:'dayi_rebuild_'+suffix}})),
                {size:{width:52,height:48},selectedIndex:0},ink);
        }else if(hints?.list?.length){
            const previous=skin[button.hintSymbolsStyle] || {};
            popupItems(skin,id,button,hints.list,{...previous,size:hints.size || previous.size || {width:44,height:48},
                selectedIndex:hints.selectedIndex ?? 0},ink);
        }
    }));
    for(const id of nativeCells(skin.toolbarLayout)){
        const button=skin[id],action=button?.action;
        if(action?.rimeOption!=='simplification' && !['#简繁切换','#簡繁切換'].includes(action?.shortcutCommand || action?.shortcut)) continue;
        button.action={rimeOption:'simplification'};
        const original=styleFor(skin,button.foregroundStyle);
        const state=value=>{
            const ref=id+(value?'ToTrad':'ToSimp');
            skin[ref]={buttonStyleType:'text',text:value?'繁':'簡',fontSize:original.fontSize || 16,normalColor:theme==='dark'?ink:original.normalColor || ink};
            return {conditionKey:'rime$simplification',conditionValue:value,styleName:ref};
        };
        button.foregroundStyle=[state(false),state(true)];
        const name=id+'SimplificationChanged';
        skin[name]={notificationType:'rime',rimeNotificationType:'optionChanged',rimeOptionName:'simplification',
            rimeOptionValue:true,foregroundStyle:id+'ToTrad'};
        button.notification=[...new Set([...styleNames(button.notification),name])];
    }
}
