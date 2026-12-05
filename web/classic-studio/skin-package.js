let skinInfo={name:'大易自訂鍵盤',author:''};
function editSkinInfo(){
    document.getElementById('infoName').value=skinInfo.name;
    document.getElementById('infoAuthor').value=skinInfo.author;
    document.getElementById('infoDialog').showModal();
}
document.getElementById('infoForm').onsubmit=event=>{
    event.preventDefault();
    const name=document.getElementById('infoName').value.trim();
    if(!validFolder(name)){alert('皮膚名稱不可空白、使用路徑分隔符號或保留字元。');return;}
    if(!name){document.getElementById('infoName').focus();return;}
    skinInfo={name,author:document.getElementById('infoAuthor').value.trim()};
    document.getElementById('infoDialog').close();
};
const appUrl='hamster3://com.ihsiao.apps.hamster3/';
const shortcut=value=>({shortcut:value});
const commonTools=[
    ['blank','空白佔位','⬚',null],['panel','設定面板','◐',{floatKeyboardType:'panel'},'swirl.circle.righthalf.filled'],
    ['hide','收折鍵盤','⌄','dismissKeyboard','chevron.down.circle'],['english','中英切換','英',{rimeOption:'ascii_mode'}],
    ['script','簡繁切換','简',{rimeOption:'simplification'}],['translate','中譯英','譯',{rimeOption:'zh_to_en'}],
    ['phrase','常用語面板','♡',shortcut('#showPhraseView'),'heart.square'],['clipboard','剪貼簿面板','◇',shortcut('#showPasteboardView'),'tag.square'],
    ['symbols','符號鍵盤','#',{keyboardType:'symbolic'},'number.square'],['emoji','Emoji 鍵盤','☺',{keyboardType:'emojis'},'face.smiling'],
    ['digits','數字鍵盤','123',{keyboardType:'numeric'},'numbers.rectangle']
];
const editingTools=[
    ['select','全選','⌗',shortcut('#selectText'),'viewfinder.circle'],['copy','複製','▣',shortcut('#copy'),'rectangle.on.rectangle.circle'],
    ['cut','剪下','✂',shortcut('#cut'),'scissors.circle'],['paste','貼上','▤',shortcut('#paste'),'bag.circle'],
    ['undo','復原','↶',shortcut('#undo'),'arrow.counterclockwise.circle'],['redo','重做','↷',shortcut('#redo'),'arrow.clockwise.circle'],
    ['left','游標左移','⇤','moveCursorBackward','arrow.left.to.line.circle'],['right','游標右移','⇥','moveCursorForward','arrow.right.to.line.circle'],
    ['leftHand','左手模式','◀',shortcut('#左手模式'),'keyboard.onehanded.left'],['rightHand','右手模式','▶',shortcut('#右手模式'),'keyboard.onehanded.right']
];
const settingsTools=[
    ['performance','效能監控','◴',shortcut('#keyboardPerformance'),'gauge.with.needle'],
    ['deploy','Rime 部署','⟳',{openURL:appUrl+'rime?action=deploy'},'arrow.triangle.2.circlepath'],
    ['scripts','腳本面板','⌘',shortcut('#toggleScriptView'),'command.square'],
    ['files','文件管理','▱',{openURL:appUrl+'finder'},'folder.circle'],
    ['skins','皮膚設定','✎',{openURL:appUrl+'keyboardSkins'},'pencil.tip.crop.circle'],
    ['tune','皮膚微調','✐',{openURL:appUrl+'finder?action=openAppFile&fileURL={skinFile}'},'square.and.pencil']
];
const iconGlyphs=new Map();
for(const [group,tools] of [['常用功能',commonTools],['編輯功能',editingTools],['其他設定',settingsTools]]){
    const box=document.createElement('fieldset'),legend=document.createElement('legend');
    legend.textContent=group;box.append(legend);
    box.style.cssText='display:flex;flex-wrap:wrap;gap:5px;border:1px solid var(--border);padding:8px';
    for(const [id,title,glyph,action,icon] of tools){
        if(id!=='blank') presets[id]=[title,glyph,action,icon];
        const select=document.getElementById('toolIcon');
        if(icon){
            iconGlyphs.set(icon,glyph);
            if(![...select.options].some(o=>o.value===icon)) select.add(new Option(title+' '+glyph,icon));
        }
        const button=document.createElement('button');button.type='button';button.className='btn btn-ghost btn-sm';
        button.textContent=glyph+'　'+title;
        button.onclick=()=>{
            if(id==='blank'){
                if(editingSlot===null) addBlank();else changeTools(list=>list[editingSlot]='blank');
                document.getElementById('toolDialog').close();return;
            }
            presetMenu.value=id;fillTool(presets[id]);
        };
        box.append(button);
    }
    document.getElementById('toolPalette').append(box);
}
function styleFor(skin,refs){return skin[styleNames(refs)[0]] || {};}
function displayGlyph(style){
    const icon=style.systemImageName;
    if(icon) return iconGlyphs.get(icon) || iconGlyphs.get(icon.replace(/\.fill$/,'')) || ({globe:'🌐',shift:'⇧','delete.left':'⌫',return:'↵'})[icon] || (typeof sfSymbolEmojiMap==='object' && sfSymbolEmojiMap[icon]) || '◇';
    return style.text==='$returnKeyType'?'換行':String(style.text ?? '');
}
function rowWidth(cell){
    const w=cell.size?.width;
    if(typeof w==='string' && w.includes('/')){const [a,b]=w.split('/').map(Number);return a/b || 0.1;}
    return Number(w?.percentage ?? w) || 0.1;
}
function demoRows(layout){
    const rows=[];
    for(const item of layout || []){
        if(item.HStack) rows.push(nativeCells([item]));
        else if(item.VStack) rows.push(...demoRows(item.VStack.subviews));
    }
    return rows.filter(row=>row.length);
}
const demoMargin=20;
const demoKeyboardTop=134;
function drawDemoHalf(ctx,skin,dark){
    const boardWidth=ctx.canvas.width-2*demoMargin;
    const boardHeight=ctx.canvas.height-demoMargin-demoKeyboardTop;
    const ink=dark?'#fff':'#17202b',board=dark?'#202126':'#d5d7dc';
    ctx.save();ctx.translate(demoMargin,demoKeyboardTop);
    ctx.beginPath();ctx.rect(dark?boardWidth/2:0,0,boardWidth/2,boardHeight);ctx.clip();
    ctx.fillStyle=board;ctx.fillRect(0,0,boardWidth,boardHeight);
    function paint(color,fallback){return typeof color==='string' && CSS.supports('color',color)?color:fallback;}
    ctx.fillStyle=paint(styleFor(skin,skin.keyboardStyle?.backgroundStyle).normalColor,board);ctx.fillRect(0,0,boardWidth,boardHeight);
    const tools=nativeCells(skin.toolbarLayout), toolbarH=tools.length?68:0;
    ctx.textAlign='center';ctx.textBaseline='middle';
    tools.forEach((id,i)=>{
        const s=styleFor(skin,skin[id]?.foregroundStyle);ctx.fillStyle=paint(s.normalColor,ink);ctx.font='30px sans-serif';
        ctx.fillText(displayGlyph(s),(i+.5)*boardWidth/tools.length,toolbarH/2,(boardWidth-16)/tools.length);
    });
    const rows=demoRows(skin.keyboardLayout),height=(boardHeight-toolbarH)/Math.max(1,rows.length);
    rows.forEach((row,r)=>{
        let x=0;const y=toolbarH+r*height,total=row.reduce((sum,id)=>sum+rowWidth(skin[id] || {}),0);
        for(const id of row){
            const cell=skin[id] || {},width=boardWidth*rowWidth(cell)/total,bg=styleFor(skin,cell.backgroundStyle);
            const gap=Math.min(width/5,height/5,Math.max(1,(bg.insets?.left ?? 2)*2));
            ctx.beginPath();ctx.roundRect(x+gap,y+gap,width-2*gap,height-2*gap,Math.min(width/4,height/4,(bg.cornerRadius ?? 6)*2));
            ctx.fillStyle=paint(bg.normalColor,dark?'#414246':'#fafafa');ctx.fill();
            if(bg.borderSize){ctx.lineWidth=bg.borderSize*2;ctx.strokeStyle=paint(bg.normalBorderColor,ink);ctx.stroke();}
            // The cover shows the Dayi schema in both themes.
            let foreground=cell.foregroundStyle;
            if(cell.action==='space' && Array.isArray(foreground)){
                foreground=foreground.filter(ref=>!(ref?.conditionKey==='rime$is_easy_en' && ref.conditionValue===true));
            }
            for(const name of styleNames(foreground)){
                const s=skin[name];if(!s) continue;
                ctx.fillStyle=paint(s.normalColor,ink);ctx.font=Math.min(height*.58,(Number(s.fontSize)||18)*2)+'px sans-serif';
                ctx.fillText(displayGlyph(s),x+width*(s.center?.x ?? .5),y+height*(s.center?.y ?? .5),Math.max(1,width-2*gap));
            }
            x+=width;
        }
    });
    ctx.restore();
}
function restoreHomophoneKey(skin){
    const key=skin.numericButton;
    if(key?.action?.keyboardType!=='numeric' || !nativeCells(skin.keyboardLayout).includes('numericButton')) return;
    const notifications=styleNames(key.notification);
    // Keep the skin's own behavior when it already defines the composing state.
    const existing=notifications.map(ref=>skin[ref]).find(state=>
        state?.notificationType==='preeditChanged' && state.preeditIsEmpty===false);
    if(existing){
        const isHomophone=styleNames(existing.foregroundStyle).some(ref=>skin[ref]?.text==='同音');
        if(isHomophone && existing.action?.character==="'") existing.action={sendKeys:"Control+'"};
        return;
    }
    const foreground=mainStyles(key.foregroundStyle).map(ref=>skin[ref])
        .find(style=>style?.buttonStyleType==='text' && style.text==='123');
    if(!foreground) return;
    const label='numericButtonStudioHomophoneLabel';
    const state='numericButtonStudioHomophonePreedit';
    skin[label]={...foreground,text:'同音',fontSize:16};
    delete skin[label].uppercaseText;
    skin[state]={notificationType:'preeditChanged',preeditIsEmpty:false,
        action:{sendKeys:"Control+'"},backgroundStyle:key.backgroundStyle,foregroundStyle:label};
    key.notification=[...notifications,state];
}
async function checkRemovedHints(zip,root,config){
    // Cached keyboards can contain old actions even when their YAML has changed.
    for(const name of Object.keys(zip.files)){
        if(name.startsWith(root) && name.endsWith('.keyboard')) zip.remove(name);
    }
    if(!removedHintText.size) return;
    const files=new Map();
    for(const [name,entry] of Object.entries(zip.files)){
        if(!entry.dir && name.startsWith(root)) files.set(name.slice(root.length),await entry.async('string'));
    }
    const containsRemoved=source=>{
        const decoded=source.replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi,
            (_,wide,narrow)=>String.fromCharCode(parseInt(wide || narrow,16)));
        for(const value of removedHintText){
            if(value.length>=5 && decoded.includes(value)) return true;
            if([JSON.stringify(value),"'"+value.replaceAll("'","''")+"'"].some(text=>decoded.includes(text))) return true;
            if(decoded.split('\n').some(line=>line.trimEnd().endsWith(': '+value))) return true;
        }
        return false;
    };
    for(const [path,source] of files){
        if(!containsRemoved(source)) continue;
        const basename=path.split('/').at(-1);
        const backup=/\.(?:libsonnet|jsonnet).+$/.test(basename) ||
            /^(?:light|dark)\/[^/]+\.yaml$/.test(path) && source.includes('keyboardLayout');
        const stem=basename.replace(/\.yaml$/,'');
        const referenced=JSON.stringify(config).includes(JSON.stringify(stem)) ||
            [...files].some(([other,text])=>other!==path && text.includes(basename));
        if(backup && !referenced){
            zip.remove(root+path);
        }else{
            throw Error('皮膚包的其他設定仍有已刪除的長按文字，已停止匯出。請檢查中文與英文是否都已刪除同一項內容。');
        }
    }
}
function keyboardStems(layout){
    const phone=layout?.phone || layout?.iPhone;
    const pad=layout?.pad || layout?.iPad;
    return [phone?.portrait,phone?.landscape,pad?.portrait,pad?.landscape,pad?.floating]
        .filter(stem=>typeof stem==='string' && stem);
}
async function writeDirectNumericLayouts(zip,root,config){
    const mainStems=new Set([...keyboardStems(config.pinyin),...keyboardStems(config.alphabetic)]);
    const numericStems=new Set(keyboardStems(config.numeric || config.numberPad));
    const layouts={};
    for(const stem of numericStems){
        if(mainStems.has(stem)) continue;
        for(const theme of ['light','dark']){
            const relative=theme+'/'+stem+'.yaml', entry=zip.file(root+relative);
            if(!entry) continue;
            const skin=jsyaml.load(await entry.async('string'));
            if(!skin?.keyboardLayout) continue;
            let isNumeric=false;
            for(const id of nativeCells(skin.keyboardLayout)){
                const button=skin[id];
                const dataSource=id+'StudioDirectSymbols';
                if(button?.type==='numericSymbols' && button.useRimeEngine===true){
                    // The native collection reads its actions from device settings.
                    // Use the Dayi side symbols with explicit direct actions in the skin.
                    const cellStyle=id+'StudioDirectSymbolCell';
                    const foregroundStyle=id+'StudioDirectSymbolText';
                    const ink=theme==='dark'?'#FFFFFF':'#171717';
                    skin[dataSource]=Array.from('@%-+×/:,#?',label=>({label,action:{symbol:label}}));
                    skin[cellStyle]={foregroundStyle};
                    skin[foregroundStyle]={buttonStyleType:'text',fontSize:22,normalColor:ink,highlightColor:ink};
                    Object.assign(button,{type:'symbols',dataSource,cellStyle,maximumRow:4});
                    delete button.useRimeEngine;
                    isNumeric=true;
                }
                if(button?.type==='symbols' && button.dataSource===dataSource && Array.isArray(skin[dataSource])){
                    // These symbols can trigger 元書's automatic return to the primary keyboard.
                    for(const item of skin[dataSource]){
                        const symbol=item?.action?.symbol;
                        if(symbol===':' || symbol===',' || symbol==='#'){
                            item.action={combine:[item.action,{keyboardType:'numeric'}]};
                        }
                    }
                    isNumeric=true;
                }
                const action=button?.action;
                if(typeof action?.character==='string' && /^[0-9]$/.test(action.character)){
                    button.action={symbol:action.character};
                    isNumeric=true;
                }else if(typeof action?.symbol==='string' && /^[0-9]$/.test(action.symbol)){
                    isNumeric=true;
                }
            }
            if(isNumeric){
                zip.file(root+relative,JSON.stringify(skin));
                layouts[relative]=skin;
            }
        }
    }
    return layouts;
}
async function finishSkinPackage(zip){
    const names=Object.keys(zip.files).filter(p=>!p.includes('__MACOSX'));
    const path=names.find(p=>/(^|\/)config\.yaml$/.test(p));
    if(!path) throw Error('皮膚包缺少 config.yaml');
    const root=path.slice(0,-'config.yaml'.length),config=jsyaml.load(await zip.file(path).async('string'));
    Object.assign(config,skinInfo);
    zip.file(path,jsyaml.dump(config,{noRefs:true}));
    const canvas=document.createElement('canvas');canvas.width=996;canvas.height=770;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,996,770);ctx.fillStyle='#17202b';ctx.font='bold 44px sans-serif';
    ctx.save();
    ctx.beginPath();ctx.rect(demoMargin,demoMargin,canvas.width-2*demoMargin,demoKeyboardTop-demoMargin);ctx.clip();
    ctx.fillText(skinInfo.name,demoMargin,65,480);
    ctx.font='27px sans-serif';
    ctx.fillText('作者：'+skinInfo.author,demoMargin,108,480);
    ctx.textAlign='right';
    const right=canvas.width-demoMargin;
    ctx.fillText('FB粉絲專頁：大易輸入法同學會',right,46);
    ctx.fillText('Line社群：iOS大易輸入法同學會',right,81);
    ctx.fillText('鍵盤配置工具開發 by WHY',right,116);
    ctx.restore();
    const settings=names.find(n=>n===root+'jsonnet/Settings.libsonnet');
    const folder=config.name;
    const toolbarOverrides={};
    for(const type of ['pinyin','alphabetic']){
        const device=config[type]?.phone || config[type]?.iPhone || {};
        for(const stem of new Set([device.portrait,device.landscape].filter(Boolean))){
            for(const theme of ['light','dark']){
                const relative=theme+'/'+stem+'.yaml',entry=zip.file(root+relative);
                if(!entry) continue;
                let raw=await entry.async('string');
                if(raw.includes('fileURL={skinFile}')){
                    const target='Skins/'+folder+'/'+(settings ? settings.slice(root.length) : relative);
                    raw=raw.replaceAll('fileURL={skinFile}','fileURL='+encodeURIComponent(target));
                    zip.file(root+relative,raw);
                }
                const skin=jsyaml.load(raw);
                const mode=(stem===device.portrait?'portrait':'landscape')+(type==='pinyin'?'Pinyin':'En');
                applyEditorGestures(skin,type,theme,mode);
                applyKeyboardPalette(skin,mode,theme);
                if(type==='pinyin') restoreHomophoneKey(skin);
                const dark=theme==='dark', ink=dark?'#FFFFFF':'#000000';
                for(const orientation of ['horizontal','vertical']){
                    const area=orientation+'Candidates';
                    if(!skin[area+'Layout']) continue;
                    const bg=area+'StudioBackground';
                    skin[bg]={buttonStyleType:'geometry',normalColor:dark?'#24262D':'#E2E3E7'};
                    skin[area+'Style']={...skin[area+'Style'],backgroundStyle:bg};
                    for(const cell of nativeCells(skin[area+'Layout'])){
                        if(skin[cell]?.type!==area) continue;
                        const ref=skin[cell].candidateStyle ||= cell+'StudioText';
                        Object.assign(skin[ref] ||= {},{textColor:ink,commentColor:ink,indexColor:ink,
                            preferredTextColor:ink,preferredCommentColor:ink,preferredIndexColor:ink,
                            preferredBackgroundColor:dark?'#45464C':'#C9CAD0',highlightBackgroundColor:dark?'#45464C':'#C9CAD0'});
                    }
                }
                zip.file(root+relative,JSON.stringify(skin));
                const overlay={keyboardLayout:skin.keyboardLayout,toolbarLayout:skin.toolbarLayout || []};
                // Include every named dependency of a resolved key, including conditional and popup styles.
                const visit=value=>{
                    if(Array.isArray(value)) value.forEach(visit);
                    else if(value && typeof value==='object') Object.values(value).forEach(visit);
                    else if(typeof value==='string' && Object.hasOwn(skin,value) && !Object.hasOwn(overlay,value)){
                        overlay[value]=skin[value];visit(skin[value]);
                    }
                };
                for(const key of ['keyboardStyle','toolbarStyle','horizontalCandidatesLayout','horizontalCandidatesStyle','verticalCandidatesLayout','verticalCandidatesStyle']){
                    if(skin[key]) {overlay[key]=skin[key];visit(skin[key]);}
                }
                visit(overlay.keyboardLayout);
                visit(overlay.toolbarLayout);
                if(skin.toolbarHeight!==undefined) overlay.toolbarHeight=skin.toolbarHeight;
                for(const id of nativeCells(overlay.toolbarLayout)){
                    if(!skin[id]) continue;
                    overlay[id]=skin[id];
                    for(const ref of [...styleNames(skin[id].foregroundStyle),...styleNames(skin[id].backgroundStyle)]){
                        if(skin[ref]) overlay[ref]=skin[ref];
                    }
                }
                toolbarOverrides[relative]=overlay;
            }
        }
    }
    const numericLayouts=await writeDirectNumericLayouts(zip,root,config);
    const portrait=(config.pinyin?.phone || config.pinyin?.iPhone)?.portrait;
    for(const theme of ['light','dark']){
        const entry=zip.file(root+theme+'/'+portrait+'.yaml') || zip.file(root+'light/'+portrait+'.yaml');
        if(!entry) throw Error('找不到中文豎屏配置，無法產生封面。');
        drawDemoHalf(ctx,jsyaml.load(await entry.async('string')),theme==='dark');
    }
    zip.file(root+'demo.png',await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('無法建立 demo.png')),'image/png')));
    // Old Dayi packages also generate the native config and keyboard files from main.jsonnet.
    const main=zip.file(root+'jsonnet/main.jsonnet');
    if(main){
        const marker='// Dayi classic studio toolbar export';
        const source=(await main.async('string')).split('\n'+marker)[0];
        if(source.includes('std.manifestYamlDoc(config') && source.includes('std.toString(')){
            const overrides=root+'jsonnet/classicToolbar.libsonnet';
            zip.file(overrides,JSON.stringify(toolbarOverrides));
            const build='local tools = import "classicToolbar.libsonnet";\n'+
                '{ [path]: std.toString(std.parseJson(super[path]) + tools[path]) for path in std.objectFields(tools) }';
            let numericBuild='';
            if(Object.keys(numericLayouts).length){
                zip.file(root+'jsonnet/classicNumericLayouts.libsonnet',JSON.stringify(numericLayouts));
                numericBuild='\n+ (local numeric = import "classicNumericLayouts.libsonnet"; '+
                    '{ [path]: std.toString(numeric[path]) for path in std.objectFields(numeric) })';
            }
            zip.file(main.name,source.trimEnd()+'\n'+marker+'\n+ ('+build+')'+numericBuild+
                '\n+ {"config.yaml":'+JSON.stringify(jsyaml.dump(config))+'}\n');
        }
    }
    await checkRemovedHints(zip,root,config);
    if(!validFolder(config.name)) throw Error('請在皮膚資訊填寫可作為目錄的名稱。');
    const packaged=new JSZip();
    for(const [name,entry] of Object.entries(zip.files)){
        if(!entry.dir && name.startsWith(root))
            packaged.file(config.name+'/'+name.slice(root.length),await entry.async('uint8array'));
    }
    return packaged;

}

function validFolder(name){return Boolean(name && name!=='.' && name!=='..' && !/[\\/:*?"<>|\x00-\x1f]/.test(name));}
