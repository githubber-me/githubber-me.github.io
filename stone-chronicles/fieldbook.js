(() => {
  'use strict';

  const node = (tag, name, text) => {
    const result = document.createElement(tag);
    if (name) result.className = name;
    if (text !== undefined) result.textContent = text;
    return result;
  };
  const icon = name => {
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(shape.namespaceURI, 'use');
    shape.setAttribute('aria-hidden', 'true');
    shape.setAttribute('focusable', 'false');
    use.setAttribute('href', '#' + name);
    shape.append(use);
    return shape;
  };
  function action(key, caption, symbol, style = '') {
    const button = node('button', 'fb-button ' + style);
    button.type = 'button';
    button.dataset.action = key;
    button.append(icon(symbol), node('span', '', caption));
    return button;
  }

  function mount(container, {book, chapters, lang = 'kn', images = {}, selected = 0, onSelect}) {
    const kn = lang === 'kn';
    const say = (en, kannada) => kn ? kannada : en;
    const local = value => kn ? value.kn : value.en;
    const format = new Intl.NumberFormat(kn ? 'kn-u-nu-knda' : 'en');
    const count = n => format.format(n);
    const root = node('div', 'field-book');
    root.lang = kn ? 'kn' : 'en';
    const placeFor = i => book.places?.[i] || {};
    const foundAt = i => chapters[i].notes.reduce((n, _, j) => n + (placeFor(i).notes?.[j] ? 1 : 0), 0);
    const capacity = chapters.reduce((n, c) => n + c.notes.length, 0);
    const discovered = chapters.reduce((n, _, i) => n + foundAt(i), 0);
    const vocabulary = window.TrailWords || [];
    const learned = new Set(book.words || []);
    const prints = chapters.reduce((sum, c, i) => sum + c.notes.filter((_, j) => placeFor(i).notes?.[j] && placeFor(i).prints?.[j]).length, 0);
    let active = Number.isInteger(selected) && chapters[selected] ? selected : 0;
    let version = 0;

    const summary = node('div', 'fb-summary');
    const counter = node('div', 'fb-stat');
    const countText = node('p', 'journal-count');
    countText.append(node('strong', '', count(discovered) + ' / ' + count(capacity)), document.createTextNode(' '),
      node('span', '', say('field notes', 'ಟಿಪ್ಪಣಿಗಳು')));
    if (prints) countText.append(node('span', 'fb-prints', ' · ' + count(prints) + ' ' + say(prints === 1 ? 'rubbing' : 'rubbings', 'ಪ್ರತಿಗಳು')));
    const meter = node('progress', 'fb-meter');
    meter.max = Math.max(1, capacity);
    meter.value = discovered;
    meter.setAttribute('aria-label', say('Field notes discovered', 'ದೊರೆತ ಟಿಪ್ಪಣಿಗಳು'));
    counter.append(countText, meter);
    const tools = node('div', 'journal-tools fb-tools');
    tools.append(action('atlas', say('Atlas','ನಕ್ಷೆ'),'map'),
      action('words', say('Word game','ಪದಗಳ ಆಟ') + ' · ' + count(learned.size) + '/' + count(vocabulary.length),'book'),
      action('transfer', say('Transfer progress','ಪಯಣ ವರ್ಗಾಯಿಸಿ'),'transfer'),
      action('print-journal', say('Print journal','ದಿನಚರಿ ಮುದ್ರಿಸಿ'),'print'));
    summary.append(counter, tools);
    root.append(summary);

    const index = node('div', 'fb-tabs');
    index.setAttribute('role', 'tablist');
    index.setAttribute('aria-label', say('Places','ತಾಣಗಳು'));
    const tabs = chapters.map((chapter, i) => {
      const tab = node('button', 'fb-tab', local(chapter.name));
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.id = 'fb-place-tab-' + i;
      tab.dataset.fbTab = String(i);
      tab.setAttribute('aria-controls', 'fb-selected-spread');
      index.append(tab);
      return tab;
    });
    root.append(index);
    const spread = node('article', 'journal-place fb-spread');
    spread.id = 'fb-selected-spread';
    spread.setAttribute('role', 'tabpanel');
    spread.tabIndex = 0;
    root.append(spread);

    function travel(i, primary = false) {
      const label = primary ? say('Explore ' + chapters[i].name.en, local(chapters[i].name) + ' ಸುತ್ತಾಡಿ')
        : say('Return to trail', 'ಹಾದಿಗೆ ಹಿಂತಿರುಗಿ');
      const button = action('travel-journal', label, 'play', primary ? 'fb-primary' : 'fb-return');
      button.dataset.place = String(i);
      return button;
    }

    function appendNotes(section, chapter, progress, i, renderVersion) {
      const notes = node('ol', 'fb-notes');
      chapter.notes.forEach((note, j) => {
        if (!progress.notes?.[j]) return;
        const row = node('li', 'fb-note');
        const specimen = node('div', 'fb-specimen');
        specimen.setAttribute('aria-hidden', 'true');
        if (window.renderSpecimen) specimen.innerHTML = window.renderSpecimen(i, j);
        const isPrint = Boolean(progress.prints?.[j]);
        if (isPrint && window.TrailRubbing?.finishedImage) {
          window.TrailRubbing.finishedImage(i, j).then(async src => {
            if (version !== renderVersion) return;
            const image = node('img', '');
            image.alt = '';
            image.src = src;
            await image.decode();
            if (version === renderVersion) specimen.replaceChildren(image);
          }).catch(() => {});
        }
        const text = node('div', 'fb-note-copy');
        text.append(node('h4', '', local(note.title)), node('p', '', local(note.body)));
        const rub = node('button', 'make-print fb-rub');
        rub.type = 'button';
        rub.dataset.print = i + ',' + j;
        rub.append(icon(isPrint ? 'check' : 'gem'), node('span', '', isPrint
          ? say('Rub again', 'ಮತ್ತೆ ಪ್ರತಿ ತೆಗೆಯಿರಿ') : say('Make a rubbing', 'ಉಜ್ಜಿ ಪ್ರತಿ ತೆಗೆಯಿರಿ')));
        text.append(rub);
        row.append(specimen, text);
        notes.append(row);
      });
      section.append(notes);
    }

    function appendExtras(section, chapter, progress, i) {
      const words = vocabulary.filter(w => w.chapter === chapter.id && learned.has(w.id));
      if (words.length) {
        const glossary = node('section', 'fb-glossary');
        glossary.append(node('h4', 'fb-section-title', say('Words collected', 'ಕಲಿತ ಪದಗಳು')));
        const definitions = node('dl', 'learned-words fb-words');
        words.forEach(w => {
          const entry = node('div', 'fb-word');
          const term = node('dt', '', w.word);
          term.lang = 'kn';
          const meaning = node('dd', '');
          const roman = node('i', '', w.roman);
          roman.lang = 'kn-Latn';
          meaning.append(roman, document.createTextNode(' · ' + local(w.meaning)));
          entry.append(term, meaning);
          definitions.append(entry);
        });
        glossary.append(definitions);
        section.append(glossary);
      }
      const karez = chapter.id === 'bidar' ? window.KarezContent : null;
      if (karez && book.karezSeal) {
        const achievement = node('section', 'karez-award fb-award');
        if (window.TrailKarezArt) achievement.append(window.TrailKarezArt.badge());
        const words = node('div', '');
        words.append(node('h4', 'fb-section-title', local(karez.seal)), node('p', '', local(karez.passage)));
        achievement.append(words);
        section.append(achievement);
      }
      const links = node('div', 'fb-chapter-actions');
      if (progress.done) {
        const quiz = node('button', 'fb-button');
        quiz.type = 'button';
        quiz.dataset.review = i;
        quiz.append(icon(progress.seal ? 'check' : 'book'), node('span', '', say('Chapter question', 'ಅಧ್ಯಾಯದ ಪ್ರಶ್ನೆ')));
        links.append(quiz);
      }
      if (karez) links.append(action('karez', say('Naubad water puzzle','ನೌಬಾದ್‌ನ ನೀರಿನ ಆಟ'),'water'));
      if (links.childElementCount) section.append(links);

      const allSources = [chapter.source, ...chapter.notes.filter((_,j) => progress.notes?.[j]).map(n => n.source)];
      if (karez && book.karezSeal) allSources.push(karez.source);
      const sources = new Map(allSources.filter(Boolean).map(s => [s.url,s]));
      if (sources.size) {
        const details = node('details', 'fb-sources');
        const summary = node('summary', '', say('Historical sources', 'ಇತಿಹಾಸದ ಆಕರಗಳು'));
        const list = node('ul', '');
        sources.forEach(source => {
          const li = node('li', '');
          const link = node('a', 'field-source', source.title);
          link.lang = 'en';
          link.href = source.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          li.append(link);
          list.append(li);
        });
        details.append(summary, list);
        section.append(details);
      }
    }

    function render() {
      version++;
      tabs.forEach((tab,i) => {
        tab.tabIndex = i === active ? 0 : -1;
        tab.setAttribute('aria-selected', String(i === active));
      });
      const chapter = chapters[active];
      if (!chapter) return;
      spread.setAttribute('aria-labelledby', tabs[active].id);
      const progress = placeFor(active);
      const total = chapter.notes.length;
      const found = foundAt(active);
      const left = node('div', 'fb-left');
      const card = node('div', 'fb-postcard');
      if (images[chapter.id]) {
        const scene = node('img', 'fb-scene');
        scene.alt = '';
        scene.src = images[chapter.id];
        card.append(scene);
      }
      if (progress.seal && window.JournalStamps) {
        const stamp = node('span', 'chapter-stamp fb-stamp');
        stamp.setAttribute('role', 'img');
        stamp.setAttribute('aria-label', say('Chapter seal earned','ಅಧ್ಯಾಯದ ಮುದ್ರೆ ದೊರೆತಿದೆ'));
        stamp.append(window.JournalStamps.render(chapter.id));
        card.append(stamp);
      }
      left.append(card);
      const caption = node('div', 'fb-caption');
      caption.append(node('h3', 'fb-place-title', local(chapter.name)), node('p', 'fb-period', local(chapter.dynasty) + ' · ' + local(chapter.period)));
      const chapterCount = node('p', 'fb-place-count', count(found) + ' / ' + count(total) + ' ' + say('field notes', 'ಟಿಪ್ಪಣಿಗಳು'));
      const marks = node('span', 'fb-marks');
      marks.setAttribute('aria-hidden', 'true');
      chapter.notes.forEach((_,j) => marks.append(node('i', progress.notes?.[j] ? 'found' : '')));
      chapterCount.prepend(marks);
      caption.append(chapterCount);
      if (found) caption.append(travel(active));
      left.append(caption);

      const right = node('div', 'fb-right');
      if (found) {
        appendNotes(right,chapter,progress,active,version);
      } else {
        const lead = node('div', 'fb-lead');
        lead.append(node('p', '', say('Find a glowing inscription fragment on this trail to uncover its first field note.',
          'ಈ ಹಾದಿಯಲ್ಲಿ ಹೊಳೆಯುವ ಶಾಸನದ ತುಣುಕನ್ನು ಹುಡುಕಿ. ಅದು ಇಲ್ಲಿನ ಮೊದಲ ಟಿಪ್ಪಣಿಯನ್ನು ತೆರೆಯುತ್ತದೆ.')), travel(active,true));
        right.append(lead);
      }
      appendExtras(right,chapter,progress,active);
      spread.replaceChildren(left,right);
    }

    function select(i, focus) {
      if (!chapters[i] || i === active) return;
      active = i;
      render();
      if (focus) tabs[i].focus({preventScroll:true});
      if (typeof onSelect === 'function') onSelect(i);
    }
    function click(event) {
      const tab = event.target.closest('[data-fb-tab]');
      if (tab && index.contains(tab)) select(Number(tab.dataset.fbTab), true);
    }
    function keydown(event) {
      const tab = event.target.closest('[role=tab]');
      if (!tab) return;
      const i = Number(tab.dataset.fbTab);
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      else return;
      event.preventDefault();
      event.stopPropagation();
      select(next, true);
    }
    index.addEventListener('click',click);
    index.addEventListener('keydown',keydown);
    render();
    container.replaceChildren(root);
    return () => {
      version++;
      index.removeEventListener('click',click);
      index.removeEventListener('keydown',keydown);
      root.remove();
    };
  }

  window.FieldBook = {mount};
})();
