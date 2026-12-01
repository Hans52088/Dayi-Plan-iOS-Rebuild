const addedTools = [];
let editingSlot = null;
let scratchProject = false;
const field = id => document.getElementById(id);
const toolDefinition = value => Array.isArray(value) ? value : presets[value];
function editTool(index) {
    editingSlot = index;
    const skin = displayedSkin();
    const slots = skin ? nativeCells(skin.toolbarLayout) : initialSlots;
    const selection = index === null ? null : index >= slots.length ? addedTools[index-slots.length] : toolbarChanges.get(index);
    const original = skin?.[slots[index]];
    const definition = selection ? toolDefinition(selection) : original ?
        ['', toolbarLabel(skin,slots[index]), original.action] : presets[slots[index]];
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
    field('toolLabel').value=definition?.[1] || '';
    field('toolValue').value=value;
    field('toolType').value=type;
    field('toolDelete').hidden=index===null;
    field('toolDialog').showModal();
}
function saveTool(definition) {
    const skin=displayedSkin();
    const count=skin ? nativeCells(skin.toolbarLayout).length : initialSlots.length;
    if (editingSlot===null) addedTools.push(definition);
    else if (editingSlot<count) toolbarChanges.set(editingSlot,definition || 'blank');
    else if (definition) addedTools[editingSlot-count]=definition;
    else addedTools.splice(editingSlot-count,1);
    field('toolDialog').close();
    renderPreview();
}
function deleteTool(){saveTool(null);}
field('toolForm').onsubmit = event => {
    event.preventDefault();
    const type=field('toolType').value, value=field('toolValue').value;
    let action=type==='native' ? value : {[type]:value};
    if(type==='json') {
        try {
            action=JSON.parse(value);
            if(!action || Array.isArray(action) || !['object','string'].includes(typeof action)) throw Error();
        } catch {alert('請輸入有效的元書動作 JSON，例如 {"rimeOption":"zh_to_en"}');return;}
    }
    saveTool(['自訂',field('toolLabel').value,action]);
};
function applyToolbar(skin,theme) {
    if (!toolbarChanges.size && !addedTools.length) return;
    const ids=nativeCells(skin.toolbarLayout);
    const count=ids.length;
    for(let i=0;i<count+addedTools.length;i++){
        const value=i<count ? toolbarChanges.get(i) : addedTools[i-count];
        if(value){
            const [,label,action]=toolDefinition(value);
            const id='classicTool'+i, fg=id+'Label';
            const original=skin[ids[i]];
            skin[id]={size:original?.size,foregroundStyle:fg};
            if(original?.backgroundStyle) skin[id].backgroundStyle=original.backgroundStyle;
            if(action) skin[id].action=action; else delete skin[id].action;
            const color=theme==='dark'?'#ffffff':'#262830';
            skin[fg]={buttonStyleType:'text',text:label,fontSize:16,normalColor:color,highlightColor:color};
            ids[i]=id;
        }
        if (addedTools.length || !skin[ids[i]].size)
            skin[ids[i]].size={width:'1/'+(count+addedTools.length)};
    }
    skin.toolbarLayout=[{HStack:{subviews:ids.map(Cell=>({Cell}))}}];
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
    for (const [slot,value] of project.tools) toolbarChanges.set(slot,value);
    addedTools.push(...project.added);
    swipeData=project.swipes;
    hintSymbolsData=project.hints;
    scratchProject=true;
}
function scratchAction(code,english) {
    const name=code.toUpperCase();
    if (['SPACE','SHIFT','BACKSPACE','ENTER','TAB'].includes(name)) return name.toLowerCase();
    if (name==='NEXTKEYBOARD') return 'nextKeyboard';
    if (name==='NUMERIC') return {keyboardType:'numeric'};
    if (name==='NONE' || !code) return null;
    if (name==='RIME2'||name==='RIME3') return {sendKeys:name==='RIME2'?'2':'3'};
    if (systemKeys.includes(name)) return {shortcutCommand:'#'+({SELECTTEXT:'selectText',DELETETEXT:'deleteText'}[name] || name.toLowerCase())};
    return {[english?'symbol':'character']:symbolMap[name] ?? code};
}
function scratchSkin(mode,theme) {
    const rows=layouts[mode].rows, skin=structuredClone(classicBase[theme]);
    const dark=theme==='dark' && field('darkModeHandling').value!=='unified';
    const suffix=dark?'D':'';
    const color=id=>field(id+suffix).value;
    skin.keyboardHeight=controlNumber('heightInput')*(field('heightMode').value==='single'?rows.length:1);
    skin.keyboardBackground.normalColor=skin.toolbarBackground.normalColor=color('kbBgHex');
    const toolIds=initialSlots.map((name,i)=>{
        const id='baseTool'+i, [,text,action]=presets[name];
        skin[id]={foregroundStyle:id+'Label',size:{width:'1/'+initialSlots.length}};
        if(action) skin[id].action=action;
        skin[id+'Label']={buttonStyleType:'text',text,fontSize:16,normalColor:color('defKeyHex')};
        return {Cell:id};
    });
    skin.toolbarLayout=[{HStack:{subviews:toolIds}}];
    applyToolbar(skin,theme);
    skin.keyboardLayout=rows.map((row,r)=>{
        const total=row.keys.reduce((n,k)=>n+Math.max(0,Number(k.width)||0),0);
        return {HStack:{subviews:row.keys.map((key,k)=>{
            const id='classicKey'+r+'_'+k, code=String(key.outCode || key.code || ''), name=code.toUpperCase();
            const label=String(key.code || code);
            const ink=name==='ENTER'?color('enterTextHex'):key.color===field('defKeyHex').value?color('defKeyHex'):key.color;
            const half=controlNumber('keyGap')/2;
            const action=scratchAction(code,mode.endsWith('En'));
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
                for(const theme of ['light','dark']) zip.file(theme+'/'+paths[direction]+'.yaml',JSON.stringify(scratchSkin(mode,theme)));
            }
            config[type]={phone:paths,pad:{...paths,floating:paths.portrait}};
        }
        zip.file('config.yaml',JSON.stringify(config));
        zip.file('classic-project.json',JSON.stringify({layouts,settings:Object.fromEntries(scratchSettings().map(el=>[el.id,el.value])),tools:[...toolbarChanges],added:addedTools,swipes:swipeData,hints:hintSymbolsData}));
        const url=URL.createObjectURL(await zip.generateAsync({type:'blob',compression:'DEFLATE'}));
        const a=document.createElement('a');a.href=url;a.download='大易自訂鍵盤.cskin';document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch(error){alert('匯出失敗：'+error.message);}
}
