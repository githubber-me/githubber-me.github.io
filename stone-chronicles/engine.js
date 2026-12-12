/* The trail is drawn on a low-resolution canvas so the masonry, plants and
   character stay on the same pixel grid at every display size. */
(() => {
  'use strict';

  const HEIGHT = 224;
  const GROUND = 165;
  const STEP = 1 / 120;
  const START_X = 53;
  const KAREZ_STATION_X = 1423;
  const WORD_STATIONS = [[112,911],[127,913],[137,864],[109,955],[124,1026]];
  // Kannada's first independent vowel as a pixel motif on the courier's study signs.
  const AKARA = [
    '...####...####..', '..######.#####..', '.##...##.##..##.',
    '.##..###.###.##.', '.##############.', '.##..........##.',
    '.##..........##.', '..##........##..', '...##########...', '....########....'
  ];
  const SCENERY = [
    {id:'hampi',src:'assets/hampi-cover.webp'},
    {id:'badami',src:'assets/badami-scenery.webp'},
    {id:'belur',src:'assets/belur-scenery.webp'},
    {id:'pattadakal',src:'assets/pattadakal-scenery.webp'},
    {id:'bidar',src:'assets/bidar-scenery.webp'}
  ];
  const THEMES = [
    {
      sky: ['#243b50','#3f5261','#72616b','#a77169','#d68a67','#edaa77','#f6bc87'],
      sun: '#ffdfa0', haze: '#c58878', ridge: '#9b7778', hill: '#766e77',
      light: '#e3a36e', stone: '#ac7361', shade: '#775861', dark: '#4e4c59',
      turf: '#b99b67', ground: '#816b61', deep: '#414954', water: '#708e90',
      leaf: '#576d66', leafDark: '#394e51', accent: '#edbb73'
    },
    {
      sky: ['#263f55','#515772','#966f79','#bd7b6f','#db8f68','#e9b07b','#f3c08b'],
      sun: '#ffe2a5', haze: '#cd8f76', ridge: '#ae756b', hill: '#946d73',
      light: '#e5a477', stone: '#b97457', shade: '#88534d', dark: '#614749',
      turf: '#d09a68', ground: '#986958', deep: '#584652', water: '#719898',
      leaf: '#687463', leafDark: '#414f4e', accent: '#efbf81'
    },
    {
      sky: ['#254653','#3f656b','#6f847d','#9b9782','#bea785','#d9b78d','#edc996'],
      sun: '#ffe4ae', haze: '#adab8d', ridge: '#899481', hill: '#69857f',
      light: '#d1b28b', stone: '#a08e79', shade: '#716f68', dark: '#4b5755',
      turf: '#b5aa74', ground: '#83785d', deep: '#41564f', water: '#71968a',
      leaf: '#537868', leafDark: '#395c53', accent: '#dbc687'
    },
    {
      sky: ['#2d4e62','#547c88','#89a8a3','#b7ba9f','#d6bf98','#e8c39c','#f2d3af'],
      sun: '#ffdf9a', haze: '#b1ac8b', ridge: '#99a68b', hill: '#749286',
      light: '#e8bc8b', stone: '#bd8c68', shade: '#916c58', dark: '#55554c',
      turf: '#b79767', ground: '#91795e', deep: '#4d5956', water: '#487d83',
      leaf: '#5c8167', leafDark: '#385e55', accent: '#efb469'
    },
    {
      sky: ['#2e526a','#4b7485','#79918e','#b1a586','#d4ad82','#edbf8f','#f5d1a2'],
      sun:'#ffdb98',haze:'#bfa58e',ridge:'#ad897c',hill:'#897b76',
      light:'#e4ae79',stone:'#b37052',shade:'#874f46',dark:'#4e4449',
      turf:'#c5a275',ground:'#a96d54',deep:'#584a4b',water:'#638d86',
      leaf:'#6c8367',leafDark:'#424e47',accent:'#e6c398'
    }
  ];
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  function noise(i, seed = 0) {
    const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  function poly(c, points, color) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y], i) => {
      if (i === 0) c.moveTo(Math.round(x), Math.round(y));
      else c.lineTo(Math.round(x), Math.round(y));
    });
    c.closePath();
    c.fill();
  }
  function surface(w, h, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    paint(ctx);
    return canvas;
  }

  function hills(c, w, base, height, period, color, seed) {
    const pts = [[0, HEIGHT], [0, base]];
    for (let x = 0; x <= w + 4; x += 4) {
      const i = Math.floor(x / period);
      const t = (x % period) / period;
      const v = noise(i, seed) * (1-t) + noise(i + 1, seed) * t;
      const y = base - v * height + Math.sin(x / 18 + seed) * 2;
      pts.push([x, Math.round(y / 2) * 2]);
    }
    pts.push([w, HEIGHT]);
    poly(c, pts, color);
  }
  function boulder(c, x, y, w, h, p, seed) {
    const crown = (0.22 + noise(seed, 2) * 0.2) * w;
    poly(c, [[x,y-2],[x+2,y-h*.51],[x+crown,y-h],[x+w*.72,y-h-1],
      [x+w*.97,y-h*.5],[x+w,y-3],[x+w*.81,y],[x+w*.1,y]], p.shade);
    poly(c, [[x+2,y-h*.51],[x+crown,y-h],[x+w*.72,y-h-1],[x+w*.85,y-h*.72],
      [x+w*.67,y-h*.62],[x+w*.42,y-h*.74],[x+w*.18,y-h*.36]],p.stone);
    rect(c,x+crown,y-h,w*.28,1,p.light);
    rect(c,x+w*.26,y-h*.39,w*.12,1,p.stone);
  }
  function pillar(c, x, y, h, w, p) {
    rect(c,x,y-h,w,h,p.shade);
    rect(c,x+1,y-h+1,Math.max(1,w*.35),h-2,p.light);
    rect(c,x-1,y-h,w+2,3,p.stone);
    rect(c,x-2,y-3,w+4,3,p.stone);
    rect(c,x-2,y-h-2,w+4,2,p.light);
    rect(c,x,y-h+4,w,2,p.dark);
  }
  function pavilion(c,x,y,w,h,p) {
    const n = Math.max(3,Math.round(w/14));
    rect(c,x-3,y,w+6,3,p.stone);
    rect(c,x-6,y+3,w+12,2,p.shade);
    for (let i=0;i<n;i++) pillar(c,x+3+(w-10)*i/(n-1),y,h,4,p);
    rect(c,x-2,y-h-4,w+4,4,p.shade);
    rect(c,x-4,y-h-6,w+8,2,p.light);
    rect(c,x+1,y-h-9,w-2,3,p.stone);
    rect(c,x+6,y-h-11,w-12,2,p.light);
  }
  function gopura(c,cx,y,scale,p) {
    c.save();
    c.translate(Math.floor(cx),Math.floor(y)); c.scale(scale,scale);
    rect(c,-24,-19,48,19,p.stone);
    rect(c,6,-19,18,19,p.shade);
    rect(c,-5,-15,10,15,p.dark); rect(c,-3,-17,6,3,p.dark);
    for(let i=0;i<7;i++) {
      const half=26-i*3, top=-20-i*6;
      rect(c,-half+2,top-5,half*2-4,5,p.stone);
      rect(c,half*.33,top-5,half*.64-1,5,p.shade);
      for(let xx=-half+4;xx<half-3;xx+=6) {
        rect(c,xx,top-4,2,3,p.dark);
        rect(c,xx-1,top-5,2,1,p.light);
      }
      rect(c,-half,top-1,half*2,2,p.light);
      rect(c,-half-1,top+1,half*2+2,1,p.shade);
    }
    rect(c,-7,-63,14,3,p.stone); rect(c,-6,-65,12,2,p.light);
    for (let i=-5;i<=5;i+=5) rect(c,i,-68,1,3,p.dark);
    c.restore();
  }
  function badamiCaves(c,x,y,w,h,p) {
    const outline=[[x,y],[x+3,y-h*.53],[x+11,y-h*.66],[x+9,y-h*.81],
      [x+26,y-h],[x+w*.42,y-h+2],[x+w*.54,y-h+8],[x+w*.71,y-h+5],
      [x+w*.88,y-h+10],[x+w*.94,y-h*.65],[x+w-3,y-h*.61],[x+w,y]];
    c.save();
    poly(c,outline,p.stone); c.clip();
    for(let k=0;k<h;k+=5) {
      const offset=Math.sin(k*.17)*7;
      rect(c,x+offset,y-k,w,1,k%3 ? p.shade:p.light);
      for(let i=0;i<3;i++) rect(c,x+noise(k+i,81)*w,y-k-2,4+noise(k+i,91)*17,1,p.shade);
    }
    const floor=y-7, span=w*.64, door=Math.max(7,Math.floor(span/7));
    rect(c,x+15,floor-18,span,18,p.dark);
    rect(c,x+11,floor-20,span+8,2,p.light);
    for(let i=0;i<7;i++) pillar(c,x+16+i*door,floor,14,3,p);
    for(let i=0;i<4;i++) rect(c,x+11-i*3,floor+i*2,span+9+i*6,1,p.light);
    c.restore();
  }
  function hoysala(c,x,y,w,p) {
    // Low stellate plinth, closely set pilasters and horizontal friezes.
    for(let i=0;i<4;i++) {
      rect(c,x-w/2+i*2,y-i*3,w-i*4,2,i%2?p.shade:p.light);
    }
    rect(c,x-w*.37,y-25,w*.74,14,p.stone);
    for(let i=0;i<8;i++) {
      const xx=x-w*.35+i*w*.09;
      rect(c,xx,y-23,3,10,p.shade);
      rect(c,xx-1,y-24,2,2,p.light);
      rect(c,xx+1,y-19,2,3,p.dark);
    }
    for(let i=0;i<4;i++) {
      const hw=w*(.47-i*.09);
      rect(c,x-hw,y-26-i*3,hw*2,2,i%2?p.stone:p.light);
      rect(c,x-hw+2,y-27-i*3,hw*2-4,1,p.shade);
    }
    rect(c,x-4,y-39,8,3,p.stone);rect(c,x-1,y-42,2,3,p.light);
  }
  function palm(c,x,y,scale,p,lean=1) {
    c.save(); c.translate(Math.floor(x),Math.floor(y)); c.scale(scale,scale);
    for(let i=0;i<8;i++) rect(c,Math.round(i*.65*lean),-i*4-4,3,5,p.shade);
    const head=5*lean;
    [[-17,-3],[-14,-9],[-7,-10],[4,-10],[15,-6],[18,1],[11,4],[-11,5]].forEach(([dx,dy])=>{
      poly(c,[[head,-31],[head+dx*.43,-35+dy*.25],[head+dx*.78,-34+dy*.6],
        [head+dx,-31+dy],[head+dx*.75,-31+dy*.58],[head+dx*.35,-32+dy*.4]],p.leafDark);
      rect(c,head+dx*.5,-34+dy*.39,3,1,p.leaf);
    });
    c.restore();
  }
  function fern(c,x,y,p,scale=1) {
    for(let i=-2;i<=2;i++) {
      const len=(7-Math.abs(i)*1.4)*scale;
      poly(c,[[x,y],[x+i*2*scale,y-len+1],[x+i*2.4*scale,y-len-1],[x+i*1.3*scale,y-1]],i%2?p.leaf:p.leafDark);
    }
  }

  function pattadakalShrine(c,x,y,curved,p,scale=1) {
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
    for(let i=0;i<3;i++)rect(c,-23+i*2,-i*3,46-i*4,2,i%2?p.shade:p.light);
    rect(c,-17,-24,34,17,p.stone);rect(c,-5,-21,10,15,p.dark);
    for(const px of [-17,-10,7,14])pillar(c,px,-7,15,2,p);
    rect(c,-20,-26,40,3,p.light);rect(c,-19,-23,38,2,p.shade);
    if(curved) {
      // The northern tower narrows in a continuous curve toward its ribbed crown.
      for(let i=0;i<10;i++) {
        const hw=4+Math.round(10*Math.cos(i/10*Math.PI*.5));
        rect(c,-hw,-29-i*2,hw*2,3,p.stone);
        rect(c,-hw,-29-i*2,2,2,p.light);rect(c,hw-3,-29-i*2,3,2,p.shade);
        if(i%2===0)rect(c,-3,-29-i*2,6,1,p.shade);
      }
      rect(c,-5,-49,10,3,p.light);
      for(let i=-4;i<5;i+=3)rect(c,i,-49,1,3,p.shade);
      rect(c,-1,-52,2,3,p.accent);
    } else {
      // The southern tower rises through a sequence of inset storeys.
      for(let i=0;i<4;i++) {
        const hw=16-i*3;
        rect(c,-hw,-29-i*5,hw*2,3,p.light);rect(c,-hw+2,-31-i*5,hw*2-4,2,p.stone);
        for(let k=-hw+4;k<hw-2;k+=5)rect(c,k,-31-i*5,2,2,p.dark);
      }
      poly(c,[[-6,-47],[-3,-51],[3,-51],[6,-47]],p.stone);
      rect(c,-1,-54,2,4,p.accent);
    }
    c.restore();
  }

  function bidarMasonry(c,x,y,w,h,p) {
    rect(c,x,y,w,h,p.stone);
    for(let row=0;row<h;row+=5) {
      rect(c,x,y+row,w,1,p.shade);
      for(let seam=(row%10?4:9);seam<w;seam+=11) {
        rect(c,x+seam,y+row+1,1,Math.min(3,h-row-1),p.shade);
        if(seam>7&&row+3<h)rect(c,x+seam-5,y+row+2,3,1,p.light);
      }
    }
  }

  function bidarArch(c,x,y,half,h,color) {
    poly(c,[[x-half,y],[x-half,y-h*.57],[x-half*.8,y-h*.76],
      [x-half*.43,y-h*.89],[x,y-h],[x+half*.43,y-h*.89],
      [x+half*.8,y-h*.76],[x+half,y-h*.57],[x+half,y]],color);
  }

  function bidarGate(c,x,y,p,scale=1) {
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
    bidarMasonry(c,-34,-39,68,39,p);
    rect(c,-34,-35,68,2,p.light);
    for(let xx=-32;xx<=30;xx+=8) {
      rect(c,xx,-43,5,4,p.stone);rect(c,xx,-44,4,1,p.light);
    }
    for(const xx of [-37,26]) {
      poly(c,[[xx-2,0],[xx,-33],[xx+3,-39],[xx+10,-39],[xx+12,-34],[xx+15,0]],p.shade);
      rect(c,xx+2,-35,7,35,p.stone);
      rect(c,xx+1,-31,9,2,p.light);rect(c,xx-1,-7,13,2,p.light);
      rect(c,xx,-37,12,2,p.shade);rect(c,xx+1,-40,10,3,p.stone);
      rect(c,xx+3,-42,2,3,p.light);rect(c,xx+7,-42,2,3,p.stone);
    }
    bidarArch(c,0,0,19,37,p.light);
    bidarArch(c,0,0,16,34,p.shade);
    bidarArch(c,0,0,13,30,p.dark);
    bidarArch(c,1,0,10,25,'#3c414b');
    rect(c,-24,-26,3,6,p.dark);rect(c,21,-26,3,6,p.dark);
    rect(c,-24,-27,3,1,p.light);rect(c,21,-27,3,1,p.light);
    c.restore();
  }

  function bidarCourtyard(c,x,y,p) {
    c.save();c.translate(Math.round(x),Math.round(y));
    // A separate old-city stop, with a courtyard arcade and surviving tile colours.
    bidarMasonry(c,-50,-30,106,30,p);
    for(const xx of [-39,-22,23,40]) {
      bidarArch(c,xx,0,6,17,p.dark);bidarArch(c,xx,-19,5,8,p.shade);
      rect(c,xx-6,-18,12,1,p.light);
    }
    bidarMasonry(c,-13,-42,30,42,p);
    bidarArch(c,2,0,11,36,'#538f8c');
    bidarArch(c,2,0,8,32,p.dark);
    rect(c,-13,-42,30,2,p.accent);
    for(let xx=-12;xx<17;xx+=4)rect(c,xx,-39,2,2,'#669f9a');
    rect(c,48,-49,8,48,p.stone);rect(c,52,-49,4,48,p.shade);
    for(const yy of [-44,-35,-25]){
      rect(c,47,yy,10,2,'#6faaa3');rect(c,47,yy+2,10,1,p.light);
    }
    rect(c,46,-50,12,3,p.light);
    c.restore();
  }

  function bidarKarez(c,x,y,p) {
    // A cutaway on the Naubad portion of the trail shows water moving beneath the ground.
    const left=x-47,right=x+48;
    poly(c,[[left,y+3],[right,y+3],[right-2,y+32],[x-20,y+29],[left+1,y+23]],p.shade);
    poly(c,[[left+2,y+13],[right-2,y+20],[right-3,y+28],[x-28,y+21],[left+1,y+19]],p.dark);
    poly(c,[[left+2,y+17],[right-1,y+23],[right-2,y+27],[left+1,y+20]],p.water);
    for(const dx of [-28,9,38]) {
      const sx=x+dx,depth=15+Math.round((dx+28)*.08);
      rect(c,sx-2,y-1,5,depth+3,p.dark);
      rect(c,sx+3,y,1,depth,p.light);
      rect(c,sx-6,y-2,13,2,p.stone);rect(c,sx-4,y-3,9,1,p.light);
    }
    rect(c,x-31,y+18,10,1,'#adc9b2');rect(c,x+17,y+22,9,1,'#adc9b2');
  }

  function paintScenery(c,chapter,w,p) {
    const grad=c.createLinearGradient(0,0,0,165);
    p.sky.forEach((color,i)=>grad.addColorStop(i/(p.sky.length-1),color));
    c.fillStyle=grad; c.fillRect(0,0,w,HEIGHT);
    // Deliberately stepped solar disc and discrete cloud banks.
    for (let y=-14;y<=14;y++) {
      const hw=Math.floor(Math.sqrt(14*14-y*y));
      rect(c,226-hw,58+y,hw*2+1,1,p.sun);
    }
    for(let i=0;i<65;i++) {
      const x=noise(i,31)*w,y=11+noise(i,14)*77,span=7+noise(i,12)*48;
      c.globalAlpha=.12+noise(i,3)*.12;
      rect(c,x,y,span,1,p.sun);rect(c,x+span*.18,y-1,span*.48,1,p.sun);
    }
    c.globalAlpha=1;
    hills(c,w,123,49,43,p.haze,54+chapter);
    hills(c,w,141,52,37,p.ridge,18+chapter);
    hills(c,w,155,34,31,p.hill,35+chapter);
    rect(c,0,148,w,36,p.water);
    c.globalAlpha=.5;
    for(let i=0;i<w*.36;i++) {
      const x=noise(i,6)*w,y=149+noise(i,9)*24;
      rect(c,x,y,4+noise(i,4)*14,1,i%2?p.light:p.hill);
    }
    c.globalAlpha=1;
    for(let anchor=-42,k=0;anchor<w+150;anchor+=210,k++) {
      const x=anchor, base=146+Math.floor(noise(k,2)*6);
      if(chapter===0) {
        if(k%2===0) {
          gopura(c,x+100,base,1,p);
          pavilion(c,x+114,base+1,43,11,p);
        } else {
          for(let j=0;j<19;j++) {
            const xx=x+noise(j,2)*170;
            const prominence=Math.max(0,1-Math.abs((xx-x-88)/90));
            boulder(c,xx,base-noise(j,7)*24*prominence,12+noise(j,6)*34,7+noise(j,3)*12,p,j);
          }
          pavilion(c,x+65,base-30,29,8,p);
        }
      } else if (chapter===1) {
        badamiCaves(c,x+9,base,100+noise(k,7)*68,33+noise(k,9)*32,p);
        if(k%2===0) { pavilion(c,x+151,base+1,29,14,p); }
      } else if(chapter===4) {
        bidarMasonry(c,x+23,base-12,155,12,p);
        for(let j=0;j<17;j++)rect(c,x+24+j*9,base-16,5,5,p.stone);
        bidarGate(c,x+85,base,p,.86);
      } else if(chapter===3) {
        pattadakalShrine(c,x+66,base,k%2===0,p,.85);
        pavilion(c,x+85,base+1,45,12,p);pattadakalShrine(c,x+150,base+2,k%2!==0,p,.72);
      } else {
        hoysala(c,x+82,base,91,p);pavilion(c,x+122,base+1,60,15,p);
        if(k%3===1) gopura(c,x+198,base,.64,p);
      }
      palm(c,x+8,base+3,.65+noise(k,4)*.3,p,k%2?1:-1);
      if(k%2===0) palm(c,x+185,base+1,.6,p,-1);
    }
  }

  function makeLevel(chapter) {
    if(chapter===4) {
      const platforms=[
        {x:182,y:GROUND-14,w:54},{x:230,y:GROUND-28,w:62},{x:285,y:GROUND-43,w:92},
        {x:730,y:GROUND-14,w:61},{x:785,y:GROUND-29,w:63},{x:841,y:GROUND-44,w:83},
        {x:1450,y:GROUND-16,w:54},{x:1497,y:GROUND-31,w:63},{x:1553,y:GROUND-46,w:99}
      ];
      return {chapter,end:1816,width:1926,platforms,pits:[[493,594],[1178,1306]],
        posts:[438,1128,1378],points:[{x:331,y:GROUND-58},{x:891,y:GROUND-59},{x:1602,y:GROUND-61}]};
    }
    if(chapter===3) {
      const platforms=[
        {x:166,y:GROUND-15,w:45},{x:209,y:GROUND-31,w:55},{x:259,y:GROUND-47,w:85},
        {x:737,y:GROUND-16,w:56},{x:786,y:GROUND-31,w:60},{x:839,y:GROUND-49,w:79},
        {x:1484,y:GROUND-13,w:61},{x:1530,y:GROUND-26,w:67}
      ];
      return {chapter,end:1736,width:1846,platforms,pits:[[465,648],[1127,1351]],
        posts:[424,1090,1410],points:[{x:295,y:GROUND-61},{x:882,y:GROUND-63},{x:1240,y:GROUND-45}]};
    }
    if(chapter===1) {
      // Walk the broad sandstone stair, ascend beside the carved high gallery,
      // then descend a series of shelves toward the fourth cave.
      return {chapter,end:1720,width:1830,posts:[456,991],pits:[[504,596],[1037,1138]],
        platforms:[
          {x:186,y:GROUND-12,w:83,step:true},{x:248,y:GROUND-24,w:87,step:true},
          {x:314,y:GROUND-36,w:108,step:true},
          {x:640,y:GROUND-22,w:70},{x:687,y:GROUND-40,w:40},
          {x:779,y:GROUND-67,w:104},{x:883,y:GROUND-34,w:21},
          {x:1255,y:GROUND-67,w:74},{x:1328,y:GROUND-50,w:60},
          {x:1387,y:GROUND-29,w:65},{x:1450,y:GROUND-14,w:64,step:true}
        ],
        lifts:[{x:750,w:46,top:GROUND-64,offset:0},{x:1221,w:54,top:GROUND-66,offset:2.3}],
        points:[{x:353,y:GROUND-51},{x:829,y:GROUND-82},{x:1417,y:GROUND-44}]};
    }
    if(chapter===2) {
      // The jagati rises in steps around the temple gardens. Lotus pads offer
      // higher jumps from the shore and a stable place to land across each pond.
      const pits=[[516,628],[738,837],[1022,1148]];
      const shallows=pits.flatMap(([left,right])=>[left+15,right-15].map(x=>({x,y:GROUND+11,w:24})));
      return {chapter,end:1750,width:1860,posts:[486,976],pits,
        platforms:[
          {x:228,y:GROUND-19,w:53},{x:269,y:GROUND-38,w:47},{x:306,y:GROUND-55,w:101},
          {x:421,y:GROUND-26,w:48},{x:911,y:GROUND-13,w:38,step:true},
          {x:1260,y:GROUND-18,w:52},{x:1303,y:GROUND-36,w:56},
          {x:1342,y:GROUND-55,w:101},{x:1440,y:GROUND-30,w:52}
        ],
        pads:[{x:194,y:GROUND,w:34},{x:665,y:GROUND,w:32},{x:1224,y:GROUND,w:34},...shallows],
        points:[{x:343,y:GROUND-70},{x:788,y:GROUND-23},{x:1379,y:GROUND-70}]};
    }
    return {chapter,end:1688,width:1798,posts:[424,1007],pits:[[497,550],[1060,1198]],
      platforms:[
        {x:209,y:GROUND-8,w:49,step:true},{x:244,y:GROUND-18,w:91,step:true},
        {x:650,y:GROUND-9,w:75,step:true},{x:709,y:GROUND-17,w:73,step:true},
        {x:770,y:GROUND-28,w:90,step:true},
        {x:1082,y:GROUND-6,w:25,pier:true},{x:1157,y:GROUND-6,w:28,pier:true},
        {x:1245,y:GROUND-9,w:71,step:true},{x:1304,y:GROUND-20,w:91,step:true}
      ],points:[{x:279,y:GROUND-71},{x:811,y:GROUND-83},{x:1351,y:GROUND-36}]};
  }

  function liftHeight(lift,t) {
    const travel=2.15,hold=.85,half=travel+hold,cycle=(t+lift.offset)%(2*half);
    const phase=clamp((cycle%half-hold)/travel,0,1);
    const eased=(1-Math.cos(Math.PI*phase))/2;
    return GROUND-(GROUND-lift.top)*(cycle<half?eased:1-eased);
  }
  function maxPlayerX(level) { return level.width-12; }
  function floorAt(level,x) {
    return level.pits.some(([a,b])=>x>a && x<b) ? Infinity : GROUND;
  }
  function crossing(l, i, t) {
    const [left,right]=l.pits[i];
    if(l.chapter===4)return {x:(left+right)/2,y:GROUND-(i===0?8:15),w:i===0?45:53};
    if(l.chapter===3) {
      const dwell=1.15,travel=i===0?3.8:4.6,half=dwell+travel;
      const cycle=(t+i*2.3)%(half*2);
      const normalized=clamp(((cycle%half)-dwell)/travel,0,1);
      const eased=normalized*normalized*(3-2*normalized);
      const progress=cycle<half?eased:1-eased;
      return {x:left+15+progress*(right-left-30),y:GROUND,w:47};
    }
    const center=(left+right)/2;
    if(l.chapter===1)return {x:center,y:GROUND-(i===0?5:9),w:i===0?46:50};
    if(l.chapter===2)return {x:center,y:GROUND-3,w:i===1?52:46};
    const offset=l.chapter===0?Math.sin(t*1.25+i*1.9)*7:0;
    return {x:center+offset,y:GROUND+8,w:35};
  }
  function displayLift(c,lift,t,p) {
    const x=lift.x,hw=Math.floor(lift.w/2),y=Math.round(liftHeight(lift,t)),beam=lift.top-12;
    // A counterweight actually rises while the travelling deck descends.
    const weightY=beam+7+Math.round((GROUND-y)*.64);
    rect(c,x-hw-4,beam,3,GROUND-beam,p.dark);
    rect(c,x+hw+1,beam,3,GROUND-beam,p.shade);
    rect(c,x-hw-6,beam-3,lift.w+13,4,p.shade);
    rect(c,x-hw-6,beam-3,lift.w+13,1,p.light);
    rect(c,x-hw+2,beam,1,y-beam,'#e3bb83');
    rect(c,x+hw-3,beam,1,y-beam,'#d0ae77');
    rect(c,x+hw+7,beam,1,weightY-beam,'#cfab79');
    rect(c,x+hw+4,weightY,7,9,'#574843');rect(c,x+hw+4,weightY,5,2,p.light);
    for(const dx of [-hw+2,hw-3,hw+7]) {
      rect(c,x+dx-2,beam-3,5,5,'#6b5346');rect(c,x+dx,beam-2,1,3,'#edc393');
    }
    rect(c,x-hw-1,y,lift.w+2,4,'#5f463a');rect(c,x-hw,y,lift.w,2,'#e4b878');
    for(let dx=-hw+4;dx<hw;dx+=7)rect(c,x+dx,y,1,2,'#967254');
    const tick=Math.floor(t*2)%3;
    for(let j=0;j<3;j++) {
      const xx=x-hw-11,yy=GROUND-9-j*6;
      const col=j===tick?'#ffe5aa':'#a08063';
      rect(c,xx,yy,1,1,col);rect(c,xx+1,yy-1,1,1,col);rect(c,xx+2,yy,1,1,col);
    }
  }

  function lotusPad(c,q,t,charged) {
    const x=Math.round(q.x),y=Math.round(q.y),hw=Math.floor(q.w/2);
    const bob=Math.round(Math.sin(t*2+x)*1),fold=charged?2:0;
    rect(c,x-1,y+2,2,8,'#476c60');rect(c,x+1,y+9,2,4,'#486760');
    poly(c,[[x-hw-1,y+1],[x-hw+3,y-2],[x-5,y-3],[x+hw-4,y-2],[x+hw+1,y],
      [x+hw-2,y+3],[x+5,y+4],[x-4,y+2],[x-9,y+4],[x-hw+2,y+3]],'#3e6d5b');
    rect(c,x-hw+4,y-2,q.w-9,2,'#a8bd71');rect(c,x-hw+7,y,hw-8,1,'#80a469');
    const fy=y-3+bob;
    for(const side of [-1,1]){
      poly(c,[[x,fy],[x+side*3,fy-3-fold],[x+side*8,fy-5+fold],[x+side*6,fy-1],[x+side*3,fy+1]],'#d77880');
      rect(c,x+side*5,fy-4,2,2,'#eaa6a0');
    }
    poly(c,[[x-3,fy],[x-2,fy-6-fold],[x,fy-9-fold],[x+2,fy-6-fold],[x+3,fy]],'#f5b9a6');
    rect(c,x-1,fy-3,3,3,'#ffe699');
    if(charged) {
      for(let i=0;i<3;i++)rect(c,x-6+i*6,fy-10-((Math.floor(t*13)+i*4)%11),1,2,'#fbdfaf');
    }
  }

  function lotusUnderfoot(l,player) {
    if(!l.pads)return false;
    const standing=q=>Math.abs(player.x-q.x)<=q.w/2+2&&Math.abs(player.y-q.y)<=3;
    return l.pads.some(standing)||l.pits.some((_,i)=>standing(crossing(l,i,0)));
  }

  function illuminatedFragment(c,q,index,t) {
    const x=q.x,y=Math.round(q.y+Math.sin(t*2.7+index)*2);
    const pulse=(1+Math.sin(t*3+index))*.5;
    c.globalAlpha=.22+.1*pulse;
    poly(c,[[x-17,y-6],[x-9,y-15],[x+7,y-15],[x+17,y-5],[x+16,y+7],[x+7,y+16],[x-8,y+15],[x-16,y+7]],'#2b554d');
    c.globalAlpha=.2+.1*pulse;
    poly(c,[[x,y-19],[x+14,y-9],[x+18,y+1],[x+8,y+14],[x-8,y+14],[x-18,y+1],[x-13,y-9]],'#ffd66c');
    c.globalAlpha=1;
    // An ink-dark broken edge and a wax-gold face hold against both pale
    // temple masonry and the darker interiors of the caves.
    poly(c,[[x-6,y-9],[x+1,y-11],[x+6,y-8],[x+8,y-4],[x+7,y+7],
      [x+2,y+11],[x-6,y+9],[x-8,y+4],[x-8,y-5]],'#3b3836');
    poly(c,[[x-5,y-8],[x+1,y-9],[x+5,y-6],[x+5,y+5],[x+1,y+8],
      [x-5,y+6],[x-6,y+2]],'#f0a94e');
    rect(c,x-5,y-6,2,10,'#ffdf83');rect(c,x-3,y-7,5,2,'#fff2ab');
    rect(c,x-2,y-2,5,1,'#885239');rect(c,x-1,y-1,1,3,'#885239');
    rect(c,x+1,y,2,1,'#885239');rect(c,x-2,y+3,4-index,1,'#9e6539');
    for(let k=0;k<3;k++){
      const phase=t*1.65+index*.8+k*Math.PI*2/3;
      const sx=x+Math.round(Math.cos(phase)*14),sy=y+Math.round(Math.sin(phase)*11);
      rect(c,sx-1,sy,3,1,'#fff1af');if(k===0)rect(c,sx,sy-2,1,5,'#fff9ce');
    }
  }

  function drawCrossing(c,l,i,p,t,charged=false) {
    const q=crossing(l,i,t),x=Math.round(q.x),y=q.y,hw=Math.floor(q.w/2);
    if(l.chapter===4) {
      bidarMasonry(c,x-hw+3,y+3,q.w-6,HEIGHT-y,p);
      rect(c,x-hw-1,y,q.w+2,3,p.light);
      rect(c,x-hw+1,y+3,q.w-2,2,p.shade);
      rect(c,x-1,y+7,3,7,p.dark);
    } else if(l.chapter===3) {
      const [left,right]=l.pits[i];
      for(const dock of [left,right]) {
        const bank=dock===left?-1:1;
        const alongside=Math.abs(q.x-dock)<=q.w/2;
        rect(c,dock+bank*3,y-13,2,17,p.dark);
        rect(c,dock+bank*3-1,y-14,4,2,p.light);
        rect(c,dock+bank*3-1,y-10,4,3,alongside?'#ffe7a2':'#a97d63');
        if(alongside) {
          rect(c,dock+bank*3,y-18,1,5,p.dark);
          rect(c,dock+bank*3-2,y-20,6,3,'#ffe7a2');
        }
        rect(c,bank<0?dock-12:dock,y,13,3,'#b48a65');
      }
      rect(c,left,y-9,right-left,1,'#8b7561');
      poly(c,[[x-hw-3,y-1],[x+hw+3,y-1],[x+hw-1,y+5],[x+hw-6,y+7],
        [x-hw+6,y+7],[x-hw+1,y+5]],'#634f45');
      rect(c,x-hw,y,q.w,3,'#dcb387');
      for(let k=-hw+3;k<hw;k+=5)rect(c,x+k,y,1,2,'#8b6852');
      rect(c,x-hw+3,y+4,q.w-6,1,'#a17c5d');
      for(const post of [x-16,x+15]){
        rect(c,post,y-10,2,10,'#765a45');rect(c,post-1,y-10,4,2,'#deb27c');
      }
      rect(c,x-2,y-13,1,12,'#694c3d');
      poly(c,[[x-2,y-14],[x+7,y-12],[x-2,y-9]],'#e9a35b');
      const wave=Math.floor(t*7)%7;
      rect(c,x-hw-6-wave,y+7,5,1,'#9ebbb0');rect(c,x+hw+wave,y+7,6,1,'#87aaa3');
    } else if(l.chapter===0) {
      // A round woven coracle on the Tungabhadra.
      poly(c,[[x-hw-1,y],[x+hw+1,y],[x+hw-2,y+4],[x+5,y+7],[x-4,y+7],[x-hw+2,y+4]],'#704f43');
      rect(c,x-hw,y,q.w,2,'#d9ae76');
      for(let j=-7;j<=6;j+=3) rect(c,x+j,y+3,2,2,'#a87a52');
      rect(c,x+1,y+7,10,1,p.water);
    } else if(l.chapter===1) {
      boulder(c,x-hw,y+8,q.w,8,p,i);
      rect(c,x-hw+2,y,q.w-4,2,p.light);
      fern(c,x+4,y,p,.6);
    } else {
      lotusPad(c,q,t,charged);
    }
  }
  // The foreground uses a narrower value range than the objects the courier
  // can collect. Each site has its own stone and mineral colors.
  const ROCK = [
    {cap:'#bb9879', sun:'#e0b58a', stone:'#977461', base:'#4a4146', seam:'#4b3b3d', fleck:'#c7a08b', moss:'#75765a'},
    {cap:'#c78c63', sun:'#e7ae7d', stone:'#af6e52', base:'#613f43', seam:'#633e39', fleck:'#da9b72', moss:'#81775a'},
    {cap:'#aaa080', sun:'#c6b891', stone:'#888473', base:'#414c48', seam:'#40463f', fleck:'#b2ab91', moss:'#78876b'},
    {cap:'#c2a078', sun:'#dfbc8c', stone:'#a18362', base:'#4b4d48', seam:'#504437', fleck:'#c8a88a', moss:'#737d62'},
    {cap:'#ba8c68', sun:'#d9ad80', stone:'#9d6853', base:'#534448', seam:'#503c3b', fleck:'#bb876b', moss:'#7d775f'}
  ];
  function mixStone(a,b,fraction) {
    const first=parseInt(a.slice(1),16),last=parseInt(b.slice(1),16);
    const component=shift=>Math.round(((first>>shift)&255)*(1-fraction)+((last>>shift)&255)*fraction);
    return 'rgb('+component(16)+','+component(8)+','+component(0)+')';
  }

  function copingCourse(c,x1,x2,y,skin,seed) {
    rect(c,x1,y,x2-x1,5,skin.seam);
    for(let x=x1,k=0;x<x2;k++){
      const span=Math.min(x2-x,11+Math.floor(noise(k+seed,8)*22));
      const notch=span>20&&noise(k,seed)>.55?2:0;
      const face=mixStone(skin.cap,skin.stone,.16+noise(k+seed,14)*.43);
      rect(c,x,y,span-1,3,face);
      rect(c,x+1,y,Math.max(1,span-3-notch),1,mixStone(skin.cap,skin.sun,.2+noise(k+seed,21)*.43));
      rect(c,x+2,y+3,Math.max(1,span-4),1,mixStone(skin.cap,skin.seam,.45));
      if(span>10&&k%3===0)rect(c,x+span-5,y+1,2,1,skin.cap);
      x+=span;
    }
  }

  function carvedFlower(c,x,y,dark,light) {
    // Small recessed rosette. The offset lip makes it read as a carving.
    for(const [dx,dy] of [[0,-2],[2,-1],[2,1],[0,2],[-2,1],[-2,-1]]){
      rect(c,x+dx,y+dy+1,2,1,light);rect(c,x+dx,y+dy,2,1,dark);
    }
    rect(c,x,y,2,1,dark);
  }

  function quarryFace(c,x1,x2,top,height,chapter,seed) {
    const skin=ROCK[chapter],width=x2-x1;
    if(width<1||height<1)return;
    const profile=chapter===4?[0,8,17,28,42,63]:[0,12,26,43,64];
    const courses=profile.filter(offset=>offset<height);
    courses.push(height+3);
    const walls=c.createLinearGradient(0,top,0,top+height);
    walls.addColorStop(0,mixStone(skin.stone,skin.seam,.6));
    walls.addColorStop(1,skin.base);
    c.fillStyle=walls;c.fillRect(x1,top,width,height);
    c.save();c.beginPath();c.rect(x1,top,width,height);c.clip();

    // Adjoining blocks share their wavy bed joint. Different joint lengths in
    // each course keep the wall interlocked. Lower stones are rougher and dimmer.
    function bed(row,x) {
      const at=courses[row];
      if(row===0||row===courses.length-1)return top+at;
      const grid=Math.floor(x/31),f=(x-grid*31)/31;
      return top+at+Math.round(((1-f)*noise(grid+seed,row)+f*noise(grid+seed+1,row)-.5)*(row>1?8:5));
    }
    for(let row=0;row<courses.length-1;row++){
      const depth=Math.min(.96,(courses[row]+3)/64);
      const reach=chapter===4?12:19;
      for(let x=x1-4-Math.floor(noise(row,seed)*14),i=0;x<x2;i++){
        const n=i+seed+row*77,span=reach+Math.floor(noise(n,30)*(chapter===1?41:27))+row*2;
        const right=x+span,mid=x+Math.floor(span*.55),a=bed(row,x),b=bed(row,mid),d=bed(row,right);
        const bottom=bed(row+1,x),bottomMid=bed(row+1,mid),bottomRight=bed(row+1,right);
        const chip=1+Math.floor(noise(n,81)*(row>1?5:3));
        const shade=clamp(.10+depth*.72+noise(n,26)*.2,0,.93);
        const body=mixStone(skin.stone,skin.base,shade);
        const shoulder=mixStone(skin.stone,skin.base,Math.max(0,shade-.11));
        const shadow=mixStone(skin.seam,skin.base,.23+depth*.48);
        const edge=mixStone(skin.fleck,skin.base,.42+depth*.48);
        const darkGrain=mixStone(skin.seam,skin.base,.16+depth*.55);
        const shape=[[x+1,a+chip],[x+chip+1,a+1],[mid,b+1],[right-3,d+1],
          [right-1,d+3],[right-1,bottomRight-chip],[right-chip-1,bottomRight-1],
          [mid+1,bottomMid-1],[x+3,bottom-1],[x+1,bottom-3]];
        poly(c,shape,body);
        c.save();c.clip();
        // A lit top-left shoulder and one undercut plane retain the volume
        // even where the road surface sits under the mobile touch controls.
        poly(c,[[x,a],[mid,b],[right,d],[right-5,d+2],[mid-4,b+2],[x+3,a+3],[x+2,bottom-4],[x,bottom]],shoulder);
        poly(c,[[right-chip-5,bottomRight-2],[right-3,bottomRight-chip-1],
          [right-2,d+4],[right+1,d+1],[right+1,bottomRight+1],[mid,bottomMid+1]],shadow);
        rect(c,x+chip+3,a+1,Math.max(2,Math.floor(span*(.17+noise(n,32)*.3))),1,edge);

        const grainCount=Math.max(2,Math.floor(span*(bottom-a)/38));
        for(let k=0;k<grainCount;k++){
          const gx=x+3+Math.floor(noise(n+k,103)*Math.max(2,span-6));
          const gy=a+3+Math.floor(noise(n+k,131)*Math.max(2,bottom-a-5));
          const pigment=k%4===0?darkGrain:shoulder;
          rect(c,gx,gy,1+(k%3===0?1:0),1,pigment);
          if(k%4===0)rect(c,gx+1,gy+1,1,1,k%8===0?edge:shoulder);
        }
        if(chapter===1){
          // Lenticular seams and small fractures belong to a sandstone face.
          const sy=a+Math.max(4,Math.round((bottom-a)*.6));
          poly(c,[[x+3,sy],[mid-3,sy-2],[right-5,sy-3],[mid+3,sy],[x+5,sy+1]],shoulder);
          if(span>31)rect(c,mid+2,sy-2,Math.floor(span*.19),1,edge);
        }else if(chapter!==4&&i%6===2&&row===0&&bottom-a>=10){
          carvedFlower(c,mid,a+6,darkGrain,edge);
        }else if(row>0&&noise(n,43)>.68){
          const fx=x+Math.floor(span*.36);
          poly(c,[[fx,a],[fx+2,a+3],[fx+1,a+5],[fx+4,a+8],[fx+2,a+7],[fx,a+5],[fx+1,a+3]],shadow);
        }
        if(row===0&&noise(n,51)>.8){
          const mx=right-chip-4;rect(c,mx,d+2,3,1,mixStone(skin.moss,skin.stone,.35));
        }
        c.restore();
        x=right;
      }
    }
    c.restore();
  }

  function templeSupport(c,x,y,w,p) {
    const h=GROUND-y;
    if(h<=13)return;
    const count=Math.max(2,Math.floor(w/23));
    for(let i=0;i<count;i++){
      const px=Math.round(x+5+(w-13)*i/(count-1));
      rect(c,px-2,GROUND-3,11,3,p.shade);rect(c,px-1,GROUND-4,9,2,p.stone);
      rect(c,px+1,y+6,5,h-10,p.shade);rect(c,px+2,y+7,2,h-11,p.stone);
      rect(c,px+2,y+8,1,Math.max(1,h-15),p.light);
      rect(c,px-1,y+5,9,3,p.stone);rect(c,px-2,y+4,12,2,p.shade);
    }
  }

  function stonePlatform(c,platform,p,chapter) {
    const {x,y,w}=platform,skin=ROCK[chapter],h=GROUND-y;
    if(platform.pier){
      const cx=x+Math.floor(w/2);
      quarryFace(c,cx-7,cx+7,y+4,HEIGHT-y-4,chapter,x);
      rect(c,x+2,y+4,w-4,3,skin.seam);
    }else if(chapter===1||chapter===2||chapter===4||h<=13){
      quarryFace(c,x+2,x+w-2,y+3,Math.max(1,h-3),chapter,x);
      if(chapter===2&&h>=22){
        // The plinth frieze is carved into the face under the projecting ledge.
        rect(c,x+4,y+7,w-8,9,mixStone(skin.stone,skin.base,.30));
        for(let k=7;k<w-12;k+=16){
          const ax=x+k,ay=y+8;
          poly(c,[[ax,ay+2],[ax+2,ay],[ax+7,ay],[ax+8,ay+1],[ax+10,ay],
            [ax+11,ay+1],[ax+11,ay+5],[ax+10,ay+6],[ax+9,ay+5],
            [ax+9,ay+3],[ax+8,ay+4],[ax+8,ay+7],[ax+6,ay+7],
            [ax+6,ay+5],[ax+3,ay+5],[ax+2,ay+7],[ax+1,ay+7]],skin.seam);
          rect(c,ax+2,ay,5,1,skin.cap);rect(c,ax+7,ay+1,2,2,skin.stone);
        }
        rect(c,x+4,y+16,w-8,1,skin.cap);
      }
    }else{
      templeSupport(c,x,y,w,p);
      rect(c,x+1,y+4,w-2,3,skin.seam);
      for(let k=5;k<w-6;k+=11)rect(c,x+k,y+5,4,1,skin.stone);
    }
    copingCourse(c,x,x+w,y,skin,x+chapter);
  }

  function groundStrip(c,a,b,chapter) {
    const skin=ROCK[chapter];
    quarryFace(c,a,b,GROUND+4,HEIGHT-GROUND-4,chapter,Math.round(a)+chapter*31);
    copingCourse(c,a,b,GROUND,skin,a+chapter);
  }
  function chariot(c,x,y,p) {
    for(const wheel of [-11,11]) {
      const cx=x+wheel;
      poly(c,[[cx-5,y-9],[cx+1,y-11],[cx+6,y-8],[cx+6,y-3],
        [cx+2,y],[cx-3,y],[cx-6,y-4]],p.dark);
      rect(c,cx-3,y-8,6,6,p.stone);rect(c,cx-4,y-6,8,2,p.light);
      rect(c,cx-1,y-9,2,8,p.shade);rect(c,cx-1,y-6,2,2,p.dark);
    }
    for(let i=0;i<3;i++) rect(c,x-17-i,y-10-i*2,34+i*2,2,i%2?p.light:p.shade);
    rect(c,x-13,y-27,27,12,p.stone);rect(c,x-4,y-25,8,11,p.dark);
    for(const xx of [-13,-8,6,11]) pillar(c,x+xx,y-15,11,2,p);
    for(let i=0;i<4;i++) {
      const half=17-i*3;
      rect(c,x-half,y-28-i*3,half*2,2,p.light);rect(c,x-half+2,y-29-i*3,half*2-4,1,p.shade);
    }
    rect(c,x-3,y-41,6,3,p.stone);rect(c,x-1,y-43,2,2,p.light);
  }
  function fieldLandmarks(c,l,p) {
    const [first,middle,last]=l.points;
    if(l.chapter===0) {
      for(let i=0;i<6;i++) boulder(c,first.x-123+i*11,GROUND-(i%3)*2,14+noise(i,63)*17,8+noise(i,65)*8,p,i);
      pavilion(c,middle.x+85,GROUND-2,85,17,p);
      chariot(c,last.x-140,GROUND,p);
    } else if(l.chapter===1) {
      badamiCaves(c,first.x+75,GROUND,82,32,p);
      badamiCaves(c,middle.x+76,GROUND,74,45,p);
      badamiCaves(c,last.x+75,GROUND,99,36,p);
    } else if(l.chapter===4) {
      bidarGate(c,first.x-15,GROUND,p,1.36);
      bidarCourtyard(c,middle.x-7,GROUND-16,p);
      bidarKarez(c,last.x-156,GROUND,p);
    } else if(l.chapter===3) {
      pattadakalShrine(c,first.x-140,GROUND-1,true,p,.79);
      pattadakalShrine(c,first.x+62,GROUND-2,false,p,.98);
      pattadakalShrine(c,middle.x+97,GROUND-2,false,p,1.18);
      pavilion(c,middle.x+123,GROUND-1,56,16,p);
      for(const dock of [l.pits[0][1]+24,l.pits[1][1]+42]) {
        for(let j=0;j<6;j++)fern(c,dock+j*2,GROUND,p,.74+noise(j,dock)*.75);
      }
    } else {
      hoysala(c,first.x+89,GROUND,52,p);
      hoysala(c,middle.x+132,GROUND,70,p);
      // A sculptor's workbench with an unfinished, carved stone panel.
      const x=last.x-139;
      rect(c,x-12,GROUND-19,25,16,p.dark);rect(c,x-10,GROUND-18,21,13,p.stone);
      rect(c,x-8,GROUND-16,16,1,p.light);rect(c,x-8,GROUND-8,16,1,p.shade);
      for(let j=0;j<3;j++) {
        const xx=x-8+j*6;
        rect(c,xx,GROUND-13,4,2,p.shade);rect(c,xx+1,GROUND-14,2,2,p.light);
        rect(c,xx+1,GROUND-11,1,2,p.dark);
      }
      rect(c,x-14,GROUND-3,29,3,p.light);
    }
  }
  function karezSign(c,x,y,p) {
    // A freestanding drop and ripple mark the present-day study stop above the channel.
    rect(c,x-2,y-16,4,14,p.dark);
    rect(c,x-1,y-14,1,11,p.light);
    rect(c,x-6,y-2,12,2,p.shade);
    poly(c,[[x,y-35],[x+4,y-28],[x+8,y-23],[x+8,y-18],[x+5,y-15],
      [x-4,y-15],[x-8,y-18],[x-8,y-23],[x-4,y-28]],'#283f46');
    poly(c,[[x,y-31],[x+3,y-26],[x+6,y-22],[x+6,y-19],[x+3,y-17],
      [x-3,y-17],[x-6,y-20],[x-5,y-24]],'#65b7b1');
    rect(c,x-3,y-23,2,4,'#e0f6d4');
    rect(c,x+1,y-19,3,1,'#387f85');
    rect(c,x-6,y-13,12,2,'#304f58');
    rect(c,x-4,y-13,8,1,'#a0d2c3');
  }

  function wordStation(c,x) {
    const y=GROUND;
    rect(c,x-3,y-9,6,8,'#443c35');
    rect(c,x-2,y-9,2,8,'#ba9864');
    rect(c,x-6,y-2,12,2,'#645847');
    rect(c,x-11,y-30,22,21,'#293e42');
    rect(c,x-12,y-29,23,1,'#d9b77b');
    rect(c,x-10,y-28,19,17,'#356a67');
    rect(c,x-9,y-27,17,1,'#80a99b');
    rect(c,x+7,y-30,3,6,'#e99c55');
    rect(c,x+8,y-30,1,4,'#fcbd75');
    AKARA.forEach((row,iy)=>{
      for(let ix=0;ix<row.length;ix++)if(row[ix]==='#')rect(c,x-9+ix,y-24+iy,1,1,'#fce2a2');
    });
    rect(c,x-10,y-10,20,1,'#b98e5a');
  }

  function paintWorld(c,l,p) {
    let a=0;
    for(const [left,right] of l.pits) {
      groundStrip(c,a,left,l.chapter);a=right;
      const waterline=l.chapter===2||l.chapter===3?GROUND+7:l.chapter===4?GROUND+23:GROUND+32;
      rect(c,left,waterline,right-left,HEIGHT-waterline,p.water);
      if(l.chapter===4) {
        for(let y=GROUND+3;y<waterline;y+=4) {
          const depth=Math.floor((y-GROUND)/3);
          rect(c,left,y,depth+3,4,p.shade);rect(c,right-depth-3,y,depth+3,4,p.stone);
        }
        for(let j=0;j<8;j++)rect(c,left+10+noise(j,27)*(right-left-30),waterline+2+j*2,6,1,'#87a99b');
      }
      if(l.chapter===2||l.chapter===3){
        for(let ripple=0;ripple<64;ripple++) {
          const rx=left+noise(ripple,21)*(right-left-9),ry=waterline+noise(ripple,9)*39;
          rect(c,rx,ry,4+noise(ripple,11)*6,1,ripple%3===0?'#88ada7':'#538a8b');
        }
      }
      for(let i=0;i<12;i++) rect(c,left+noise(i,5)*(right-left-9),GROUND+34+noise(i,8)*15,6,1,p.light);
    }
    groundStrip(c,a,l.width,l.chapter);
    for(let i=0;i<l.width/24;i++) {
      const x=i*24+noise(i,31)*15;
      if(floorAt(l,x)!==GROUND) continue;
      if(i%4===0) boulder(c,x,GROUND,6+noise(i,22)*10,3+noise(i,21)*4,p,i);
      else fern(c,x,GROUND,p,.6+noise(i,33)*.45);
    }
    palm(c,42,GROUND,1.14,p,1);
    for(let i=0;i<3;i++) {
      const x=355+i*513;
      if(l.chapter===0) {
        boulder(c,x,GROUND,34,13,p,i);boulder(c,x+9,GROUND-9,21,9,p,i+1);
      }
      if(l.chapter===2||i%2===0) palm(c,x+21,GROUND,.94,p,i%2===0?-1:1);
    }
    fieldLandmarks(c,l,p);
    l.platforms.forEach(pl=>stonePlatform(c,pl,p,l.chapter));
    for(const post of l.posts) {
      rect(c,post-2,GROUND-30,2,30,p.dark);
      rect(c,post-4,GROUND-2,6,2,p.light);
      rect(c,post-2,GROUND-32,2,2,p.accent);
      rect(c,post+3,GROUND-4,9,4,'#765741');
      rect(c,post+4,GROUND-5,7,2,'#c69966');
      rect(c,post+6,GROUND-5,1,5,p.dark);
      rect(c,post+3,GROUND-8,6,3,'#d0ab76');
    }
    if(l.chapter===0){
      // Weathered little flight marks on the teaching terraces quietly show a
      // good take-off point and the rise toward the first two suspended seals.
      for(const [x,y] of [[246,GROUND-18],[772,GROUND-28]]){
        for(let j=0;j<3;j++){
          const xx=x+j*5,yy=y-3-j*3;
          rect(c,xx-1,yy+1,1,1,'#533f38');rect(c,xx,yy,2,1,'#ffdd90');
          rect(c,xx+2,yy+1,1,1,'#d3a368');
        }
      }
    }
    if(l.chapter<3) {
      for(const [left,right] of l.pits) {
        for(const [edge,dir] of [[left,-1],[right,1]]){
          // A bright worn lip separates walkable ground from the water below.
          rect(c,edge+(dir<0?-9:0),GROUND-1,9,2,p.light);
          rect(c,edge+(dir<0?-4:0),GROUND+1,4,4,p.stone);
        }
      }
    }
    for(const x of WORD_STATIONS[l.chapter]) wordStation(c,x);
    if(l.chapter===4)karezSign(c,KAREZ_STATION_X,GROUND,p);
    // The trail ends at a small manuscript pavilion, identifiable in every era.
    const gx=l.end;
    pavilion(c,gx-20,GROUND-2,40,30,p);
    rect(c,gx-6,GROUND-4,13,3,p.dark);
    rect(c,gx-4,GROUND-7,9,3,p.light);
    rect(c,gx-1,GROUND-10,5,3,'#dac19a');
    rect(c,gx+4,GROUND-10,1,3,p.dark);
  }

  class TrailEngine {
    static sceneryUrl(index) {
      return SCENERY[index]?.src??null;
    }
    static getSaveBounds(siteId) {
      const chapter=SCENERY.findIndex(site=>site.id===siteId);
      if(chapter<0)return null;
      const level=makeLevel(chapter);
      return Object.freeze({
        maxX:maxPlayerX(level),
        maxY:HEIGHT,
        posts:Object.freeze([START_X,...level.posts])
      });
    }
    constructor(canvas,callbacks={}) {
      this.canvas=canvas; this.ctx=canvas.getContext('2d');
      this.callbacks=callbacks;
      this.panoramas = new Map();
      this.input={left:false,right:false,jump:false};
      this.paused=true;this.destroyed=false;this.level=null;this.frame=0;this.wordStation=null;this.karezNear=null;
      this._run=this._run.bind(this);
      if(typeof ResizeObserver==='function') {
        this.observer=new ResizeObserver(()=>{this._resize();if(this.level)this._paint();});
        this.observer.observe(canvas);
      }
      this._resize();
    }
    _resize() {
      const box=this.canvas.getBoundingClientRect();
      const width=clamp(Math.round((box.width||640)/(box.height||360)*HEIGHT),160,1200);
      if(this.canvas.width!==width||this.canvas.height!==HEIGHT){
        this.canvas.width=width;this.canvas.height=HEIGHT;
        this.ctx.imageSmoothingEnabled=false;
      }
      this.viewWidth=width;
      if(this.level)this.camera=clamp(this.camera||0,0,Math.max(0,this.level.width-width));
    }
    _emit(key,...args) {
      if(typeof this.callbacks[key]==='function') this.callbacks[key](...args);
    }
    start(chapterIndex=0) {
      if(this.destroyed)return;
      this._startChapter(chapterIndex);
      this._notifyKarezStation();
    }
    _startChapter(chapterIndex) {
      const chapter=clamp(Math.floor(Number(chapterIndex)||0),0,THEMES.length-1);
      this.level=makeLevel(chapter);this.palette=THEMES[chapter];
      this.sky=surface(this.level.width+400,HEIGHT,(c)=>paintScenery(c,chapter,this.level.width+400,this.palette));
      this.world=surface(this.level.width,HEIGHT,(c)=>paintWorld(c,this.level,this.palette));
      this.player={x:START_X,y:GROUND,vx:0,vy:0,dir:1,grounded:true};
      this.found=[false,false,false];this.checkpoint=START_X;this.camera=0;
      this.riding=-1;this.drift=0;this.liftRide=-1;this.look=1;this.revisitSpawn=null;this.rings=[];
      this.flags=new Set();this.sparks=[];this.time=0;this.phase=0;
      this.coyote=.1;this.jumpBuffer=0;this.finished=false;this.respawnFade=0;this.missingHint=false;
      this.wordStation=null;this._emit('onWordStation',null);
      this._resize();this.setPaused(false);this._paint();this._schedule();
      this._loadPanorama(chapter);
    }
    _loadPanorama(chapter) {
      if (this.panoramas.has(chapter)) return;
      const img = new Image();
      this.panoramas.set(chapter,img);
      img.onload = () => {if (!this.destroyed && this.level?.chapter === chapter) this._paint();};
      img.src = SCENERY[chapter].src;
    }
    _panorama(c, cam, w) {
      const chapter=this.level.chapter;
      const img=this.panoramas.get(chapter);
      if (!img || !img.complete || !img.naturalWidth) return;
      if(this.baked?.chapter!==chapter||this.baked?.viewWidth!==w) {
        const ratio=img.naturalWidth/img.naturalHeight;
        const drawW=Math.ceil(Math.max(w*1.23,ratio*190));
        const drawH=Math.min(262,drawW/ratio);
        const dy=-Math.round(Math.max(0,drawH-193)*.38);
        const layer=surface(drawW,GROUND+32,(ctx)=>{
          ctx.imageSmoothingEnabled=true;
          ctx.drawImage(img,0,dy,drawW,Math.max(drawH,GROUND+32-dy));
          const haze=ctx.createLinearGradient(0,30,0,GROUND+18);
          haze.addColorStop(0,'rgba(72,53,65,0.04)');
          haze.addColorStop(.66,'rgba(82,67,71,0.16)');
          haze.addColorStop(1,'rgba(105,88,80,0.34)');
          ctx.fillStyle=haze;ctx.fillRect(0,0,drawW,GROUND+32);
        });
        this.baked={chapter,viewWidth:w,layer};
      }
      const progress=cam/Math.max(1,this.level.width-w);
      const dx=-Math.round((this.baked.layer.width-w)*progress);
      c.drawImage(this.baked.layer,dx,0);
    }
    setPaused(value) {
      this.paused=Boolean(value);this.lastTick=null;this.accum=0;
      for(const key of Object.keys(this.input)) this.input[key]=false;
      this.jumpBuffer=0;
      if(this.paused) {cancelAnimationFrame(this.frame);this.frame=0;}
      else this._schedule();
    }
    setInput(action,pressed) {
      if(this.destroyed||this.paused||this.finished||!Object.hasOwn(this.input,action))return;
      const down=Boolean(pressed);
      if(action==='jump'&&down&&!this.input.jump) this.jumpBuffer=.14;
      if(action==='jump'&&!down&&this.input.jump&&this.player?.vy<-115) this.player.vy=-115;
      this.input[action]=down;
    }
    _schedule() {
      if(!this.frame&&this.level&&!this.destroyed&&!this.paused&&!this.finished)
        this.frame=requestAnimationFrame(this._run);
    }
    _run(timestamp) {
      this.frame=0;
      if(this.destroyed||this.paused||this.finished)return;
      const elapsed=this.lastTick==null?0:clamp((timestamp-this.lastTick)/1000,0,.08);
      this.lastTick=timestamp;this.accum=(this.accum||0)+elapsed;
      while(this.accum>=STEP&&!this.paused&&!this.finished) {
        this.accum-=STEP;this._step(STEP);
      }
      this._paint();this._schedule();
    }
    routeStatus() {
      if(!this.level||this.destroyed)return null;
      return {x:this.player.x,end:this.level.end,points:this.level.points.map(q=>q.x),found:this.found.slice()};
    }
    returnToMissing() {
      if(!this.level||this.destroyed||this.finished||this.player.x<this.level.end-26)return false;
      const l=this.level;
      const missing=l.points.filter((_,i)=>!this.found[i]);
      if(!missing.length)return false;
      const goal=missing.reduce((a,b)=>Math.abs(a.x-this.player.x)<=Math.abs(b.x-this.player.x)?a:b);
      let approach=Math.max(START_X,goal.x-150);
      for(const [left,right] of l.pits){
        if((goal.x>left&&goal.x<right)||(approach>left&&approach<right))approach=left-30;
      }
      this.revisitSpawn=approach;this.missingHint=false;
      this.input.left=false;this.input.right=false;this.input.jump=false;
      this._relocate(approach,true);this._updateWordStation();this._notifyKarezStation();this._paint();
      return true;
    }
    _relocate(x,snap) {
      const p=this.player;
      p.x=x;p.y=GROUND;p.vx=0;p.vy=0;p.grounded=true;p.dir=1;
      this.coyote=.14;this.jumpBuffer=0;this.riding=-1;this.liftRide=-1;this.drift=0;this.look=1;
      this.respawnFade=.28;
      const cam=clamp(x-this.viewWidth*.4,0,Math.max(0,this.level.width-this.viewWidth));
      if(snap||Math.abs(cam-this.camera)>this.viewWidth*.23)this.camera=cam;
      this._burst(x,GROUND-4,12);
    }
    nearestWordStation() {
      return this.level && !this.destroyed && !this.finished ? this.wordStation : null;
    }
    nearestKarezStation() {
      return this.level?.chapter===4 && !this.destroyed && !this.finished &&
        Math.abs(this.player.x-KAREZ_STATION_X)<=17 && Math.abs(this.player.y-GROUND)<=16;
    }
    _notifyKarezStation() {
      const near=this.nearestKarezStation();
      if(near===this.karezNear)return;
      this.karezNear=near;
      this._emit('onKarezStation',near);
    }
    _updateWordStation() {
      let station=null;
      if(!this.finished && Math.abs(this.player.y-GROUND)<=20) {
        const slot=WORD_STATIONS[this.level.chapter].findIndex(x=>Math.abs(x-this.player.x)<=25);
        if(slot>=0)station=slot;
      }
      if(station===this.wordStation)return;
      this.wordStation=station;this._emit('onWordStation',station);
    }
    _hintOnce(key) {
      if(!this.flags.has(key)){this.flags.add(key);this._emit('onHint',key);}
    }
    _burst(x,y,power=12) {
      for(let i=0;i<power;i++) {
        const angle=noise(i,x)*Math.PI*2;
        this.sparks.push({x,y,vx:Math.cos(angle)*(12+noise(i,y)*45),vy:Math.sin(angle)*35-13,t:.46+noise(i,32)*.3});
      }
    }
    _step(dt) {
      const p=this.player,l=this.level;
      const before=this.time;this.time+=dt;
      // A rider's horizontal input is relative to the ferry. Carry its
      // velocity through takeoff, so a vertical jump returns to the deck.
      let platformSpeed=p.grounded?0:this.drift;
      if(l.chapter===3&&p.grounded&&this.riding>=0) {
        platformSpeed=(crossing(l,this.riding,this.time).x-crossing(l,this.riding,before).x)/dt;
      }
      if(this.liftRide>=0&&p.grounded){
        const lift=l.lifts[this.liftRide];
        p.y+=liftHeight(lift,this.time)-liftHeight(lift,before);
      }
      this.riding=-1;this.liftRide=-1;
      const input=Number(this.input.right)-Number(this.input.left);
      const target=input*118, maxDelta=(input?780:970)*dt;
      p.vx+=clamp(target-p.vx,-maxDelta,maxDelta);
      if(input)p.dir=input;
      if(this.jumpBuffer>0&&this.coyote>0) {
        const spring=lotusUnderfoot(l,p);
        p.vy=spring?-335:-265;p.grounded=false;this.coyote=0;this.jumpBuffer=0;
        if(spring)this._burst(p.x,p.y-4,10);
        this._emit('onJump');
      }
      this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);this.coyote=Math.max(0,this.coyote-dt);
      let oldY=p.y;
      const lastX=p.x;
      p.x=clamp(p.x+(p.vx+platformSpeed)*dt,6,maxPlayerX(l));
      if(p.y>GROUND+1) {
        for(const [left,right] of l.pits)
          if(lastX>left&&lastX<right)p.x=clamp(p.x,left+.1,right-.1);
      }
      if(p.grounded&&input) {
        for(const pl of l.platforms) {
          if(pl.step&&p.x+3>=pl.x&&p.x-3<=pl.x+pl.w&&p.y>pl.y&&p.y-pl.y<=14){
            oldY=pl.y;p.y=pl.y;break;
          }
        }
      }
      p.vy=Math.min(p.vy+680*dt,360); p.y+=p.vy*dt; p.grounded=false;
      if(p.vy>=0) {
        let surfaceY=floorAt(l,p.x);
        for(const pl of l.platforms) {
          if(p.x+4>=pl.x&&p.x-4<=pl.x+pl.w&&oldY<=pl.y+.25&&p.y>=pl.y)
            surfaceY=Math.min(surfaceY,pl.y);
        }
        if(l.pads)for(const pad of l.pads){
          if(Math.abs(p.x-pad.x)<=pad.w/2+2&&oldY<=pad.y+.25&&p.y>=pad.y)surfaceY=Math.min(surfaceY,pad.y);
        }
        if(l.lifts)for(let j=0;j<l.lifts.length;j++){
          const lift=l.lifts[j],y=liftHeight(lift,this.time);
          if(Math.abs(p.x-lift.x)<=lift.w/2+3&&oldY<=Math.max(y,liftHeight(lift,before))+.25&&p.y>=y&&y<=surfaceY){
            surfaceY=y;this.liftRide=j;oldY=Math.min(oldY,y);
          }
        }
        for(let j=0;j<l.pits.length;j++) {
          const q=crossing(l,j,this.time);
          if(Math.abs(p.x-q.x)<=q.w/2+2&&oldY<=q.y+.25&&p.y>=q.y) {
            if(l.chapter===3&&q.y<=surfaceY&&p.x>l.pits[j][0]&&p.x<l.pits[j][1])this.riding=j;
            surfaceY=Math.min(surfaceY,q.y);
          }
        }
        if(oldY<=surfaceY+.25&&p.y>=surfaceY) {
          p.y=surfaceY;p.vy=0;p.grounded=true;this.coyote=.1;
        }
      }
      if(p.y>HEIGHT+2) {
        let recovery=this.checkpoint;
        if(this.revisitSpawn!==null){
          const passed=l.posts.filter(post=>post<=p.x);
          recovery=Math.max(this.revisitSpawn,...passed);
        }
        this._relocate(recovery,false);
        this._emit('onHint','return');
      }
      if(this.revisitSpawn!==null&&p.x>=this.checkpoint)this.revisitSpawn=null;
      this.drift=p.grounded?0:platformSpeed;
      this.phase+=Math.abs(p.vx)*dt*.117;
      if(l.lifts&&Math.abs(p.x-l.lifts[0].x)<73)this._hintOnce('lift');
      if(l.pads&&Math.abs(p.x-l.pads[0].x)<45)this._hintOnce('lotus');
      if(l.chapter===3 && p.x>l.pits[0][0]-25 && p.x<l.pits[0][1])this._hintOnce('ferry');
      if(p.x>139&&p.x<l.points[0].x&&!this.found[0])this._hintOnce('jump');
      for(const post of l.posts) {
        if(p.x>post-8&&p.grounded&&this.checkpoint<post) {
          this.checkpoint=post;this._burst(post,GROUND-22,8);this._emit('onHint','checkpoint');
        }
      }
      l.points.forEach((q,i)=>{
        if(!this.found[i]&&Math.abs(p.x-q.x)<21&&Math.abs((p.y-14)-q.y)<27) {
          this.found[i]=true;this._burst(q.x,q.y,25);this.rings.push({x:q.x,y:q.y,age:0});
          const count=this.found.filter(Boolean).length;
          this._emit('onCollect',count,i);
          if(count===3)this._emit('onHint','exit');
        }
      });
      if(p.x>=l.end-14&&p.x<=l.end+25&&p.grounded) {
        if(this.found.every(Boolean)) {
          this.finished=true;this._emit('onComplete');
        } else if(!this.missingHint) {
          this.missingHint=true;this._emit('onHint','missing');
        }
      } else this.missingHint=false;
      this._updateWordStation();
      this._notifyKarezStation();
      const maxCam=Math.max(0,l.width-this.viewWidth);
      const desiredLook=Math.abs(p.vx)>12?clamp(p.vx/118,-1,1):this.look;
      this.look+=(desiredLook-this.look)*(1-Math.exp(-dt*2.7));
      const lead=Math.min(42,this.viewWidth*.085)*this.look;
      const targetCam=clamp(p.x-this.viewWidth*.46+lead,0,maxCam);
      this.camera+=(targetCam-this.camera)*(1-Math.exp(-dt*6));
      this.rings=this.rings.filter(r=>(r.age+=dt)<.60);
      this.respawnFade=Math.max(0,this.respawnFade-dt);
      this.sparks=this.sparks.filter(s=>s.t>0);
      for(const s of this.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=48*dt;s.t-=dt;}
    }
    _paint() {
      if(!this.level||this.destroyed)return;
      const {ctx:c,level:l,palette:p,viewWidth:w,time:t}=this;
      const cam=Math.round(this.camera);c.clearRect(0,0,w,HEIGHT);
      c.drawImage(this.sky,-Math.floor(cam*.46),0);
      this._panorama(c,cam,w);
      // Birds and drifting pollen move independently of the player's progress.
      for(let i=0;i<5;i++){
        const x=((i*76+t*(4+i%2)-cam*.19)%(w+36)+(w+36))%(w+36)-12;
        const y=31+i%3*7+Math.sin(t*.7+i)*2,wing=Math.sin(t*3+i)>0?-1:1;
        rect(c,x,y,2,1,p.hill);rect(c,x-2,y+wing,2,1,p.hill);rect(c,x+2,y+wing,2,1,p.hill);
      }
      c.drawImage(this.world,-cam,0);
      c.save();c.translate(-cam,0);
      if(l.lifts)for(const lift of l.lifts)displayLift(c,lift,t,p);
      if(l.pads)for(const pad of l.pads)lotusPad(c,pad,t,Math.abs(pad.x-this.player.x)<pad.w/2+3&&Math.abs(pad.y-this.player.y)<4);
      for(let i=0;i<l.pits.length;i++) {
        const q=crossing(l,i,t);
        drawCrossing(c,l,i,p,t,Math.abs(this.player.x-q.x)<q.w/2+3&&Math.abs(this.player.y-q.y)<4);
      }
      for(const post of l.posts){
        const wave=Math.floor(Math.sin(t*4+post)*1.5);
        poly(c,[[post,GROUND-29],[post+10,GROUND-28+wave],[post+7,GROUND-25+wave],[post+10,GROUND-22+wave],[post,GROUND-23]],this.checkpoint>=post?'#eebd78':'#699896');
      }
      l.points.forEach((q,i)=>{if(!this.found[i])illuminatedFragment(c,q,i,t);});
      this.rings.forEach(r=>{
        const f=r.age/.6,radius=7+f*24;
        c.globalAlpha=1-f;
        for(let i=0;i<10;i++){
          const a=Math.PI*2*i/10;
          rect(c,r.x+Math.cos(a)*radius,r.y+Math.sin(a)*radius*.78,2,2,i%2?'#ffed9e':'#fff7d2');
        }
      });
      c.globalAlpha=1;
      for(let i=0;i<3;i++) {
        const color=this.found[i]?'#ffdc91':p.dark;
        rect(c,l.end-7+i*6,GROUND-29,3,3,color);
      }
      const shadow=floorAt(l,this.player.x);
      if(Number.isFinite(shadow)) {
        c.globalAlpha=.28;rect(c,this.player.x-6,shadow-1,13,2,'#27363b');c.globalAlpha=1;
      }
      window.TrailCourier.draw(c,this.player,this.phase,t);
      this.sparks.forEach((s,i)=>{
        c.globalAlpha=clamp(s.t*3,0,1);
        rect(c,s.x,s.y,i%3===0?2:1,i%3===0?2:1,i%2?'#ffde92':'#ffefa9');
      });
      c.globalAlpha=1;c.restore();
      // Monsoon streaks stay behind the UI and leave the courier easy to track.
      if(l.chapter===1) {
        c.globalAlpha=.22;
        for(let i=0;i<24;i++) {
          const x=(noise(i,47)*w+w-((t*22+cam*.12) % w))%w;
          const y=(noise(i,21)*HEIGHT+t*84)%HEIGHT;
          rect(c,x,y,1,2,'#e1ded4');rect(c,x-1,y+2,1,2,'#e1ded4');
        }
        c.globalAlpha=1;
      }
      if(this.respawnFade>0) {c.globalAlpha=this.respawnFade*.65;rect(c,0,0,w,HEIGHT,'#fff0c9');c.globalAlpha=1;}
    }
    exportState() {
      if(!this.level)return null;
      const saved={v:1,chapter:this.level.chapter,x:this.player.x,y:this.player.y,dir:this.player.dir,
        found:[...this.found],checkpoint:this.checkpoint,finished:this.finished};
      if(this.level.chapter===3)saved.motion={time:this.time,vx:this.player.vx,vy:this.player.vy,drift:this.drift,riding:this.riding};
      return saved;
    }
    loadState(state) {
      if(this.destroyed||!state||state.v!==1||!Number.isInteger(state.chapter)||state.chapter<0||state.chapter>=THEMES.length||
        !Array.isArray(state.found)||state.found.length!==3||!state.found.every(a=>typeof a==='boolean')||
        !Number.isFinite(state.x)||!Number.isFinite(state.y))return false;
      this._startChapter(state.chapter);
      const l=this.level, p=this.player;
      this.found=state.found.slice();
      this.checkpoint=[START_X,...l.posts].includes(state.checkpoint)?state.checkpoint:START_X;
      p.x=clamp(state.x,6,maxPlayerX(l));p.y=clamp(state.y,10,HEIGHT);
      p.dir=state.dir===-1?-1:1;p.grounded=false; this.coyote=.08;
      if(p.y>GROUND&&floorAt(l,p.x)===GROUND)p.y=GROUND;
      if(l.chapter<=2){
        // V1 saves from earlier layouts may stand where a pond now runs.
        // Restore such positions on its closest bank when no pad supports them.
        const j=l.pits.findIndex(([left,right])=>p.x>left&&p.x<right);
        if(j>=0&&p.y>=GROUND-1){
          const q=crossing(l,j,this.time),[left,right]=l.pits[j];
          const leaf=l.pads?.find(pad=>Math.abs(p.x-pad.x)<=pad.w/2+2&&Math.abs(p.y-pad.y)<=3);
          if(!leaf&&Math.abs(p.x-q.x)>q.w/2+2)p.x=p.x-left<=right-p.x?left-8:right+8;
          p.y=leaf?leaf.y:floorAt(l,p.x)===GROUND?GROUND:q.y;p.grounded=true;
        }
        if(l.lifts){
          const idx=l.lifts.findIndex(lift=>Math.abs(p.x-lift.x)<=lift.w/2&&p.y>=lift.top&&p.y<=GROUND);
          if(idx>=0){
            const lift=l.lifts[idx],progress=clamp((GROUND-p.y)/(GROUND-lift.top),0,1);
            lift.offset=.85+2.15*Math.acos(1-2*progress)/Math.PI;
            this.liftRide=idx;p.grounded=true;
          }
        }
      }
      if(l.chapter===3&&state.motion) {
        const motion=state.motion;
        this.time=Number.isFinite(motion.time)?clamp(motion.time,0,1e9):0;
        p.vx=Number.isFinite(motion.vx)?clamp(motion.vx,-118,118):0;
        p.vy=Number.isFinite(motion.vy)?clamp(motion.vy,-265,360):0;
        this.drift=Number.isFinite(motion.drift)?clamp(motion.drift,-100,100):0;
        if(Number.isInteger(motion.riding)&&motion.riding>=0&&motion.riding<l.pits.length){
          const q=crossing(l,motion.riding,this.time);
          if(Math.abs(p.x-q.x)<=q.w/2+2&&Math.abs(p.y-q.y)<1){
            p.grounded=true;p.vy=0;this.riding=motion.riding;this.drift=0;
          }
        }
      }
      this.camera=clamp(p.x-this.viewWidth*.36,0,Math.max(0,l.width-this.viewWidth));
      if(state.finished===true&&this.found.every(Boolean)){this.finished=true;this.setPaused(true);}
      this._updateWordStation();
      this._notifyKarezStation();
      this._paint();return true;
    }
    destroy() {
      this.destroyed=true;this.observer?.disconnect();cancelAnimationFrame(this.frame);
      this.frame=0;this.sky=null;this.world=null;this.level=null;this.baked=null;this.panoramas.clear();
    }
  }
  window.TrailEngine=TrailEngine;
})();
