// Original paper miniatures inspired by each journal entry. No simulated text appears on the sculptures.
(() => {
  const inks = [
    { dark: '#493d38', shadow: '#906746', mid: '#bb7554', light: '#e0b479', lip: '#ffe0a4', dye: '#386d68', pale: '#b8ccb0', base: '#e2c290' },
    { dark: '#513630', shadow: '#95503e', mid: '#c67350', light: '#e7ac79', lip: '#ffd5a1', dye: '#6a7666', pale: '#b7b398', base: '#e1b68d' },
    { dark: '#384b48', shadow: '#596f66', mid: '#859887', light: '#afbb9e', lip: '#e9dcac', dye: '#b17648', pale: '#d7ba80', base: '#cfbf98' },
    { dark: '#4e342b', shadow: '#946143', mid: '#bc8158', light: '#dfae73', lip: '#ffe1a3', dye: '#537e73', pale: '#a3b99c', base: '#d6b88c' },
    { dark: '#40343a', shadow: '#814c46', mid: '#b16c50', light: '#d39462', lip: '#f0c392', dye: '#397976', pale: '#a6c3a4', base: '#d7ba90' }
  ];
  const path = (d, fill) => '<path d="' + d + '" fill="' + fill + '"/>';
  const ink = (d, color, width = 1) => '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const ellipse = (x, y, rx, ry, color) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '"/>';
  const moved = (x, y, shape) => '<g transform="translate(' + x + ' ' + y + ')">' + shape + '</g>';
  const paper = (d, color, p, thickness = 1.5) => moved(0.6, thickness, path(d, p.dark)) + path(d, color);

  function base(p) {
    return paper('M8 62 52 49 118 57 121 63 75 79 24 73Z', p.base, p)
      + path('M8 62 57 57 75 79 24 73Z', p.light)
      + ink('M13 63 49 53 M58 59 74 76 M85 74 114 64', p.lip, 0.9)
      + ink('M28 68l3 .7 M101 65l4-1.2 M79 72l1.8-.6', p.shadow, 0.8);
  }

  function boulder(x, y, scale, p) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">'
      + paper('M0 8 5 1 17-1 24 3 27 13 19 17 4 16Z', p.mid, p)
      + path('M0 8 5 1 17-1 19 4 10 10 4 16Z', p.light)
      + path('M10 10 19 4 24 3 27 13 19 17Z', p.shadow)
      + ink('M1.5 8 6 2 15 0 M12 9l6-4', p.lip, 1)
      + '</g>';
  }

  function river(p) {
    return base(p)
      + paper('M11 58 37 48 73 49 98 44 116 50 95 57 68 59 90 64 90 68 60 75 32 70 63 63 43 60 25 62Z', p.dye, p)
      + path('M33 68 62 62 44 58 28 60 42 55 65 57 72 60 68 64 49 70Z', p.pale)
      + ink('M52 69l10-2.5 M73 55l11-.8 M94 51l8-1.5', p.lip)
      + boulder(16, 38, 0.77, p) + boulder(31, 27, 1.16, p)
      + boulder(34, 20, .73, p) + boulder(77, 33, .93, p)
      + boulder(88, 24, .72, p) + boulder(94, 43, .65, p)
      + boulder(15, 55, .5, p);
  }

  function festival(p) {
    const row = [0,15,30].map(x => moved(x, 0,
      paper('M18 38 26 38 25 43 24 44 24 60 26 61 26 64 17 65 17 62 19 61 20 44 18 43Z', p.light, p)
      + path('M23 44h2l-1 17 2 .8v2l-4 .6Z', p.shadow)
      + ink('M19.5 41h4 M20.1 59l.8-13', p.lip, .85))).join('');
    return base(p)
      + path('M17 64 38 54 99 54 110 59 83 68 34 69Z', p.shadow)
      + paper('M73 34 93 30 110 35 108 54 79 59Z', p.mid, p)
      + path('M81 42l6-1-1 14-7 1Zm13-3 6-.6-1 14-6 .8Z', p.dark)
      + paper('M69 34 84 26 100 25 113 31 110 35 76 40Z', p.light, p)
      + ink('M74 34 87 28 98 27', p.lip)
      + paper('M13 62 59 58 72 61 72 64 19 71 13 68Z', p.mid, p) + row
      + paper('M12 34 57 30 71 33 70 38 19 44 12 41Z', p.mid, p)
      + path('M12 34 24 28 60 25 71 33 19 39Z', p.light)
      + ink('M14 34 24 29 57 26 M20 41 66 35', p.lip)
      + ink('M72 65l35-10 M81 65l18-5', p.lip, 1.2)
      + ink('M60 28 60 13', p.dark, 1.6)
      + paper('M60 12 76 14 70 18 75 20 60 20Z', p.dye, p, .7);
  }

  function wheel(x, y, p) {
    return moved(x, y, ellipse(0, 1, 8, 8, p.dark) + ellipse(0, 0, 7.6, 7.6, p.mid)
      + ellipse(0, 0, 5.5, 5.5, p.light)
      + ink('M0-5V5 M-5 0H5 M-3.5-3.5l7 7 M3.5-3.5l-7 7', p.shadow, 1.45)
      + ellipse(0, 0, 1.9, 1.9, p.lip));
  }
  function chariot(p) {
    return base(p) + path('M31 64 61 51 103 59 78 71 48 71Z', p.shadow)
      + paper('M41 47 68 40 87 45 87 55 64 62 40 56Z', p.mid, p)
      + path('M68 40 87 45 87 55 69 60Z', p.shadow)
      + wheel(50, 61, p) + wheel(77, 59, p)
      + paper('M33 50 64 44 91 49 90 54 59 60 33 55Z', p.light, p)
      + path('M59 55 91 49 90 53 59 59Z', p.mid)
      + ink('M35 50 64 45 86 49 M35 53l22 3', p.lip)
      + paper('M42 27 64 22 82 27 82 47 60 52 42 47Z', p.light, p)
      + path('M62 28 82 27 82 46 61 51Z', p.mid)
      + path('M46 32l6 1v13l-6-1Zm12 2 4-.5-.1 14-4 .8Zm10-2 7-1.6v13l-7 1.5Z', p.dark)
      + ink('M44 30l15 2 M65 31l13-3', p.lip, 1.2)
      + paper('M35 26 62 19 88 25 86 29 59 35 36 30Z', p.mid, p)
      + path('M35 26 48 20 65 16 76 18 88 25 60 31Z', p.light)
      + paper('M43 23 49 20 53 17 68 14 76 17 80 22 60 27Z', p.mid, p, .7)
      + path('M45 23 53 18 65 15 60 24Z', p.light)
      + ink('M38 27 59 31 84 26 M51 20l10-2', p.lip);
  }

  function caves(p) {
    return base(p) + paper('M15 56 19 36 28 24 52 18 86 19 104 29 111 46 109 57 66 66 23 63Z', p.mid, p)
      + path('M19 36 28 24 52 18 83 19 59 27 34 30Z', p.light)
      + path('M86 19 104 29 111 46 108 56 98 55 94 35Z', p.shadow)
      + path('M24 42 84 33 98 38 96 54 73 61 25 59Z', p.dark)
      + paper('M20 38 81 29 101 34 98 39 26 46 20 44Z', p.light, p)
      + ink('M21 38 79 30 M32 43 76 37 M88 25l7 4', p.lip)
      + [0,16,32,48].map((x,i)=>moved(x, -i*1.6,
        paper('M27 44 34 43 34 46 32 48 32 56 34 58 34 60 26 61 26 58 28 56 28 48 27 47Z', p.mid, p)
        + path('M28 46 30.5 46 30 58 27 59Z', p.light))).join('')
      + paper('M22 61 88 54 99 56 98 59 37 67 22 65Z', p.light, p)
      + paper('M34 66 88 60 97 61 96 64 47 71Z', p.mid, p)
      + ink('M23 62 87 55 M36 66 87 61', p.lip);
  }

  function dance(p) {
    const arms = [
      'M57 39 49 30 48 21', 'M57 39 45 31 40 19', 'M55 40 43 34 35 25',
      'M55 41 42 38 31 33', 'M55 43 42 42 29 40', 'M55 44 43 46 29 48',
      'M56 45 46 51 35 54', 'M57 45 49 53 43 59', 'M57 43 50 48 44 46',
      'M66 38 73 29 75 19', 'M66 39 77 29 84 20', 'M67 40 81 34 90 26',
      'M68 41 82 38 94 33', 'M68 42 82 41 96 40', 'M68 44 82 46 94 48',
      'M66 45 80 51 88 55', 'M66 45 75 53 81 59', 'M65 42 73 47 77 44'
    ];
    return base(p)
      + paper('M24 60 22 31 33 16 51 9 74 10 94 18 104 32 104 56 93 65 45 70Z', p.shadow, p)
      + path('M24 34 34 18 52 11 73 12 87 17 58 15 40 22 29 36 28 56 25 59Z', p.light)
      + path('M32 56V34L44 22 59 17 77 19 93 30 98 43 95 56 78 63 51 64Z', p.dark)
      + arms.map(d=>ink(d,p.shadow,3.3)).join('') + arms.map(d=>ink(d,p.light,2)).join('')
      + paper('M57 33 56 29 58 26 59 22 63 20 66 25 70 27 69 31 66 34 68 38 70 42 68 47 63 49 57 46 55 40Z',p.mid,p,.9)
      + path('M58 28 64 26 67 29 65 33 61 34 58 31Z',p.light)
      + ink('M57 36q5 5 10 0 M58 44l8 1',p.lip,1.1)
      + path('M57 46 66 46 71 50 75 54 72 57 65 53 63 53 60 60 57 63 51 62 51 60 55 59Z',p.light)
      + path('M71 54 74 52 79 50 82 51 79 54 74 57Z',p.mid)
      + paper('M43 66 54 62 79 59 85 62 81 65 51 69Z',p.mid,p)
      + ink('M45 66l33-5',p.lip);
  }

  function jain(p) {
    return base(p)
      + paper('M23 59 25 32 44 20 78 18 98 26 106 47 99 59 66 67 28 64Z',p.mid,p)
      + path('M25 32 44 20 78 18 90 23 61 23 39 32 29 47Z',p.light)
      + path('M37 57 39 37 47 29 75 25 88 31 91 51 85 59 51 64Z',p.dark)
      + paper('M28 36 47 24 78 21 94 26 90 31 49 33 33 43Z',p.light,p)
      + path('M32 42l8-5-2 20 4 3-10 2Z M85 32l6-1 5 23-9 2Z',p.mid)
      + ink('M32 37 47 27 77 24 M35 43l-1 12 M87 34l2 16',p.lip)
      + ellipse(63,39,8.5,9.5,p.shadow)
      + path('M60 38q0-4 3-4t3 4q0 2-1.5 3l2 2 2 7 6 3-2.5 2-10-1-9 2-3-2 7-5 2-7 2-2Z',p.light)
      + ink('M57 49q4 3 10 .4 M62 36q1-.6 2-.2',p.mid,1.1)
      + paper('M47 55 69 51 80 54 77 57 54 61 47 59Z',p.mid,p)
      + paper('M36 62 86 55 97 59 92 62 49 68 36 66Z',p.light,p)
      + ink('M39 62 85 56',p.lip);
  }

  function temple(p) {
    const bays = [0,8,16,24,32,40].map((x,i)=>moved(x,-Math.min(i,3)*.55,
      paper('M35 42 40 41 40 45 39 46 39 52 41 53 41 55 35 56 34 54 36 52 36 45Z',p.mid,p,.65)
      + ink('M36 43l2-.3',p.lip,.8))).join('');
    return base(p) + path('M22 61 58 49 101 52 111 58 94 65 55 71Z',p.shadow)
      + paper('M21 58 35 53 45 54 53 48 66 51 79 47 91 51 98 52 99 58 87 62 75 61 62 67 48 64 34 67 23 63Z',p.light,p)
      + paper('M32 42 67 34 87 38 90 53 65 59 33 55Z',p.dark,p) + bays
      + paper('M24 40 39 34 46 34 55 29 66 31 75 28 89 34 98 37 92 42 83 41 68 46 59 44 41 48 33 45Z',p.mid,p)
      + path('M25 40 39 34 46 34 55 29 65 31 75 28 89 34 93 37 80 36 68 40 58 38 42 43Z',p.light)
      + paper('M42 34 46 29 50 28 53 24 58 23 63 19 70 20 73 24 80 26 82 29 87 32 78 34 69 34 62 37 54 35 47 37Z',p.mid,p)
      + path('M45 33 53 27 59 26 64 21 69 21 66 28 59 30 56 33Z',p.light)
      + ink('M27 41 41 45 59 41 M44 34l5 1 7-2 M35 60l11-3 6 2 M67 62l9-3',p.lip)
      + ink('M68 24l6 1 M72 27l7 1',p.shadow);
  }

  function star(p) {
    const starEdge = 'M15 45 30 41 26 33 43 32 48 23 62 27 75 19 85 26 100 25 99 33 114 38 103 44 110 52 94 55 91 63 77 61 64 69 52 63 37 66 34 58 19 56 25 50Z';
    return base(p)
      + moved(3,7,path(starEdge,p.shadow))
      + moved(0,5,paper(starEdge,p.shadow,p,1))
      + moved(0,2,paper(starEdge,p.mid,p,1))
      + paper(starEdge,p.light,p,.7)
      + path('M62 27 75 19 85 26 100 25 99 33 114 38 103 44 110 52 94 55 91 63 77 61 64 69 63 47Z',p.mid)
      + ink('M17 45 31 41 28 34 44 33 49 25 62 29 75 21 M38 64l14-2 11 5',p.lip,1.5)
      + paper('M34 43 45 40 43 35 54 35 58 30 66 32 75 27 82 32 92 32 90 38 100 40 91 45 95 50 85 52 82 56 74 55 65 60 57 56 47 57 46 52 36 51 40 47Z',p.shadow,p,1)
      + path('M37 43 49 39 47 36 56 36 59 32 66 34 75 29 81 33 89 33 87 39 95 41 87 45 91 49 82 50 81 54 74 52 65 57 57 54 49 55 48 51 40 50 45 46Z',p.light)
      + path('M65 57 66 34 75 29 81 33 89 33 87 39 95 41 87 45 91 49 82 50 81 54 74 52Z',p.mid)
      + ink('M48 39 56 37 M59 35l6 1 M76 31l4 3',p.lip,.85);
  }

  function chisel(p) {
    return base(p) + path('M23 60 48 37 99 38 110 52 88 68 43 69Z',p.shadow)
      + paper('M22 55 41 34 54 30 85 33 103 43 100 56 81 67 44 68 24 63Z',p.mid,p)
      + path('M22 55 41 34 54 30 84 33 100 43 78 54 42 58Z',p.light)
      + path('M78 54 100 43 98 56 80 65 43 67 42 59Z',p.shadow)
      + ink('M25 53 42 35 54 32 79 34 M26 58l13 2 M65 59l12-2',p.lip)
      + ink('M36 51l6-6m-1 9 7-8m-1 9 6-7',p.shadow,1.3)
      + ink('M37 51l6-6m-1 9 7-8m-1 9 6-7',p.lip,.7)
      + moved(3,4,path('M54 53 57 44 83 16 87 16 90 20 65 48Z',p.shadow))
      + paper('M54 52 58 43 77 21 83 24 65 47Z',p.light,p,1)
      + path('M54 52 59 49 81 25 77 23 62 43Z',p.dark)
      + paper('M74 24 80 15 84 12 89 13 92 18 88 23 81 31Z',p.dye,p)
      + path('M75 24 82 15 85 13 88 14 82 21 78 26Z',p.pale)
      + ink('M76 24l5 5 M82 17l3-3',p.lip)
      + path('M47 61l3-4 6 2-3 3Z M32 62l4-2 2 3-5 1Z M58 56l4-4 2 3-3 3Z',p.lip);
  }

  // Side profiles emphasize the two tower forms seen at Pattadakal.
  function curvedSpire(p) {
    return paper('M-17 0-16-11Q-12-19-11-26Q-9-33-5-41H4Q7-30 12-21L15-13 17-2 11 1Z',p.mid,p)
      + path('M-15-3-14-10Q-8-23-7-31L-3-40H0Q-2-25-4-14L-5-1Z',p.light)
      + path('M2-40H4Q7-30 12-21L15-13 17-2 12 0Q10-20 6-28Z',p.shadow)
      + ink('M-12-13l7 1 17-2 M-10-20l7 .8 13-1.2 M-8-26l6 .7 9-.8 M-6-32l4 .4 7-.8',p.lip,.9)
      + ink('M-5-3Q-4-12-1-15Q1-18 3-12L5-3Z',p.shadow,1.6)
      + paper('M-6-41-8-42-7-44-5-45 4-45 7-44 8-42 5-41Z',p.light,p,.8)
      + ink('M-5-43l.5-1 M-2-42.5v-2 M1-42.5v-2 M4-43l-.4-1',p.shadow,.7)
      + path('M-2-45-1-48 1-50 2-47 3-45Z',p.dark);
  }

  function tieredSpire(p) {
    const courses = [[0,17],[-9,13],[-17,9]];
    let tower = '';
    for (const [y,w] of courses) {
      tower += moved(0,y,paper('M-'+w+' -1L-'+(w-2)+' -6 -'+(w-4)+' -6 -'+(w-4)+' -10 '+(w-4)+' -11 '+(w-2)+' -7 '+w+' -5 '+w+' -2 1 1Z',p.mid,p,.9)
        + path('M-'+w+' -1L-'+(w-3)+' -6 1 -4 1 .2Z',p.light)
        + ink('M-'+(w-2)+' -3L1 -1 '+(w-1)+' -4',p.lip,.95)
        + ink('M-5-5v-2q1.4-2 2.5 0v2 M3-6v-2q1.3-2 2.4 0v1.7',p.shadow,.9));
    }
    return tower
      + paper('M-7-27-7-30-5-33-1-35 3-34 6-32 8-29 8-27 1-25Z',p.light,p,.8)
      + path('M0-34 5-32 8-29 8-27 1-25Z',p.shadow)
      + path('M-2-35-1-38 .5-40 2-37 2.5-35Z',p.dark);
  }

  function pairedTowers(p) {
    return base(p)
      + paper('M15 58 43 52 61 56 62 61 39 67 15 64Z',p.mid,p)
      + paper('M18 49 39 46 55 50 55 61 38 65 18 61Z',p.light,p)
      + path('M40 49 55 50 55 61 39 65Z',p.mid)
      + path('M26 60v-6q3-5 6 0v7Z M44 59v-5l5-1v5Z',p.dark)
      + '<g transform="translate(36 49) scale(1 .91)">'+curvedSpire(p)+'</g>'
      + paper('M61 58 86 52 110 55 111 59 86 67 61 64Z',p.mid,p)
      + paper('M64 49 83 45 106 49 105 59 85 65 64 61Z',p.light,p)
      + path('M85 49 106 49 105 59 85 65Z',p.mid)
      + path('M70 60v-7l4-.6v8Zm8 .5V54l3.1-.6v7Z M91 59v-6l5-1v6Z',p.dark)
      + moved(85,49,tieredSpire(p))
      + ink('M17 61l21 4m25-3 22 3 M65 51l17 2 M19 51l17 2',p.lip,.9);
  }

  function queenTemple(p) {
    const bays = [0,8,16,24].map((x,i) => moved(x,-i*.65,
      paper('M66 49 70.5 48.6 70.5 51 69.7 52 69.7 60.2 71 61.5 70.9 63 65.3 64 65.3 61.7 66.7 60.5 66.7 52Z',p.light,p,.65)
      + ink('M67.6 52.2v7.7',p.lip,.8))).join('');
    return base(p)
      + paper('M16 63 48 55 84 51 109 53 111 60 73 71 49 74 16 69Z',p.mid,p)
      + paper('M22 45 43 40 64 44 64 61 43 68 22 63Z',p.light,p)
      + path('M43 45 64 44 64 61 43 68Z',p.shadow)
      + ink('M26 59v-8q2-4 4-.1v8 M35 61v-9q2-4 4 0v8',p.shadow,1.4)
      + paper('M18 43 40 38 68 42 66 46 43 52 20 48Z',p.mid,p)
      + '<g transform="translate(43 43) scale(1.17 1.02)">'+tieredSpire(p)+'</g>'
      + paper('M53 53 91 43 103 47 102 57 63 68 53 64Z',p.dark,p)
      + bays
      + paper('M47 49 85 39 107 43 107 47 66 58 48 54Z',p.mid,p)
      + path('M47 49 58 43 81 37 88 37 107 43 65 53Z',p.light)
      + ink('M50 50 65 54 105 44 M58 46l24-6',p.lip)
      + paper('M65 67 98 58 109 61 107 64 77 72Z',p.light,p)
      + ink('M69 67l28-7 M77 69l24-7',p.lip,.85);
  }

  function riverBend(p) {
    const shrine = (x,y,s,spired) => '<g transform="translate('+x+' '+y+') scale('+s+')">'
      + paper('M-14-1 2-5 15-1 15 10 2 14-14 9Z',p.mid,p)
      + path('M-10 8V3q2.3-4 4 0v6Z',p.dark)
      + spired(p)+'</g>';
    return base(p)
      + paper('M10 56Q24 45 44 44 64 42 82 47 97 50 111 44L119 52Q97 64 79 58 61 50 48 53 34 54 34 59 35 63 55 64L70 67 59 74Q34 72 22 67 9 62 10 56Z',p.dye,p,1)
      + path('M18 56Q38 42 64 47 78 48 89 52 98 54 111 49L115 49Q99 57 88 55 76 53 64 50 35 46 18 58Z',p.pale)
      + path('M18 61Q29 67 50 68L57 70Q34 69 21 64Z',p.pale)
      + ink('M20 58q8-5 14-6 M49 48q8-.6 13 .5 M74 54l8 2 M88 58q7 1 16-2 M32 66l9 1.7',p.lip,.85)
      + paper('M17 46 35 39 66 39 77 44 73 47 49 49 29 51 17 50Z',p.light,p)
      + shrine(30,39,.48,curvedSpire) + shrine(53,38,.64,tieredSpire)
      + path('M91 46 92 28 95 27 94 46Z',p.shadow)
      + paper('M85 32 83 29 84 24 88 23 90 18 95 18 98 21 101 21 102 25 105 28 102 32 96 32 93 35 89 34Z',p.dye,p,.8)
      + path('M84 28 86 24 90 24 91 20 95 19 97 22 92 25 92 28Z',p.pale)
      + ink('M31 49l13-2 M19 51l5 1 M102 65l7-2',p.shadow,.9);
  }

  function bidarFort(p) {
    function bastion(x,y,s) {
      return '<g transform="translate('+x+' '+y+') scale('+s+')">'
        + paper('M-10 0q10-4 20 0l2.8 24q-12.7 7-25.1.3Z', p.mid, p)
        + path('M-9-.1q4.7-1.8 9.7-1.6L.2 27q-6.8.2-12-2.4Z',p.light)
        + path('M5.7-1.2l4.2 1.1 2.8 24.2-5.7 2.2Z',p.shadow)
        + paper('M-10.5 1.6l.4-5.7 2.1-2L-6-4l.2 3 1.9-.6-.1-3.2 2.2-2 2.2 1.6v3l2.3.1v-3.3l2.1-1.5 2.1 1.9V-2l1.7.5.1-2.6 1.7-1.2 1.7 2.1.2 5.4Q.4-.5-10.5 3Z',p.mid,p,.7)
        + ink('M-10 5.4q11-2.7 20.5-.3 M-11.4 20.5q5.3 1.6 10.8 1.3 M3.7 13l4-.4',p.shadow,1)
        + ink('M-7 6.5l4.4-.8 M-9.1 13.7l4.4-.3 M-6.5 16.7l4.7-.1',p.lip,.9)
        + path('M2.8 8q1-.8 1.3.1v3.2l-1.2.4Z',p.dark)+'</g>';
    }
    let wall='';
    for (let i=0;i<7;i++) wall+=moved(47+i*5.3,29-i*.2,path('M0 2v-4l1.6-2 2.1 1.5v4Z',p.mid));
    return base(p) + paper('M12 57l20-10 53-13 21 9 7 12-28 11-53 2Z',p.shadow,p)
      + paper('M11 46l27-11 5 1-.7 14L14 60Z',p.mid,p)
      + ink('M12 48l25-10 M14.4 54.7l9.1-3.7',p.lip,1.2)
      + paper('M38 31l47-3.5 11 5-1 23-51 9-7-2Z',p.mid,p)
      + path('M40 32l44-3-1 26.8-44 7.9Z',p.light)+wall
      + ink('M40 33.5l43.8-3.4 M40.4 35.1l15.2-1',p.lip,1)
      + paper('M52 61V46q0-5.8 12.7-13.2 11 5.4 10.8 12v11.8Z',p.shadow,p,.65)
      + path('M55.3 60.7V47q-.3-4.2 9.5-10.3 7.5 4.1 7.3 9.2v11.7Z',p.dark)
      + path('M61.2 58.7V49q.4-3.5 6.5-7.3 2.5 1.4 4.2 4v11.2Z',p.pale)
      + ink('M51 58v-12q0-6.3 13.8-14.3 M74.9 38l5-.4 M45.8 53l4.1-.7',p.lip,1)
      + bastion(36,39,.88)+bastion(91,31,1.06)
      + paper('M62 57.8l9.6-1.4 21.2 9.8-20.4 4.9-19.9-8Z',p.light,p,.8)
      + ink('M62.4 59.2l9.1-1.4 M57.3 62.2l16.2 6.4 14.4-3.3',p.lip,1.15);
  }

  function bidarMadrasa(p) {
    let chambers='';
    for (const [x,y] of [[30,44],[39,42.5],[65,42],[74,41.4],[30,54],[39,52.5],[65,52],[74,51.4]]) {
      chambers+=moved(x,y,path('M0 4.6V1.4Q.4-.3 2.7-2.2 5.1-.6 5.2 1.1v2.5Z',p.shadow));
    }
    let tiles='';
    for (let r=0;r<4;r++) for(let c=0;c<2;c++) {
      tiles+=moved(86+c*4+(r%2)*1.2,33+r*3.8,path('M0 0l1.8-1.8L3.6 0 1.8 1.5Z',r%2?p.lip:p.dye));
    }
    return base(p)+paper('M20 59l46-10 39 3 5 6-40 12-48-3Z',p.mid,p)
      +paper('M24 37l47-7 14 4.4-.7 24-58.8 9Z',p.light,p)
      +path('M25 37l10.3-1.6 1-3.1 5.2-.9 1.3 2.8 10.3-1.5-.4 5.3-27.3 4.3Z',p.mid)
      +chambers+ink('M25.4 50.7l57.7-8.3 M26.2 63.7l56.4-8.2',p.lip,1.1)
      +paper('M44 32.5l16.5-2.9 5.4 1.6-.2 28.9-20.8 3.3Z',p.mid,p)
      +path('M47 61v-13q.1-5.2 7.8-12.2 6.6 4.1 6.3 11.2v12Z',p.dark)
      +path('M50.3 59.8v-13q.2-3.6 4.7-8.9 1.3 1.1 2.2 2.5-4.1 4.2-4.3 8.4v10.7Z',p.shadow)
      +ink('M46.3 35l12.8-2.1 M45.7 49.7v-3.1q.5-4.5 8.8-12.3',p.lip,1.05)
      // The surviving brick minaret is drawn with balcony bands and patches of turquoise tile.
      +paper('M82.8 59l.9-22.5L85 19l1.4-12.2 7.2-.4 1 13.4.1 18.1 1 19.6-6.6 3.1Z',p.mid,p)
      +path('M84.5 56.6l1.1-19.1 1.4-17.1 1.3-12.8 2.2-.2-.4 13.5-.1 16.9-.6 20.5Z',p.light)
      +path('M90.1 36.7l4.7-1.1.7 22-6.2 2.6Z',p.shadow)
      +tiles
      +paper('M81.9 31.2l6.9.5 7.5-1.7-.2 3.3-7.5 1.8-6.1-1.1Z',p.dye,p,.65)
      +paper('M83.4 19.4l5.9.4 6.2-1.4-.2 2.2-6.1 1.7-5.3-.8Z',p.light,p,.75)
      +paper('M84.6 7.5l.7-2.2 2.7.3 1.2-1.4 2.5.8 2.3-.4.4 2.9-5.2 1.2Z',p.mid,p,.65)
      +ink('M83.1 31.8l5.7.5 5.5-1.2 M86.8 13.8l3.2-.1 M85.4 48.7l4.2.6 4-1.2',p.lip,.95)
      +ink('M26.7 62l11.3-1.5 M69 58.9l8.2-1.2',p.lip,.95);
  }

  function naubadKarez(p) {
    const shafts=[[27,30,19],[51,32.4,20.3],[77,35,21.4]];
    let wells='';
    for(const [x,y,depth] of shafts) {
      wells+=moved(x,y,path(`M-1.9 0h4.3v${depth}l-4.3-1Z`,p.dark)
        +path(`M-.7 0h1.3v${depth-.3}l-1.3-.3Z`,p.shadow)
        +ellipse(.25,-.3,3.8,1.8,p.light)+ellipse(.25,-.6,2.8,1.05,p.dark));
    }
    return base(p)+paper('M12 29l18-11.2 81.8 8.6 6.1 6.6-14.8 9-90.2-7Z',p.light,p,.7)
      +paper('M12.8 31.3l89.2 8.2-.8 32.2-88-11.1Z',p.mid,p)
      +paper('M102 39.5l15-9-.5 31.2-15.3 10Z',p.shadow,p,.8)
      +path('M13.4 36.7l87.7 8.8-.2 5.2-87.3-8.8Z',p.light)
      +path('M13.2 54.7l87.5 10.8.5 5.2-87.6-10.4Z',p.shadow)
      +ink('M16.2 43.6l7.4.7 M33 44.6l12.6 1.1 M57.8 46.7l9.9.9 M83.8 50.4l13.1 1.2 M19 57.5l12.8 1.5 M56.3 62.7l10.4 1 M113 43.3l-5 2.9',p.lip,.95)
      +wells
      // A single gently descending gallery beneath the line of access shafts.
      +path('M12.9 46.8q2.2-2.1 5.9-1.8l79.3 10.7q3.3.4 4.4 2.6v5.6L12.9 53Z',p.dark)
      +path('M13 51.2l89.3 12.2.2 2.1L13 53.6Z',p.dye)
      +path('M17.8 51.7L99.6 63l-.2 1-81.3-10.9Z',p.pale)
      +path('M101.7 58.5q2.9-1.9 4.7-1.8l.2 5.3-5.1 3.6Z',p.dark)
      +path('M102.4 64.2l3.1-1.9 2.6 1.9q3 2.5 8.1 1.5l2.2 1.4q-6.4 4.1-12.5-.2Z',p.dye)
      +ink('M104.7 64.1q3.8 3.3 8 3',p.pale,.9)
      +path('M36 25.1l6.3-2.1 4.5.7-6.7 2.2Z M94 29.6l6.7-1.6 4.3.6-7.1 2Z',p.pale)
      +ink('M21 24.3l5.6-3.3 M58 26.1l6.5-2.3 M84 28.1l5.2.5',p.shadow,.9);
  }

  const illustrations = [[river, festival, chariot], [caves, dance, jain], [temple, star, chisel],
    [pairedTowers, queenTemple, riverBend], [bidarFort, bidarMadrasa, naubadKarez]];
  window.renderSpecimen = (chapterIndex, noteIndex) => {
    const draw = illustrations[chapterIndex]?.[noteIndex];
    if (typeof draw !== 'function') return '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 84" aria-hidden="true" focusable="false">' + draw(inks[chapterIndex]) + '</svg>';
  };
})();
