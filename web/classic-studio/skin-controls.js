// 元書讀取 config.yaml 指向的鍵盤檔。Jsonnet 是皮膚作者使用的來源。
const phoneLayouts = new Map();

const appearanceChanges = new Set();
const controls = ['keyGap', 'keyRadius', 'borderWidth', 'borderColor', 'globalFontSize'];
const presets = {
    blank: ['空位', '', null],
    translate: ['中譯英', '譯', {rimeOption: 'zh_to_en'}],
    script: ['簡繁', '简', {rimeOption: 'simplification'}],
    english: ['中英', '英', {rimeOption: 'ascii_mode'}],
    phrase: ['常用語', '語', {shortcutCommand: '#showPhraseView'}],
    emoji: ['表情', '☺', {keyboardType: 'emoji'}],
    symbols: ['符號', '#', {keyboardType: 'symbolic'}],
    hide: ['收起鍵盤', '⌄', 'dismissKeyboard']
};
const initialSlots = ['panel', 'blank', 'blank', 'blank', 'blank', 'english', 'script', 'symbols', 'emoji', 'hide'];
presets.panel = ['面板', '◐', {floatKeyboardType: 'panel'}];

function controlNumber(id) {
    return Math.max(0, Number(document.getElementById(id).value) || 0);
}
function applyG() {
    const size = controlNumber('globalFontSize');
    if (!size) return;
    for (const layout of Object.values(layouts))
        for (const row of layout.rows)
            for (const key of row.keys) key.fontSize = size;
    renderEditor();
    renderPreview();
}
document.addEventListener('input', event => {
    if (controls.includes(event.target.id)) appearanceChanges.add(event.target.id);
});
function nativeCells(layout) {
    return (layout || []).flatMap(item => item.Cell ? [item.Cell] : nativeCells((item.HStack || item.VStack || item.ZStack)?.subviews));
}
function styleNames(value) {
    return (Array.isArray(value) ? value : [value]).map(ref => typeof ref === 'string' ? ref : ref?.styleName).flat().filter(Boolean);
}
function mainStyles(value) {
    return styleNames(value).filter(name => !/(?:Up|Down|Swipe|Hint).*Style/i.test(name) || /Uppercased/i.test(name));
}
function displayedSkin() {
    if(scratchProject) return null;
    const theme = document.getElementById('previewTheme').value;
    return [...phoneLayouts.values()].find(item => item.mode === currentMode && item.theme === theme)?.skin;
}
function toolbarLabel(skin, id) {
    const action=skin[id]?.action;
    if(action?.rimeOption==='simplification' || ['#简繁切换','#簡繁切換'].includes(action?.shortcutCommand || action?.shortcut)) return '简';
    const style = skin?.[styleNames(skin[id]?.foregroundStyle)[0]];
    return style?.text ?? (style ? displayGlyph(style) : '');
}
async function readPhoneLayouts(zip) {
    phoneLayouts.clear();
    appliedTools=emptyToolbars();
    draftTools=emptyToolbars();
    appearanceChanges.clear();
    const names = Object.keys(zip.files).filter(p => !p.includes('__MACOSX'));
    const configPath = names.find(p => /(^|\/)config\.yaml$/.test(p));
    skinInfo={name:'大易自訂鍵盤',author:''};
    if (!configPath) return;
    const config = jsyaml.load(await zip.file(configPath).async('string'));
    skinInfo={name:String(config.name || skinInfo.name),author:String(config.author || '')};
    const root = configPath.slice(0,-'config.yaml'.length);
    for (const theme of ['light','dark']) {
        for (const [type,suffix] of [['pinyin','Pinyin'],['alphabetic','En']]) {
            for (const orientation of ['portrait','landscape']) {
                const name = (config[type]?.phone || config[type]?.iPhone)?.[orientation];
                const path = root+theme+'/'+name+'.yaml';
                if (!zip.file(path)) continue;
                const skin = jsyaml.load(await zip.file(path).async('string'));
                const mode = orientation+suffix;
                phoneLayouts.set(path,{skin,mode,theme});
                if (theme !== 'light') continue;
                for (const row of layouts[mode].rows) for (const key of row.keys) {
                    const button = skin[getCellName(key)];
                    const style = skin[mainStyles(button?.foregroundStyle)[0]];
                    if (style?.fontSize) key.fontSize = style.fontSize;
                }
            }
        }
    }
    const sample = displayedSkin() || [...phoneLayouts.values()][0]?.skin;
    const first = sample?.[nativeCells(sample?.keyboardLayout)[0]];
    const bg = sample?.[styleNames(first?.backgroundStyle)[0]];
    const fg = sample?.[mainStyles(first?.foregroundStyle)[0]];
    const values = [2*(bg?.insets?.left ?? 2.5), bg?.cornerRadius ?? 8, bg?.borderSize ?? 0,
        bg?.normalBorderColor?.slice(0,7) || '#808080', fg?.fontSize ?? 18];
    controls.forEach((id,i) => document.getElementById(id).value = values[i]);
}
// The phone loads the resolved YAML, while the classic editor reads Jsonnet rows.
function writeEditorRows(skin,mode,theme) {
    const rows=layouts[mode].rows;
    if(!rows.length) return;
    const language=toolbarLanguage(mode);
    const generated=scratchSkin(mode,theme,language);
    const used=new Set();
    const importedButtons=new Map();
    skin.keyboardLayout=rows.map((row,r)=>({HStack:{subviews:row.keys.map((key,k)=>{
        const base=getCellName(key), fallback='classicKey'+r+'_'+k;
        let id=base;
        if(!skin[base] || used.has(base)) id='dayiEditorRow'+r+'Key'+k;
        used.add(base);
        if(!importedButtons.has(base)) importedButtons.set(base,skin[base]);
        const imported=importedButtons.get(base);
        const button=structuredClone(imported || generated[fallback]);
        if(!imported){
            for(const name of Object.keys(generated).filter(name=>name.startsWith(fallback) && !/^\d/.test(name.slice(fallback.length)))){
                if(name!==fallback) skin[name]=generated[name];
            }
        }
        if(key.outCode?.toUpperCase()==='NEXTKEYBOARD' && key.code==='sf:globe'){
            const ref=id+'StudioGlobe';
            skin[ref]={...styleFor(skin,button.foregroundStyle),buttonStyleType:'systemImage',systemImageName:'globe'};
            delete skin[ref].text;
            delete skin[ref].uppercaseText;
            button.foregroundStyle=ref;
            button.uppercasedStateForegroundStyle=ref;
            button.capsLockedStateForegroundStyle=ref;
        }
        button.size=generated[fallback].size;
        delete button.bounds;
        const code=String(key.outCode || key.code || '');
        const raw=symbolMap[code.toUpperCase()] ?? code;
        const isRoot=/^[a-z0-9;,./]$/i.test(raw) && !code.toLowerCase().endsWith('direct');
        if(code.toUpperCase()==='PERIODDIRECT'){
            button.action={symbol:'.'};
            for(const state of ['uppercasedStateAction','capsLockedStateAction']){
                if(button[state]) button[state]={symbol:'.'};
            }
        }
        if(isRoot){
            const action=language==='Pinyin'?'character':'symbol';
            button.action={[action]:raw.toLowerCase()};
            for(const state of ['uppercasedStateAction','capsLockedStateAction']){
                const value=button[state]?.symbol ?? button[state]?.character;
                if(typeof value==='string') button[state]={[action]:value};
            }
            const label=String(key.code || raw);
            for(const name of mainStyles(button.foregroundStyle)){
                if(skin[name]?.buttonStyleType==='text' && !label.startsWith('sf:')) skin[name].text=symbolMap[label.toUpperCase()] ?? label;
            }
        }
        skin[id]=button;
        return {Cell:id};
    })}}));
}
function repairPhoneStyles(skin,mode,theme){
    const chinese=toolbarLanguage(mode)==='Pinyin';
    for(const id of nativeCells(skin.keyboardLayout)){
        const key=skin[id];
        if(!key) continue;
        if(chinese && key.action==='space'){
            for(const name of styleNames(key.foregroundStyle)){
                if(skin[name]?.text==='English' && !/easyen/i.test(name)) skin[name].text='大易輸入法';
            }
        }
        if(key.action!=='enter') continue;
        for(const name of styleNames(key.notification)){
            const state=skin[name];
            if(!state || !['returnKeyType','preeditChanged'].includes(state.notificationType)) continue;
            state.backgroundStyle ||= key.backgroundStyle;
            const base=skin[styleNames(key.backgroundStyle)[0]];
            for(const ref of styleNames(state.backgroundStyle)){
                const bg=skin[ref];
                if(!bg || !base) continue;
                for(const prop of ['borderSize','normalBorderColor','highlightBorderColor','cornerRadius','insets']){
                    if(base[prop]!==undefined) bg[prop]=base[prop];
                }
            }
        }
    }
    for(const id of nativeCells(skin.toolbarLayout)){
        const key=skin[id];
        if(!key) continue;
        if(id==='toolbarChEnButton' && key.action?.keyboardType){
            key.action.keyboardType=chinese?'alphabetic':'pinyin';
            for(const ref of styleNames(key.foregroundStyle)) if(skin[ref]?.buttonStyleType==='text') skin[ref].text=chinese?'英':'中';
        }
        if(theme!=='dark') continue;
        for(const ref of styleNames(key.foregroundStyle)){
            const fg=skin[ref];
            if(!fg || fg.buttonStyleType!=='systemImage') continue;
            for(const prop of ['normalColor','highlightColor']){
                const match=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(fg[prop]);
                if(match && Math.max(...match.slice(1).map(hex=>parseInt(hex,16)))<115) fg[prop]='#F2F2F7';
            }
        }
    }
}
function patchSkin(skin,mode,theme) {
    const orphaned=new Map();
    const type=toolbarLanguage(mode)==='Pinyin'?'pinyin':'alphabetic';
    for(const id of nativeCells(skin.keyboardLayout)){
        const button=skin[id];
        const symbol=button?.action?.character ?? button?.action?.symbol;
        const key=symbol===';'?'semicolon':symbol==='/'?'slash':null;
        if(!key) continue;
        const menu=hintSymbolsData[type]?.[key];
        if(!step3Loaded && !menu?.cleared && !menu?.list?.length) continue;
        for(const name of popupDefinitions(skin,[button.hintSymbolsStyle,button.hintSymbolsGridStyle])){
            orphaned.set(name,JSON.stringify(menu?.list || []));
        }
    }
    writeEditorRows(skin,mode,theme);
    const discarded=discardUnreferencedPopupDefinitions(skin,new Set(orphaned.keys()));
    for(const item of discarded) rememberRemovedHint(item,orphaned.get(item.name));
    const sizes = new Map();
    for (const row of layouts[mode].rows) for (const key of row.keys)
        if (key.fontEdited && key.fontSize > 0) sizes.set(getCellName(key),key.fontSize);
    for (const id of nativeCells(skin.keyboardLayout)) {
        const button = skin[id];
        if (!button) continue;
        for (const name of styleNames(button.backgroundStyle)) {
            const bg = skin[name];
            if (!bg || bg.buttonStyleType !== 'geometry') continue;
            const half = controlNumber('keyGap')/2;
            if (appearanceChanges.has('keyGap')) bg.insets = {left:half,right:half,top:half,bottom:half};
            if (appearanceChanges.has('keyRadius')) bg.cornerRadius = controlNumber('keyRadius');
            if (appearanceChanges.has('borderWidth') || appearanceChanges.has('borderColor')) {
                bg.borderSize = controlNumber('borderWidth');
                bg.normalBorderColor = bg.highlightBorderColor = document.getElementById('borderColor').value;
            }
        }
        const size = sizes.get(id) || (appearanceChanges.has('globalFontSize') && controlNumber('globalFontSize'));
        if (size) for (const prop of ['foregroundStyle','uppercasedStateForegroundStyle','capsLockedStateForegroundStyle'])
            for (const name of mainStyles(button[prop])) if (skin[name]) skin[name].fontSize = size;
    }
    applyToolbar(skin,theme,toolbarLanguage(mode));
    repairPhoneStyles(skin,mode,theme);

}
async function writePhoneLayouts(zip) {
    if (!phoneLayouts.size && (appearanceChanges.size || Object.values(appliedTools).some(items=>items!==null)))
        throw new Error('找不到 config.yaml 指定的 iPhone 鍵盤 YAML，無法套用外觀與工具列。');
    for (const [path,{skin,mode,theme}] of phoneLayouts) {
        const output = JSON.parse(JSON.stringify(skin));
        patchSkin(output,mode,theme);
        zip.file(path,JSON.stringify(output,null,2));
        zip.remove(path.replace(/([^/]+)\.yaml$/,'.$1.keyboard'));
    }
}
