(() => {
  'use strict';

  const width = 480, height = 288;
  const cols = 24, rows = 16;
  const radiusX = 39, radiusY = 25;
  const messages = {
    en: {
      instruction: 'Rub across the paper to lift an impression from the digital study plate.',
      keyboard: 'Arrow keys move the charcoal. Hold Space as you move, or rub one strip at a time.',
      paper: 'Study plate rubbing surface',
      progress: 'Ink transferred',
      next: 'Rub next strip',
      complete: 'Print complete',
    },
    kn: {
      instruction: 'ಡಿಜಿಟಲ್ ಫಲಕದ ಮೇಲಿನ ಕಾಗದವನ್ನು ಉಜ್ಜಿ ಅದರ ಮುದ್ರಣ ತೆಗೆಯಿರಿ.',
      keyboard: 'ಬಾಣದ ಕೀಲಿಗಳಿಂದ ಇದ್ದಿಲನ್ನು ಸರಿಸಿ. ಸರಿಸುವಾಗ ಸ್ಪೇಸ್ ಒತ್ತಿ ಹಿಡಿಯಿರಿ ಅಥವಾ ಒಂದೊಂದೇ ಸಾಲನ್ನು ಉಜ್ಜಿ.',
      paper: 'ಮುದ್ರಣ ತೆಗೆಯುವ ಕಾಗದ',
      progress: 'ಮುದ್ರಣದ ಪ್ರಗತಿ',
      next: 'ಮುಂದಿನ ಸಾಲನ್ನು ಉಜ್ಜಿ',
      complete: 'ಮುದ್ರಣ ಸಿದ್ಧ',
    },
  };

  function canvas(w, h) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  }

  function seededGrain(seed) {
    return () => {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      return (seed >>> 0) / 4294967296;
    };
  }

  function makePaper(random) {
    const paper = canvas(width, height), paperCtx = paper.getContext('2d');
    // Fixed paper fibers and charcoal grain keep a stationary brush from changing the texture.
    const grain = paperCtx.createImageData(width, height);
    for (let i = 0; i < grain.data.length; i += 4) {
      const speck = (random() + random() - 1) * 14;
      const x = (i / 4) % width, y = Math.floor(i / 4 / width);
      const fold = Math.min(x, y, width - x, height - y) < 5 ? 6 : 0;
      const fiber = Math.sin(y * 2.65 + Math.sin(x / 27) * 0.55) * 1.7;
      const tint = speck + fiber - fold;
      grain.data[i] = 238 + tint; grain.data[i + 1] = 223 + tint;
      grain.data[i + 2] = 185 + tint; grain.data[i + 3] = 255;
    }
    paperCtx.putImageData(grain, 0, 0);
    paperCtx.fillStyle = '#79694912';
    for (let y = 20; y < height; y += 16) {
      for (let x = 20; x < width; x += 16) paperCtx.fillRect(x, y, 1.4, 1.4);
    }
    paperCtx.strokeStyle = '#7a6749aa';
    paperCtx.lineWidth = 1.5;
    for (const x of [12, width - 12]) {
      for (const y of [12, height - 12]) {
        paperCtx.beginPath();
        paperCtx.moveTo(x, y + (y < height / 2 ? 9 : -9));
        paperCtx.lineTo(x, y);
        paperCtx.lineTo(x + (x < width / 2 ? 9 : -9), y);
        paperCtx.stroke();
      }
    }
    return paper;
  }

  function makeBrush(random) {
    const brush = canvas(radiusX * 2, radiusY * 2), brushCtx = brush.getContext('2d');
    const bristles = brushCtx.createImageData(brush.width, brush.height);
    for (let y = 0; y < brush.height; y++) {
      for (let x = 0; x < brush.width; x++) {
        const d = Math.hypot((x - radiusX) / radiusX, (y - radiusY) / radiusY);
        const a = Math.max(0, 1 - d * d) * (0.20 + random() * 0.47);
        bristles.data[(y * brush.width + x) * 4 + 3] = Math.round(a * 255);
      }
    }
    brushCtx.putImageData(bristles, 0, 0);

    return brush;
  }

  function loadSource(chapter, index) {
    const art = Number.isInteger(chapter) && Number.isInteger(index) && window.renderSpecimen?.(chapter, index);
    if (!art) return Promise.reject(new RangeError('Unknown study plate'));
    const image = new Image();
    return new Promise((resolve, reject) => {
      image.onload = () => { image.onload = image.onerror = null; resolve(image); };
      image.onerror = () => { image.onload = image.onerror = null; reject(new Error('Study plate could not load')); };
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art);
    });
  }

  function preparePlate(image, chapter, index, needsBrush = false) {
    const seed = (941 + (chapter + 1) * 89 + (index + 1) * 491) >>> 0;
    const random = seededGrain(seed);
    const paper = makePaper(random);
    // Keep the charcoal sequence identical to prints earned in earlier game versions.
    const brush = needsBrush ? makeBrush(random) : null;
    if (!needsBrush) {
      for (let i = 0; i < radiusX * radiusY * 4; i++) random();
    }
    const print = canvas(width, height), printCtx = print.getContext('2d');
    const weight = new Float32Array(cols * rows);
    const w = Math.min(width - 56, (height - 28) * 128 / 84), h = w * 84 / 128;
    printCtx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    const pixels = printCtx.getImageData(0, 0, width, height);
    const d = pixels.data;
    // Convert the model's facets into different densities of the same sepia pigment.
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const luma = (d[i] * 0.24 + d[i + 1] * 0.57 + d[i + 2] * 0.19) / 255;
      const alpha = d[i + 3] * Math.min(1, (1.12 - luma) * (0.77 + random() * 0.65));
      d[i] = 74; d[i + 1] = 48; d[i + 2] = 29; d[i + 3] = alpha;
      const x = (i / 4) % width, y = Math.floor(i / 4 / width);
      const cell = Math.floor(y * rows / height) * cols + Math.floor(x * cols / width);
      weight[cell] += alpha;
    }
    const total = weight.reduce((sum, value) => sum + value, 0);
    printCtx.putImageData(pixels, 0, 0);
    return {paper, print, brush, weight, total};
  }

  function paintFinished(ctx, plate) {
    ctx.drawImage(plate.paper, 0, 0);
    ctx.drawImage(plate.print, 0, 0);
  }

  function pngData(sheet) {
    return new Promise((resolve, reject) => {
      sheet.toBlob(blob => {
        if (!blob) { reject(new Error('Study print could not be encoded')); return; }
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      }, 'image/png');
    });
  }

  const finishedCache = new Map();
  let exportQueue = Promise.resolve();
  function finishedImage(chapter, index) {
    if (!Number.isInteger(chapter) || !Number.isInteger(index)) return Promise.reject(new RangeError('Unknown study plate'));
    const key = chapter + '/' + index;
    if (finishedCache.has(key)) return finishedCache.get(key);
    // Serialize first-time exports so a full journal only needs one set of raster buffers.
    const render = exportQueue.then(async () => {
      const image = await loadSource(chapter, index);
      const plate = preparePlate(image, chapter, index);
      const sheet = canvas(width, height);
      paintFinished(sheet.getContext('2d'), plate);
      return pngData(sheet);
    });
    exportQueue = render.then(() => {}, () => {});
    finishedCache.set(key, render);
    if (finishedCache.size > 12) finishedCache.delete(finishedCache.keys().next().value);
    render.catch(() => { if (finishedCache.get(key) === render) finishedCache.delete(key); });
    return render;
  }

  function mount(container, {chapter = 0, index = 0, lang = 'kn', labels = {}, onComplete} = {}) {
    const words = {...(messages[lang] || messages.en), ...labels};
    function element(type, suffix, text) {
      const el = document.createElement(type);
      el.className = 'rubbing-' + suffix;
      if (text) el.textContent = text;
      return el;
    }

    const root = element('div', 'workshop');
    const instructions = element('p', 'instructions', words.instruction);
    const frame = element('div', 'frame');
    const sheet = canvas(width, height);
    sheet.className = 'rubbing-sheet';
    sheet.tabIndex = 0;
    sheet.setAttribute('role', 'application');
    sheet.setAttribute('aria-label', words.paper + '. ' + words.keyboard);
    frame.append(sheet);
    const tools = element('div', 'tools');
    const status = element('div', 'status');
    const caption = element('span', 'caption', words.progress);
    const percent = element('output', 'percent', '0%');
    percent.setAttribute('aria-hidden', 'true');
    const meter = element('progress', 'meter');
    meter.max = 100;
    meter.value = 0;
    meter.setAttribute('aria-label', words.progress);
    status.append(caption, percent, meter);
    const strip = element('button', 'strip', words.next);
    strip.type = 'button';
    strip.disabled = true;
    tools.append(status, strip);
    const keyboard = element('p', 'keyboard', words.keyboard);
    const announcement = element('span', 'announcement');
    announcement.setAttribute('role', 'status');
    root.append(instructions, frame, tools, keyboard, announcement);
    container.replaceChildren(root);

    const mask = canvas(width, height), revealed = canvas(width, height);
    const ctx = sheet.getContext('2d'), maskCtx = mask.getContext('2d');
    const revealCtx = revealed.getContext('2d');
    const density = new Float32Array(cols * rows);
    let alive = true, complete = false, pressed = false, plate = null;
    let pointerId = null, last = null, cursor = null, strips = 0, frameId = null;
    let lastPercent = 0;

    function render() {
      frameId = null;
      if (!alive) return;
      if (plate) {
        if (complete) paintFinished(ctx, plate);
        else {
          ctx.drawImage(plate.paper, 0, 0);
          ctx.globalAlpha = 0.105;
          ctx.drawImage(plate.print, 0, 0);
          ctx.globalAlpha = 1;
          revealCtx.globalCompositeOperation = 'source-over';
          revealCtx.clearRect(0, 0, width, height);
          revealCtx.drawImage(plate.print, 0, 0);
          revealCtx.globalCompositeOperation = 'destination-in';
          revealCtx.drawImage(mask, 0, 0);
          ctx.drawImage(revealed, 0, 0);
        }
      } else {
        ctx.fillStyle = '#eedfb9';
        ctx.fillRect(0, 0, width, height);
      }
      if (cursor && !complete) {
        ctx.save();
        ctx.strokeStyle = '#5e432b';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.ellipse(cursor.x, cursor.y, radiusX * 0.75, radiusY * 0.75, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function redraw() {
      if (alive && frameId === null) frameId = requestAnimationFrame(render);
    }

    loadSource(chapter, index).then(image => {
      if (!alive) return;
      plate = preparePlate(image, chapter, index, true);
      strip.disabled = false;
      redraw();
    }).catch(() => {
      if (!alive) return;
      caption.textContent = lang === 'kn' ? 'ಫಲಕ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : 'Study plate could not load';
      announcement.textContent = caption.textContent;
    });

    function apply(x, y) {
      maskCtx.drawImage(plate.brush, x - radiusX, y - radiusY);
      const x0 = Math.max(0, Math.floor((x - radiusX) / width * cols));
      const x1 = Math.min(cols - 1, Math.floor((x + radiusX) / width * cols));
      const y0 = Math.max(0, Math.floor((y - radiusY) / height * rows));
      const y1 = Math.min(rows - 1, Math.floor((y + radiusY) / height * rows));
      for (let gy = y0; gy <= y1; gy++) {
        for (let gx = x0; gx <= x1; gx++) {
          const dx = ((gx + 0.5) * width / cols - x) / radiusX;
          const dy = ((gy + 0.5) * height / rows - y) / radiusY;
          const ink = Math.max(0, 1 - dx * dx - dy * dy) * 0.53;
          const i = gy * cols + gx;
          density[i] += (1 - density[i]) * ink;
        }
      }
    }

    function rub(a, b) {
      if (!plate || complete) return;
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(1, Math.ceil(distance / 6));
      for (let i = 1; i <= steps; i++) {
        apply(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps);
      }
      let transferred = 0;
      for (let i = 0; i < plate.weight.length; i++) transferred += density[i] * plate.weight[i];
      const ratio = transferred / Math.max(1, plate.total);
      const value = Math.min(100, Math.floor(ratio / 0.76 * 100));
      if (value !== lastPercent) {
        lastPercent = value; percent.textContent = value + '%'; meter.value = value;
      }
      if (value === 100) {
        complete = true;
        pressed = false;
        root.classList.add('rubbing-complete');
        caption.textContent = words.complete;
        strip.disabled = true;
        announcement.textContent = words.complete;
        if (frameId !== null) cancelAnimationFrame(frameId);
        render();
        onComplete?.();
      } else redraw();
    }

    function location(event) {
      const b = sheet.getBoundingClientRect();
      return {x: Math.max(0, Math.min(width, (event.clientX - b.left) * width / b.width)),
        y: Math.max(0, Math.min(height, (event.clientY - b.top) * height / b.height))};
    }
    function pointerDown(e) {
      if (!plate || complete || pointerId !== null || e.button !== 0) return;
      e.preventDefault();
      sheet.focus({preventScroll: true});
      sheet.setPointerCapture(e.pointerId);
      pointerId = e.pointerId;
      cursor = last = location(e);
      rub(last, last);
    }
    function pointerMove(e) {
      if (e.pointerId !== pointerId || !last || complete) return;
      const events = e.getCoalescedEvents?.() || [];
      for (const sample of [...events, e]) {
        const point = location(sample);
        if (point.x !== last.x || point.y !== last.y) rub(last, point);
        cursor = last = point;
      }
    }
    function pointerUp(e) {
      if (e.pointerId !== pointerId) return;
      pointerId = null; cursor = last = null; redraw();
    }
    function keyDown(e) {
      const delta = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
      if (e.key !== ' ' && !delta[e.key]) return;
      e.preventDefault();
      if (!plate || complete) return;
      if (!cursor) cursor = {x: width / 2, y: height / 2};
      if (e.key === ' ') {
        if (!pressed) rub(cursor, cursor);
        pressed = true;
        return;
      }
      const [dx, dy] = delta[e.key];
      const point = {x: Math.max(8, Math.min(width - 8, cursor.x + dx * 18)),
        y: Math.max(8, Math.min(height - 8, cursor.y + dy * 18))};
      if (pressed) rub(cursor, point);
      cursor = point; redraw();
    }
    function keyUp(e) {
      if (e.key === ' ') { pressed = false; e.preventDefault(); }
    }
    function blur() { pressed = false; cursor = null; redraw(); }
    function rubStrip() {
      if (complete || !plate) return;
      // Choose a band that still contains transferable pigment.
      let bestRow = 0, mostInk = -1;
      for (let row = 0; row < rows; row++) {
        let remaining = 0;
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          remaining += plate.weight[i] * (1 - density[i]);
        }
        if (remaining > mostInk) { mostInk = remaining; bestRow = row; }
      }
      const y = (bestRow + 0.5) * height / rows;
      const left = {x: 27, y}, right = {x: width - 27, y};
      rub(strips % 2 ? right : left, strips % 2 ? left : right);
      strips++;
    }
    sheet.addEventListener('pointerdown', pointerDown);
    sheet.addEventListener('pointermove', pointerMove);
    for (const type of ['pointerup','pointercancel','lostpointercapture']) sheet.addEventListener(type, pointerUp);
    sheet.addEventListener('keydown', keyDown);
    sheet.addEventListener('keyup', keyUp);
    sheet.addEventListener('blur', blur);
    strip.addEventListener('click', rubStrip);
    render();

    return () => {
      alive = false;
      plate = null;
      if (frameId !== null) cancelAnimationFrame(frameId);
      sheet.removeEventListener('pointerdown', pointerDown);
      sheet.removeEventListener('pointermove', pointerMove);
      for (const type of ['pointerup','pointercancel','lostpointercapture']) sheet.removeEventListener(type, pointerUp);
      sheet.removeEventListener('keydown', keyDown);
      sheet.removeEventListener('keyup', keyUp);
      sheet.removeEventListener('blur', blur);
      strip.removeEventListener('click', rubStrip);
      root.remove();
    };
  }

  window.TrailRubbing = {mount, finishedImage};
})();
