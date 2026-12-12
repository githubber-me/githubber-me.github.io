(() => {
  'use strict';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function mount(container, { chapters, book, lang, images = {} }) {
    const kn = lang === 'kn';
    const local = value => value[kn ? 'kn' : 'en'];
    const label = (en, kannada) => kn ? kannada : en;
    const format = new Intl.NumberFormat(kn ? 'kn-u-nu-knda' : 'en');
    const preview = element('div', 'jp-publication');
    preview.lang = kn ? 'kn' : 'en';
    const earnedImpressions = [];
    let noteCount = 0;
    let active = true;

    chapters.forEach((chapter, chapterIndex) => {
      const progress = book.places?.[chapterIndex];
      const discoveries = chapter.notes.map((note, i) => ({ note, i })).filter(({ i }) => progress?.notes?.[i]);
      const karez = chapter.id === 'bidar' && book.karezSeal === true ? window.KarezContent : null;
      if (!discoveries.length && !karez) return;
      noteCount += discoveries.length;

      const sheet = element('article', 'jp-sheet');
      const masthead = element('header', 'jp-masthead');
      const series = element('div', 'jp-series');
      series.append(element('span', 'jp-title', label('The Stone Chronicles', 'ಕಲ್ಲಿನ ಕಥೆಗಳು')));
      series.append(element('span', 'jp-kind', label('Travel journal', 'ಪಯಣದ ದಿನಚರಿ')));
      const folio = element('span', 'jp-folio', label('Chapter ', 'ಅಧ್ಯಾಯ ') + format.format(chapterIndex + 1));
      masthead.append(series, folio);

      const chapterHead = element('div', 'jp-chapter-head');
      const headingText = element('div');
      headingText.append(element('h3', 'jp-chapter-title', local(chapter.name)));
      headingText.append(element('p', 'jp-period', local(chapter.dynasty) + ' · ' + local(chapter.period)));
      if (progress?.seal) {
        const seal = element('div', 'jp-seal');
        if (window.JournalStamps) seal.append(window.JournalStamps.render(chapter.id));
        seal.append(element('span', '', label('Chapter seal earned', 'ಅಧ್ಯಾಯದ ಮುದ್ರೆ ದೊರಕಿದೆ')));
        headingText.append(seal);
      }
      chapterHead.append(headingText);
      if (images[chapter.id]) {
        const view = element('img', 'jp-landscape');
        view.src = images[chapter.id];
        view.alt = '';
        chapterHead.append(view);
      }
      sheet.append(masthead, chapterHead);

      const notes = element('ol', 'jp-notes');
      for (const { note, i } of discoveries) {
        const row = element('li', 'jp-note');
        const figure = element('figure', 'jp-figure');
        if (window.renderSpecimen) figure.innerHTML = window.renderSpecimen(chapterIndex, i);
        const entry = element('div', 'jp-entry');
        entry.append(element('h4', 'jp-note-title', local(note.title)), element('p', 'jp-prose', local(note.body)));
        if (progress.prints?.[i]) {
          figure.dataset.jpImpression = chapterIndex + '-' + i;
          earnedImpressions.push({ figure, chapterIndex, noteIndex: i });
          const mark = element('span', 'jp-rubbing', label('Rubbing collected', 'ಉಜ್ಜಿ ತೆಗೆದ ಪ್ರತಿ'));
          entry.append(mark);
        }
        row.append(figure, entry);
        notes.append(row);
      }
      if (discoveries.length) sheet.append(notes);
      if (karez) {
        const achievement = element('section', 'jp-karez');
        if (window.TrailKarezArt) achievement.append(window.TrailKarezArt.badge());
        const caption = element('div');
        caption.append(element('h4', 'jp-note-title', local(karez.seal)));
        caption.append(element('p', 'jp-prose', local(karez.passage)));
        achievement.append(caption);
        sheet.append(achievement);
      }

      const references = new Map();
      if (discoveries.length) references.set(chapter.source.url, chapter.source);
      for (const { note } of discoveries) {
        if (note.source) references.set(note.source.url, note.source);
      }
      if (karez) references.set(karez.source.url, karez.source);
      const sources = discoveries.length ? window.TrailAtlasData?.places?.[chapterIndex]?.sources || [] : [];
      for (const source of sources) {
        if (!/\/maps\/?$/.test(source.url) && !references.has(source.url)) references.set(source.url, source);
      }
      const footer = element('footer', 'jp-sources');
      footer.append(element('h4', '', label('Historical sources', 'ಇತಿಹಾಸದ ಆಕರಗಳು')));
      for (const source of references.values()) {
        const line = element('div', 'jp-citation');
        const link = element('a', '', source.title);
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.lang = 'en';
        const url = element('span', 'jp-url', source.url);
        url.lang = 'en';
        line.append(link, url);
        footer.append(line);
      }
      sheet.append(footer);
      preview.append(sheet);
    });

    const solved = new Set(Array.isArray(book.words) ? book.words : []);
    const words = (window.TrailWords || []).filter(word => solved.has(word.id));
    if (words.length) {
      const sheet = element('article', 'jp-sheet jp-glossary');
      const masthead = element('header', 'jp-masthead');
      const series = element('div', 'jp-series');
      series.append(element('span', 'jp-title', label('The Stone Chronicles', 'ಕಲ್ಲಿನ ಕಥೆಗಳು')));
      series.append(element('span', 'jp-kind', label('Travel journal', 'ಪಯಣದ ದಿನಚರಿ')));
      masthead.append(series);
      sheet.append(masthead, element('h3', 'jp-glossary-title', label('Landmark glossary', 'ಪಯಣದ ಪದಕೋಶ')));

      for (const chapter of chapters) {
        const entries = words.filter(word => word.chapter === chapter.id);
        if (!entries.length) continue;
        const group = element('section', 'jp-word-group');
        group.append(element('h4', 'jp-word-place', local(chapter.name)));
        const list = element('dl', 'jp-word-list');
        for (const word of entries) {
          const item = element('div', 'jp-word-item');
          const term = element('dt', 'jp-word-term');
          if (window.TrailWordArt) {
            item.classList.add('jp-word-illustrated');
            const art = element('span', 'jp-word-art');
            art.append(window.TrailWordArt.render(word.id));
            term.append(art);
          }
          const spelling = element('b', 'jp-spelling', word.word);
          spelling.lang = 'kn';
          const roman = element('span', 'jp-roman', word.roman);
          roman.lang = 'kn-Latn';
          term.append(spelling, roman);
          const meaning = element('dd', 'jp-defs');
          const en = element('span', 'jp-gloss-en', word.meaning.en);
          en.lang = 'en';
          const kannada = element('span', 'jp-gloss-kn', word.meaning.kn);
          kannada.lang = 'kn';
          meaning.append(en, kannada);
          item.append(term, meaning);
          list.append(item);
        }
        group.append(list);
        sheet.append(group);
      }
      preview.append(sheet);
    }

    const hardcopy = preview.childElementCount ? preview.cloneNode(true) : null;
    if (hardcopy) {
      hardcopy.classList.add('jp-hardcopy');
      document.body.append(hardcopy);
    } else {
      preview.append(element('p', 'jp-empty', label(
        'Find an inscription fragment or solve a word puzzle to start your journal.',
        'ದಿನಚರಿ ಆರಂಭಿಸಲು ಶಾಸನದ ತುಣುಕನ್ನು ಹುಡುಕಿ ಅಥವಾ ಒಂದು ಪದಬಂಧವನ್ನು ಬಿಡಿಸಿ.'
      )));
    }
    container.replaceChildren(preview);

    async function placeImpression({ figure, chapterIndex, noteIndex }) {
      if (!window.TrailRubbing?.finishedImage) return;
      const src = await window.TrailRubbing.finishedImage(chapterIndex, noteIndex);
      if (!active) return;
      const impression = element('img', 'jp-impression');
      impression.alt = '';
      impression.src = src;
      const printImage = impression.cloneNode();
      await Promise.all([impression.decode(), printImage.decode()]);
      if (!active) return;
      figure.replaceChildren(impression);
      const printFigure = hardcopy.querySelector('[data-jp-impression="' + figure.dataset.jpImpression + '"]');
      printFigure.replaceChildren(printImage);
    }

    const ready = Promise.allSettled([
      document.fonts?.ready,
      ...Array.from(preview.querySelectorAll('img'), img => img.decode()),
      ...earnedImpressions.map(placeImpression)
    ]);
    const cleanup = () => {
      active = false;
      hardcopy?.remove();
      preview.remove();
    };
    cleanup.noteCount = noteCount;
    cleanup.wordCount = words.length;
    cleanup.empty = !hardcopy;
    cleanup.ready = ready;
    cleanup.print = async () => {
      if (!active || !hardcopy) return false;
      await ready;
      if (!active) return false;
      window.print();
      return true;
    };
    return cleanup;
  }

  window.JournalPrint = { mount };
})();
