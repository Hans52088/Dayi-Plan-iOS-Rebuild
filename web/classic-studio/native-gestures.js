const removedHintText=new Set();
function rememberRemovedHint(item,keep){
    const remember=value=>{
        if(!keep?.includes(JSON.stringify(value).slice(1,-1))) removedHintText.add(value);
    };
    const collect=value=>{
        if(typeof value==='string'){
            if(value.trim().length>=2 && !value.startsWith('#')) remember(value);
        }else if(value && typeof value==='object') Object.values(value).forEach(collect);
    };
    for(const [kind,value] of Object.entries(item.action || {})){
        if(['symbol','character','snippet','phrase','sendKeys','text','insertText','combine'].includes(kind)) collect(value);
    }
    if(item.label?.text?.trim().length>=4) remember(item.label.text);
}
function popupDefinitions(skin,value,found=new Set()){
    if(typeof value==='string' && Object.hasOwn(skin,value) && !found.has(value)){
        found.add(value);
        popupDefinitions(skin,skin[value],found);
    }else if(value && typeof value==='object'){
        Object.values(value).forEach(child=>popupDefinitions(skin,child,found));
    }
    return found;
}
function detachPopup(skin,button,detached,remember){
    for(const property of ['hintSymbolsStyle','hintSymbolsGridStyle']){
        if(!button[property]) continue;
        for(const name of popupDefinitions(skin,button[property])){
            detached.add(name);
            const item=skin[name];
            if(remember) rememberRemovedHint({action:item?.action,label:styleFor(skin,item?.foregroundStyle)});
        }
        button[property]=null;
    }
}
function discardUnreferencedPopupDefinitions(skin,detached){
    const retained=new Set();
    for(const [name,value] of Object.entries(skin)){
        if(!detached.has(name)) popupDefinitions(skin,value,retained);
    }
    const discard=[...detached].filter(name=>!retained.has(name));
    const items=discard.map(name=>({name,action:skin[name]?.action,label:styleFor(skin,skin[name]?.foregroundStyle)}));
    for(const name of discard) delete skin[name];
    return items;
}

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
    const legends=[];
    const detached=new Set();
    const resolved=new Set(rows.flat());
    const measure=document.createElement('canvas').getContext('2d');
    measure.font='100px -apple-system, sans-serif';
    const aliases={',':'comma','.':'period','/':'slash',';':'semicolon','~':'tildedirect'};
    rows.forEach((row,r)=>row.forEach((id,k)=>{
        const button=skin[id];
        if(!button) return;
        const edit=layouts[mode]?.rows[r]?.keys[k];
        const code=String(edit?.outCode || edit?.code || button.action?.character || button.action?.symbol || id.replace(/Button$/,'')).toLowerCase();
        // Rime reserves A-H for choosing candidates. A shifted keycap on the
        // Chinese touch keyboard must still submit the underlying Dayi root.
        if(type==='pinyin' && /^[a-z]$/i.test(button.action?.character || '')){
            const root=button.action.character.toLowerCase();
            button.action={character:root};
            const normalize=(state,field)=>{
                const action=state?.[field];
                const letter=action?.character ?? action?.symbol;
                if(typeof letter==='string' && letter.toLowerCase()===root)
                    state[field]={character:root};
            };
            for(const state of [button,button.uppercased,button.capsLocked]){
                normalize(state,'action');
                normalize(state,'preeditStateAction');
            }
            normalize(button,'uppercasedStateAction');
            normalize(button,'capsLockedStateAction');
        }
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
                const style=skin[ref];
                const width=(mode.startsWith('landscape')?568:320)*rowWidth(button);
                const inset=styleFor(skin,button.backgroundStyle).insets || {};
                const padding=Math.max(inset.left || 0,inset.right || 0)+2;
                const em=label.text?measure.measureText(label.text).width/100:1;
                if(Array.from(label.text || '').length>1) style.center={x:.5,y:direction==='down'?.78:.22};
                legends.push({style,width,padding,em});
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
        const punctuation=['semicolon','slash'].includes(keys[0]) ? keys[0] : null;
        if(hints && !hints.cleared && !hints.list?.length) hints=undefined;
        if(punctuation && !hints && step3Loaded) hints={list:[]};
        if(hints && button.action!=='space'){
            const previous=skin[button.hintSymbolsStyle] || {};
            const pending=new Set(removedHintText);
            detachPopup(skin,button,detached,Boolean(punctuation));
            if(punctuation){
                const symbol=punctuation==='semicolon'?';':'/';
                for(const [name,oldButton] of Object.entries(skin)){
                    if(resolved.has(name)) continue;
                    if(name===punctuation+'Button' || oldButton?.action?.character===symbol || oldButton?.action?.symbol===symbol){
                        detachPopup(skin,oldButton,detached,true);
                    }
                }
            }
            if(hints.list?.length){
                // Text deliberately kept in the edited menu is not a removed value.
                const keep=JSON.stringify(hints.list);
                for(const text of removedHintText){
                    if(!pending.has(text) && keep.includes(JSON.stringify(text).slice(1,-1))) removedHintText.delete(text);
                }
                popupItems(skin,id,button,hints.list,{...previous,size:hints.size || previous.size || {width:44,height:48},
                    selectedIndex:Math.min(hints.selectedIndex ?? 0,hints.list.length-1)},ink);
            }
        }
        const useDefault=!hints && type==='pinyin' && ['comma','period'].includes(keys[0]);
        if(useDefault){
            const first=keys[0]==='comma'?0:5;
            const labels=['時間','日期','中文','民國','日本','英文','農曆','組合','時區','節氣'];
            hints={list:labels.slice(first,first+5).map((text,i)=>({
                label:{text},action:{sendKeys:'``/'+String(first+i+1).padStart(2,'0')}
            }))};
        }
        if(button.action==='space'){
            const label=id+'StudioSpace';
            const englishLabel=id+'StudioEasyEnglish';
            const previous=styleFor(skin,button.foregroundStyle);
            skin[label]={buttonStyleType:'text',text:type==='pinyin'?'大易輸入法':'English',
                fontSize:14,center:{x:.5,y:.5},normalColor:previous.normalColor || ink,
                highlightColor:previous.highlightColor || ink};
            skin[englishLabel]={...skin[label],text:'Easy English'};
            // A Dayi schema need not define is_easy_en. Always give the idle key a visible label.
            button.foregroundStyle=marks.length ? [label,...marks] : label;
            const schemas=['dayi_rebuild_basic','dayi_rebuild_continuous','dayi_rebuild_prediction','easy_en'];
            const notifications=styleNames(button.notification).filter(ref=>{
                const state=skin[ref];
                if(state?.notificationType!=='rime') return true;
                if(state.rimeNotificationType==='optionChanged') return state.rimeOptionName!=='is_easy_en';
                return state.rimeNotificationType!=='schemaChanged' || !schemas.includes(state.rimeSchemaID);
            });
            for(const schema of schemas){
                const ref=id+'Schema_'+schema;
                const text=schema==='easy_en'?englishLabel:label;
                // 元書 renders the matched notification's foreground AND background.
                skin[ref]={notificationType:'rime',rimeNotificationType:'schemaChanged',rimeSchemaID:schema,
                    backgroundStyle:button.backgroundStyle,foregroundStyle:marks.length ? [text,...marks] : text};
                notifications.push(ref);
            }
            button.notification=notifications;
            // Let 元書 enumerate and activate the schemas deployed on this device.
            const popup=id+'StudioScheme';
            skin[popup+'Background']={buttonStyleType:'geometry',cornerRadius:6,normalColor:theme==='dark'?'#353539':'#E6E6EB'};
            skin[popup+'Selected']={buttonStyleType:'geometry',cornerRadius:6,normalColor:'#1261B5'};
            popupItems(skin,id,button,[{label:{text:'切換方案'},action:{shortcut:'#方案切换'},normalColor:ink,highlightColor:'#FFFFFF'}],
                {size:{width:80,height:40},selectedIndex:0,backgroundStyle:popup+'Background',selectedBackgroundStyle:popup+'Selected'},ink);
            delete button.hintSymbolsGridStyle;
            delete button.repeatAction;
        }else if(useDefault){
            const previous=skin[button.hintSymbolsStyle] || {};
            popupItems(skin,id,button,hints.list,{...previous,size:hints.size || previous.size || {width:44,height:48},
                selectedIndex:hints.selectedIndex ?? 0},ink);
        }
    }));
    // Older Studio exports could leave standalone popup items after replacing a key.
    // Treat the generated menu, items, and labels as a group when checking references.
    for(const name of Object.keys(skin)){
        if(/^classicKey\d+_\d+(?:Hold|Hint\d+(?:Label)?|StudioHold(?:Item\d+(?:Label)?)?)$/.test(name)){
            detached.add(name);
        }
    }
    discardUnreferencedPopupDefinitions(skin,detached);
    for(const {style,width,padding,em} of legends){
        style.fontSize=Math.min(style.fontSize, Math.max(1,width-2*padding)/Math.max(.01,em));
        const margin=Math.min(.5,(padding+em*style.fontSize/2)/width);
        style.center.x=Math.max(margin,Math.min(1-margin,style.center.x));
    }
    for(const id of nativeCells(skin.toolbarLayout)){
        const button=skin[id],action=button?.action;
        if(action?.rimeOption!=='simplification' && !['#简繁切换','#簡繁切換'].includes(action?.shortcutCommand || action?.shortcut)) continue;
        button.action={rimeOption:'simplification'};
        const original=styleFor(skin,button.foregroundStyle);
        const state=value=>{
            const ref=id+(value?'ToTrad':'ToSimp');
            skin[ref]={buttonStyleType:'text',text:value?'繁':'简',fontSize:original.fontSize || 16,normalColor:theme==='dark'?ink:original.normalColor || ink};
            return {conditionKey:'rime$simplification',conditionValue:value,styleName:ref};
        };
        button.foregroundStyle=[state(false),state(true)];
        const name=id+'SimplificationChanged';
        skin[name]={notificationType:'rime',rimeNotificationType:'optionChanged',rimeOptionName:'simplification',
            rimeOptionValue:true,foregroundStyle:id+'ToTrad'};
        button.notification=[...new Set([...styleNames(button.notification),name])];
    }
}

// The phone export and the preview resolve the same editor colors.
function keyboardPalette(theme){
    const names=['board','text','normal','system','enter','enterText'];
    const fields=['kbBgHex','defKeyHex','keyBgHex','sysKeyHex','enterBgHex','enterTextHex'];
    const defaults=['#1C1C1E','#FFFFFF','#4A4A4C','#2C2C2E','#0A60FE','#FFFFFF'];
    const mode=document.getElementById('darkModeHandling').value;
    const palette={dayText:document.getElementById('defKeyHex').value.toUpperCase()};
    names.forEach((name,i)=>{
        const night=theme==='dark';
        palette[name]=night && mode==='system'?defaults[i]:
            document.getElementById(fields[i]+(night && mode==='custom'?'D':'')).value;
    });
    return palette;
}
function keyPaint(key,palette){
    const code=String(key.outCode || key.code || '').toUpperCase();
    if(['ENTER','RETURN','↵'].includes(code)) return {background:palette.enter,text:palette.enterText};
    const ink=(key.color || '').toUpperCase();
    return {background:systemKeys.includes(code)?palette.system:palette.normal,
        text:ink && ink!==palette.dayText && ink!=='#000000'?ink:palette.text};
}
function toolbarInk(background){
    const rgb=background.slice(1).match(/../g).slice(0,3).map(hex=>{
        const n=parseInt(hex,16)/255;
        return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;
    });
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#000000':'#FFFFFF';
}
function applyKeyboardPalette(skin,mode,theme){
    const palette=keyboardPalette(theme);
    for(const id of ['keyboardStyle','toolbarStyle']){
        const area=skin[id] ||= {};
        const ref=id+'StudioBoard';
        skin[ref]={...styleFor(skin,area.backgroundStyle),buttonStyleType:'geometry',normalColor:palette.board};
        area.backgroundStyle=ref;
    }
    function paintButton(id,colors){
        const button=skin[id];
        if(!button) return;
        function replace(ref,kind){
            if(Array.isArray(ref)) return ref.map(item=>replace(item,kind));
            if(ref && typeof ref==='object') return {...ref,styleName:replace(ref.styleName,kind)};
            if(!skin[ref] || /Studio(up|down)$|(?:Swipe|Up|Down).*Style$/i.test(String(ref).replace(/Uppercased/ig,''))) return ref;
            const prefix=id+'StudioPaint';
            const name=ref.startsWith(prefix)?ref:prefix+ref;
            skin[name]={...skin[ref],normalColor:colors[kind]};
            if(kind==='text' && colors.toolbar) skin[name].highlightColor=colors.text;
            return name;
        }
        function recolor(state){
            for(const key of Object.keys(state)){
                if(/foregroundStyle$/i.test(key)) state[key]=replace(state[key],'text');
                if(!colors.toolbar && /backgroundStyle$/i.test(key)) state[key]=replace(state[key],'background');
            }
        }
        recolor(button);
        for(const name of styleNames(button.notification)) if(skin[name]) recolor(skin[name]);
    }
    demoRows(skin.keyboardLayout).forEach((row,r)=>row.forEach((id,k)=>{
        const button=skin[id];
        if(!button) return;
        const key=layouts[mode]?.rows[r]?.keys[k] || {code:typeof button.action==='string'?button.action:id.replace(/Button$/,'')};
        paintButton(id,keyPaint(key,palette));
    }));
    for(const id of nativeCells(skin.toolbarLayout)){
        paintButton(id,{toolbar:true,text:toolbarInk(palette.board)});
    }
}
