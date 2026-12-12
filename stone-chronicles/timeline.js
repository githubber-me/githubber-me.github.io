(() => {
  'use strict';

  const prints = {
    hampi: 'assets/hampi-thumb.webp',
    badami: 'assets/badami-thumb.webp',
    belur: 'assets/belur-thumb.webp',
    pattadakal: 'assets/pattadakal-thumb.webp',
    bidar: 'assets/bidar-thumb.webp'
  };
  const words = {
    en: {
      instructions: 'Choose each event in order, from earliest to latest.',
      order: 'Your timeline', cards: 'Event cards', earliest: 'Earliest', latest: 'Latest',
      empty: 'Empty', remove: 'Remove', slot: 'Position', placed: 'Placed', picker: 'Choose',
      undo: 'Undo', reset: 'Clear', check: 'Check order', exit: 'Back', replay: 'Play again',
      retry: 'Remove a numbered card, then choose the events again in the order you want.',
      right: n => n===1?'One event is in the correct position.':n+' events are in the correct position.',
      added: (name,n) => name+' is in position '+n+'.',
      removed: name => name+' removed.', undone: 'Last move undone.', cleared: 'Timeline cleared.',
      solved: 'You restored the timeline.', attempts: n => n===1?'Solved on the first check.':'Solved in '+n+' checks.'
    },
    kn: {
      instructions: 'ಅತ್ಯಂತ ಹಳೆಯ ಘಟನೆಯಿಂದ ಆರಂಭಿಸಿ ಕಾಲಕ್ರಮದಲ್ಲಿ ಕಾರ್ಡ್‌ಗಳನ್ನು ಆರಿಸಿ.',
      order: 'ನಿಮ್ಮ ಕಾಲರೇಖೆ', cards: 'ಘಟನೆಗಳ ಕಾರ್ಡ್‌ಗಳು', earliest: 'ಮೊದಲು', latest: 'ಕೊನೆಗೆ',
      empty: 'ಖಾಲಿ', remove: 'ತೆಗೆದುಹಾಕಿ', slot: 'ಸ್ಥಾನ', placed: 'ಆಯ್ಕೆಯಾಗಿದೆ', picker: 'ಆರಿಸಿ',
      undo: 'ಹಿಂದಿನ ನಡೆ ರದ್ದು', reset: 'ತೆರವುಗೊಳಿಸಿ', check: 'ಕ್ರಮ ಪರಿಶೀಲಿಸಿ', exit: 'ಹಿಂದಕ್ಕೆ', replay: 'ಮತ್ತೆ ಆಡಿ',
      retry: 'ಸಂಖ್ಯೆಯಿರುವ ಕಾರ್ಡ್ ತೆಗೆದು, ಘಟನೆಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಮತ್ತೆ ಆರಿಸಿ.',
      right: n => n===0?'ಯಾವ ಘಟನೆಯೂ ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿಲ್ಲ.':n===1?'ಒಂದು ಘಟನೆ ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿದೆ.':n+' ಘಟನೆಗಳು ಸರಿಯಾದ ಸ್ಥಾನದಲ್ಲಿವೆ.',
      added: (name,n) => name+' ಈಗ '+n+'ನೇ ಸ್ಥಾನದಲ್ಲಿದೆ.',
      removed: name => name+' ಕಾರ್ಡ್ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.', undone: 'ಹಿಂದಿನ ನಡೆ ರದ್ದಾಗಿದೆ.', cleared: 'ಕಾಲರೇಖೆ ಖಾಲಿಯಾಗಿದೆ.',
      solved: 'ನೀವು ಕಾಲರೇಖೆಯನ್ನು ಮರುಜೋಡಿಸಿದ್ದೀರಿ.', attempts: n => n===1?'ಮೊದಲ ಪ್ರಯತ್ನದಲ್ಲೇ ಸರಿಯಾಗಿದೆ.':n+' ಪ್ರಯತ್ನಗಳಲ್ಲಿ ಸರಿಯಾಗಿದೆ.'
    }
  };

  function node(tag,cls,text) {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text!==undefined) el.textContent=text;
    return el;
  }
  function mount(container, { places, lang='kn', onComplete, onExit }) {
    if(!container || !Array.isArray(places) || !places.length) return ()=>{};
    const language=lang==='en'?'en':'kn';
    const t=words[language];
    const local=value => typeof value==='string'?value:(value?.[language]??value?.en??'');
    const numerals=language==='kn'?'೦೧೨೩೪೫೬೭೮೯':'0123456789';
    const number=n=>String(n).replace(/\d/g,d=>numerals[Number(d)]);
    const correct=places.map((_,i)=>i).sort((a,b)=>places[a].order-places[b].order);
    const root=node('section','tl-exhibit');
    // Balance partial rows on longer timelines while keeping the cards legible.
    const rows=Math.ceil(places.length/4);
    root.style.setProperty('--tl-columns',Math.ceil(places.length/rows));
    root.style.setProperty('--tl-small-columns',Math.min(2,places.length));
    const artwork=node('div','tl-content');
    const live=node('span','tl-sr');
    live.setAttribute('aria-live','polite');
    live.setAttribute('aria-atomic','true');
    root.lang=language;
    root.append(artwork,live);container.append(root);

    let deck=[], selected=[], undoStack=[], checks=0, feedback='', solved=false, reported=false, closed=false;
    let keyboardAction=false;

    function shuffle() {
      const last=deck.join(',');
      const pool=places.map((_,i)=>i);
      for(let i=pool.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [pool[i],pool[j]]=[pool[j],pool[i]];
      }
      // Keep the answer from appearing already arranged in the display case.
      if(pool.length>1 && pool.every((id,i)=>id===correct[i]))pool.push(pool.shift());
      if(pool.length>2 && pool.join(',')===last) {
        [pool[0],pool[pool.length-1]]=[pool[pool.length-1],pool[0]];
        if(pool.every((id,i)=>id===correct[i]))pool.push(pool.shift());
      }
      deck=pool;
    }
    function button(key,label,cls) {
      const b=node('button',cls,label);
      b.type='button';b.dataset.tl=key;
      return b;
    }
    function thumb(place) {
      const src=prints[place.id];
      if(!src)return null;
      const img=node('img','tl-print');
      img.src=src;img.alt='';img.decoding='async';
      return img;
    }
    function actions() {
      const row=node('div','tl-actions');
      const back=button('exit',t.exit,'tl-text');
      if(solved){
        row.append(back,button('replay',t.replay,'tl-confirm'));
      } else {
        const undo=button('undo',t.undo,'tl-text');
        const clear=button('reset',t.reset,'tl-text');
        const check=button('check',t.check,'tl-confirm');
        undo.disabled=!undoStack.length;clear.disabled=!selected.length;
        check.disabled=selected.length!==places.length;
        row.append(back,undo,clear,check);
      }
      return row;
    }
    function slots() {
      const box=node('div','tl-order-box');
      const caption=node('div','tl-axis');
      caption.append(node('span','',t.earliest),node('i','tl-rule'),node('span','',t.latest));
      caption.setAttribute('aria-hidden','true');
      const list=node('ol','tl-slots');list.setAttribute('aria-label',t.order);
      places.forEach((_,i)=>{
        const place=places[selected[i]],item=node('li','tl-slot');
        const cell=place?button('slot-'+i,undefined,'tl-slot-cell tl-filled'):node('span','tl-slot-cell');
        cell.append(node('span','tl-stamp',number(i+1)),node('span','tl-slot-name',place?local(place.name):t.empty));
        if(place){
          const cross=node('span','tl-cross','×');cross.setAttribute('aria-hidden','true');cell.append(cross);
          cell.setAttribute('aria-label',t.remove+' '+local(place.name)+' · '+t.slot+' '+number(i+1));
        }
        item.append(cell);list.append(item);
      });
      box.append(caption,list);
      return box;
    }
    function cards() {
      const list=node('div','tl-cards');list.setAttribute('role','group');list.setAttribute('aria-label',t.cards);
      deck.forEach(id=>{
        const place=places[id], pos=selected.indexOf(id);
        const b=button('card-'+id,undefined,'tl-card');
        b.setAttribute('aria-pressed',String(pos!==-1));
        const name=local(place.name),event=local(place.event);
        b.setAttribute('aria-label',(pos===-1?t.picker:t.remove)+' '+name+'. '+event);
        const head=node('span','tl-card-head');
        const img=thumb(place);if(img)head.append(img);
        head.append(node('strong','tl-place',name));
        if(pos!==-1){
          const placed=node('span','tl-assigned',number(pos+1));placed.setAttribute('aria-label',t.placed);head.append(placed);
        }
        b.append(head,node('span','tl-event',event));list.append(b);
      });
      return list;
    }
    function revealed() {
      const list=node('ol','tl-reveal');
      correct.forEach((id,i)=>{
        const place=places[id],li=node('li','tl-entry');
        const marker=node('span','tl-entry-no',number(i+1));
        marker.setAttribute('aria-hidden','true');
        const tile=node('div','tl-record');
        const heading=node('div','tl-record-head');
        const img=thumb(place);if(img)heading.append(img);
        const title=node('div','');
        title.append(node('span','tl-date',local(place.date)),node('strong','tl-place',local(place.name)));
        heading.append(title);
        tile.append(heading,node('p','tl-event',local(place.fact??place.event)));
        li.append(marker,tile);list.append(li);
      });
      return list;
    }
    function render(focusKey) {
      const nodes=[];
      if(solved) {
        const done=node('p','tl-success',t.solved+' '+t.attempts(checks).replace(/\d+/g,number));
        done.tabIndex=-1;done.dataset.tl='solved';
        nodes.push(done,revealed());
      } else {
        nodes.push(node('p','tl-instructions',t.instructions),slots(),cards());
        if(feedback){
          const note=node('p','tl-feedback',feedback);
          nodes.push(note);
        }
      }
      nodes.push(actions());artwork.replaceChildren(...nodes);
      if(focusKey) {
        const target=artwork.querySelector('[data-tl="'+focusKey+'"]');
        if(target&&!target.disabled){
          target.focus({preventScroll:true});
          if(keyboardAction)target.scrollIntoView({block:'nearest',inline:'nearest'});
        }
      }
    }
    function remember() {
      undoStack.push(selected.slice());
      if(undoStack.length>32)undoStack.shift();
    }
    function removeAt(index) {
      const id=selected[index];remember();selected.splice(index,1);feedback='';
      live.textContent=t.removed(local(places[id].name));render('card-'+id);
    }
    function act(ev) {
      const target=ev.target.closest('button[data-tl]');
      if(!target||!root.contains(target)||target.disabled||closed)return;
      keyboardAction=ev.detail===0;
      const key=target.dataset.tl;
      if(key==='exit'){onExit?.();return;}
      if(key==='replay'){
        selected=[];undoStack=[];checks=0;feedback='';solved=false;live.textContent='';shuffle();render('card-'+deck[0]);return;
      }
      if(solved)return;
      if(key.startsWith('slot-')) {removeAt(Number(key.slice(5)));return;}
      if(key.startsWith('card-')) {
        const id=Number(key.slice(5)),pos=selected.indexOf(id);
        if(pos!==-1){removeAt(pos);return;}
        remember();selected.push(id);feedback='';
        live.textContent=t.added(local(places[id].name),number(selected.length));
        const next=deck.find(index=>!selected.includes(index));
        render(next===undefined?'check':'card-'+next);return;
      }
      if(key==='undo'&&undoStack.length){
        selected=undoStack.pop();feedback='';live.textContent=t.undone;
        render(undoStack.length?'undo':'card-'+deck[0]);return;
      }
      if(key==='reset'&&selected.length){
        remember();selected=[];feedback='';live.textContent=t.cleared;render('card-'+deck[0]);return;
      }
      if(key==='check'&&selected.length===places.length){
        checks++;
        const matches=selected.reduce((sum,id,i)=>sum+Number(id===correct[i]),0);
        if(matches!==places.length){
          feedback=t.right(matches).replace(/\d+/g,number)+' '+t.retry;
          live.textContent=feedback;render('slot-0');return;
        }
        solved=true;live.textContent=t.solved;render('solved');
        if(!reported){reported=true;onComplete?.(places.length);}
      }
    }

    function navigateCards(event) {
      const card=event.target.closest('.tl-card');
      if(!card||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
      const list=card.parentElement;
      const buttons=Array.from(list.children);
      const index=buttons.indexOf(card);
      const columns=getComputedStyle(list).gridTemplateColumns.split(' ').length;
      const destinations={
        ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-columns,ArrowDown:index+columns,
        Home:0,End:buttons.length-1
      };
      if(!Object.hasOwn(destinations,event.key))return;
      event.preventDefault();
      buttons[Math.max(0,Math.min(buttons.length-1,destinations[event.key]))].focus();
    }

    root.addEventListener('click',act);
    root.addEventListener('keydown',navigateCards);
    shuffle();render();
    return () => {
      if(closed)return;
      closed=true;root.removeEventListener('click',act);root.removeEventListener('keydown',navigateCards);root.remove();
    };
  }

  window.TrailTimeline={mount};
})();
