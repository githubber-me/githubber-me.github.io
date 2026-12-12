/* Original one-ink field-journal impressions. Open areas reveal the paper beneath. */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const line = (d, width = 1.5) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;
  const solid = d => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
  const disc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const circle = (x, y, r, width) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;

  function hampi() {
    const wheel = x => circle(x, 57, 6.5, 2.5) + disc(x, 57, 2)
      + line(`M${x} 51.7v10.6 M${x-4.6} 54.4l9.2 5.2 M${x-4.6} 59.6l9.2-5.2`, 1.15);
    return circle(50, 44, 38, 2.5) + circle(50, 44, 34.9, 1)
      // The surviving Garuda shrine has a broad stone cornice and carved stone wheels.
      + solid('M26 48L56 49 72 45 73 49 56 54 25 52Z M26 45L56 46 71 42 72 44 56 48 25 47Z')
      + solid('M28 30L57 32 72 28 72 31 57 35 28 33Z M29 28L37 25 64 24 72 27 57 31Z')
      + solid('M31 34L35 34.4 34.8 44.5 30.9 44Z M48 35.3L52.3 35.6 52.2 45.4 48 45Z M56 35L60 34 60 44.8 56 46Z M66 32.4L69.7 31.4 69.7 42.3 66 43.4Z')
      + line('M36.7 36.2l9.3.6v6.2 M37.1 43.7l8.5.4 M61.5 35.8l3-1v5.8', 1.3)
      + line('M36.2 24l4-2.2 19.8-.7 4.4 1.4 M27.2 49.2l3.2.1 M63.5 47l5.8-1.6', 1.15)
      + wheel(35) + wheel(57) + line('M23 65.7h35 M61.5 64.8l12-3.3', 1.6)
      + solid('M49.7 12.2l2.1 2.1-2.1 2.2-2.1-2.2Z M49.7 71l2.1 2.1-2.1 2.1-2.1-2.1Z');
  }

  function badami() {
    const border = 'M17 9L83 9 93 19 93 68 82 79 17 79 7 69 7 19Z';
    return line(border,2.5) + line('M19 12.8h62l8.2 8.1v45.5L80.5 75H19l-8-7.8V21Z', .95)
      // A horizontal sandstone overhang and stepped porch frame the four pillar bays.
      + solid('M17 39L22 34 30 33 35 28 46 28 50 25 63 24 67 20 83 18 84 30 79 31 77 35 63 36 61 38 22 40Z M41 31l11-3 14-.8-2.4 1.7-11 .6-7.1 2.1Z M66 24.8l13-3.4-.6 1.7-11.2 3.1Z')
      + solid('M20 41L78 38 79 41 21 45Z M23 46L77 42 77 54 23 59Z M28 45.8l7-.5-.9 2.4-1.1.3v6.1l1.1 1.5-6.1.5 1-1.7v-5.8l-1.1-.4Z M43 44.7l6.6-.5-.8 2.1-1 .4v6.3l1.1 1.3-6.1.5 1.2-1.7v-6l-1-.4Z M57 43.8l6.3-.4-.7 1.9-1 .5v6.1l.9 1.2-5.6.5.9-1.6v-5.8l-.9-.4Z M69 43l5.2-.3-.7 1.7-.7.3v6.2l.8 1-4.7.4.8-1.3v-6l-.8-.3Z')
      + line('M23 61l54-4.7 M27 63l48-4.1 M32 65.5l28.8-2.6 M16 68l7 .3 5.3-.8 M18.4 70.3l10.6-.2',1.55)
      + line('M18 31.8l7-3.6 5.2-.3 M27 24.5l4.5-.4 4.7-2.8 7-.5 M73.2 64.1l9.4-.9',1.15);
  }

  function belur() {
    // A lobed boundary and zigzag terraces borrow their geometry from the stellate jagati.
    const frame = 'M49.7 5 59 9 68 8 74.5 13.5 84 16.7 86 25 91 32.5 90 44 92 52 87 59.6 85 68 75 71.6 68 78.3 59 78 50 82 40.6 78 32 78.2 25 72.6 15.8 69 14 60.7 8.7 53.4 10 44 8.5 35.5 13.7 27.5 16.1 18.7 24 15.5 31.4 9 40.4 9.6Z';
    return line(frame,2.3) + `<g transform="translate(4 3.5) scale(.92)">${line(frame,1)}</g>`
      + '<g transform="translate(0 6)">' + solid('M18 47l10-2.4-2.1-2.7 10-2.7 7.7 1.2 8-3.5 7.7 2 8.6-.6 4.3 2.7 8.5 1.8-2.6 3.8 4 2.8-10 2.3-.8 3.1-11 1.5-6.3 3.9-9-1-5.7 2.2-7.8-2.1-8.2.8-3.9-2.9-8.6-1.4 4-3.3-3.8-2.1 7.3-2.8Z M20.1 51.4l8.1 2.4 6.4-1.3 6.4 2 5.8-2.4 8.5 1.6 6.7-3.5 10.4-1.5 3.4-1.9-1.3 2.5-11.5 2.4-7.1 3.4-8.4-1.4-6.6 1.9-5.6-2.1-6.8 1.3-7.4-2.3Z') + '</g>'
      + '<g transform="translate(0 -2)">' + solid('M21 35.8l7-3.5 5 .7 5.5-3.4 8.7 1 5.3-3.5 9 1.3 5.3-.4 10.2 5.4-2.8 3.5-9.7.4-5.6 2.4-8.4-1.3-5.9 2.4-7.1-1.4-5.4 1.6-8.4-1.4Z') + '</g>'
      + solid('M25.3 37.5l4.8.8-.9 2v8.6l.8 1.8-5.1-.8.9-1.7v-8.7Z M34.6 38.5l4.7-1.1-.8 2.4v9.5l.6 1-4.9 1 .9-2v-9.4Z M44.8 38.8l4.3-1-.7 2.4v9.7l.6 1.5-5.1 1.3.9-2.3v-9.5Z M52.4 36.8l4.7.8-.8 1.9v8.8l.6 1.5-4.7-.7.8-1.8v-8.5Z M61.6 37.3l4.4-1.6-.7 2.5v8.4l.7 1.3-4.8 1.9.9-2.1v-8.3Z M70.3 35.8l4.2-.3-.6 2.2v8l.6 1.4-4.7 1.3.8-2.1v-8Z')
      + line('M26 28.7l5-1.6 2.3.4 4.5-3 8.6.9 5.5-3.2 9.2 1.1 M29 67.6l5.7-.8 6.4 2.1 6-2.4 8.5 1.5 7-3.8 8.6-1.2',1.4)
      + solid('M46 73l4-2.2 4 2.2-4 2.2Z');
  }

  function pattadakal() {
    return line('M10 69V31Q10 21 21 16Q50-3 78 15Q89 20 90 31V69L81 77H19Z',2.5)
      + line('M13.5 67.8V31q.1-7.8 9.1-12.4 27.5-17.2 53.9-.7 9.7 4.7 9.9 13v36.9l-7.2 5.6H20.6Z',1)
      // Dravida vimana on the left and the ribbed curvilinear Nagara tower on the right.
      + solid('M18 56h32v2.8H18z M20 52.9l2.2-3.4h24l2.4 3.4v1H20Z M23 48.3l2-3.8h18.3l2 3.8Z M25.7 43.2l1.5-4h14l1.7 4Z M28.7 37.8l1-4.5h9.1l1.1 4.5Z M29.2 32h10.1c.1-3.4-2.9-5-5.1-5.6-2.3.9-4.9 2.4-5 5.6Z')
      + line('M34.2 26.1v-3.3 M21.8 59.3v4.3 M29 59.3v4.3 M39.4 59.3v4.3 M46.5 59.3v4.3',2)
      + solid('M54 55.2c3.9-3.9 5.4-8.2 6.8-15.2.7-4.1 2.6-8.1 5.1-11.8h4.2c2.9 5.8 4.2 10.5 4.9 15.3.7 4.5 2.5 8.7 4.6 11.7Z M60 52.9c2.7-7 3.5-14.3 6.6-20.8-1.6 7.9-2.3 15.1-4.6 20.8Z M69 32.7c2.1 6.5 2.5 13 4.6 19.9h-1.9c-1.8-7.4-2-13-2.7-19.9Z M62 25.8q6.3-4.8 12.3 0l-2.2 1.7h-8.2Z M66 23.3l2.2-3 2.2 3Z M53.1 56.8h27.6v2.6H53.1z M55 60.1h23.4v4.2H72v-2.7h-5.8v2.7H55Z')
      + line('M17 65.8h65.3 M22.8 68.2h18 M59.6 68.2h15.9',1.55)
      + disc(49.7, 71.2, 1.1);
  }

  function bidar() {
    const shield='M12 16q19 0 38-8 19.6 7.5 38 8v28.5q0 22.5-38 35.5Q12 66.5 12 44.5Z';
    let merlons='';
    for(let n=0;n<6;n++) merlons+=solid(`M${34.9+n*5.3} 31v-3.5l1.8-2.2 2 1.8v3.3Z`);
    const bastion=x=>`<g transform="translate(${x} 0)">`
      + solid('M-8 35v-4l2.1-2.1 1.9 1.9v2.3l2-.1v-3l2.1-2.4 2 2v3.2l1.9.1v-2.1l2-1.9 2 2.2v4.1Z M-8.1 37q8-1.9 16-.2L10.1 58q-9.7 4.3-20-.2Z M-5.8 42.5l8.1-.9v1.5l-8.2.8Z M3.4 47.1q1.2-1.5 2 .1v3.6l-2 .6Z M-7.5 53.6l9.2-.6v1.5l-9.3.7Z')+'</g>';
    return line(shield,2.5)+`<g transform="translate(3.7 3) scale(.926)">${line(shield,1.05)}</g>`
      +merlons+solid('M32 32l35.6-1 .3 4.5L32 36.6Z M33 38.3l34-1.2v20l-7.7.5V48q-.3-6-9.2-11.1-9.4 5.4-10 12v10l-7.2-.4Z')
      +line('M42 57.6v-9.2q.2-4.2 8.1-9.4 7.4 4.9 7.4 9v9',1.75)
      +bastion(27)+bastion(73)
      +line('M45 57.4l-9.9 8.1 M54.2 57.4l9 8 M44 61.3l12.1-1 M41.5 64.4l17.7-1.2',1.35)
      +solid('M47.8 70.2l2.2-1.8 2.2 1.8-2.2 1.7Z');
  }

  const designs = { hampi, badami, belur, pattadakal, bidar };
  function render(chapterId) {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('xmlns', ns);
    svg.setAttribute('viewBox', '0 0 100 88');
    svg.setAttribute('width', '100');
    svg.setAttribute('height', '88');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    if (Object.hasOwn(designs, chapterId)) svg.innerHTML = designs[chapterId]();
    return svg;
  }
  window.JournalStamps = { render };
})();
