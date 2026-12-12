(() => {
  'use strict';

  const format = 'deccan-arcade.stone-chronicles.journal';
  const maxBytes = 128 * 1024;

  function fail(code) {
    const error = new Error(code);
    error.name = 'JournalTransferError';
    error.code = code;
    throw error;
  }

  function fields(value, required, optional=[]) {
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        !required.every(key => Object.hasOwn(value,key)) ||
        !Object.keys(value).every(key => required.includes(key) || optional.includes(key))) fail('INVALID_SCHEMA');
  }

  function flags(items, count) {
    if (!Array.isArray(items) || items.length !== count ||
        !items.every(v => typeof v === 'boolean')) fail('INVALID_FLAGS');
    return items.slice();
  }

  function bound(n,min,max) {
    if (!Number.isFinite(n)) fail('INVALID_RUN');
    return Math.max(min,Math.min(max,n));
  }

  function checkedRun(value, chapter, index) {
    if (value === null) return null;
    fields(value, ['v','found','finished','dir','checkpoint','x','y'], ['motion']);
    const level = window.TrailEngine.getSaveBounds(chapter.id);
    if (value.v !== 1 || !level || value.finished !== false ||
        ![-1,1].includes(value.dir) || !level.posts.includes(value.checkpoint)) fail('INVALID_RUN');
    const run = {
      v:1, chapter:index, found:flags(value.found, chapter.notes.length), finished:false,
      dir:value.dir, checkpoint:value.checkpoint, x:bound(value.x,6,level.maxX), y:bound(value.y,10,level.maxY)
    };
    if (Object.hasOwn(value,'motion')) {
      const m = value.motion;
      if (chapter.id !== 'pattadakal') fail('INVALID_RUN');
      fields(m,['time','vx','vy','drift','riding']);
      if (![-1,0,1].includes(m.riding)) fail('INVALID_RUN');
      run.motion = {
        time:bound(m.time,0,1e9), vx:bound(m.vx,-118,118), vy:bound(m.vy,-265,360),
        drift:bound(m.drift,-100,100), riding:m.riding
      };
      // The engine checks deck position against the restored ferry clock before attaching a rider.
    }
    return run;
  }

  function journalPlace(value, chapter, index) {
    fields(value,['id','notes','prints','done','seal','run']);
    const notes = flags(value.notes,chapter.notes.length);
    const prints = flags(value.prints,chapter.notes.length);
    const run = checkedRun(value.run,chapter,index);
    if (typeof value.done !== 'boolean' || typeof value.seal !== 'boolean' ||
        (value.done && !notes.every(Boolean)) || (value.seal && !value.done) ||
        prints.some((printed,i) => printed && !notes[i]) ||
        run?.found.some((found,i) => found && !notes[i])) fail('INVALID_FLAGS');
    return {notes,prints,done:value.done,seal:value.seal,run};
  }

  function emptyPlace(chapter) {
    return {notes:chapter.notes.map(()=>false),prints:chapter.notes.map(()=>false),done:false,seal:false,run:null};
  }

  function wordIds(value) {
    if (!Array.isArray(value)) fail('INVALID_WORDS');
    if (!value.length) return [];
    const catalog = window.TrailWords;
    if (!Array.isArray(catalog) || value.length > catalog.length) fail('INVALID_WORDS');
    const known = new Set(catalog.map(word => word.id));
    if (new Set(value).size !== value.length) fail('INVALID_WORDS');
    for (const id of value) {
      if (typeof id !== 'string' || !known.has(id)) fail('INVALID_WORDS');
    }
    return [...value].sort();
  }

  function hasBidarWords(words) {
    return words.length > 0 && window.TrailWords.some(w => w.chapter === 'bidar' && words.includes(w.id));
  }

  function hasKarezSeal(book) {
    if (!Object.hasOwn(book,'karezSeal')) return false;
    if (typeof book.karezSeal !== 'boolean') fail('INVALID_SEALS');
    return book.karezSeal;
  }

  function checkedRaceRun(run,leg) {
    fields(run,['leg','checkpoint','collected','time','stageTime','retries']);
    const lastId=leg*4+3;
    if (run.leg!==leg || ![0,4,8,12].includes(run.checkpoint) ||
        !Number.isFinite(run.time) || run.time<0 || run.time>1e8 ||
        !Number.isFinite(run.stageTime) || run.stageTime<0 || run.stageTime>run.time ||
        !Number.isInteger(run.retries) || run.retries<0 || run.retries>1e7 ||
        !Array.isArray(run.collected) || run.collected.length>lastId+1) fail('INVALID_MONSOON');
    const ids=new Set();
    for (const id of run.collected) {
      if (!Number.isInteger(id) || id<0 || id>lastId || ids.has(id)) fail('INVALID_MONSOON');
      ids.add(id);
    }
    return {leg,checkpoint:run.checkpoint,collected:[...ids].sort((a,b)=>a-b),
      time:run.time,stageTime:run.stageTime,retries:run.retries};
  }

  function checkedMonsoon(state,places,withRun=Object.hasOwn(state??{},'run')) {
    fields(state,withRun ? ['leg','complete','run'] : ['leg','complete']);
    if (!Number.isInteger(state.leg) || state.leg<0 || state.leg>4 || typeof state.complete!=='boolean' ||
        (state.complete && state.leg!==4)) fail('INVALID_MONSOON');
    if (places.length!==5 || !Array.from(places).every(place=>place?.done===true && Array.isArray(place.notes) &&
        place.notes.length===3 && place.notes.filter(found=>found===true).length===3)) fail('INVALID_MONSOON');
    const milestone={leg:state.leg,complete:state.complete};
    if (withRun) {
      if (state.complete) fail('INVALID_MONSOON');
      milestone.run=checkedRaceRun(state.run,state.leg);
    }
    return milestone;
  }

  function normalize(value, chapters) {
    if (!value || value.format !== format) fail('WRONG_FORMAT');
    if (![1,2,3,4,5,6].includes(value.version)) fail('UNSUPPORTED_VERSION');
    const required = ['format','version','selected','timelineSeals','chapters'];
    if (value.version >= 2) required.push('words');
    if (value.version >= 4) required.push('karezSeal');
    if (value.version >= 5) required.push('monsoon');
    fields(value,required);
    const karezSeal = value.version >= 4 && hasKarezSeal(value);
    if (value.version === 4 && !karezSeal) fail('INVALID_SEALS');
    const words = value.version >= 2 ? wordIds(value.words) : [];
    const records = value.chapters;
    if (!Array.isArray(records) || !records.length || records.length>chapters.length) fail('INVALID_CHAPTERS');
    const byId = new Map(chapters.map((ch,i)=>[ch.id,i]));
    const seen = new Set();
    const places = chapters.map(emptyPlace);
    for (const rec of records) {
      if (!rec || !byId.has(rec.id) || seen.has(rec.id)) fail('INVALID_CHAPTERS');
      const i = byId.get(rec.id);
      seen.add(rec.id);
      places[i] = journalPlace(rec,chapters[i],i);
    }
    if (!seen.has(value.selected)) fail('INVALID_SELECTION');
    if ((value.version >= 3 || hasBidarWords(words)) && !seen.has('bidar')) fail('INVALID_CHAPTERS');
    const seals = value.timelineSeals;
    if (!Array.isArray(seals) || seals.length !== new Set(seals).size ||
        seals.some(n => !Number.isSafeInteger(n) || n<3 || n>records.length)) fail('INVALID_SEALS');
    const monsoon = value.version>=5 ? checkedMonsoon(value.monsoon,places,value.version===6) : null;
    return {selected:byId.get(value.selected), timelineSeals:[...seals].sort((a,b)=>a-b), places, words, karezSeal, monsoon};
  }

  function decode(text,chapters) {
    if (typeof text !== 'string') fail('INVALID_JSON');
    if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes) fail('TOO_LARGE');
    let data;
    try { data = JSON.parse(text); } catch { fail('INVALID_JSON'); }

    // JSON.parse resolves duplicate member names to the last value. Check the original
    // tokens too, including escaped member names, before trusting the parsed schema.
    const objects = [];
    for (const match of text.matchAll(/"(?:[^"\\]|\\[\s\S])*"|[{}]/g)) {
      const token = match[0];
      if (token === '{') { objects.push(new Set()); continue; }
      if (token === '}') { objects.pop(); continue; }
      let next = match.index + token.length;
      while (next<text.length && /[ \t\n\r]/.test(text[next])) next++;
      if (text[next] !== ':') continue;
      const key = JSON.parse(token);
      if (['__proto__','prototype','constructor'].includes(key)) fail('INVALID_KEY');
      const members = objects[objects.length-1];
      if (members.has(key)) fail('DUPLICATE_KEY');
      members.add(key);
    }
    return normalize(data,chapters);
  }

  function encode(book,chapters) {
    const words = wordIds(book.words === undefined ? [] : book.words);
    const transfer = {
      format, version:1, selected:chapters[book.selected]?.id, timelineSeals:[...book.timelineSeals],
      chapters:chapters.map((chapter,i) => {
        const {notes,prints,done,seal,run} = book.places[i];
        let position = null;
        if (run) {
          if (run.chapter !== i) fail('INVALID_RUN');
          position = {v:run.v,found:run.found,finished:run.finished??false,dir:run.dir??1,
            checkpoint:run.checkpoint??window.TrailEngine.getSaveBounds(chapter.id)?.posts[0],x:run.x,y:run.y};
          if (run.motion) {
            const {time,vx,vy,drift,riding} = run.motion;
            position.motion = {time,vx,vy,drift,riding};
          }
          position = checkedRun(position,chapter,i);
          delete position.chapter;
        }
        return {id:chapter.id,notes,prints,done,seal,run:position};
      })
    };
    const karezSeal = hasKarezSeal(book);
    if (book.monsoon!=null) {
      transfer.version = Object.hasOwn(book.monsoon,'run') ? 6 : 5;
      transfer.words = words;
      transfer.karezSeal = karezSeal;
      transfer.monsoon = book.monsoon;
    } else if (karezSeal) {
      transfer.version = 4;
      transfer.words = words;
      transfer.karezSeal = true;
    } else if (words.length) {
      transfer.version = 2;
      transfer.words = words;
    }
    // Validate every local page before omitting any blank page for a previous reader.
    const validated=normalize(transfer,chapters);
    if (transfer.version===6) transfer.monsoon=validated.monsoon;
    const bidar = transfer.chapters.find(ch => ch.id === 'bidar');
    if (bidar && transfer.version < 4) {
      const needsBidar = transfer.selected === 'bidar' || bidar.run || bidar.notes.some(Boolean) ||
        transfer.timelineSeals.includes(5) || hasBidarWords(words);
      if (needsBidar) {
        transfer.version = 3;
        transfer.words = words;
      } else {
        transfer.chapters = transfer.chapters.filter(ch => ch.id !== 'bidar');
      }
    }
    return JSON.stringify(transfer,null,2);
  }

  const unionFlags = (a,b) => a.map((v,i) => v || b[i]);
  function copyRun(run) {
    if (!run) return null;
    return {...run, found:[...run.found], ...(run.motion ? {motion:{...run.motion}} : {})};
  }

  function mergeRuns(a,b) {
    if (!a || !b) return copyRun(a || b);
    const rank = a.found.filter(Boolean).length-b.found.filter(Boolean).length ||
      a.checkpoint-b.checkpoint || a.x-b.x;
    const result = copyRun(rank<0 ? b : a);
    result.found = unionFlags(a.found,b.found);
    result.checkpoint = Math.max(a.checkpoint,b.checkpoint);
    return result;
  }

  function mergeMonsoon(local,incoming,activeMonsoon) {
    const a=local.monsoon==null ? null : checkedMonsoon(local.monsoon,local.places);
    const b=incoming.monsoon==null ? null : checkedMonsoon(incoming.monsoon,incoming.places);
    if (!a || !b) return a || b;
    const leg=Math.max(a.leg,b.leg);
    const best={leg,complete:a.complete || b.complete};
    const runs=[a.run,b.run].filter(Boolean);
    if (best.complete || !runs.length) return best;
    const onLeg=runs.filter(run=>run.leg===leg);
    const preferred=[...runs].sort((x,y)=>y.leg-x.leg || y.checkpoint-x.checkpoint || y.time-x.time)[0];
    const clock=activeMonsoon && a.run?.leg===leg ? a.run : preferred;
    const collected=[...new Set(runs.flatMap(run=>run.collected))].sort((x,y)=>x-y);
    // A v5 milestone may be further ahead without checkpoint or weather timing.
    // Carry lifetime pickups forward and start that leg at its first lantern.
    best.run={leg,checkpoint:Math.max(0,...onLeg.map(run=>run.checkpoint)),collected,
      time:clock.time,stageTime:clock.leg===leg ? clock.stageTime : 0,retries:clock.retries};
    return best;
  }

  function merge(currentBook,incoming,{activeChapter=null,activeMonsoon=false,switchSelection=false}={}) {
    if (currentBook.places.length !== incoming.places.length) fail('INVALID_CHAPTERS');
    const active = Number.isInteger(activeChapter) && activeChapter>=0 && activeChapter<currentBook.places.length;
    const localWords = wordIds(currentBook.words === undefined ? [] : currentBook.words);
    const remoteWords = wordIds(incoming.words === undefined ? [] : incoming.words);
    const localKarez = hasKarezSeal(currentBook);
    const remoteKarez = hasKarezSeal(incoming);
    const occupied = localKarez || localWords.length || currentBook.timelineSeals.length || currentBook.places.some(p => p.done || p.run || p.notes.some(Boolean));
    const places = currentBook.places.map((local,i) => {
      const remote = incoming.places[i];
      const done = local.done || remote.done;
      // Completion supersedes an unfinished run. A partial replay on an already
      // completed chapter remains resumable; an actively played local run keeps its position.
      const run = active && i===activeChapter && local.run ? copyRun(local.run) :
        mergeRuns(!done || local.done ? local.run : null, !done || remote.done ? remote.run : null);
      return {
        notes:unionFlags(local.notes,remote.notes), prints:unionFlags(local.prints,remote.prints),
        done, seal:local.seal || remote.seal, run
      };
    });
    return {...currentBook,places,words:[...new Set([...localWords,...remoteWords])].sort(),karezSeal:localKarez || remoteKarez,
      monsoon:mergeMonsoon(currentBook,incoming,activeMonsoon),
      selected:!active && !activeMonsoon && (switchSelection || !occupied) ? incoming.selected : currentBook.selected,
      timelineSeals:[...new Set([...currentBook.timelineSeals,...incoming.timelineSeals])].sort((a,b)=>a-b)};
  }

  window.JournalTransfer = Object.freeze({encode,decode,merge,maxBytes});
})();
