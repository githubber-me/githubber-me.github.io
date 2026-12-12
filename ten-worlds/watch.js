"use strict";
const get = selector => document.querySelector(selector);
const movie = get("#movie"), main = get("main"), list = get("#films");
const stage = get(".stage"), curtain = get(".play"), tray = get("#tray");
const language = {en:"English", kn:"Kannada"};
const clock = seconds => Math.floor(seconds/60) + ":" + String(Math.floor(seconds%60)).padStart(2,"0");
const lang = film => film.code.slice(0,2);
const names = film => film.title + (film.gloss ? " · " + film.gloss : "");
function text(tag, value, cls) {
  const elt = document.createElement(tag);
  elt.textContent = value;
  if (cls) elt.className = cls;
  return elt;
}
async function launch() {
  const response = await fetch("catalog.json");
  if (!response.ok) throw Error("Collection unavailable");
  const catalog = await response.json();
  let current, filter = "all", autoplay = true, chapter = -1, captions = false;
  const inFilter = film => filter === "all" || lang(film) === filter;
  const films = () => catalog.filter(inFilter);
  const fromURL = () => catalog.find(f => f.code === location.hash.slice(1)) || catalog[0];
  function neighbor(step) {
    const order = films();
    const i = order.indexOf(current);
    if (i < 0) return step > 0 ? order[0] : undefined;
    return order[i + step];
  }
  function play() {
    get(".error").hidden = true;
    movie.controls = true;
    curtain.hidden = true;
    movie.play().catch(err => {
      if (err.name === "AbortError") return;
      if (err.name === "NotAllowedError") {
        movie.controls = false;
        curtain.hidden = false;
      } else get(".error").hidden = false;
    });
  }
  function updateChapter() {
    const at = current.chapters.reduce((i, cue, j) => movie.currentTime >= cue.time ? j : i, 0);
    if (at === chapter) return;
    chapter = at;
    Array.from(tray.children).forEach((b, j) => j === at ? b.setAttribute("aria-current","time") : b.removeAttribute("aria-current"));
  }
  function renderChapters() {
    chapter = -1;
    tray.replaceChildren();
    for (const cue of current.chapters) {
      const b = document.createElement("button");
      const name = text("span",cue.title);
      name.lang = lang(current);
      b.append(text("time",clock(cue.time)), name);
      b.onclick = () => {
        movie.currentTime = cue.time;
        play();
        stage.scrollIntoView({block:"nearest"});
      };
      tray.append(b);
    }
    updateChapter();
  }
  function refresh() {
    document.querySelectorAll(".filters button").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.lang === filter)));
    get("#total").textContent = films().length+" films";
    for (const b of list.children) {
      const selected = b.film === current;
      b.hidden = !inFilter(b.film);
      if (selected) b.setAttribute("aria-current","true");
      else b.removeAttribute("aria-current");
      const sub = b.querySelector("small");
      sub.textContent = selected ? (movie.paused ? "Selected" : "Now playing") : language[lang(b.film)];
      if (selected) sub.prepend(curtain.querySelector("svg").cloneNode(true));
    }
    for (const [cls, dir] of [[".back",-1],[".forward",1]]) {
      const b = get(cls), target = neighbor(dir);
      b.disabled = !target;
      b.title = target ? names(target) : "";
    }
  }
  function select(film, start, remember=true) {
    if (!film) return;
    if (film === current) {
      if (start) play();
      stage.scrollIntoView({block:"nearest"});
      return;
    }
    if (current && movie.textTracks[0]) captions = movie.textTracks[0].mode === "showing";
    current = film;
    if (remember && location.hash !== "#"+film.code) history.pushState(null,"","#"+film.code);
    document.title = film.title + " · Ten Worlds";
    const title = get("#title");
    title.textContent = film.title;
    title.lang = lang(film);
    get("#gloss").textContent = film.gloss;
    get("#gloss").hidden = !film.gloss;
    get("#summary").textContent = film.description;
    get("#position").textContent = "Film " + String(catalog.indexOf(film)+1).padStart(2,"0") + " / 10";
    get("#language").textContent = language[lang(film)];
    get("#duration").textContent = clock(film.duration);
    movie.pause();
    movie.controls = false;
    movie.poster = "posters/"+film.code+".jpg";
    movie.setAttribute("aria-label",names(film));
    curtain.hidden = false;
    curtain.setAttribute("aria-label","Play "+names(film));
    get(".error").hidden = true;
    const track = document.createElement("track");
    track.kind = "subtitles";
    track.label = language[lang(film)];
    track.srclang = lang(film);
    track.src = "captions/"+film.code+".vtt";
    track.default = captions;
    movie.replaceChildren(track);
    movie.src = "media/"+film.code+".mp4";
    movie.load();
    if (captions) track.track.mode = "showing";
    renderChapters();
    refresh();
    const active = list.querySelector("[aria-current]");
    if (active && !active.hidden) {
      const r = active.getBoundingClientRect(), box = list.getBoundingClientRect();
      if (r.top < box.top || r.bottom > box.bottom) list.scrollTop += r.top-box.top;
    }
    if (start) {
      play();
      stage.scrollIntoView({block:"nearest"});
    }
  }
  for (const film of catalog) {
    const b = document.createElement("button");
    b.className = "film";
    b.film = film;
    const still = text("span","","still");
    const img = new Image();
    img.alt = "";
    img.src = "thumbnails/"+film.code+".jpg";
    still.append(img,text("time",clock(film.duration)));
    const title = text("span",film.title,"film-name");
    title.lang = lang(film);
    const box = document.createElement("span");
    box.append(title,text("small",""));
    b.append(still,box);
    b.title = names(film);
    b.onclick = () => select(film,true);
    list.append(b);
  }
  curtain.onclick = play;
  movie.onplaying = () => { curtain.hidden = true; refresh(); };
  movie.onpause = refresh;
  movie.ontimeupdate = updateChapter;
  movie.onended = () => {
    if (autoplay && neighbor(1)) select(neighbor(1),true);
    else {movie.controls = false; curtain.hidden = false; refresh();}
  };
  movie.onerror = () => { if (movie.error) get(".error").hidden = false; };
  get("#retry").onclick = () => {movie.load(); play();};
  get(".back").onclick = () => select(neighbor(-1),true);
  get(".forward").onclick = () => select(neighbor(1),true);
  get(".jump").onclick = () => {
    tray.hidden = !tray.hidden;
    get(".jump").setAttribute("aria-expanded",String(!tray.hidden));
    if (!tray.hidden) tray.scrollIntoView({block:"nearest"});
  };
  for (const btn of document.querySelectorAll(".filters button")) btn.onclick = () => {
    filter = btn.dataset.lang;
    refresh();
    list.scrollTop = 0;
  };
  get("#auto").onclick = () => {
    autoplay = !autoplay;
    get("#auto").setAttribute("aria-checked",String(autoplay));
  };
  get("#mode").onclick = () => {
    const wide = document.body.classList.toggle("theater");
    get("#mode").setAttribute("aria-pressed",String(wide));
    get("#mode use").setAttribute("href",wide ? "#split" : "#wide");
    get("#mode").title = wide ? "Exit theater mode" : "Theater mode";
  };
  window.addEventListener("hashchange",() => {
    const film = fromURL();
    if (!inFilter(film)) filter = "all";
    select(film,false,false);
  });
  function sizeList() {
    const height = tray.getBoundingClientRect().top || get(".transport").getBoundingClientRect().bottom;
    main.style.setProperty("--view-height",Math.max(460, height - stage.getBoundingClientRect().top)+"px");
  }
  new ResizeObserver(sizeList).observe(get(".view"));
  main.hidden = false;
  get("#status").hidden = true;
  select(fromURL(),false,false);
  sizeList();
}
launch().catch(() => {
  get("#status").hidden = false;
  get("#status").textContent = "Couldn’t load the collection. Please reload this page.";
});
