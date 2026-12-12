(() => {
  'use strict';

  const copy={
    en:{
      place:'Place', word:'Word', clue:'Clue', board:'Your spelling', tray:'Letter tiles', empty:'Empty',
      choose:'Choose the tiles in spelling order.', chooseTile:'Choose', removeTile:'Return tile', slot:'Position',
      undo:'Undo', clear:'Clear', hint:'Hint', study:'Sound guide', check:'Check', next:'Next word', skip:'Skip', exit:'Back',
      again:'Play again', solved:'Word learned', source:'Read more', known:'Learned', studyLabel:'Show tile pronunciations',
      wrong:'Try a different order. Tap a placed tile to return it to the tray.',
      hintAt:(n,letter)=>'Position '+n+' needs '+letter+'.',
      selection:(n,letter)=>'Placed '+letter+' in position '+n+'.', returned:letter=>letter+' returned to the tray.',
      undone:'Last move undone.',cleared:'Tiles cleared.', done:'Correct spelling.', allPlaced:'All tiles placed. Check your spelling.'
    },
    kn:{
      place:'ಸ್ಥಳ',word:'ಪದ',clue:'ಸುಳಿವು',board:'ನಿಮ್ಮ ಉತ್ತರ',tray:'ಅಕ್ಷರಗಳು',empty:'ಖಾಲಿ',
      choose:'ಅಕ್ಷರಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಆರಿಸಿ.',chooseTile:'ಆರಿಸಿ',removeTile:'ಅಕ್ಷರ ಹಿಂದಿರುಗಿಸಿ',slot:'ಸ್ಥಾನ',
      undo:'ನಡೆ ರದ್ದು',clear:'ತೆರವು',hint:'ನೆರವು',study:'ಉಚ್ಚಾರಣೆ',check:'ಪರಿಶೀಲಿಸಿ',next:'ಮುಂದಿನ ಪದ',skip:'ದಾಟಿ',exit:'ಹಿಂದಕ್ಕೆ',
      again:'ಮತ್ತೆ ಆಡಿ',solved:'ಕಲಿತ ಪದ',source:'ಹೆಚ್ಚು ಓದಿ',known:'ಕಲಿತಿದೆ',studyLabel:'ಅಕ್ಷರಗಳ ಉಚ್ಚಾರಣೆ ತೋರಿಸಿ',
      wrong:'ಬೇರೆ ಕ್ರಮದಲ್ಲಿ ಪ್ರಯತ್ನಿಸಿ. ಅಕ್ಷರವನ್ನು ಹಿಂದಿರುಗಿಸಲು ಅದರ ಮೇಲೆ ಒತ್ತಿ.',
      hintAt:(n,letter)=>n+'ನೇ ಸ್ಥಾನಕ್ಕೆ ಬೇಕಾದ ಅಕ್ಷರ '+letter+'.',
      selection:(n,letter)=>n+'ನೇ ಸ್ಥಾನದಲ್ಲಿ '+letter+' ಇದೆ.',returned:letter=>letter+' ಮರಳಿದೆ.',
      undone:'ಹಿಂದಿನ ನಡೆ ರದ್ದಾಗಿದೆ.',cleared:'ಅಕ್ಷರಗಳನ್ನು ಹಿಂದಿರುಗಿಸಲಾಗಿದೆ.',done:'ಪದವನ್ನು ಸರಿಯಾಗಿ ಜೋಡಿಸಿದ್ದೀರಿ.',allPlaced:'ಎಲ್ಲ ಅಕ್ಷರಗಳನ್ನು ಆರಿಸಿದ್ದೀರಿ. ಉತ್ತರ ಪರಿಶೀಲಿಸಿ.'
    }
  };
  const consonants=Object.fromEntries(Array.from('ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳ').map((c,i)=>
    [c,['k','kh','g','gh','ṅ','c','ch','j','jh','ñ','ṭ','ṭh','ḍ','ḍh','ṇ','t','th','d','dh','n','p','ph','b','bh','m','y','r','l','v','ś','ṣ','s','h','ḷ'][i]]));
  const vowels={'ಅ':'a','ಆ':'ā','ಇ':'i','ಈ':'ī','ಉ':'u','ಊ':'ū','ಋ':'ṛ','ಎ':'e','ಏ':'ē','ಐ':'ai','ಒ':'o','ಓ':'ō','ಔ':'au'};
  const signs={'ಾ':'ā','ಿ':'i','ೀ':'ī','ು':'u','ೂ':'ū','ೃ':'ṛ','ೆ':'e','ೇ':'ē','ೈ':'ai','ೊ':'o','ೋ':'ō','ೌ':'au'};
  const nasalGroups=[['ಕಖಗಘಙ','ṅ'],['ಚಛಜಝಞ','ñ'],['ಟಠಡಢಣ','ṇ'],['ತಥದಧನ','n'],['ಪಫಬಭಮ','m']];
  function pronounce(tile,following=''){
    const chars=Array.from(tile.normalize('NFC'));
    let result='';
    for(let i=0;i<chars.length;i++){
      const ch=chars[i];
      if(consonants[ch]){
        result+=consonants[ch];
        if(chars[i+1]==='್')i++;
        else if(signs[chars[i+1]]) result+=signs[chars[++i]];
        else result+='a';
      }else if(ch==='ಂ'){
        const next=chars[i+1]??following[0];
        result+=(next&&nasalGroups.find(([group])=>group.includes(next))?.[1])||'ṃ';
      }else result+=vowels[ch]??({'ಃ':'ḥ','‍':'','‌':''}[ch])??ch;
    }
    return result;
  }
  function el(tag,cls,txt){
    const x=document.createElement(tag);if(cls)x.className=cls;
    if(txt!==undefined)x.textContent=txt;
    return x;
  }
  function control(key,label,cls){
    const b=el('button',cls,label);b.type='button';b.dataset.wg=key;return b;
  }
  function scramble(tiles){
    const ids=tiles.map((_,id)=>id);
    for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
    if(ids.every((id,i)=>tiles[id]===tiles[i])){
      const unlike=ids.findIndex(id=>tiles[id]!==tiles[ids[0]]);
      if(unlike>0)[ids[0],ids[unlike]]=[ids[unlike],ids[0]];
    }
    return ids;
  }

  function mount(container,{words=[],chapters=[],lang='kn',selected=0,initialWordId,solved=[],onSolve,onExit}){
    if(!container||!words.length||!chapters.length)return ()=>{};
    const language=lang==='en'?'en':'kn', t=copy[language];
    const local=v=>typeof v==='string'?v:(v?.[language]??v?.en??'');
    const num=n=>language==='kn'?String(n).replace(/\d/g,d=>'೦೧೨೩೪೫೬೭೮೯'[Number(d)]):String(n);
    const groups=chapters.map((ch,i)=>words.filter(w=>w.chapter===ch.id||w.chapter===i));
    const sequence=groups.flat();
    if(!sequence.length)return ()=>{};
    const learned=new Set(solved);
    let chapter=Number.isInteger(selected)&&groups[selected]?.length?selected:groups.findIndex(g=>g.length);
    let current=sequence.find(w=>w.id===initialWordId)??groups[chapter].find(w=>!learned.has(w.id))??groups[chapter][0];
    chapter=groups.findIndex(g=>g.includes(current));
    const drafts=new Map();
    let sounds=false, closed=false;
    const root=el('section','wg-workshop');
    const body=el('div','wg-body'), live=el('span','wg-sr');
    root.lang=language;root.dataset.site=chapters[chapter].id;
    live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');root.append(body,live);container.append(root);

    function draft(){
      if(!drafts.has(current.id))drafts.set(current.id,{deck:scramble(current.tiles),slots:[],past:[],notice:null,hintPos:-1,revealed:learned.has(current.id)});
      return drafts.get(current.id);
    }
    function nav(){
      const nav=el('div','wg-nav');
      const label=el('label','wg-site'),select=el('select','wg-select');select.dataset.wg='chapter';
      label.append(el('span','wg-sr',t.place));
      groups.forEach((group,i)=>{
        if(!group.length)return;
        const opt=el('option','',local(chapters[i].name)+' · '+num(group.filter(w=>learned.has(w.id)).length)+'/'+num(group.length));
        opt.value=String(i);opt.selected=i===chapter;select.append(opt);
      });
      label.append(select);nav.append(label);
      const tabs=el('div','wg-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',t.word);
      groups[chapter].forEach((w,i)=>{
        const b=control('word-'+i,t.word+' '+num(i+1),'wg-tab');
        b.setAttribute('aria-pressed',String(w===current));
        if(learned.has(w.id)){
          const check=el('span','wg-learned','✓');check.setAttribute('aria-label',t.known);b.append(check);
        }
        tabs.append(b);
      });
      nav.append(tabs);
      return nav;
    }
    function art(){
      const drawing=window.TrailWordArt?.render?.(current.id);
      if(!drawing||typeof drawing.setAttribute!=='function')return null;
      const frame=el('div','wg-art');frame.setAttribute('aria-hidden','true');
      drawing.setAttribute('focusable','false');frame.append(drawing);return frame;
    }
    function clue(){
      const panel=el('div','wg-clue');
      const graphic=art();if(graphic)panel.append(graphic);
      const text=el('div','wg-clue-copy');
      text.append(el('span','wg-eyeline',t.clue),el('p','wg-clue-text',local(current.clue)));panel.append(text);
      return panel;
    }
    function makeTile(idx,pos,inTray,state){
      const unit=current.tiles[idx],key=inTray?'tile-'+idx:'slot-'+pos;
      const sound=sounds?pronounce(unit,current.tiles[idx+1]):'';
      const b=control(key,undefined,inTray?'wg-letter':'wg-letter wg-in-slot');
      b.dataset.unit=String(idx);
      const used=inTray&&state.slots.includes(idx);b.disabled=used;
      const hintUnit=current.tiles[state.hintPos];
      if(state.hintPos!==-1&&((inTray&&!used&&unit===hintUnit)||(!inTray&&pos===state.hintPos)))b.classList.add('wg-guided');
      const label=(inTray?t.chooseTile:t.removeTile)+' '+unit+(sounds?' ('+sound+')':'')+
        (inTray?'':' · '+t.slot+' '+num(pos+1));
      b.setAttribute('aria-label',label);
      const glyph=el('span','wg-glyph',unit);glyph.lang='kn';b.append(glyph);
      if(sounds){const roman=el('small','wg-sound',sound);roman.lang='en';b.append(roman);}
      return b;
    }
    function rowTitle(text){return el('span','wg-row-label',text);}
    function board(state){
      const play=el('div','wg-play');
      const header=el('div','wg-board-heading');
      header.append(rowTitle(t.board),el('span','wg-counter',num(state.slots.length)+' / '+num(current.tiles.length)));
      const answer=el('div','wg-row wg-slots');answer.setAttribute('role','group');answer.setAttribute('aria-label',t.board);
      current.tiles.forEach((_,pos)=>{
        if(pos<state.slots.length){answer.append(makeTile(state.slots[pos],pos,false,state));return;}
        const slot=el('span','wg-empty',num(pos+1));
        if(pos===state.hintPos)slot.classList.add('wg-guided');
        slot.setAttribute('aria-label',t.slot+' '+num(pos+1)+' · '+t.empty);answer.append(slot);
      });
      const tray=el('div','wg-row wg-tray');tray.setAttribute('role','group');tray.setAttribute('aria-label',t.tray);
      state.deck.forEach(idx=>tray.append(makeTile(idx,-1,true,state)));
      play.append(header,answer,rowTitle(t.tray),tray);
      return play;
    }
    function toolbox(state){
      const tools=el('div','wg-tools');
      const undo=control('undo',t.undo,'wg-small');undo.disabled=!state.past.length;
      const clear=control('clear',t.clear,'wg-small');clear.disabled=!state.slots.length;
      const hint=control('hint',t.hint,'wg-small');
      const study=control('study',t.study,'wg-small');study.setAttribute('aria-pressed',String(sounds));study.setAttribute('aria-label',t.studyLabel);
      tools.append(undo,clear,hint,study);
      return tools;
    }
    function specimen(){
      const card=el('section','wg-answer');card.dataset.wg='solved';card.tabIndex=-1;
      const pic=art();if(pic)card.append(pic);
      const lines=el('div','wg-answer-copy');
      const word=el('h3','wg-word',current.word);word.lang='kn';
      const roman=el('p','wg-roman',current.roman);roman.lang='en';
      lines.append(el('span','wg-eyeline',t.solved),word,roman,el('p','wg-meaning',local(current.meaning)),el('p','wg-context',local(current.context)));
      const src=current.source;
      if(src?.url && /^https?:\/\//i.test(src.url)){
        const a=el('a','wg-source',local(src.title)||t.source);
        a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';lines.append(a);
      }
      card.append(lines);return card;
    }
    function render(focus){
      const state=draft();
      root.dataset.word=current.id;root.dataset.site=chapters[chapter].id;
      const nodes=[nav()];
      if(state.revealed)nodes.push(specimen());
      else{
        const grid=el('div','wg-grid');grid.append(clue(),board(state));nodes.push(grid,toolbox(state));
        if(state.notice){
          const msg=el('p','wg-feedback',state.notice.text);msg.dataset.kind=state.notice.kind;nodes.push(msg);
        }else nodes.push(el('p','wg-help',t.choose));
      }
      const actions=el('div','wg-actions');
      actions.append(control('exit',t.exit,'wg-back'));
      if(state.revealed)actions.append(control('again',t.again,'wg-quiet'),control('next',t.next,'wg-check'));
      else{
        const check=control('check',t.check,'wg-check');check.disabled=state.slots.length!==current.tiles.length;
        actions.append(control('next',t.skip,'wg-quiet'),check);
      }
      nodes.push(actions);body.replaceChildren(...nodes);
      if(focus){
        const n=body.querySelector('[data-wg="'+focus+'"]');
        if(n&&!n.disabled)n.focus({preventScroll:true});
      }
    }
    function select(word,focus){
      current=word;chapter=groups.findIndex(g=>g.includes(word));live.textContent='';render(focus);
    }
    function remember(state){
      state.past.push(state.slots.slice());if(state.past.length>24)state.past.shift();
      state.hintPos=-1;state.notice=null;
    }
    function nextTile(state){
      const id=state.deck.find(idx=>!state.slots.includes(idx));
      return id===undefined?'check':'tile-'+id;
    }
    function notice(state,kind,text,focus){
      state.notice={kind,text};live.textContent=text;render(focus);
    }
    function act(ev){
      const btn=ev.target.closest('button[data-wg]');
      if(closed||!btn||btn.disabled||!root.contains(btn))return;
      const key=btn.dataset.wg,state=draft();
      if(key==='exit'){onExit?.();return;}
      if(key==='next'){
        const w=sequence[(sequence.indexOf(current)+1)%sequence.length];
        select(w,'word-'+groups.find(g=>g.includes(w)).indexOf(w));return;
      }
      if(key.startsWith('word-')){
        const w=groups[chapter][Number(key.slice(5))];if(w)select(w,key);
        return;
      }
      if(key==='again'){
        if(!state.revealed)return;
        drafts.delete(current.id);const fresh=draft();fresh.revealed=false;live.textContent='';render(nextTile(fresh));return;
      }
      if(state.revealed)return;
      if(key.startsWith('tile-')){
        const id=Number(key.slice(5));
        if(state.slots.includes(id))return;
        remember(state);state.slots.push(id);
        live.textContent=t.selection(num(state.slots.length),current.tiles[id])+(state.slots.length===current.tiles.length?' '+t.allPlaced:'');
        render(nextTile(state));return;
      }
      if(key.startsWith('slot-')){
        const pos=Number(key.slice(5)),id=state.slots[pos];remember(state);state.slots.splice(pos,1);
        live.textContent=t.returned(current.tiles[id]);render('tile-'+id);return;
      }
      if(key==='clear'){
        remember(state);state.slots=[];live.textContent=t.cleared;render(nextTile(state));return;
      }
      if(key==='undo'&&state.past.length){
        state.slots=state.past.pop();state.hintPos=-1;state.notice=null;live.textContent=t.undone;render(nextTile(state));return;
      }
      if(key==='study'){sounds=!sounds;render('study');return;}
      if(key==='hint'){
        const pos=current.tiles.findIndex((tile,i)=>tile!==current.tiles[state.slots[i]]);
        if(pos<0){notice(state,'hint',t.allPlaced,'check');return;}
        state.hintPos=pos;notice(state,'hint',t.hintAt(num(pos+1),current.tiles[pos]),'hint');return;
      }
      if(key==='check'&&state.slots.length===current.tiles.length){
        if(state.slots.map(id=>current.tiles[id]).join('').normalize('NFC')!==current.word.normalize('NFC')){
          state.hintPos=-1;notice(state,'wrong',t.wrong,'slot-0');return;
        }
        const first=!learned.has(current.id);
        learned.add(current.id);state.revealed=true;live.textContent=t.done;render('solved');
        if(first)onSolve?.(current.id);
      }
    }
    function change(ev){
      if(ev.target.dataset.wg!=='chapter')return;
      const group=groups[Number(ev.target.value)];if(group?.length)select(group.find(w=>!learned.has(w.id))??group[0],'chapter');
    }
    function keyboard(ev){
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;
      const row=ev.target.closest('.wg-row,.wg-tabs');
      if(!row||!root.contains(row))return;
      const choices=Array.from(row.querySelectorAll('button:enabled'));
      const currentIndex=choices.indexOf(ev.target);if(currentIndex<0)return;
      ev.preventDefault();ev.stopPropagation();
      let next;
      if(ev.key==='Home')next=0;
      else if(ev.key==='End')next=choices.length-1;
      else next=(currentIndex+(ev.key==='ArrowLeft'?-1:1)+choices.length)%choices.length;
      choices[next].focus({preventScroll:true});
    }
    root.addEventListener('click',act);root.addEventListener('change',change);root.addEventListener('keydown',keyboard);
    render();
    return ()=>{
      if(closed)return;closed=true;root.removeEventListener('click',act);root.removeEventListener('change',change);
      root.removeEventListener('keydown',keyboard);root.remove();
    };
  }

  window.TrailWordGame={mount};
})();
