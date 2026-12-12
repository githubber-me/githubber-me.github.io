(() => {
  'use strict';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function mount(container, {places, images, lang, selected, seals, onSelect, onTravel}) {
    const label = (en, kn) => lang === 'kn' ? kn : en;
    const layout = element('div', 'atlas-spread');
    const map = element('div', 'atlas-paper-map');
    const detail = element('article', 'atlas-place');
    const picture = element('img', 'atlas-scene');
    picture.alt = '';
    const region = element('div','atlas-description');
    region.setAttribute('aria-live','polite');
    region.setAttribute('aria-atomic','true');
    const actions = element('div', 'atlas-foot');
    const challenge = element('button', 'primary', label('Build the timeline', 'ಕಾಲರೇಖೆಯನ್ನು ರಚಿಸಿ'));
    challenge.dataset.action = 'timeline';
    const number = new Intl.NumberFormat(lang==='kn'?'kn-u-nu-knda':'en');
    const badges = seals.map(size => {
      const seal = element('span','atlas-seal',label(size+'-event timeline seal',number.format(size)+' ಘಟನೆಗಳ ಕಾಲರೇಖೆಯ ಮುದ್ರೆ'));
      seal.dataset.events = size;
      seal.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#check"/></svg> ');
      return seal;
    });
    const travel = element('button', 'atlas-travel');
    travel.type = 'button';
    travel.dataset.atlasTravel = '';
    travel.addEventListener('click', () => onTravel(selected));

    detail.append(picture, region, travel);
    layout.append(map, detail);
    actions.append(challenge, ...badges);
    container.replaceChildren(layout, actions);

    function selectSite(index) {
      selected = index;
      const place = places[index];
      const heading = element('h3','atlas-site-name',place.name[lang]);
      const dynasty = element('span','atlas-dynasty', place.dynasty[lang]);
      const date = element('p','atlas-date', place.date[lang]);
      const event = element('p','atlas-event',place.event[lang]);
      const sources = element('div','atlas-sources');
      for (const source of place.sources) {
        const link = element('a','atlas-source',source.title);
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        sources.append(link);
      }
      picture.src = images[place.id];
      region.replaceChildren(heading,dynasty,date,event,sources);
      travel.textContent = label('Play this chapter','ಈ ಅಧ್ಯಾಯ ಆಡಿ')+' →';
      onSelect(index);
    }

    selectSite(selected);
    const releaseMap = window.TrailAtlasMap(map,{places,selected,lang,onSelect:selectSite});
    return () => {
      releaseMap?.();
      container.replaceChildren();
    };
  }

  window.TrailAtlasView = {mount};
})();
