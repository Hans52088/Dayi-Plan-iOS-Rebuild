// 元書讀取 config.yaml 指向的鍵盤檔。Jsonnet 是皮膚作者使用的來源。
const phoneLayouts = new Map();
const toolbarChanges = new Map();
const appearanceChanges = new Set();
const controls = ['keyGap', 'keyRadius', 'borderWidth', 'borderColor', 'globalFontSize'];
const presets = {
    blank: ['空位', '', null],
    translate: ['中譯英', '譯', {rimeOption: 'zh_to_en'}],
    script: ['簡繁', '繁簡', {rimeOption: 'simplification'}],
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
    const style = skin?.[styleNames(skin[id]?.foregroundStyle)[0]];
    return style?.text ?? ({'swirl.circle.righthalf.filled':'◐','chevron.down.circle':'⌄','face.smiling':'☺','number.square':'#'}[style?.systemImageName] ?? style?.systemImageName ?? '');
}
function renderToolbar(preview) {
    const skin = displayedSkin();
    const slots = skin ? nativeCells(skin.toolbarLayout) : [...initialSlots];
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;min-height:32px;color:'+ (document.getElementById('previewTheme').value==='dark'?'white':'#262830');
    const editor = document.getElementById('toolbarEditor');
    editor.replaceChildren();
    const nativeCount = slots.length;
    slots.push(...addedTools.map(()=>null));
    slots.forEach((id, index) => {
        const original = index >= nativeCount ? '' : skin ? toolbarLabel(skin,id) : presets[id][1];
        const selection = index >= nativeCount ? addedTools[index-nativeCount] : toolbarChanges.get(index);
        const label = document.createElement('button');
        label.type='button';label.title='編輯第 '+(index+1)+' 格';
        label.onclick=()=>editTool(index);
        label.style.cssText = 'flex:1;min-width:0;text-align:center;color:inherit;border:0;background:none;cursor:pointer';
        label.textContent = selection ? toolDefinition(selection)[1] : original;
        row.append(label);
        const select = document.createElement('select');
        select.ariaLabel = '工具列第 '+(index+1)+' 格';
        select.add(new Option((index+1)+' · 原有（'+(original || '空位')+'）',''));
        for (const [value,[title]] of Object.entries(presets)) select.add(new Option(title,value));
        if (typeof selection==='object' && selection) select.add(new Option(selection[1],'custom'));
        select.add(new Option('自行編輯…','edit'));
        select.value = typeof selection==='object' && selection ? 'custom' : selection || '';
        select.onchange = () => {
            if (['edit','custom'].includes(select.value)) {editTool(index);return;}
            if (index >= nativeCount) addedTools[index-nativeCount] = select.value || 'blank';
            else if (select.value) toolbarChanges.set(index,select.value);
            else toolbarChanges.delete(index);
            renderPreview();
        };
        editor.append(select);
    });
    preview.append(row);
}
async function readPhoneLayouts(zip) {
    phoneLayouts.clear();
    toolbarChanges.clear();
    addedTools.length=0;
    appearanceChanges.clear();
    const names = Object.keys(zip.files).filter(p => !p.includes('__MACOSX'));
    const configPath = names.find(p => /(^|\/)config\.yaml$/.test(p));
    if (!configPath) return;
    const config = jsyaml.load(await zip.file(configPath).async('string'));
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
function patchSkin(skin,mode,theme) {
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
    applyToolbar(skin,theme);

}
async function writePhoneLayouts(zip) {
    if (!phoneLayouts.size && (appearanceChanges.size || toolbarChanges.size))
        throw new Error('找不到 config.yaml 指定的 iPhone 鍵盤 YAML，無法套用外觀與工具列。');
    for (const [path,{skin,mode,theme}] of phoneLayouts) {
        const output = JSON.parse(JSON.stringify(skin));
        patchSkin(output,mode,theme);
        zip.file(path,JSON.stringify(output,null,2));
        zip.remove(path.replace(/([^/]+)\.yaml$/,'.$1.keyboard'));
    }
}
