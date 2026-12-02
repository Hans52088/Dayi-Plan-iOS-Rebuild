function emptyToolbars(){return {Pinyin:null, En:null};}
let appliedTools=emptyToolbars(), draftTools=emptyToolbars(), editingSlot=null;
function toolbarLanguage(mode=currentMode){return mode.endsWith('En')?'En':'Pinyin';}
function selectToolLanguage(language){
    const orientation=currentMode.startsWith('landscape')?'landscape':'portrait';
    document.querySelector('.mode-tab[data-mode="'+orientation+language+'"]').click();
}
let scratchProject=false;
const field=id=>document.getElementById(id);
const MAX_TOOLS=10;
function limitTools(items,isBlank) {
    const result=items.slice();
    while(result.length>MAX_TOOLS){
        const blank=result.findIndex(isBlank);
        result.splice(blank<0?MAX_TOOLS:blank,1);
    }
    return result;
}
function currentTools(skin,language=toolbarLanguage()) {
    if(appliedTools[language]!==null) return appliedTools[language];
    return importedToolbar(skin);
}
function importedToolbar(skin){
    const ids=nativeCells(skin?.toolbarLayout);
    return limitTools(ids.map(id=>({id,fallback:['',toolbarLabel(skin,id),skin[id]?.action,skin[styleNames(skin[id]?.foregroundStyle)[0]]?.systemImageName]})),item=>!item.fallback[2] && !item.fallback[1]);
}
function definitionOf(item,skin){
    if(typeof item==='string') return presets[item];
    if(Array.isArray(item)) return item;
    const id=item.id || nativeCells(skin?.toolbarLayout)[item.source];
    return skin?.[id] ? ['',toolbarLabel(skin,id),skin[id].action,skin[styleNames(skin[id].foregroundStyle)[0]]?.systemImageName] : item.fallback || presets.blank;
}
function editTool(index){
    if(index===null && workingTools().length>=MAX_TOOLS) return;
    editingSlot=index;
    field('toolPreset').value='custom';
    fillTool(index===null?null:definitionOf(workingTools()[index],displayedSkin()));
    field('toolDelete').hidden=index===null;
    field('toolDialog').showModal();
}
function fillTool(definition){
    const action = definition?.[2];
    const pairs = Object.entries(action || {});
    let type = 'shortcutCommand', value = '';
    if (typeof action === 'string') { type='native'; value=action; }
    else if (action) {
        [type,value] = pairs[0] || [];
        if (pairs.length!==1 || typeof value!=='string' || ![...field('toolType').options].some(o=>o.value===type)) {
            type='json'; value=JSON.stringify(action);
        }
    }
    field('toolIcon').value=definition?.[3] || '';
    field('toolLabel').disabled=Boolean(field('toolIcon').value);
    field('toolLabel').value=definition?.[1] || '';
    field('toolValue').value=value;
    field('toolType').value=type;
 }
field('toolIcon').onchange=()=>{field('toolLabel').disabled=Boolean(field('toolIcon').value);};
const presetMenu=field('toolPreset');
presetMenu.add(new Option('自訂動作','custom'));
for(const [id,[title]] of Object.entries(presets)) if(id!=='blank') presetMenu.add(new Option(title,id));
presetMenu.onchange=()=>fillTool(presets[presetMenu.value]);
function workingTools(){return draftTools[toolbarLanguage()] ?? currentTools(displayedSkin());}
function changeTools(update){
    const list=workingTools().slice();
    update(list);
    draftTools[toolbarLanguage()]=list;
    renderPreview();
}
function addBlank(){if(workingTools().length<MAX_TOOLS) changeTools(list=>list.push('blank'));}
function deleteTool(){
    changeTools(list=>list.splice(editingSlot,1));
    field('toolDialog').close();
}
function restoreToolbarDefaults(){
    const skin=displayedSkin();
    const defaults=skin ? importedToolbar(skin) : initialSlots;
    changeTools(list=>list.splice(0,list.length,...defaults));
}
function commitTools(){
    appliedTools[toolbarLanguage()]=workingTools().slice(0,MAX_TOOLS);
    draftTools[toolbarLanguage()]=null;
    renderPreview();
}
field('toolForm').onsubmit=event=>{
    event.preventDefault();
    const type=field('toolType').value,value=field('toolValue').value;
    let action=type==='native'?value:{[type]:value};
    if(type==='json'){
        try{
            action=JSON.parse(value);
            if(!action || Array.isArray(action) || !['object','string'].includes(typeof action)) throw Error();
        }catch{alert('請輸入有效的元書動作 JSON');return;}
    }
    const icon=field('toolIcon');
    const label=icon.value ? icon.selectedOptions[0].text.split(' ').pop() : field('toolLabel').value;
    const item=['自訂',label,action,icon.value];
    if(editingSlot===null && workingTools().length>=MAX_TOOLS) return;
    changeTools(list=>{list[editingSlot ?? list.length]=item;});
    field('toolDialog').close();
};
function renderToolbar(preview){
    const skin=displayedSkin(), draft=workingTools(), applied=currentTools(skin);
    const editor=field('toolbarEditor');editor.replaceChildren();
    field('toolCount').textContent=draft.length+' / '+MAX_TOOLS;
    field('toolAdd').disabled=field('blankAdd').disabled=draft.length>=MAX_TOOLS;
    field('toolsApply').disabled=draftTools[toolbarLanguage()]===null;
    for(const radio of document.getElementsByName('toolbarLanguage')) radio.checked=radio.value===toolbarLanguage();
    draft.forEach((item,index)=>{
        const row=document.createElement('div');
        row.style.cssText='display:flex;align-items:center;gap:6px';
        const name=document.createElement('span');
        name.style.flex='1';
        name.textContent=(index+1)+'　'+(definitionOf(item,skin)[1] || '空白佔位');
        row.append(name);
        function control(title,click,disabled=false){
            const btn=document.createElement('button');
            btn.textContent=title;btn.type='button';btn.className='btn btn-ghost btn-sm';btn.disabled=disabled;btn.onclick=click;row.append(btn);
        }
        control('編輯',()=>editTool(index));
        for(const [title,offset] of [['←',-1],['→',1]]) {
            const target=index+offset;
            control(title,()=>changeTools(list=>list.splice(target,0,list.splice(index,1)[0])),target<0 || target>=draft.length);
        }
        control('移除',()=>changeTools(list=>list.splice(index,1)));
        editor.append(row);
    });
    if(!applied.length) return;
    const row=document.createElement('div');
    row.className='toolbar-preview';
    row.style.cssText='display:flex;align-items:center;min-height:32px;color:'+toolbarInk(keyboardPalette(field('previewTheme').value).board);
    for(const item of applied){
        const cell=document.createElement('span');cell.style.cssText='flex:1;min-width:0;text-align:center';
        const [,label,,icon]=definitionOf(item,skin);
        cell.textContent=icon?displayGlyph({systemImageName:icon}):label;
        cell.style.overflow='hidden';cell.style.whiteSpace='nowrap';
        row.append(cell);
    }
    preview.append(row);
}
function applyToolbar(skin,theme,language){
    const source=nativeCells(skin.toolbarLayout), items=currentTools(skin,language);
    if(appliedTools[language]===null && source.length && source.length<=MAX_TOOLS) return;
    const names=items.map((item,i)=>{
        const original=item?.id || source[item?.source];
        if(original && skin[original]){
            skin[original].size={width:'1/'+items.length};
            return original;
        }
        let id='studioToolbarSlot'+i;
        while(Object.hasOwn(skin,id) || Object.hasOwn(skin,id+'Label')) id+='_';
        const [,label,action,icon]=definitionOf(item,skin);
        skin[id]={size:{width:'1/'+items.length}};
        if(action) skin[id].action=action;
        if(label){
            const ink=theme==='dark'?'#ffffff':'#262830';
            skin[id].foregroundStyle=id+'Label';
            skin[id+'Label']={...(icon ? {buttonStyleType:'systemImage',systemImageName:icon} : {buttonStyleType:'text',text:label}),fontSize:16,normalColor:ink,highlightColor:ink};
        }
        return id;
    });
    skin.toolbarLayout=names.length?[{HStack:{subviews:names.map(Cell=>({Cell}))}}]:[];
    if(!names.length) skin.toolbarHeight=0;
    else if(!skin.toolbarHeight) skin.toolbarHeight=36;
}
function addNewRowSync(){
    if (!rawTemplateStr && !cskinZip) field('exportFormat').value='libsonnet';
    for(const mode of getSyncTargets(currentMode)){
        const keys=Array.from({length:10},()=>({code:'',outCode:'',width:0.1,color:field('defKeyHex').value,fontSize:controlNumber('globalFontSize') || 18}));
        layouts[mode].rows.push({keys});
    }
    renderEditor();
    renderPreview();
}
function escapeKeyValue(value) {
    return String(value || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
}
const scratchSettings = () => [...document.querySelectorAll('.style-grid input[id], #darkModeHandling, #heightMode, .color-cell input[id]')];
async function restoreScratch(zip) {
    const entry=zip.file('classic-project.json');
    if (!entry) return;
    const project=JSON.parse(await entry.async('string'));
    layouts=project.layouts;
    window.layouts=layouts;
    for (const [id,value] of Object.entries(project.settings)) {
        if (scratchSettings().some(input=>input.id===id)) field(id).value=value;
    }
    const oldSlots = initialSlots.slice();
    for (const [slot,value] of project.tools || []) oldSlots[slot]=value;
    const legacy=project.toolbar || oldSlots.concat(project.added || []);
    for(const language of ['Pinyin','En']){
        appliedTools[language]=limitTools(project.toolbars ? project.toolbars[language] || [] : legacy,item=>item==='blank');
    }
    draftTools=emptyToolbars();
    swipeData=project.swipes;
    hintSymbolsData=punctuationHints(project.hints);
    scratchProject=true;
}
function scratchAction(code,english) {
    const name=code.toUpperCase();
    if (['SPACE','SHIFT','BACKSPACE','ENTER','TAB'].includes(name)) return name.toLowerCase();
    if (name==='PERIODDIRECT' || name==='TILDEDIRECT') return {symbol:symbolMap[name]};
    if (name==='NEXTKEYBOARD') return 'nextKeyboard';
    if (name==='NUMERIC') return {keyboardType:'numeric'};
    if (name==='NONE' || !code) return null;
    if (name==='RIME2'||name==='RIME3') return {sendKeys:name==='RIME2'?'2':'3'};
    if (systemKeys.includes(name)) return {shortcutCommand:'#'+({SELECTTEXT:'selectText',DELETETEXT:'deleteText'}[name] || name.toLowerCase())};
    return {[english?'symbol':'character']:symbolMap[name] ?? code};
}
function scratchSkin(mode,theme,language) {
    const rows=layouts[mode].rows, skin=structuredClone(classicBase[theme]);
    const dark=theme==='dark' && field('darkModeHandling').value!=='unified';
    const suffix=dark?'D':'';
    const color=id=>field(id+suffix).value;
    skin.keyboardHeight=controlNumber('heightInput')*(field('heightMode').value==='single'?rows.length:1);
    skin.keyboardBackground.normalColor=skin.toolbarBackground.normalColor=color('kbBgHex');
    skin.toolbarLayout=[];
    applyToolbar(skin,theme,language);
    skin.keyboardLayout=rows.map((row,r)=>{
        const total=row.keys.reduce((n,k)=>n+Math.max(0,Number(k.width)||0),0);
        return {HStack:{subviews:row.keys.map((key,k)=>{
            const id='classicKey'+r+'_'+k, code=String(key.outCode || key.code || ''), name=code.toUpperCase();
            const label=String(key.code || code);
            const ink=name==='ENTER'?color('enterTextHex'):key.color===field('defKeyHex').value?color('defKeyHex'):key.color;
            const half=controlNumber('keyGap')/2;
            const action=scratchAction(code,language==='En');
            skin[id]={backgroundStyle:id+'Bg',foregroundStyle:id+'Text',size:{width:{percentage:total?(Number(key.width)||0)/total:1/row.keys.length}}};
            if(action) skin[id].action=action;
            const border=field('borderColor').value;
            skin[id+'Bg']={buttonStyleType:'geometry',normalColor:color(name==='ENTER'?'enterBgHex':systemKeys.includes(name)?'sysKeyHex':'keyBgHex'),
                insets:{left:half,right:half,top:half,bottom:half},cornerRadius:controlNumber('keyRadius'),borderSize:controlNumber('borderWidth'),normalBorderColor:border,highlightBorderColor:border};
            skin[id+'Text']={...(label.startsWith('sf:')?{buttonStyleType:'systemImage',systemImageName:label.slice(3)}:{buttonStyleType:'text',text:symbolMap[label.toUpperCase()] ?? label}),normalColor:ink,fontSize:Number(key.fontSize)||18};
            const ref=code.toLowerCase();
            for(const [direction,prop] of [['up','swipeUpAction'],['down','swipeDownAction']]){
                const node=swipeData['swipe_'+direction]?.[ref];
                if(node?.action) skin[id][prop]=node.action;
            }
            const hints=hintSymbolsData[mode.endsWith('En')?'alphabetic':'pinyin']?.[ref];
            if(hints?.list?.length){
                skin[id].hintSymbolsStyle=id+'Hold';
                skin[id+'Hold']={backgroundStyle:'holdBackground',selectedBackgroundStyle:'holdSelected',size:hints.size || {width:43,height:44},selectedIndex:hints.selectedIndex || 0,symbolStyles:hints.list.map((item,j)=>{
                    const hint=id+'Hint'+j;
                    skin[hint]={action:item.action,foregroundStyle:hint+'Label'};
                    skin[hint+'Label']={buttonStyleType:item.label?.systemImageName?'systemImage':'text',...item.label,normalColor:ink,fontSize:16};
                    return hint;
                })};
            }
            return {Cell:id};
        })}};
    });
    return skin;
}
async function exportScratch() {
    const modes=Object.keys(layouts).filter(mode=>layouts[mode].rows.length);
    if(!modes.length){alert('請先新增一排按鍵。');return;}
    try {
        if(currentSelectedKey) silentSaveCurrentKey();
        const zip=new JSZip(), config={name:'大易自訂鍵盤',author:'鍵盤配置工作室'};
        for(const [type,suffix] of [['pinyin','Pinyin'],['alphabetic','En']]){
            const paths={};
            for(const direction of ['portrait','landscape']){
                const mode=[direction+suffix,...modes.filter(m=>m.endsWith(suffix)),...modes.filter(m=>m.startsWith(direction)),...modes].find(m=>layouts[m].rows.length);
                paths[direction]=type+'_26_'+direction;
                for(const theme of ['light','dark']) zip.file(theme+'/'+paths[direction]+'.yaml',JSON.stringify(scratchSkin(mode,theme,suffix)));
            }
            config[type]={phone:paths,pad:{...paths,floating:paths.portrait}};
        }
        zip.file('config.yaml',JSON.stringify(config));
        zip.file('classic-project.json',JSON.stringify({layouts,settings:Object.fromEntries(scratchSettings().map(el=>[el.id,el.value])),toolbars:appliedTools,swipes:swipeData,hints:hintSymbolsData}));
        const packaged=await finishSkinPackage(zip);
        const url=URL.createObjectURL(await packaged.generateAsync({type:'blob',compression:'DEFLATE'}));
        const a=document.createElement('a');a.href=url;a.download=skinInfo.name+'.cskin';document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch(error){alert('匯出失敗：'+error.message);}
}
