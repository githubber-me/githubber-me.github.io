(() => {
  'use strict';
  const chapters = window.ChronicleContent;
  const vocabulary = window.TrailWords;
  const story = window.TrailStory;
  const art = {hampi:'assets/hampi-thumb.webp',badami:'assets/badami-thumb.webp',belur:'assets/belur-thumb.webp',pattadakal:'assets/pattadakal-thumb.webp',bidar:'assets/bidar-thumb.webp',cover:'assets/hampi-cover.webp'};
  const coverArt = [art.cover,'assets/badami-scenery.webp','assets/belur-scenery.webp','assets/pattadakal-scenery.webp','assets/bidar-scenery.webp'];
  const $ = id => document.getElementById(id);
  const icon = name => '<svg aria-hidden="true" focusable="false"><use href="#'+name+'"/></svg>';
  const panel = $('panel');
  const canvas = $('gameCanvas');
  const SAVE_KEY = 'deccan-arcade.stone-chronicles.v2';
  const LEGACY_KEY = 'deccan-arcade.stone-chronicles.v1';
  const WORDS_KEY = 'deccan-arcade.stone-chronicles.words.v1';
  const BIDAR_KEY = 'deccan-arcade.stone-chronicles.bidar.v1';
  const KAREZ_KEY = 'deccan-arcade.stone-chronicles.karez.v1';
  const RACE_KEY = 'deccan-arcade.stone-chronicles.monsoon.v1';
  const RECORD_KEY = 'deccan-arcade.stone-chronicles.record.v1';
  const GHOST_KEY = 'deccan-arcade.stone-chronicles.ghost.v1';
  const TOUCH_KEY = 'deccan-arcade.stone-chronicles.left-jump';
  const bidarIndex = chapters.findIndex(ch=>ch.id==='bidar');
  const totalNotes = chapters.reduce((total,ch) => total + ch.notes.length, 0);
  const blankChapter = ch => ({
    notes:ch.notes.map(() => false), prints:ch.notes.map(() => false), done:false, seal:false, run:null
  });
  const blankBook = () => ({lang:'kn',sound:true,selected:0,timelineSeals:[],words:[],karezSeal:false,monsoon:null,places:chapters.map(blankChapter)});
  const learnedWords = (...lists) => vocabulary.map(w=>w.id).filter(id=>lists.some(list=>Array.isArray(list)&&list.includes(id)));
  const validIndex = i => Number.isInteger(i) && i >= 0 && i < chapters.length;
  function storedRecord(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data && typeof data==='object' && !Array.isArray(data) ? data : null;
    } catch { return null; }
  }
  // Reload on a stable terrace, never in a pit, mid-jump or in the storm.
  function raceSave(state) {
    const {leg,checkpoint,collected,time,stageTime,retries}=state;
    const mark={leg,complete:false};
    if(Number.isFinite(time) && time>=0 && time<=1e8 && Number.isFinite(stageTime) && stageTime>=0 && stageTime<=time &&
       Number.isInteger(retries) && retries>=0 && retries<=1e7 &&
       [0,4,8,12].includes(checkpoint) && Array.isArray(collected) && collected.length<=20 &&
       collected.every(n=>Number.isInteger(n)&&n>=0&&n<(leg+1)*4)){
      mark.run={leg,checkpoint,collected:[...new Set(collected)],time,stageTime,retries};
    }
    return mark;
  }
  // Prefer the furthest lantern, even if a different browser tab saves later.
  function bestRace(places,...entries) {
    if(!places.every(place=>place.done))return null;
    const valid=[];
    for(const entry of entries){
      if(!validIndex(entry?.leg))continue;
      const {leg,complete,run}=entry;
      if(complete===true && leg===chapters.length-1)return {leg,complete};
      if(complete===false)valid.push(run?.leg===leg?raceSave(run):{leg,complete});
    }
    const best=valid.sort((a,b)=>b.leg-a.leg ||
      (b.run?.checkpoint||0)-(a.run?.checkpoint||0) ||
      (b.run?.collected.length||0)-(a.run?.collected.length||0) ||
      (b.run?.time||0)-(a.run?.time||0))[0];
    if(!best)return null;
    const runs=valid.map(v=>v.run).filter(Boolean);
    // Keep fireflies banked by imports and older tabs even across different legs.
    if(runs.length){
      const collected=[...new Set(runs.flatMap(r=>r.collected))].sort((a,b)=>a-b);
      best.run??={leg:best.leg,checkpoint:0,time:runs[0].time,stageTime:0,retries:runs[0].retries};
      best.run.collected=collected;
    }
    return best;
  }
  function readBook() {
    const clean = blankBook();
    try {
      const current = storedRecord(SAVE_KEY);
      const data = Array.isArray(current?.places) && current.places.length
        ? current : storedRecord(LEGACY_KEY) ?? current ?? {};
      const expansion = bidarIndex<0 ? null : storedRecord(BIDAR_KEY);
      clean.karezSeal = data.karezSeal===true || localStorage.getItem(KAREZ_KEY)==='1';
      clean.words = learnedWords(data.words,storedRecord(WORDS_KEY)?.solved,expansion?.words);
      const seals = Array.isArray(data.timelineSeals) ? data.timelineSeals : (data.timelineSeal === true ? [3] : []);
      clean.timelineSeals = [...new Set(seals.filter(size => Number.isSafeInteger(size) && size >= 3 && size <= chapters.length))].sort((a,b) => a-b);
      if(expansion?.timelineSeal===true && !clean.timelineSeals.includes(5))clean.timelineSeals.push(5);
      if (data.lang === 'en') clean.lang = 'en';
      if (typeof data.sound === 'boolean') clean.sound = data.sound;
      if (validIndex(data.selected)) clean.selected = data.selected;
      if (expansion?.selected===true) clean.selected=bidarIndex;
      clean.places.forEach((place,i) => {
        const saved = (i===bidarIndex ? expansion?.place : null) ?? data.places?.[i];
        if (!saved || typeof saved !== 'object') return;
        place.notes = place.notes.map((_,n) => saved.notes?.[n] === true);
        place.prints = place.notes.map((found,n) => found && saved.prints?.[n] === true);
        place.done = saved.done === true && place.notes.every(Boolean);
        place.seal = place.done && saved.seal === true;
        if (saved.run?.chapter === i && saved.run?.finished !== true && saved.run?.v === 1 &&
          Number.isFinite(saved.run.x) && Number.isFinite(saved.run.y) &&
          Array.isArray(saved.run.found) && saved.run.found.length === place.notes.length && saved.run.found.every(f => typeof f === 'boolean')) {
          place.run = saved.run;
          place.notes = place.notes.map((v,n) => v || saved.run.found[n]);
        }
      });
      clean.monsoon=bestRace(clean.places,data.monsoon,storedRecord(RACE_KEY));
    } catch { /* Storage can be unavailable in local-file or privacy modes. */ }
    return clean;
  }
  const book = readBook();
  let previousSave = JSON.parse(JSON.stringify(book));
  const linkedChapter = () => chapters.findIndex(ch => '#'+ch.id === location.hash);
  const journalPaths={journal:'#journal',transfer:'#journal/transfer','print-journal':'#journal/print',words:'#words',karez:'#karez'};
  const linkedJournalPanel=()=>Object.keys(journalPaths).find(key=>journalPaths[key]===location.hash);
  const initialChapter = linkedChapter();
  if (initialChapter >= 0) book.selected = initialChapter;
  if (location.hash===journalPaths.karez && bidarIndex>=0) book.selected=bidarIndex;
  let playing = false;
  let race = null;
  let raceLeg = 0;
  let changeTimer;
  let routeFrame;
  let missingAction = false;
  let leftJump = storedRecord(TOUCH_KEY)?.enabled===true;
  const currentEngine = () => race || engine;
  const currentCanvas = () => race ? $('raceCanvas') : canvas;
  const stageIndex = () => race ? chapters.length-1-raceLeg : book.selected;
  const readyForRace = () => book.places.every(p=>p.done);
  let highlightRace=!!book.monsoon && !book.monsoon.complete && !book.places[book.selected].run;
  const primaryAction=()=>highlightRace?$('raceButton'):$('startButton');
  let ghostEnabled=storedRecord(GHOST_KEY)?.enabled!==false;
  let personalBest=storedRecord(RECORD_KEY);
  if(!Number.isFinite(personalBest?.time)||personalBest.time<=0)personalBest=null;
  let newRecord=false, timedAttempt=false;
  let fragmentCount = 0;
  let panelKind = '';
  let backdropPress = null;
  let questionChapter = 0;
  let journalChapter = book.selected;
  let printLocation = null;
  let atlasSite = book.selected;
  let atlasParent = '';
  let wordParent = '', wordStart = null, stationSlot = null;
  let karezParent = '', nearKarez = false;
  let cleanupPanel;
  let quizResponse = null;
  let hintTimer;
  let saveTimer;
  let lastFocus;
  const activePointers = new Map();
  const padInput = new Set();
  const standalone = !document.currentScript?.src;
  let storageAvailable = true;
  const heldKeys = new Map();
  const music = new window.TrailAudio();
  music.setEnabled(book.sound);
  const tr = (en,kn) => book.lang === 'en' ? en : kn;
  const local = obj => obj[book.lang];
  const chapter = () => chapters[book.selected];
  const currentPlace = () => book.places[book.selected];
  const number = n => new Intl.NumberFormat(book.lang==='kn'?'kn-u-nu-knda':'en').format(n);
  const keys = list => '<span class="keys">'+list.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span>';
  const button = (action, label, kind='secondary', symbol='') => '<button class="'+kind+'" data-action="'+action+'">'+(symbol?icon(symbol):'')+label+'</button>';
  function persist() {
    if(playing && race && !book.monsoon?.complete){
      const state=race.exportState();
      if(state && (state.started || state.leg>0 || state.lights || state.checkpoint)){
        book.monsoon=bestRace(book.places,raceSave(state),book.monsoon);
      }
    }
    if (playing && !race) {
      const run = engine.exportState();
      if (run && run.chapter === book.selected) currentPlace().run = run.finished ? null : run;
    }
    try {
      const merged = readBook();
      book.karezSeal = merged.karezSeal = book.karezSeal || merged.karezSeal;
      if(merged.karezSeal && localStorage.getItem(KAREZ_KEY)!=='1')localStorage.setItem(KAREZ_KEY,'1');
      book.words = merged.words = learnedWords(book.words,merged.words);
      if(book.words.length){
        // Older open editions can overwrite the main book without its word list.
        const ledger=JSON.stringify({solved:book.words});
        if(localStorage.getItem(WORDS_KEY)!==ledger)localStorage.setItem(WORDS_KEY,ledger);
      }
      book.timelineSeals = [...new Set([...merged.timelineSeals,...book.timelineSeals])].sort((a,b) => a-b);
      merged.timelineSeals = book.timelineSeals;
      for (const field of ['selected','lang','sound']) {
        if (book[field] !== previousSave[field]) merged[field] = book[field];
      }
      book.places.forEach((place,i) => {
        const stored = merged.places[i];
        for (const field of ['notes','prints']) {
          place[field] = place[field].map((value,j) => value || stored[field][j]);
          stored[field] = [...place[field]];
        }
        for (const field of ['done','seal']) {
          place[field] = place[field] || stored[field];
          stored[field] = place[field];
        }
        if (JSON.stringify(place.run) !== JSON.stringify(previousSave.places[i].run)) {
          stored.run = place.run;
        } else if (!playing || i !== book.selected) {
          place.run = stored.run;
        }
      });
      book.monsoon=merged.monsoon=bestRace(merged.places,book.monsoon,merged.monsoon);
      if(merged.monsoon){
        const milestone=JSON.stringify(merged.monsoon);
        if(localStorage.getItem(RACE_KEY)!==milestone)localStorage.setItem(RACE_KEY,milestone);
      }
      // Four-chapter editions still write SAVE_KEY and can truncate the chapter array.
      if(bidarIndex>=0){
        const place=merged.places[bidarIndex];
        const selected=merged.selected===bidarIndex, timelineSeal=merged.timelineSeals.includes(5);
        const words=vocabulary.filter(w=>w.chapter==='bidar' && merged.words.includes(w.id)).map(w=>w.id);
        const previous=localStorage.getItem(BIDAR_KEY);
        if(previous || selected || timelineSeal || words.length || place.run || place.notes.some(Boolean)){
          const record=JSON.stringify({place,selected,timelineSeal,words});
          if(previous!==record)localStorage.setItem(BIDAR_KEY,record);
        }
      }
      const value = JSON.stringify(merged);
      if (localStorage.getItem(SAVE_KEY) !== value) localStorage.setItem(SAVE_KEY,value);
      previousSave = JSON.parse(JSON.stringify(book));
    } catch { storageAvailable = false; }
  }
  function discardInput() {
    activePointers.clear();
    padInput.clear();
    heldKeys.clear();
    ['left','right','jump'].forEach(control=>currentEngine().setInput(control,false));
    document.querySelectorAll('[data-control]').forEach(el=>el.classList.remove('pressed'));
  }
  function showHint(message,ms=3400) {
    clearTimeout(hintTimer);
    $('gameHint').textContent=message;
    $('gameHint').hidden=false;
    hintTimer=setTimeout(()=>$('gameHint').hidden=true,ms);
  }
  const hints = {
    jump:()=>tr('Hold jump to reach the high stones.','ಎತ್ತರದ ಕಲ್ಲು ತಲುಪಲು ಜಿಗಿತದ ಗುಂಡಿಯನ್ನು ಒತ್ತಿ ಹಿಡಿಯಿರಿ.'),
    lift:()=>tr('Step onto the stone lift. Ride it up to the cave.','ಕಲ್ಲಿನ ವೇದಿಕೆ ಹತ್ತಿ. ಅದು ನಿಮ್ಮನ್ನು ಗುಹೆಯವರೆಗೆ ಎತ್ತುತ್ತದೆ.'),
    lotus:()=>tr('Jump from a lotus to spring higher.','ಇನ್ನೂ ಎತ್ತರಕ್ಕೆ ಹಾರಲು ತಾವರೆಯ ಮೇಲಿಂದ ಜಿಗಿಯಿರಿ.'),
    double:()=>tr('Jump again in the air to clear the gap.','ಕಂದಕ ದಾಟಲು ಗಾಳಿಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ಜಿಗಿಯಿರಿ.'),
    storm:()=>tr('Stay ahead of the storm. Jump twice over wide gaps.','ಮಳೆಗಾಳಿಗಿಂತ ಮುಂದೆ ಓಡಿ. ಅಗಲವಾದ ಕಂದಕ ದಾಟಲು ಎರಡು ಬಾರಿ ಜಿಗಿಯಿರಿ.'),
    fall:()=>tr('Back at the lantern. Try a second jump in midair.','ದೀಪದ ಬಳಿ ಮರಳಿದ್ದೀರಿ. ಗಾಳಿಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ಜಿಗಿಯಿರಿ.'),
    ferry:()=>tr('Wait for the dock lantern. Step aboard, then step off when the far lantern lights up.','ದಡದ ದೀಪ ಬೆಳಗಿದಾಗ ದೋಣಿ ಹತ್ತಿ. ಆಚೆಯ ದೀಪ ಬೆಳಗಿದಾಗ ಇಳಿಯಿರಿ.'),
    checkpoint:()=>tr('Checkpoint reached','ಈ ಗುರುತಿನಿಂದ ಮತ್ತೆ ಶುರು ಮಾಡಬಹುದು'),
    return:()=>tr('Back at the last checkpoint','ಕೊನೆಯ ಗುರುತಿನಿಂದ ಮತ್ತೆ ಮುಂದುವರಿಯಿರಿ'),
    missing:()=>{
      const n=engine.exportState().found.lastIndexOf(false);
      return [
        tr('Go left to the start of the trail. The first fragment is still there.','ಹಾದಿಯ ಆರಂಭಕ್ಕೆ ಎಡಕ್ಕೆ ಹಿಂತಿರುಗಿ. ಮೊದಲ ತುಣುಕು ಅಲ್ಲಿದೆ.'),
        tr('Go left to the middle of the trail and look for the second fragment.','ಎಡಕ್ಕೆ ಹಿಂತಿರುಗಿ. ಹಾದಿಯ ಮಧ್ಯದಲ್ಲಿ ಎರಡನೇ ತುಣುಕನ್ನು ಹುಡುಕಿ.'),
        tr('Go left a little and look for the third fragment on the last stretch.','ಸ್ವಲ್ಪ ಎಡಕ್ಕೆ ಹಿಂತಿರುಗಿ. ಹಾದಿಯ ಕೊನೆಯ ಭಾಗದಲ್ಲಿ ಮೂರನೇ ತುಣುಕನ್ನು ಹುಡುಕಿ.')
      ][n];
    },
    exit:()=>tr('All three found! Head right to the pavilion.','ಮೂರೂ ತುಣುಕುಗಳು ಸಿಕ್ಕಿವೆ! ಬಲಕ್ಕಿರುವ ಮಂಟಪಕ್ಕೆ ಹೋಗಿ.')
  };
  const engine = new window.TrailEngine(canvas,{
    onWordStation(slot){stationSlot=slot;renderStation();},
    onKarezStation(near){nearKarez=near;renderStation();},
    onJump(){music.playEffect('jump');},
    onCollect(count,index){
      fragmentCount=count;
      currentPlace().notes[index]=true;
      renderHud();
      showHint(local(story[chapter().id].finds[index]),3000);
      music.playEffect('collect');
      persist();
    },
    onHint(key){
      if(key==='checkpoint' && !$('gameHint').hidden)return;
      if(key==='exit'){
        clearTimeout(hintTimer);
        hintTimer=setTimeout(()=>showHint(hints.exit()),2200);
      }else if(hints[key])showHint(hints[key](),key==='missing'?5400:3100);
    },
    onComplete(){
      const replaying=readyForRace();
      currentPlace().done=true;
      currentPlace().run=null;
      persist();
      music.playEffect('complete');
      // Prepare the next scene after the engine finishes the exit frame.
      queueMicrotask(()=>advanceStory(replaying));
    }
  });
  const pad = new window.TrailPad({
    onInput(action,down){
      if(down)padInput.add(action);else padInput.delete(action);
      syncInput(action);
    },
    onJournal(){if(playing&&!panel.open)runAction('journal');},
    onStudy:readStation,
    onPause(){if(playing&&!panel.open)openPanel('pause');},
    onConnection(connected){
      if(connected&&playing&&!panel.open)showHint(tr('Controller connected · A to jump','ನಿಯಂತ್ರಕ ಸಂಪರ್ಕಗೊಂಡಿದೆ · ಜಿಗಿಯಲು A ಒತ್ತಿ'));
    }
  });
  function actionIcon(id,name,label) {
    const el=$(id);
    el.innerHTML=icon(name);
    el.title=label;
    el.setAttribute('aria-label',label);
  }
  function renderHud(){
    actionIcon('hudBook','book',tr('Open field journal','ಪಯಣದ ದಿನಚರಿ ತೆರೆಯಿರಿ'));
    $('hudPlace').textContent=local(chapters[stageIndex()].name);
    if(race){
      const state=race.exportState();
      $('hudFragments').textContent='✦ '+number(state.lights)+' / '+number(state.total);
      $('hudFragments').setAttribute('aria-label',tr('Fireflies collected','ಸಂಗ್ರಹಿಸಿದ ಮಿಂಚುಹುಳುಗಳು')+' '+number(state.lights));
      return;
    }
    $('hudFragments').innerHTML=icon('gem')+' '+number(fragmentCount)+' / '+number(3);
    $('hudFragments').setAttribute('aria-label',tr(fragmentCount+' of 3 fragments',number(fragmentCount)+' / ೩ ತುಣುಕುಗಳು'));
  }
  function renderStation(){
    const station=$('readStation');
    station.hidden=!playing || !!race || !!panelKind || (!missingAction && !nearKarez && stationSlot==null);
    const key=pad.connected?'X':'E';
    if(missingAction){
      station.dataset.action='return-fragment';
      station.innerHTML=icon('left')+tr('Return to missed fragment','ಬಿಟ್ಟ ತುಣುಕಿನ ಬಳಿ ಹಿಂತಿರುಗಿ')+'<kbd>'+key+'</kbd>';
      return;
    }
    station.dataset.action=nearKarez?'station-karez':'station-words';
    station.innerHTML=(nearKarez?icon('water')+tr('Try the water channel','ನೀರಿನ ಹಾದಿ ಪರೀಕ್ಷಿಸಿ'):'<span aria-hidden="true" lang="kn">ಅ</span>'+tr('Read tablet','ಪದದ ಫಲಕ ಓದಿ'))+'<kbd>'+key+'</kbd>';
  }
  function readStation(){
    if(!playing || race || panel.open || !$('changeover').hidden)return false;
    if(missingAction && engine.returnToMissing()){
      discardInput();
      missingAction=false;
      renderStation();
      showHint(tr('Look for the golden fragment ahead.','ಮುಂದಿರುವ ಚಿನ್ನದ ತುಣುಕನ್ನು ಹುಡುಕಿ.'));
      canvas.focus({preventScroll:true});
      persist();
      return true;
    }
    if(nearKarez && engine.nearestKarezStation()){
      openKarez();
      return true;
    }
    const slot=engine.nearestWordStation();
    if(slot==null)return false;
    const entry=vocabulary.filter(w=>w.chapter===chapter().id)[slot];
    if(!entry)return false;
    openWords(entry.id);
    return true;
  }
  function openKarez(){
    if(panelKind==='karez')return;
    karezParent=panelKind;
    if(karezParent==='journal')journalChapter=bidarIndex;
    music.playEffect('page');
    openPanel('karez');
  }
  function openWords(id=null){
    if(panelKind==='words')return;
    wordParent=panelKind;
    wordStart=id;
    music.playEffect('page');
    openPanel('words');
  }
  function render(){
    const kn=book.lang==='kn', c=chapter(), place=currentPlace();
    document.documentElement.lang=book.lang;
    document.title=tr('The Stone Chronicles','ಕಲ್ಲಿನ ಕಥೆಗಳು')+' · Deccan Arcade';
    for (const [id,symbol,title] of [['navJournal','book',tr('Field journal','ದಿನಚರಿ')],['navAtlas','map',tr('Atlas','ನಕ್ಷೆ')]]) {
      const item = $(id);
      item.innerHTML=icon(symbol)+'<span class="nav-text">'+title+'</span>';
      item.setAttribute('aria-label',title);
    }
    document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===book.lang)));
    actionIcon('audioButton',book.sound?'sound':'mute',book.sound?tr('Mute sound','ಧ್ವನಿ ನಿಲ್ಲಿಸಿ'):tr('Enable sound','ಧ್ವನಿ ಆನ್ ಮಾಡಿ'));
    $('audioButton').setAttribute('aria-pressed',String(book.sound));
    fullScreenLabel();
    actionIcon('pauseButton','pause',tr('Pause game','ಆಟಕ್ಕೆ ವಿರಾಮ ನೀಡಿ'));
    const img=coverArt[highlightRace?chapters.length-1-book.monsoon.leg:book.selected];
    if($('cover').getAttribute('src')!==img) $('cover').src=img;
    $('locationTag').innerHTML=icon('flag')+local(c.name)+'<i></i>'+local(c.period);
    $('gameTitle').innerHTML=kn?'ಕಲ್ಲಿನ ಕಥೆಗಳು':'Stone<br>Chronicles';
    $('alternateTitle').textContent=kn?'The Stone Chronicles':'ಕಲ್ಲಿನ ಕಥೆಗಳು';
    $('alternateTitle').lang=kn?'en':'kn';
    $('heroSummary').textContent=local(highlightRace?story.monsoon.intro:story[c.id].mission);
    if(highlightRace){
      $('locationTag').innerHTML=icon('flag')+local(chapters[chapters.length-1-book.monsoon.leg].name)+
        '<i></i>'+tr('Monsoon Run','ಮಳೆಗಾಲದ ಓಟ')+' '+number(book.monsoon.leg+1)+' / '+number(chapters.length);
    }
    $('startButton').className=highlightRace?'secondary':'primary';
    $('raceButton').className=highlightRace?'primary':'secondary';
    $('raceButton').hidden=!readyForRace();
    $('raceButton').innerHTML=icon('flag')+(book.monsoon && !book.monsoon.complete?tr('Continue the run','ಓಟ ಮುಂದುವರಿಸಿ'):tr('Monsoon Run','ಮಳೆಗಾಲದ ಓಟ'));
    $('startButton').innerHTML=icon('play')+(place.run?tr('Continue journey','ಪಯಣ ಮುಂದುವರಿಸಿ'):place.done?tr('Play again','ಮತ್ತೆ ಆಡಿ'):tr('Begin journey','ಪಯಣ ಆರಂಭಿಸಿ'));
    $('helpButton').innerHTML=icon('keyboard')+tr('How to play','ಆಡುವ ವಿಧಾನ');
    $('karezButton').hidden=c.id!=='bidar' || readyForRace();
    $('karezButton').innerHTML=icon('water')+tr('Water puzzle','ನೀರಿನ ಆಟ');
    $('chapterTitle').textContent=tr('Choose a chapter','ಅಧ್ಯಾಯ ಆರಿಸಿ');
    const wordLabel=tr('Word game','ಪದಗಳ ಆಟ');
    $('wordMenu').innerHTML='<span class="letter-icon" aria-hidden="true" lang="kn">ಅ</span><span class="nav-text">'+wordLabel+'</span>';
    $('wordMenu').setAttribute('aria-label',wordLabel);
    const done=book.places.filter(p=>p.done).length;
    $('chapterCount').textContent=number(done)+' / '+number(chapters.length)+' '+tr('complete','ಪೂರ್ಣ');
    $('chapterGrid').innerHTML=chapters.map((ch,i)=>{
      const place=book.places[i];
      const progress=place.done ? icon('flag') : place.run ? icon('gem')+number(place.run.found.filter(Boolean).length)+'/'+number(ch.notes.length) : '';
      const info=place.done ? tr('Complete','ಪೂರ್ಣ') : place.run ? tr('In progress','ಪಯಣ ಸಾಗಿದೆ') : '';
      const tag=progress?'<span class="card-progress" title="'+info+'">'+progress+'</span>':'';
      return '<button class="chapter-card" data-chapter="'+i+'" aria-pressed="'+(i===book.selected)+'" aria-label="'+local(ch.name)+' '+info+'">'+
        '<img src="'+art[ch.id]+'" alt="">'+tag+
        '<span class="card-bottom"><strong>'+local(ch.name)+'</strong><small>'+local(ch.dynasty)+'</small></span></button>';
    }).join('');
    document.querySelectorAll('[data-control]').forEach(el=>{
      const action=el.dataset.control;
      el.innerHTML=icon(action);
      el.setAttribute('aria-label',({left:tr('Move left','ಎಡಕ್ಕೆ ಹೋಗಿ'),right:tr('Move right','ಬಲಕ್ಕೆ ಹೋಗಿ'),jump:tr('Jump','ಜಿಗಿಯಿರಿ')})[action]);
    });
    canvas.setAttribute('aria-label',local(c.name)+' · '+tr('Move with the arrow keys, hold Space to jump.','ಬಾಣದ ಕೀಲಿಗಳಿಂದ ನಡೆಯಿರಿ. ಜಿಗಿಯಲು ಸ್ಪೇಸ್ ಕೀಲಿಯನ್ನು ಒತ್ತಿ ಹಿಡಿಯಿರಿ.'));
    $('downloadGame').innerHTML=icon('download')+tr('Download offline game','ಆಫ್‌ಲೈನ್ ಆಟ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ');
    $('downloadGame').hidden=standalone;
    $('saveCaption').innerHTML=icon('book')+(storageAvailable?tr('Progress saves in this browser.','ಪಯಣ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.'):tr('Progress lasts for this session.','ಈ ಬಾರಿ ಆಡಿದ ಪಯಣ ಇಲ್ಲಿಯವರೆಗೆ ಉಳಿಯುತ್ತದೆ.'));
    renderHud();
    renderStation();
  }
  function syncScreen(){
    document.body.classList.toggle('game-active',playing);
    pad.setPlaying(playing);
    canvas.hidden=!playing || !!race;
    $('raceCanvas').hidden=!playing || !race;
    $('touchPad').classList.toggle('left-jump',leftJump);
    for(const id of ['gameHud','touchPad']) $(id).hidden=!playing;
    $('titleScreen').hidden=playing;
    $('fullButton').hidden=playing || !document.fullscreenEnabled;
    $('fullGameButton').hidden=!document.fullscreenEnabled;
    if(!playing) $('gameHint').hidden=true;
    renderStation();
  }
  function buildTrack(){
    const track=$('trailTrack');
    track.querySelectorAll('.route-point').forEach(node=>node.remove());
    {
      const {end,points}=currentEngine().routeStatus();
      for(const x of points){
        const marker=document.createElement('i');
        marker.className='route-point';
        marker.style.left=(100*x/end)+'%';
        track.append(marker);
      }
    }
    track.hidden=false;
    track.classList.toggle('racing',!!race);
    $('raceClock').hidden=!race;
    let lastTick=-1;
    cancelAnimationFrame(routeFrame);
    const markers=track.querySelectorAll('.route-point');
    function refresh(){
      if(!playing)return;
      if(!panel.open){
        const route=currentEngine().routeStatus();
        if(race){
          const tick=route.leg*1e9+Math.floor(route.time);
          if(lastTick!==tick){
            $('raceClock').textContent=number(route.leg+1)+' / '+number(chapters.length)+' · '+clockText(route.time);
            lastTick=tick;
          }
          track.style.setProperty('--storm',Math.max(0,100*route.stormX/route.end)+'%');
        }
        track.style.setProperty('--progress',Math.min(100,100*route.x/route.end)+'%');
        markers.forEach((marker,i)=>{
          if(race)marker.style.left=(100*route.points[i]/route.end)+'%';
          marker.classList.toggle('found',route.found[i]);
          marker.classList.toggle('missed',!route.found[i] && route.x>route.points[i]+22);
        });
        const offer=!race && route.x>=route.end-26 && route.found.includes(false);
        if(offer!==missingAction){
          missingAction=offer;
          renderStation();
        }
      }
      routeFrame=requestAnimationFrame(refresh);
    }
    refresh();
  }
  function finishChangeover(){
    clearTimeout(changeTimer);
    $('changeover').hidden=true;
    if(!playing || panel.open)return;
    currentEngine().setPaused(false);
    for(const direction of ['left','right'])syncInput(direction);
  }
  function introduceStage(from,info){
    currentEngine().setPaused(true);
    const curtain=$('changeover');
    const progress=book.places.map((p,i)=>!race && readyForRace()?i<=from:p.done);
    const cleared=progress.filter(Boolean).length;
    const pips=progress.map(done=>'<i class="'+(done?'done':'')+'"></i>').join('');
    curtain.innerHTML='<div class="journey-line" aria-hidden="true">'+pips+'</div>'+
      '<span>'+local(chapters[from].name)+' · '+number(cleared)+' / '+number(chapters.length)+' '+tr('complete','ಪೂರ್ಣ')+'</span>'+
      '<strong>'+(race?tr('Monsoon Run','ಮಳೆಗಾಲದ ಓಟ'):local(chapter().name))+'</strong><p>'+local(info)+'</p>';
    curtain.hidden=false;
    clearTimeout(changeTimer);
    changeTimer=setTimeout(finishChangeover,2400);
  }
  function advanceStory(replaying){
    if(!playing || race || !engine.exportState()?.finished)return;
    const from=book.selected;
    if(readyForRace() && (!replaying || from===chapters.length-1)){
      startRace(false);
      introduceStage(from,story.monsoon.intro);
      return;
    }
    do { book.selected=(book.selected+1)%chapters.length; }
    while(!replaying && currentPlace().done);
    updateChapterLink();
    loadTrail();
    introduceStage(from,story[chapter().id].intro);
  }
  function loadTrail(){
    const run=currentPlace().run;
    if(!run || !engine.loadState(run))engine.start(book.selected);
    fragmentCount=engine.exportState().found.filter(Boolean).length;
    missingAction=false;
    renderHud();
    renderStation();
    buildTrack();
    canvas.setAttribute('aria-label',local(chapter().name)+' · '+tr('Move with the arrow keys, hold Space to jump.','ಬಾಣದ ಕೀಲಿಗಳಿಂದ ನಡೆಯಿರಿ. ಜಿಗಿಯಲು ಸ್ಪೇಸ್ ಕೀಲಿಯನ್ನು ಒತ್ತಿ ಹಿಡಿಯಿರಿ.'));
    canvas.focus({preventScroll:true});
    music.playScene(book.selected);
    const prompt=run?tr('Continue to the pavilion on the right.','ಬಲಕ್ಕಿರುವ ಮಂಟಪದ ಕಡೆ ಸಾಗಿರಿ.'):
      tr('Find three golden fragments. Reach the pavilion on the right.','ಮೂರು ಚಿನ್ನದ ತುಣುಕುಗಳನ್ನು ಹುಡುಕಿ. ಬಲಕ್ಕಿರುವ ಮಂಟಪ ತಲುಪಿ.');
    const firstSteps=book.selected===0 && !fragmentCount && engine.routeStatus().x<120;
    const jumpKey=pad.connected?'A':'Space';
    if(firstSteps && (pad.connected || !matchMedia('(pointer:coarse)').matches)){
      showHint(tr('← →  Move · Hold '+jumpKey+' to jump · Find 3 fragments',
        '← →  ನಡೆಯಿರಿ · ಜಿಗಿಯಲು '+jumpKey+' ಒತ್ತಿ ಹಿಡಿಯಿರಿ · ೩ ತುಣುಕುಗಳನ್ನು ಹುಡುಕಿ'),6500);
    }else showHint(prompt,4200);
    persist();
  }
  function beginPlay(){
    playing=true;
    syncScreen();
    window.scrollTo({top:0,behavior:'instant'});
    clearInterval(saveTimer);
    saveTimer=setInterval(()=>{if(!panel.open&&!document.hidden)persist();},3000);
  }
  function start(){
    if(playing)leaveGame();
    closePanel(false);
    highlightRace=false;
    beginPlay();
    loadTrail();
    music.playEffect('start');
  }
  function raceHint(leg){
    return [
      hints.double(),
      tr('Aim for the moving ferries.','ಚಲಿಸುವ ದೋಣಿಗಳ ಮೇಲೆ ಇಳಿಯಿರಿ.'),
      tr('Leap from the rising air for extra height.','ಮೇಲೆ ಬೀಸುವ ಗಾಳಿಯ ನೆರವಿನಿಂದ ಎತ್ತರಕ್ಕೆ ಜಿಗಿಯಿರಿ.'),
      tr('The wind pushes you forward. Jump a little earlier.','ಗಾಳಿ ನಿಮ್ಮನ್ನು ಮುಂದೆ ತಳ್ಳುತ್ತದೆ. ಸ್ವಲ್ಪ ಮೊದಲೇ ಜಿಗಿಯಿರಿ.'),
      tr('One last river crossing. Bring the journal home!','ಇನ್ನೊಂದು ನದಿ ದಾಟಿ ದಿನಚರಿಯನ್ನು ಮನೆಗೆ ತಲುಪಿಸಿ!')
    ][leg];
  }
  function clockText(time){
    const whole=Math.floor(time);
    const digits=String(Math.floor(whole/60))+':'+String(whole%60).padStart(2,'0');
    return book.lang==='kn'?digits.replace(/[0-9]/g,d=>'೦೧೨೩೪೫೬೭೮೯'[d]):digits;
  }
  function syncGhost(){
    race.setGhost(timedAttempt && ghostEnabled?personalBest?.track:null);
  }
  function saveRecord(){
    if(!timedAttempt)return;
    const {time,lights}=race.exportState();
    const other=storedRecord(RECORD_KEY);
    if(Number.isFinite(other?.time) && other.time>0 && (!personalBest || other.time<personalBest.time))personalBest=other;
    if(personalBest && personalBest.time<=time)return;
    newRecord=true;
    personalBest={time,lights,track:race.recording()};
    try {localStorage.setItem(RECORD_KEY,JSON.stringify(personalBest));}
    catch { /* The journal and primary save still work without a replay. */ }
  }
  function startRace(replay){
    if(!readyForRace())return;
    closePanel(false);
    if(race)leaveGame();
    engine.setPaused(true);
    const savedRun=!replay && !book.monsoon?.complete && book.monsoon?.run;
    newRecord=false;
    timedAttempt=!savedRun && (replay || book.monsoon?.complete || !book.monsoon?.leg);
    race=new window.MonsoonRun($('raceCanvas'),{
      onJump(){music.playEffect('jump');},
      onHint(key){if(hints[key])showHint(hints[key]());},
      onLeg(leg){
        raceLeg=leg;
        book.monsoon=bestRace(book.places,book.monsoon,{leg,complete:false});
        music.playScene(stageIndex());
        const current=local(chapters[stageIndex()].name);
        showHint(current+' · '+raceHint(leg),4200);
        renderHud();
        persist();
      },
      onCollect(count){
        if(count>0)music.playEffect('collect');
        renderHud();
        if(count>0)persist();
      },
      onComplete(){
        book.monsoon={leg:chapters.length-1,complete:true};
        book.selected=0;
        updateChapterLink();
        persist();
        saveRecord();
        music.playEffect('complete');
        openPanel('end');
      }
    });
    raceLeg=replay || book.monsoon?.complete?0:book.monsoon?.leg??0;
    missingAction=false;
    beginPlay();
    if(savedRun && race.loadState(savedRun))race.setPaused(false);
    else race.start(raceLeg);
    syncGhost();
    buildTrack();
    $('raceCanvas').setAttribute('aria-label',tr('Run ahead of the rain. Jump again in midair.','ಮಳೆಗಾಳಿಗಿಂತ ಮುಂದೆ ಓಡಿ. ಗಾಳಿಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ಜಿಗಿಯಿರಿ.'));
    $('raceCanvas').focus({preventScroll:true});
    renderHud();
    persist();
  }
  function leaveGame(){
    if(!playing)return;
    persist();
    currentEngine().setPaused(true);
    discardInput();
    music.pauseMusic();
    clearInterval(saveTimer);
    clearTimeout(hintTimer);
    clearTimeout(changeTimer);
    cancelAnimationFrame(routeFrame);
    $('changeover').hidden=true;
    $('trailTrack').hidden=true;
    playing=false;
    highlightRace=!!race && !book.monsoon?.complete;
    race?.destroy();
    race=null;
    missingAction=false;
    syncScreen();
    render();
  }
  function home(){
    closePanel(false);
    leaveGame();
    primaryAction().focus({preventScroll:true});
  }
  function replaceFragment(fragment) {
    if(location.hash===fragment)return;
    try { history.replaceState(history.state,'',fragment); } catch { /* The offline document may use an opaque origin. */ }
  }
  function updateChapterLink() { replaceFragment('#'+chapter().id); }
  function choose(i){
    if(!validIndex(i))return;
    home();
    highlightRace=false;
    book.selected=i;
    updateChapterLink();
    persist();
    render();
    music.playEffect('page');
    window.scrollTo({top:0,behavior:'instant'});
    $('startButton').focus({preventScroll:true});
  }
  function head(eyebrow,title,closable=true){
    return '<div class="modal-head"><div><p class="modal-eyebrow">'+eyebrow+'</p><h2 id="panelTitle" tabindex="-1">'+title+'</h2></div>'+(closable?'<button class="square" data-action="close" aria-label="'+tr('Close','ಮುಚ್ಚಿ')+'">'+icon('close')+'</button>':'')+'</div>';
  }
  function transferView() {
    const note=tr('Use the same file to continue your journey on another device.','ಮತ್ತೊಂದು ಸಾಧನದಲ್ಲಿ ಪಯಣ ಮುಂದುವರಿಸಲು ಈ ಫೈಲನ್ನು ಬಳಸಿ.');
    return head('FIELD JOURNAL',tr('Transfer progress','ಪಯಣ ವರ್ಗಾಯಿಸಿ'))+
      '<p class="transfer-intro">'+note+'</p><div class="transfer-options"><section>'+
      '<h3>'+tr('Take a copy','ಒಂದು ಪ್ರತಿ ತೆಗೆದುಕೊಳ್ಳಿ')+'</h3><p>'+
      tr('Save your field notes, words, rubbings, seals and trail positions in one file.','ನಿಮ್ಮ ಟಿಪ್ಪಣಿಗಳು, ಪದಗಳು, ಪ್ರತಿಗಳು, ಮುದ್ರೆಗಳು ಮತ್ತು ಹಾದಿಯಲ್ಲಿ ತಲುಪಿದ ಸ್ಥಳಗಳನ್ನು ಒಂದೇ ಫೈಲಿನಲ್ಲಿ ಉಳಿಸಿ.')+
      '</p>'+button('export-journal',tr('Download journal file','ದಿನಚರಿ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'),'journal-quiz','download')+
      '</section><section><h3>'+tr('Bring a journal','ದಿನಚರಿ ಸೇರಿಸಿ')+'</h3><p>'+
      tr('Choose a saved journal file to combine its discoveries with the ones on this device.','ಉಳಿಸಿದ ದಿನಚರಿ ಫೈಲನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಅದರ ವಿವರಗಳು ಈ ಸಾಧನದಲ್ಲಿನ ಪಯಣಕ್ಕೆ ಸೇರುತ್ತವೆ.')+
      '</p>'+button('choose-journal',tr('Import journal file','ದಿನಚರಿ ಫೈಲ್ ಸೇರಿಸಿ'),'journal-quiz','book')+
      '<input id="transferFile" type="file" accept=".json,application/json" hidden></section></div>'+
      '<p id="transferStatus" role="status" aria-live="polite"></p>'+
      button('return-journal',tr('Back to journal','ದಿನಚರಿಗೆ ಹಿಂತಿರುಗಿ'),'journal-quiz','book');
  }
  function exportJournal() {
    const status=$('transferStatus');
    if(!status)return;
    try {
      persist();
      const contents=window.JournalTransfer.encode(book,chapters);
      const url=URL.createObjectURL(new Blob([contents],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=url;
      link.download='stone-chronicles-journal.json';
      link.hidden=true;
      panel.append(link);
      link.click();
      link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent=tr('Journal download started.','ದಿನಚರಿ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಆರಂಭವಾಗಿದೆ.');
    } catch {
      status.textContent=tr('The journal file could not be created. Try again.','ದಿನಚರಿ ಫೈಲ್ ಸಿದ್ಧಪಡಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
    }
  }
  async function importJournal(event) {
    const input=event.currentTarget;
    const file=input.files[0];
    if(!file)return;
    input.value='';
    const status=$('transferStatus');
    const chooser=$('panelInner').querySelector('[data-action="choose-journal"]');
    const stillOpen=()=>panel.open && panelKind==='transfer' && input===$('transferFile');
    chooser.disabled=true;
    try {
      if(file.size>window.JournalTransfer.maxBytes){
        status.textContent=tr('Choose a journal file of 128 KiB or less.','೧೨೮ ಕಿಬಿ ಅಥವಾ ಅದಕ್ಕಿಂತ ಚಿಕ್ಕ ದಿನಚರಿ ಫೈಲನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
        return;
      }
      const incoming=window.JournalTransfer.decode(await file.text(),chapters);
      if(!stillOpen())return;
      persist();
      const oldSelection=book.selected;
      const combined=window.JournalTransfer.merge(book,incoming,{activeChapter:playing?book.selected:null,activeMonsoon:!!race});
      Object.assign(book,combined);
      if(!playing)highlightRace=!!book.monsoon && !book.monsoon.complete && !currentPlace().run;
      persist();
      if(oldSelection!==book.selected){updateChapterLink();journalChapter=book.selected;}
      render();
      const found=book.places.reduce((count,p)=>count+p.notes.filter(Boolean).length,0);
      status.textContent=storageAvailable
        ? tr('Journal imported. Your collection has '+found+' of '+totalNotes+' notes.','ದಿನಚರಿ ಸೇರಿಸಲಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಸಂಗ್ರಹದಲ್ಲಿ '+number(totalNotes)+'ರಲ್ಲಿ '+number(found)+' ಟಿಪ್ಪಣಿಗಳಿವೆ.')
        : tr('Journal imported for this session. Download a copy to keep it.','ಈ ಅವಧಿಗೆ ದಿನಚರಿ ಸೇರಿಸಲಾಗಿದೆ. ಪಯಣ ಉಳಿಸಲು ಒಂದು ಪ್ರತಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.');
      if(storageAvailable && book.words.length)status.textContent+=' '+tr('Words learned · ','ಕಲಿತ ಪದಗಳು · ')+number(book.words.length)+'/'+number(vocabulary.length);
      music.playEffect('page');
    } catch {
      if(stillOpen())status.textContent=tr('Choose a valid Stone Chronicles journal file (.json).','ಕಲ್ಲಿನ ಕಥೆಗಳು ಆಟದ ಮಾನ್ಯ ದಿನಚರಿ ಫೈಲನ್ನು (.json) ಆಯ್ಕೆಮಾಡಿ.');
    } finally {
      if(stillOpen())chooser.disabled=false;
    }
  }
  async function printJournal() {
    const publication=cleanupPanel;
    const control=$('panelInner').querySelector('[data-action="print-now"]');
    if(!publication?.print || !control || control.disabled)return;
    control.disabled=true;
    try {
      await publication.print();
    } catch {
      if(publication===cleanupPanel)$('printStatus').textContent=tr('Use the browser’s Print menu to save this journal.','ದಿನಚರಿ ಉಳಿಸಲು ಬ್ರೌಸರ್‌ನ ಮುದ್ರಣ ಆಯ್ಕೆಯನ್ನು ಬಳಸಿ.');
    } finally {
      if(publication===cleanupPanel)control.disabled=publication.empty;
    }
  }
  function guide(){
    const row=(key,caption)=>'<div class="instruction">'+key+caption+'</div>';
    const touch=matchMedia('(pointer:coarse)').matches;
    let move=keys(['←','→']), jump=keys(['Space']), study=keys(['E']), pause=keys(['P']);
    if(pad.connected){
      move=keys(['←','→']);jump=keys(['A']);study=keys(['X']);pause=keys(['Start']);
    }else if(touch){
      move=icon('left')+icon('right');jump=icon('jump');study=icon('water');pause=icon('pause');
    }
    return head('DECCAN ARCADE',tr('How to play','ಆಡುವ ವಿಧಾನ'))+
      '<p class="modal-copy">'+tr('Find three gold fragments in each town. Reach the pavilion on the right to travel onward. Then outrun the monsoon to bring the journal home.',
        'ಪ್ರತಿ ಊರಿನಲ್ಲಿ ಮೂರು ಚಿನ್ನದ ತುಣುಕುಗಳನ್ನು ಹುಡುಕಿ. ಬಲಗಡೆಯ ಮಂಟಪ ತಲುಪಿದಾಗ ಮುಂದಿನ ಪಯಣ ಆರಂಭವಾಗುತ್ತದೆ. ಕೊನೆಗೆ ಮಳೆಗಾಳಿಗಿಂತ ವೇಗವಾಗಿ ಓಡಿ ದಿನಚರಿಯನ್ನು ಹಂಪಿಗೆ ತಲುಪಿಸಿ.')+'</p>'+
      row(move,touch?tr('Slide between the arrows to turn.','ದಿಕ್ಕು ಬದಲಿಸಲು ಬಾಣಗಳ ನಡುವೆ ಬೆರಳು ಸರಿಸಿ.'):tr('Move left or right.','ಎಡಕ್ಕೆ ಅಥವಾ ಬಲಕ್ಕೆ ನಡೆಯಿರಿ.'))+
      row(jump,tr('Hold to jump higher. In the Monsoon Run, jump again in midair.','ಎತ್ತರಕ್ಕೆ ಜಿಗಿಯಲು ಒತ್ತಿ ಹಿಡಿಯಿರಿ. ಮಳೆಗಾಲದ ಓಟದಲ್ಲಿ ಗಾಳಿಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ಜಿಗಿಯಿರಿ.'))+
      row(study,tr('Use a glowing sign or return to a missed fragment at the exit.','ಫಲಕ ಓದಿ ಅಥವಾ ಮಂಟಪದಿಂದ ಬಿಟ್ಟ ತುಣುಕಿನ ಬಳಿ ಹಿಂತಿರುಗಿ.'))+
      row(pause,tr('Pause, change sound or swap touch controls.','ವಿರಾಮ ನೀಡಿ, ಧ್ವನಿ ಅಥವಾ ಗುಂಡಿಗಳ ಸ್ಥಾನ ಬದಲಿಸಿ.'))+
      '<div class="modal-actions">'+button(playing?'resume':primaryAction().dataset.action,playing?tr('Resume','ಮುಂದುವರಿಸಿ'):primaryAction().textContent,'primary','play')+'</div>';
  }
  function pauseMenu(){
    const ghost=timedAttempt && race && personalBest?.track?
      button('toggle-ghost',ghostEnabled?tr('Hide ghost','ನೆರಳು ಮರೆಮಾಡಿ'):tr('Show ghost','ನೆರಳು ತೋರಿಸಿ'),'soft-button','controller'):'';
    const status=race?tr('Monsoon Run','ಮಳೆಗಾಲದ ಓಟ')+' · '+number(raceLeg+1)+' / '+number(chapters.length):
      number(fragmentCount)+' / '+number(3)+' '+tr('fragments','ತುಣುಕುಗಳು');
    const swap=matchMedia('(any-pointer:coarse)').matches?button('swap',
      leftJump?tr('Move jump to right','ಜಿಗಿತದ ಗುಂಡಿ ಬಲಕ್ಕೆ'):tr('Move jump to left','ಜಿಗಿತದ ಗುಂಡಿ ಎಡಕ್ಕೆ'),'soft-button','jump'):'';
    const best=race && personalBest?tr(' · Best ',' · ಉತ್ತಮ ಸಮಯ ')+clockText(personalBest.time):'';
    return head(tr('PAUSED','ವಿರಾಮ'),local(chapters[stageIndex()].name))+
      '<p class="pause-progress">'+status+best+'</p><div class="pause-controls">'+
      button('close',tr('Resume','ಮುಂದುವರಿಸಿ'),'primary','play')+
      button('chapters',tr('Choose a chapter','ಅಧ್ಯಾಯ ಆರಿಸಿ'),'secondary','map')+
      button('journal',tr('Field journal','ದಿನಚರಿ'),'soft-button','book')+
      button('help',tr('Controls','ಆಡುವ ವಿಧಾನ'),'soft-button','controller')+
      button('sound',book.sound?tr('Mute sound','ಧ್ವನಿ ನಿಲ್ಲಿಸಿ'):tr('Enable sound','ಧ್ವನಿ ಆನ್ ಮಾಡಿ'),'soft-button',book.sound?'sound':'mute')+swap+ghost+'</div>';
  }
  function homecoming(){
    const state=race.exportState();
    const stat=(label,value,special=false)=>'<div><dt>'+label+'</dt><dd'+(special?' class="record"':'')+'>'+value+'</dd></div>';
    const raceTime=time=>clockText(time)+'.'+number(Math.floor(time*10)%10);
    return head(tr('BACK IN HAMPI','ಮರಳಿ ಹಂಪಿಗೆ'),tr('Journal delivered','ದಿನಚರಿ ತಲುಪಿತು'),false)+
      '<img class="homecoming" src="'+art.cover+'" alt="">'+
      '<p class="modal-copy">'+local(story.monsoon.ending)+'</p>'+
      '<div class="victory-tally">'+icon('gem')+number(totalNotes)+' '+tr('fragments','ತುಣುಕುಗಳು')+
      '<span>✦ '+number(state.lights)+' / '+number(state.total)+' '+tr('fireflies','ಮಿಂಚುಹುಳುಗಳು')+'</span></div>'+
      '<dl class="race-score">'+stat(tr('Run time','ಓಟದ ಸಮಯ'),raceTime(state.time))+
      stat(tr('Retries','ಮರುಪ್ರಯತ್ನಗಳು'),number(state.retries))+
      (personalBest?stat(newRecord?tr('New best','ಹೊಸ ದಾಖಲೆ'):tr('Best time','ಉತ್ತಮ ಸಮಯ'),raceTime(personalBest.time),newRecord):'')+'</dl>'+
      '<div class="modal-actions">'+button('race-replay',personalBest?.track && ghostEnabled?tr('Race your ghost','ನಿಮ್ಮ ನೆರಳಿನ ಜೊತೆ ಓಡಿ'):tr('Race again','ಮತ್ತೆ ಓಡಿ'),'primary','reset')+
      button('journal',tr('Read your journal','ದಿನಚರಿ ಓದಿ'),'secondary','book')+
      button('home',tr('Home','ಮುಖಪುಟ'),'soft-button','home')+'</div>';
  }
  function setPanel(){
    let html='';
    cleanupPanel?.();cleanupPanel=null;
    const inAtlas = panelKind==='atlas' || panelKind==='timeline';
    const inJournal=['journal','rubbing','transfer','print-journal','words','karez'].includes(panelKind);
    panel.classList.toggle('paper',inAtlas || inJournal);
    panel.classList.toggle('finish-panel',panelKind==='end');
    panel.classList.toggle('words-panel',panelKind==='words');
    panel.classList.toggle('karez-panel',panelKind==='karez');
    panel.classList.toggle('print-preview',panelKind==='print-journal');
    panel.classList.toggle('atlas-panel',inAtlas);
    if(panelKind==='help'){
      html=guide();
    }else if(panelKind==='karez'){
      html=head('BIDAR',local(KarezContent.name))+'<div id="karezLab"></div>';
    }else if(panelKind==='words'){
      html=head('WORD WORKSHOP',tr('Kannada word game','ಕನ್ನಡ ಪದಗಳ ಆಟ'))+'<div id="wordGame"></div>';
    }else if(panelKind==='atlas'){
      html=head('FIELD ATLAS',tr('Karnataka field atlas','ಕರ್ನಾಟಕದ ನಕ್ಷೆ'))+'<div id="atlasSpread"></div>';
    }else if(panelKind==='timeline'){
      html=head('FIELD ATLAS',tr('Karnataka timeline','ಕರ್ನಾಟಕದ ಕಾಲರೇಖೆ'))+'<div id="timelineGame"></div>';
    }else if(panelKind==='journal'){
      html=head('FIELD JOURNAL',tr('Field journal','ಪಯಣದ ದಿನಚರಿ'))+'<div id="fieldBook"></div>';
    }else if(panelKind==='transfer'){
      html=transferView();
    }else if(panelKind==='print-journal'){
      html=head('FIELD JOURNAL',tr('Print your discoveries','ನಿಮ್ಮ ಟಿಪ್ಪಣಿಗಳನ್ನು ಮುದ್ರಿಸಿ'))+
        '<div class="print-actions">'+button('print-now',tr('Print or save PDF','ಮುದ್ರಿಸಿ ಅಥವಾ PDF ಉಳಿಸಿ'),'journal-quiz','print')+
        button('return-journal',tr('Back to journal','ದಿನಚರಿಗೆ ಹಿಂತಿರುಗಿ'),'journal-quiz','book')+'</div><p id="printStatus" role="status"></p><div id="printPages"></div>';
    }else if(panelKind==='rubbing'){
      const [i,j]=printLocation;
      html=head('PRINT WORKSHOP',local(chapters[i].notes[j].title))+'<div id="rubbingBench"></div><button class="journal-quiz" data-action="return-journal">'+icon('book')+tr('Back to journal','ದಿನಚರಿಗೆ ಹಿಂತಿರುಗಿ')+'</button>';
    }else if(panelKind==='pause'){
      html=pauseMenu();
    }else if(panelKind==='quiz'){
      const q=chapters[questionChapter].quiz;
      const correct=quizResponse===q.answer;
      html=head('FIELD QUESTION',local(chapters[questionChapter].name),false)+'<p class="modal-copy">'+local(q.prompt)+'</p><div class="quiz-choices">'+q.options.map((o,i)=>'<button class="soft-button" data-answer="'+i+'" aria-pressed="'+(quizResponse===i)+'" '+(correct?'disabled':'')+'>'+icon(quizResponse===i&&correct?'check':'chevron')+local(o)+'</button>').join('')+'</div><p class="quiz-feedback" aria-live="polite">'+(quizResponse===null?'':correct?tr('Correct! ','ಸರಿಯಾದ ಉತ್ತರ! ')+local(q.explanation):tr('Try again. The field notes hold a clue.','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ದಿನಚರಿಯ ಟಿಪ್ಪಣಿಗಳಲ್ಲಿ ಸುಳಿವಿದೆ.'))+'</p><div class="modal-actions">'+button('after',correct?tr('Continue','ಮುಂದುವರಿಸಿ'):tr('Return','ಹಿಂತಿರುಗಿ'),correct?'primary':'secondary','chevron')+'</div>';
    }else if(panelKind==='end'){
      html=homecoming();
    }
    $('panelInner').innerHTML=html;
    if(panelKind==='karez'){
      cleanupPanel=window.TrailKarez.mount($('karezLab'),{
        lang:book.lang,earned:book.karezSeal,
        onComplete(){if(!book.karezSeal){book.karezSeal=true;persist();music.playEffect('answer');}},
        onExit:exitPanel
      });
    }else if(panelKind==='words'){
      cleanupPanel=window.TrailWordGame.mount($('wordGame'),{
        words:vocabulary,chapters,lang:book.lang,selected:wordParent==='journal'?journalChapter:book.selected,
        initialWordId:wordStart,solved:book.words,
        onSolve(id){
          if(!book.words.includes(id) && vocabulary.some(w=>w.id===id)){
            book.words.push(id);persist();music.playEffect('answer');
          }
        },
        onExit:exitPanel
      });
    }else if(panelKind==='journal'){
      cleanupPanel=window.FieldBook.mount($('fieldBook'),{
        book,chapters,lang:book.lang,images:art,selected:journalChapter,
        onSelect(i){journalChapter=i;}
      });
    }else if(panelKind==='transfer'){
      $('transferFile').addEventListener('change',importJournal);
    }else if(panelKind==='print-journal'){
      cleanupPanel=window.JournalPrint.mount($('printPages'),{chapters,book,lang:book.lang,images:art});
      $('panelInner').querySelector('[data-action="print-now"]').disabled=cleanupPanel.empty;
    }else if(inAtlas){
      const places=chapters.map((ch,i)=>({...ch,...window.TrailAtlasData.places[i]}));
      if(panelKind==='atlas'){
        cleanupPanel=window.TrailAtlasView.mount($('atlasSpread'),{
          places,images:art,lang:book.lang,selected:atlasSite,seals:book.timelineSeals,
          onSelect(index){atlasSite=index;},
          onTravel(index){choose(index);start();}
        });
      }else{
        cleanupPanel=window.TrailTimeline.mount($('timelineGame'),{
          places,lang:book.lang,
          onComplete(){
            if(!book.timelineSeals.includes(places.length))book.timelineSeals.push(places.length);
            persist();music.playEffect('answer');
          },
          onExit(){openPanel('atlas');}
        });
      }
    }else if(panelKind==='rubbing'){
      const [i,j]=printLocation;
      cleanupPanel=window.TrailRubbing.mount($('rubbingBench'),{chapter:i,index:j,lang:book.lang,onComplete(){
        book.places[i].prints[j]=true;
        persist();music.playEffect('answer');
      }});
    }
    $('navJournal').classList.toggle('current',inJournal && panelKind!=='words');
    $('navAtlas').classList.toggle('current',inAtlas);
    $('wordMenu').classList.toggle('current',panelKind==='words');
  }
  function openPanel(kind){
    if(linkedJournalPanel() && journalPaths[kind])replaceFragment(journalPaths[kind]);
    backdropPress=null;
    if(!panel.open)lastFocus=document.activeElement;
    if(playing){
      if(!$('changeover').hidden)finishChangeover();
      currentEngine().setPaused(true);
      discardInput();
      persist();
      music.pauseMusic();
    }
    panelKind=kind;
    renderStation();
    setPanel();
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    $('panelTitle').focus({preventScroll:true});
  }
  function closePanel(resume=true){
    if(linkedJournalPanel())updateChapterLink();
    backdropPress=null;
    cleanupPanel?.();cleanupPanel=null;
    if(panel.open)panel.close();
    panelKind='';
    renderStation();
    $('navJournal').classList.remove('current');
    $('navAtlas').classList.remove('current');
    $('wordMenu').classList.remove('current');
    if(playing && resume && !currentEngine().exportState()?.finished){
      currentEngine().setPaused(false);music.playScene(stageIndex());currentCanvas().focus({preventScroll:true});
    }else if(!playing&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  }
  function exitPanel(){
    if(panelKind==='help' && playing){openPanel('pause');return;}
    if(panelKind==='karez' && karezParent){
      openPanel(karezParent);
      if(karezParent==='journal')$('panelInner').querySelector('[data-action="karez"]')?.focus();
      return;
    }
    if(panelKind==='words' && wordParent){openPanel(wordParent);return;}
    if(panelKind==='timeline'){openPanel('atlas');return;}
    if(panelKind==='atlas'&&atlasParent){openPanel(atlasParent);return;}
    if(['rubbing','transfer','print-journal'].includes(panelKind)){openPanel('journal');return;}
    if(playing && currentEngine().exportState()?.finished){
      if(panelKind==='quiz')openPanel('journal');
      else if(panelKind==='journal')openPanel('end');
      else home();
    }else if(panelKind==='quiz')openPanel('journal');
    else closePanel();
  }
  function fullScreenLabel(){
    const label=document.fullscreenElement?tr('Exit full screen','ಪೂರ್ಣ ಪರದೆಯಿಂದ ಹೊರಬನ್ನಿ'):tr('Full screen','ಪೂರ್ಣ ಪರದೆ');
    for(const id of ['fullButton','fullGameButton'])actionIcon(id,'expand',label);
  }
  document.addEventListener('fullscreenchange',fullScreenLabel);
  async function fullscreen(){
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{
      if(playing)showHint(tr('Full screen is unavailable in this browser.','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪೂರ್ಣ ಪರದೆ ಲಭ್ಯವಿಲ್ಲ.'));
      else $('fullButton').hidden=true;
    }
  }
  function openQuiz(i){
    questionChapter=i;quizResponse=null;openPanel('quiz');
  }
  function runAction(action){
    switch(action){
      case 'home':home();break;
      case 'chapters':{
        home();
        const selected=$('chapterGrid').querySelector('[aria-pressed="true"]');
        selected.focus({preventScroll:true});
        selected.scrollIntoView({block:'nearest'});
        break;
      }
      case 'toggle-ghost':
        ghostEnabled=!ghostEnabled;
        try {localStorage.setItem(GHOST_KEY,JSON.stringify({enabled:ghostEnabled}));} catch {}
        syncGhost();
        setPanel();
        panel.querySelector('[data-action="toggle-ghost"]').focus();
        break;
      case 'swap':
        leftJump=!leftJump;
        $('touchPad').classList.toggle('left-jump',leftJump);
        try {localStorage.setItem(TOUCH_KEY,JSON.stringify({enabled:leftJump}));} catch {}
        setPanel();
        panel.querySelector('[data-action="swap"]').focus();
        break;
      case 'travel-journal':
        if(playing && !race && journalChapter===book.selected && !engine.exportState().finished)closePanel();
        else {choose(journalChapter);start();}
        break;
      case 'words':openWords();break;
      case 'race':startRace(false);break;
      case 'race-replay':startRace(true);break;
      case 'return-fragment':
      case 'station-words':
      case 'station-karez':readStation();break;
      case 'karez':if(window.TrailKarez)openKarez();break;
      case 'start':start();break;
      case 'help':openPanel('help');break;
      case 'journal':journalChapter=stageIndex();music.playEffect('page');openPanel('journal');break;
      case 'atlas':
        atlasParent=panelKind;
        atlasSite=panelKind==='journal'?journalChapter:stageIndex();
        music.playEffect('page');openPanel('atlas');break;
      case 'timeline':openPanel('timeline');break;
      case 'return-journal':openPanel('journal');break;
      case 'transfer':openPanel('transfer');break;
      case 'export-journal':exportJournal();break;
      case 'choose-journal':$('transferFile')?.click();break;
      case 'print-journal':openPanel('print-journal');break;
      case 'print-now':printJournal();break;
      case 'close':exitPanel();break;
      case 'resume':closePanel();break;
      case 'pause':if(playing)openPanel('pause');break;
      case 'expand':fullscreen();break;
      case 'sound':
        book.sound=!book.sound;music.setEnabled(book.sound);
        if(book.sound){music.activate();if(playing&&!panel.open)music.playScene(stageIndex());music.playEffect('page');}
        persist();render();
        if(panelKind==='pause'){
          setPanel();
          panel.querySelector('[data-action="sound"]').focus();
        }
        break;
      case 'after':openPanel('journal');break;
    }
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target)return;
    music.activate();
    if(target.dataset.action)runAction(target.dataset.action);
    else if(target.dataset.lang){
      book.lang=target.dataset.lang;persist();render();if(panel.open)setPanel();
    }else if(target.dataset.chapter!==undefined)choose(Number(target.dataset.chapter));
    else if(target.dataset.print!==undefined){
      const [i,j]=target.dataset.print.split(',').map(Number);
      if(!validIndex(i)||!Number.isInteger(j)||!book.places[i].notes[j])return;
      journalChapter=i;printLocation=[i,j];music.playEffect('page');openPanel('rubbing');
    }
    else if(target.dataset.review!==undefined){journalChapter=Number(target.dataset.review);openQuiz(journalChapter);}
    else if(target.dataset.answer!==undefined){
      quizResponse=Number(target.dataset.answer);
      if(quizResponse===chapters[questionChapter].quiz.answer){
        book.places[questionChapter].seal=true;persist();music.playEffect('answer');
      }
      setPanel();
      $('panelInner').querySelector(quizResponse===chapters[questionChapter].quiz.answer?'[data-action="after"]':'[data-answer="'+quizResponse+'"]')?.focus();
    }
  });
  panel.addEventListener('cancel',e=>{e.preventDefault();exitPanel();});
  function outsidePanel(e) {
    const box=panel.getBoundingClientRect();
    return e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom;
  }
  panel.addEventListener('pointerdown',e=>{
    backdropPress=e.target===panel && e.isPrimary && e.button===0 && outsidePanel(e)
      ? {x:e.clientX,y:e.clientY,id:e.pointerId} : null;
  });
  panel.addEventListener('pointercancel',()=>{backdropPress=null;});
  panel.addEventListener('click',e=>{
    const press=backdropPress;
    backdropPress=null;
    if(press && e.target===panel && outsidePanel(e) &&
      (e.pointerId===undefined || e.pointerId===press.id) &&
      Math.hypot(e.clientX-press.x,e.clientY-press.y)<10) exitPanel();
  });
  const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
  function syncInput(action){
    const down=padInput.has(action)||[...heldKeys.values(),...activePointers.values()].includes(action);
    currentEngine().setInput(action,down);
    document.querySelector('[data-control="'+action+'"]').classList.toggle('pressed',down);
  }
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(panel.open){
      if(panelKind==='atlas'&&e.code==='KeyM'&&!e.repeat){e.preventDefault();exitPanel();}
      return;
    }
    if(!playing){
      if(e.target===document.body && (e.code==='Enter' || e.code==='Space') && !e.repeat){
        e.preventDefault();
        primaryAction().click();
      }
      return;
    }
    if(e.code==='KeyE' && !e.repeat && readStation()){e.preventDefault();return;}
    const shortcut={Escape:'pause',KeyP:'pause',KeyJ:'journal',KeyM:'atlas'}[e.code];
    if(shortcut){
      e.preventDefault();if(!e.repeat)runAction(shortcut);return;
    }
    if(e.code==='Space' && e.target.closest?.('button, a[href], select, summary'))return;
    const action=bindings[e.code];
    if(action){e.preventDefault();if(!e.repeat){heldKeys.set(e.code,action);syncInput(action);}}
  });
  document.addEventListener('keyup',e=>{
    const action=heldKeys.get(e.code);
    if(action){heldKeys.delete(e.code);syncInput(action);}
  });
  document.querySelectorAll('[data-control]').forEach(el=>{
    el.addEventListener('pointerdown',e=>{
      if(!playing||panel.open)return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const action=el.dataset.control;
      activePointers.set(e.pointerId,action);syncInput(action);
    });
    el.addEventListener('pointermove',e=>{
      const previous=activePointers.get(e.pointerId);
      if(!previous || previous==='jump')return;
      const next=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-control]')?.dataset.control;
      if((next==='left' || next==='right') && next!==previous){
        activePointers.set(e.pointerId,next);
        syncInput(previous);
        syncInput(next);
      }
    });
    function release(e){
      const action=activePointers.get(e.pointerId);
      if(action){activePointers.delete(e.pointerId);syncInput(action);}
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,release);
    el.addEventListener('contextmenu',e=>e.preventDefault());
  });
  window.addEventListener('blur',()=>{if(playing&&!panel.open){discardInput();persist();}});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && playing && !panel.open)openPanel('pause');
  });
  window.addEventListener('hashchange',()=>{
    const linkedPanel=linkedJournalPanel();
    if(linkedPanel){runAction(linkedPanel);return;}
    const next=linkedChapter();
    if(next>=0 && (next!==book.selected || panel.open)) choose(next);
  });
  window.addEventListener('pagehide',persist);
  persist();
  render();
  syncScreen();
  if(linkedJournalPanel())runAction(linkedJournalPanel());
})();
