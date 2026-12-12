/* Portable, text-free cut-paper studies for the Kannada word cards. */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const ink = '#463d32', rust = '#a96040', clay = '#c97f51', ochre = '#e4b16a';
  const cream = '#f4d79a', teal = '#426e66', water = '#66988a', moss = '#708064';
  const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;
  const edge = (d, color, width=1.3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const paper = (d, color) => `<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="1.45" stroke-linejoin="round"/>`;
  const circle = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const ellipse = (x,y,rx,ry,color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
  const move = (x,y,s,shape) => `<g transform="translate(${x} ${y}) scale(${s})">${shape}</g>`;

  function gopura() {
    const tier = (x,y,w) => {
      const niches = [0,.32,.64].map(k => {
        const at = 3+w*.12+w*k;
        return edge(`M${at} 6V3.8q1.5-3 3 0v2`, rust,.9);
      }).join('');
      return move(x,y,1, paper(`M0 6 3 3 4 0 ${w-4} -1 ${w-2} 3 ${w} 4.5v3.3L1 9Z`,ochre)
        + fill(`M${w*.72}-.7 ${w-4}-1 ${w-2} 3 ${w} 4.5v3.3l-${w*.28} .4Z`, clay)
        + edge(`M1 6.3l${w-2}-1.7`,cream,1.7) + niches);
    };
    let art=paper('M12 82L55 67 127 68 150 80 106 96 35 94Z','#c4a378')
      +fill('M13 82L55 68 127 69 141 77 96 87l-59 3Z','#dbbd8d')
      +fill('M29 91L70 71 89 69 107 70 74 93Z','#f3d297')
      +paper('M31 67l25-7 7 2-2 13-29 10Z',clay)+paper('M31 66l26-8 7 3-3 3-30 9Z',ochre)
      +paper('M102 61l17-2 13 6-.7 12-29 3Z',rust)+paper('M101 60l18-3 14 6-.4 3-32 .4Z',ochre)
      +paper('M48 59l52-4 11 4-.8 19-16 3V65L69 67v17L51 88Z',clay)
      +fill('M52 65l14-1v17L53 85Z',ochre)+fill('M94 63l8-.7-.6 17.7-7.4 1Z',rust)
      +fill('M69 67l24-2-.3 9-10-1-14 6Z',cream)+edge('M49 60l51-4 10 3 M52 83l12-2 M97 74l3.3-.6',cream,1.5);
    for (const [x,y,w] of [[45,52,68],[49,44.8,60],[53,37.7,52],[57,31,44],[60.5,24.7,37],[64,19,30]]) art+=tier(x,y,w);
    art+=paper('M63 18q1-4 6-5l20-1.2q5 1.3 6.2 4.8l-1.7 2.1-28 .9Z',ochre)
      +edge('M66 16.8l24.6-1.1 M70 11.9v-2 M79 11.4V8.6 M88 11v-2.3',ink,1.4)
      +edge('M17 82l10-2.5 M120 83l10-3 M36 88l9-4',rust,1)
      +circle(78,70,1.8,ink)+fill('M75.8 72.3l4.1-.6 2 6-5.3 1-2.7-.8Z',teal)+edge('M77.1 78v3.2 M80 77.8l1.6 2.1',ink,.95);
    return art;
  }

  function rathabidi() {
    let art=paper('M10 77l56-32 30-1 53 33-43 18-67-1Z','#bb9168')
      +fill('M20 78l47-31 26-1 49 30-40 15-62-.3Z','#efd19b')
      +fill('M41 91l31-45 14 .2-14 46Z','#f5dfae')
      +edge('M46 82l16-18 M91 75l18 7 M81 67l10 2 M35 80l3-.8 M73 85l6 .7','#cfad76',1.2);
    // Galleries converge toward the distant procession and leave the broad street open.
    const gallery = (right) => {
      let row='';
      const a=right?[[137,37,1],[122,37,.78],[111,37,.63],[103,38,.48],[96,38,.35]]:[[24,38,1],[39,38,.78],[50,38,.63],[58,38,.48],[64,38,.35]];
      for(const [x,y,s] of a.slice().reverse()) {
        row+=move(x,y,s,paper('M-4 0h8v4L2.5 6v25L4 33v3.8l-8 .4V33l1.8-2V6L-4 4Z',ochre)+fill('M.4 5H3v25.4L.4 32Z',rust)+edge('M-4 4h7 M-2.8 32l4.7-.3',cream,.9));
      }
      return row;
    };
    art+=paper('M14 77l50-27 3 1-.7 3L21 83 13 82Z',clay)+paper('M94 51l4-.8 48 25 .6 6-6 1-47-28Z',clay)
      +gallery(false)+gallery(true)
      +paper('M12 32l47-1.7 10 4.8-1 4.4L18 44 11 40Z',clay)+fill('M12 32l47-1.7 10 4.8-49 4.4-8-2.7Z',ochre)
      +paper('M91 35l9-4.9 47 .5 2 8.6-7 4-50-3.2Z',clay)+fill('M91 35l9-4.9 47 .5 2 5.1-8 2.8Z',ochre)
      +edge('M13 38l7 3 44-4 M96 37l46 3 5-2',cream,1.5)
      +move(80,37,.69,paper('M-10 17h20v4h-20Z',rust)+circle(-6,22,2.8,ink)+circle(6,22,2.8,ink)+paper('M-7 16V7h14v9Z',ochre)+fill('M-4 16v-5q3-5 6-.5V16Z',ink)+paper('M-9 6l3-2 3-6h5l3 6 3 2-8 1.8Z',teal)+edge('M-.5-3v-5',ink,1)+fill('M0-8l6 1.6-6 2Z',clay));
    return art;
  }

  function nrityamudre() {
    const hand='M58 84q2-7 1-11-7-4-13-11l-9-8q-8-7-6-14 3-9 12-9 10 .2 17 8l7 7-3-11-6-19q-2-6 2-8 4-2 6 4l10 22-3-24q-.6-5 3.5-6 4.5-1 6.1 6l6 24 2.6-17q.8-6 5.1-5 4.3.5 3 7l-2.9 20q1.3 13-2.1 21l-7.8 14-1.6 12Z M39.7 40.8q5-4.1 10.9 1 3.3 2.4 6.5 7.4-3.6 5.3-8.7 4.3-4.4-1-8.6-7-2-3.1-.1-5.7Z';
    return paper('M43 94l16-15 24 .8 11 10.5-19 11-30-1.1Z',teal)
      + `<path d="${hand}" fill="#cf9268" fill-rule="evenodd" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>`
      +fill('M58.6 15q-2.5-6.4 1.8-7.5 3.9-1.3 5.7 4.7l1.3 3.7-6.8 2.5Z','#9d4c42')
      +fill('M73 10q-.6-5.4 3.4-6 4.6-.7 5.7 5.7l.9 4.4-9.3 1Z','#9d4c42')
      +fill('M90.6 18.1q.7-7.3 5.3-6.4 4.7.7 3 7.2l-.7 2.3-8.3-.9Z','#9d4c42')
      +fill('M32.2 38q3-5.8 8.4-5.9l3.7 3.5-5.1 4.8-4.2 6.3-3.7-2.3Z','#9d4c42')
      +fill('M59.1 73q4.8 4.1 12.4 4.5 8.7-1.1 14.6-4.5l-1.6 10.7-25.8.8Z','#b37556')
      +edge('M36.7 47.3q2-1.4 5.1.1 M52.4 54.5q9.3 3.7 12.2 11.1 M65.6 42l3.2 4.8 M76.8 37l3.5 5.7 M88.6 36l1.2 4.4 M57.1 59q3.3 1.6 6 5',rust,1.2)
      +ellipse(75,59,6.4,7.1,'#ac5145')+edge('M55.7 80q16 5.2 30-2.2',ink,5)+edge('M56 79.5q16 4.4 29.3-2.1',ochre,2.8)
      +edge('M54 85.2q15.3 5.8 30.5-2',ink,5)+edge('M54.2 84.8q15.1 5.1 30.1-2',cream,2.4)
      +edge('M49 91l7.5-3.4 7 4.3 7-2.2 6.8 3.2 6.8-3.4',water,1.4);
  }

  function shikhara() {
    return paper('M19 82l34-13 65-1 24 12-32 13-62 3Z','#c1a37b')
      +paper('M35 70l36-8 47 4 8 7-1 11-48 6-41-6Z',clay)+fill('M76 72.7l48-1-.2 11.5-46.5 5.2Z',rust)
      +paper('M35 69l39-7 46 3.5 9 6.1-51 5.8-44-5Z',ochre)
      +paper('M48 65l6.5-11.2q3.9-7.4 6.2-18.3Q63.3 24.3 70 15l7-1.4q7.5 9.4 11.8 21.2 3.2 10.2 6.2 17.2l6.5 11.5-22 7.2Z',ochre)
      +fill('M76 15q9.2 17.7 12.1 31.1l8.7 18 5.1-1.2L95 53q-3.2-8.9-6.2-18.2Q84 20.7 76 15Z',rust)
      +fill('M73.5 17q-6.3 17.6-9.7 30.9L54.3 64.5l10.2 1.7q6.4-17.3 6.8-25.4Z',clay)
      +edge('M52.7 60l19.8 3.9 25.2-4.6 M56.5 52.5l16.9 3.4 20.8-4 M60.5 45.3l13.4 2.6 16.8-3.7 M63.7 37.8l10.7 1.7 12.7-2.7 M67.3 29.5l7.3 1.3 9-1.5 M69.8 22.7l5.5 1.1 4.9-1',cream,1.6)
      +edge('M77 24.1q5.8 18.8 7.8 37.5 M70.6 26.6q-2 17.4-8 33.8',rust,1.2)
      +paper('M65.2 14q1.6-3.6 7.5-4.6 8.2-.7 11.5 3.8l-3.3 2.9-12.2 1Z',clay)
      +edge('M68.7 14.7l.7-2.6 M73 14l.3-3.3 M77.5 14l-.8-3',cream,1.05)
      +paper('M71.4 9.2L75 4.8l3.5 4.4-.8 1.8-6.3.3Z',ochre)
      +fill('M51 82v-7q2-3.8 4-.2v7.6Z M58 83v-7.3q2-3 4 .1v7.8Z M80.7 85.2v-6.3l5.7-.8v6.5Z M103.2 82.4v-6l6.2-.6v6Z',ink)
      +edge('M37 85l40.2 4.7 47.2-5.8 M50 67l25.2 3.6 27.7-5.2',cream,1.45);
  }

  function nadidande() {
    return paper('M10 66l26-18 44-13 52 7 19 19-15 20-59 15-58-10Z','#b6a17d')
      +fill('M11 66l25-17 45-13 49 7 20 18-14 20-59 14-57-10Z',water)
      +fill('M18 75q28-19 65-21 27 .3 51-9l13 13q-14 4-38 6-47 2-83 18Z',teal)
      +fill('M26 79q40-17 82-18 12-.4 28-4-10 6-27 6.8-41 1-75 17.9Z','#a9c6a9')
      +edge('M19 70l13-5 M32 68l11-3 M56 60l13-2.3 M92 56l8-1 M67 68l11-2.2',cream,1.35)
      // The warm cut face follows the water's edge so the bank reads separately from the stream.
      +paper('M19 85q22-14.5 46-18.8 14-2.6 32.1-3.9 24.5-1.9 41.5-8l12.1 6.8-14.4 20.2L77 95.7 31.3 91Z',rust)
      +fill('M20.3 84.9q25.8-11.6 48.1-15.4 22-3.3 38.4-4.2 20.3-1.5 37.5-8.3l6.1 4.3-14.5 19.5L77 94.2 33 90.6Z',ochre)
      +fill('M42 86l39-10 38-4 17-6-9 12-50 12Z','#d49a65')
      +edge('M32 84l10-4 M64 74.6l10-2.3 M96 69.1l13.8-1.5 M116.8 71.3l7-2.2 M76 86.8l8.5-2',cream,1.25)
      +edge('M104 71q-2-10-7-16 M105 71q1-13 2.5-20.5 M106 70.8q4-12.8 10-16.2 M105.8 70.5q-.3-12-4.3-17.6 M124 66q.4-9 5-14.5 M124 65.4q-1.5-7-3.7-10.8',teal,1.7)
      +fill('M95.5 53l-2.4-5 4.2 3.9 2.2 4.6Z M106.9 50.9l.8-7.5 1.5 1.2-.6 6.9Z M115.5 55.2l5-5-.5 3.2-4.8 3.4Z',moss)
      +paper('M44 81l4.1-3.8 6.4.1 3 3.1-3.5 2.7-7.8-.6Z','#ab8870')
      +edge('M46 80.5l2.8-2.1h4.6',cream,1.1);
  }

  // These words refer to the very objects already represented in the journal.
  // Keep the recognized artwork and redraw the study at the clue card's scale.
  const miniatures = { basadi:[1,2], jagati:[2,1], shilpakale:[2,2], kote:[4,0], suranga:[4,2] };
  const studies = { gopura, rathabidi, nrityamudre, shikhara, nadidande };
  function render(wordId) {
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('xmlns',ns);
    svg.setAttribute('viewBox','0 0 160 106');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    if (Object.hasOwn(studies,wordId)) svg.innerHTML = studies[wordId]();
    if (Object.hasOwn(miniatures,wordId)) {
      svg.innerHTML = window.renderSpecimen(...miniatures[wordId]);
      const specimen = svg.firstElementChild;
      specimen.setAttribute('x','2'); specimen.setAttribute('y','0');
      specimen.setAttribute('width','156'); specimen.setAttribute('height','103');
    }
    return svg;
  }
  window.TrailWordArt = {render};
})();
