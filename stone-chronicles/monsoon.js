/* The courier's final homecoming. All distances are in the same native pixels
   as the chapter trails. Routes run rightward from Bidar back to Hampi. */
(() => {
  'use strict';
  const HEIGHT=224, STEP=1/120, SPEED=112, GRAVITY=580, TOTAL=20;
  const CHAPTERS=[4,3,2,1,0];
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const cap=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
  const approach=(from,to,by)=>from<to?Math.min(from+by,to):Math.max(from-by,to);
  const number=(value,fallback)=>Number.isFinite(value)?value:fallback;
  const styles=[
    {sky:'#7c9b9e',haze:'#acafa0',far:'#747b76',shadow:'#434653',ground:'#5d4a50',edge:'#efb37f',light:'#ffdd8e',water:'#737977'},
    {sky:'#546880',haze:'#bd9c87',far:'#77747a',shadow:'#434252',ground:'#73544d',edge:'#e6ad79',light:'#ffd981',water:'#526f78'},
    {sky:'#71969a',haze:'#bdc4a2',far:'#748c7b',shadow:'#3e5153',ground:'#555e59',edge:'#d6ceb0',light:'#ffdf8d',water:'#587e72'},
    {sky:'#8385a1',haze:'#c1a497',far:'#987970',shadow:'#554955',ground:'#78514d',edge:'#eba286',light:'#ffd98a',water:'#667f7c'},
    {sky:'#758694',haze:'#dca071',far:'#a87469',shadow:'#534d58',ground:'#726052',edge:'#f0bf80',light:'#ffe394',water:'#577878'}
  ];
  // Width, surface elevation, distance to the next landing, and its local mechanism.
  // The long lantern terraces at stations 4, 8 and 12 are safe restarts.
  const routes=[
    [[151,169,34],[100,163,43],[85,153,50],[116,150,41,'crumble'],[153,159,60],
     [85,148,52,'crumble'],[99,143,56],[78,151,65,'crumble'],[154,158,52],
     [88,148,55,'crumble'],[87,136,70],[83,149,43,'crumble'],[153,156,60],
     [90,143,64,'crumble'],[108,151,47],[169,151,0,'goal']],
    [[150,166,39],[99,158,49],[84,156,44,'moving'],[108,151,56],[158,160,48],
     [77,158,56,'moving'],[90,144,58],[88,149,46,'moving'],[154,155,63],
     [74,152,54,'moving'],[98,138,58],[83,148,55,'moving'],[150,154,48],
     [82,148,61,'moving'],[99,145,52],[166,150,0,'goal']],
    [[147,168,38],[100,161,46],[100,155,73,'spring'],[94,134,53],[154,151,52],
     [82,144,78,'spring'],[96,123,50],[88,139,46],[154,153,53],
     [86,145,77,'spring'],[104,123,52],[80,139,46],[151,154,54],
     [88,145,83,'spring'],[100,126,55],[168,145,0,'goal']],
    [[151,170,38],[105,162,47],[91,155,54,'wind'],[98,151,51],[153,158,54],
     [83,146,58,'wind'],[90,143,61],[90,149,53,'wind'],[152,156,57],
     [84,144,63,'wind'],[93,139,58],[88,146,53,'wind'],[151,157,55],
     [82,145,65,'wind'],[106,148,55],[169,148,0,'goal']],
    [[153,169,39],[97,160,47],[91,156,52,'tide'],[106,144,56],[154,151,47],
     [80,148,59,'tide'],[87,136,57],[95,149,55,'tide'],[157,155,54],
     [83,149,74,'spring'],[94,130,53],[85,146,52,'tide'],[157,151,53],
     [85,146,67,'tide'],[101,138,55],[177,145,0,'goal']]
  ];
  const lightStations=[2,5,9,13];
  function makeRoute(leg) {
    let x=0;
    return routes[leg].map(([w,y,gap,kind='stable'],i)=>{
      const p={x,y,w,h:kind==='moving'||kind==='tide'?16:26+(i*7+leg*3)%21,
        kind,style:i+leg*17,originX:x,originY:y,prevX:x,prevY:y,triggerAt:-Infinity,gone:false,
        checkpoint:i===0||i===4||i===8||i===12};
      x+=w+gap;return p;
    });
  }
  const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  function polygon(c,points,col) {
    c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill();
  }
  const wrap=(v,n)=>((v%n)+n)%n;

// The caller translates the world camera. This helper paints one moving or fixed
// collision surface, with the light cap exactly on p.y in every chapter.
function paintRunPlatform(c, p, leg, t) {
  const names = ['bidar','pattadakal','belur','badami','hampi'];
  const place = typeof leg === 'string' ? leg : typeof leg === 'number' ? names[leg] : leg?.id;
  const palettes = {
    bidar: ['#432c36','#643e41','#905447','#b87456','#d9a16d','#efbf81','#54464e'],
    pattadakal: ['#3c3e40','#665346','#947055','#b88b61','#d6b381','#edcfa0','#526c68'],
    belur: ['#293b40','#3d5258','#587074','#769294','#9fb0a3','#c2c7a4','#5e7167'],
    badami: ['#4b3238','#70423f','#a55d48','#c87b55','#e3a26f','#f5bc85','#846653'],
    hampi: ['#303d43','#4c4b47','#776956','#9a8260','#baa17b','#d9c18e','#5f7366']
  };
  const key = palettes[place] ? place : 'hampi';
  const [ink, deep, low, stone, light, rim, patina] = palettes[key];
  const w = Math.max(1,Math.round(p.w));
  const h = Math.max(1,Math.round(p.h));
  const seed = Math.abs(Math.round(p.originX ?? p.x) * 7 + Math.round(p.originY ?? p.y) * 11);
  const style = Number.isFinite(p.style) ? p.style : seed;
  const time = Number.isFinite(t) ? t : 0;
  const moving = p.kind === 'moving';
  const slick = p.kind === 'crumble';
  const spring = p.kind === 'spring';
  const windy = p.kind === 'wind';
  const goal = p.kind === 'goal';
  c.save();
  c.translate(Math.round(p.x),Math.round(p.y));
  function block(x,y,width,height,color) {
    if (width <= 0 || height <= 0) return;
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height));
  }
  function stoneBand(y, step) {
    if (y >= h-1) return;
    block(1,y,w-2,1,deep);
    for (let x = 5 + (seed + y*5) % step; x < w-2; x += step) {
      block(x,y+1,1,Math.min(3,h-y-1),low);
      block(x+1,y+1,1,Math.min(2,h-y-1),light);
    }
  }
  function cutArch(x, width, y, height) {
    if (height<5 || width<7) return;
    const mid=x+Math.floor(width/2);
    block(x,y+3,width,height-3,ink);
    block(x+2,y+1,width-4,3,ink);
    block(mid-2,y,4,2,ink);
    block(x,y+3,2,height-3,deep);
    block(x+width-1,y+4,1,height-4,light);
    block(x+2,y+1,2,1,light);
    block(mid-2,y-1,4,1,light);
  }
  // No illustration projects above the top ledge except short effect glyphs.
  block(0,1,w,h-1,ink);
  block(1,2,w-2,h-4,low);
  if (key === 'bidar') {
    block(1,3,w-2,h-6,stone);
    stoneBand(9,21); stoneBand(17,26); stoneBand(25,22); stoneBand(34,24); stoneBand(42,21);
    for (let x=4; x<w-6; x+=10) {
      block(x,4,6,3,low); block(x,4,6,1,light); block(x+5,5,1,2,deep);
    }
    if (h>=23) {
      const bays=Math.max(1,Math.floor(w/43)), span=w/bays;
      for(let n=0;n<bays;n++) {
        const x=Math.round(n*span+(span-12)/2);
        cutArch(x,12,13,h-15);
        block(x-3,10,18,2,light); block(x-3,12,18,1,low);
      }
    }
    block(1,h-4,w-2,2,deep);
  } else if (key === 'pattadakal') {
    // A warm sandstone courtyard and a cool damp course close to the bank.
    block(1,3,w-2,h-5,stone); block(1,4,w-2,2,light);
    stoneBand(7,27); stoneBand(14,22); stoneBand(22,28); stoneBand(31,25);
    for(let x=7+seed%5;x<w-7;x+=18) {
      block(x,9,8,2,low); block(x+2,9,4,1,light);
      if(h>=22&&style%2===0) {
        block(x+3,13,3,3,light); block(x+1,16,7,1,deep); block(x-1,18,11,2,low);
      }
    }
    if (h>=23) {
      block(1,h-8,w-2,2,low); block(2,h-6,w-4,1,light);
      block(2,h-5,w-4,2,patina);
      for(let x=6+(seed%8);x<w-5;x+=15) block(x,h-4,4,1,deep);
    }
  } else if (key === 'belur') {
    // Narrow alternating soapstone courses, stepped back under the broad plinth.
    block(1,3,w-2,2,light); block(2,5,w-4,2,deep);
    block(3,7,w-6,h-9,stone);
    const rows=Math.floor((h-8)/7);
    for(let j=0;j<rows;j++) {
      const y=8+j*7;
      block(3,y,w-6,1,deep);block(3,y+1,w-6,1,light);
      for(let x=5+(j%2)*4;x<w-8;x+=13) {
        block(x+2,y+2,4,1,low); block(x,y+3,8,1,low);
        block(x+2,y+4,4,1,patina); block(x+3,y+3,2,1,rim);
      }
    }
    block(3,h-5,w-6,2,deep); block(1,h-3,w-2,1,light);block(2,h-2,w-4,1,low);
  } else if (key === 'badami') {
    // Lateral bands of red sandstone, with galleries cut back behind plain pillars.
    block(1,2,w-2,h-4,stone);
    for(let x=1;x<w-1;x+=14) {
      let y=5+(Math.floor(x/14)+style)%3;
      block(x,y,Math.min(14,w-x-1),2,low);
      block(x,y+2,Math.min(9,w-x-1),1,light);
    }
    if(h>=22) {
      const bays=Math.max(1,Math.floor(w/24)),span=(w-8)/bays;
      block(3,10,w-6,2,light); block(4,12,w-8,h-16,deep);
      for(let n=0;n<bays;n++) {
        const x=Math.round(4+n*span), width=Math.floor(span)-5;
        block(x+2,14,width,Math.max(3,h-19),ink);
        block(x+5,15,Math.max(1,width-7),1,deep);
        block(x+width,12,5,2,light); block(x+width+1,14,3,h-18,stone);
      }
      block(3,h-5,w-6,2,light); block(1,h-3,w-2,1,low);
    } else {
      block(2,h-5,w-4,1,light); block(4,h-3,w-8,1,low);
    }
  } else if (h<21 || moving || style%3===0) {
    block(1,3,w-2,4,stone); block(1,7,w-2,2,deep);
    for(let x=4+seed%5;x<w-3;x+=12) block(x,3,1,4,deep);
    block(3,h-5,w-6,1,patina);
    const posts=Math.max(2,Math.ceil(w/38));
    for(let n=0;n<posts;n++){
      const x=Math.round(3+(w-11)*n/(posts-1));
      block(x,9,5,h-10,deep);block(x,9,1,h-10,light);
    }
  } else {
    block(1,3,w-2,4,stone); block(1,7,w-2,2,light); block(2,9,w-4,2,deep);
    block(2,11,w-4,h-14,ink);
    const columns=Math.max(2,Math.ceil(w/28));
    for(let n=0;n<columns;n++) {
      const x=Math.round(3+(w-12)*n/(columns-1));
      block(x,10,8,3,light);block(x+1,13,6,2,stone);block(x+2,15,4,h-21,stone);
      block(x+5,15,1,h-21,low);block(x+1,h-7,7,2,stone);
    }
    block(1,h-5,w-2,1,light);block(2,h-4,w-4,2,low);
  }
  // Contrasting unbroken cap is the playable collision surface.
  block(0,0,w,2,goal?'#ffe4a3':rim); block(1,2,w-2,1,light);
  if (moving) {
    for(const x of [2,w-7]) {
      block(x,2,5,5,deep);block(x,2,5,1,'#d6ab6e');block(x+2,4,1,1,'#f1d393');
    }
  } else if (slick) {
    for(let x=9+seed%9;x<w-4;x+=22) {
      block(x,0,3,1,'#9bd5d0');block(x+1,1,1,2,ink);block(x+2,3,1,2,deep);
    }
    for(let x=4+seed%5;x<w-4;x+=21) block(x,3,4,1,'#94bcb2');
  } else if (spring || windy) {
    const x=Math.floor(w/2), col=spring?'#dbefd4':'#c3f2e7';
    const flicker=Math.floor(time*3)%2;
    block(x-8,3,16,6,deep);
    if(spring) {
      for(const offset of [-3,3]) {
        block(x+offset-2,6,1,1,col); block(x+offset-1,5,1,1,col);block(x+offset,4,1,4,col);
        block(x+offset+1,5,1,1,col);block(x+offset+2,6,1,1,col);
      }
    } else {
      block(x-5,4,8,1,col);block(x+3,5,2,1,col);block(x-3+flicker,6,8,1,col);
    }
  } else if (goal) {
    for(let x=5;x<w-3;x+=10){block(x,3,5,2,'#c5864f');block(x+1,3,2,1,'#f6cb80');}
  }
  c.restore();
}

  function silhouette(c,leg,x,y,s,col) {
    const r=(a,b,w,h)=>rect(c,x+a*s,y+b*s,w*s,h*s,col);
    if(leg===0) {
      r(-28,-8,55,8);r(-29,-12,10,13);r(18,-12,10,13);
      for(let i=0;i<8;i++)r(-25+i*7,-11,3,4);
    } else if(leg===2) {
      r(-28,-4,56,5);r(-25,-11,49,3);for(let i=0;i<5;i++)r(-23+i*10,-9,3,6);
      r(-17,-14,34,3);r(-8,-16,17,2);
    } else if(leg===3) {
      polygon(c,[[x-31*s,y],[x-28*s,y-12*s],[x-17*s,y-16*s],[x-7*s,y-17*s],[x+7*s,y-12*s],[x+22*s,y-13*s],[x+30*s,y]],col);
    } else {
      r(-18,-5,35,6);r(-12,-11,22,8);r(-9,-15,17,5);r(-6,-19,11,5);r(-3,-22,5,4);
      if(leg===1){r(13,-6,14,6);polygon(c,[[x+14*s,y-5*s],[x+18*s,y-14*s],[x+20*s,y-17*s],[x+23*s,y-9*s],[x+26*s,y-5*s]],col);}
    }
  }
  function background(c,leg,w,camera,t,panorama,progress,quiet) {
    const p=styles[leg];
    const sky=c.createLinearGradient(0,0,0,HEIGHT);sky.addColorStop(0,p.sky);sky.addColorStop(.72,p.haze);sky.addColorStop(1,p.water);c.fillStyle=sky;c.fillRect(0,0,w,HEIGHT);
    if(panorama?.complete&&panorama.naturalWidth) {
      const iw=panorama.naturalWidth,ih=panorama.naturalHeight;
      const scale=Math.max((w+Math.min(180,w*.42))/iw,(HEIGHT+15)/ih);
      const span=iw*scale-w, rise=ih*scale-HEIGHT;
      c.drawImage(panorama,Math.round(-span*(.12+.76*progress)),Math.round(-rise*.42),Math.ceil(iw*scale),Math.ceil(ih*scale));
      c.fillStyle=leg===4?'rgba(47,50,68,.13)':'rgba(40,56,68,.24)';c.fillRect(0,0,w,HEIGHT);
    } else {
      for(let layer=0;layer<3;layer++){
        const horizon=101+layer*27, offset=camera*(.035+layer*.045), pts=[[0,HEIGHT]];
        for(let x=-8;x<=w+8;x+=8){const a=x+offset;pts.push([x,horizon+10*Math.sin(a*.017+leg*2+layer)+5*Math.sin(a*.038+layer)]);}
        pts.push([w,HEIGHT]);polygon(c,pts,[p.far,p.ground,p.water][layer]);
      }
      const shift=wrap(camera*.17,174);
      for(let i=-1;i<=Math.ceil(w/174)+1;i++)silhouette(c,leg,i*174+82-shift,134+(i%2)*4,1,p.shadow);
    }
    // Low, distant mist yields a calmer value behind the high-contrast landing lips.
    const haze=c.createLinearGradient(0,155,0,HEIGHT);haze.addColorStop(0,'rgba(57,69,76,0)');haze.addColorStop(1,'rgba(59,79,80,.62)');c.fillStyle=haze;c.fillRect(0,155,w,69);
    if(leg===1||leg===4){
      const river=c.createLinearGradient(0,171,0,HEIGHT);river.addColorStop(0,'rgba(75,109,110,0)');river.addColorStop(.2,'rgba(74,109,111,.45)');river.addColorStop(1,'rgba(65,98,102,.80)');
      c.fillStyle=river;c.fillRect(0,171,w,HEIGHT-171);c.globalAlpha=.53;
      for(let i=0;i<Math.ceil(w/10);i++){const x=wrap(i*67-camera*.25+(quiet?0:t*3),w);rect(c,x,178+i*19%45,4+i%7,1,i%2?p.haze:p.light);}c.globalAlpha=1;
    }
  }
  function lantern(c,x,y,p,on,t,quiet) {
    rect(c,x-3,y-2,7,2,p.shadow);rect(c,x,y-15,2,14,p.shadow);
    rect(c,x-3,y-21,8,2,p.shadow);rect(c,x-2,y-20,6,5,on?'#d89c54':'#917861');
    rect(c,x-1,y-19,4,3,on?p.light:'#bfaa7d');rect(c,x-3,y-15,8,1,p.shadow);
    if(on){c.globalAlpha=quiet?.12:.12+.04*Math.sin(t*3);rect(c,x-5,y-22,12,9,p.light);c.globalAlpha=1;}
  }
  function goalGate(c,x,y,leg,t,quiet) {
    const p=styles[leg];
    rect(c,x-14,y-31,3,31,p.shadow);rect(c,x+11,y-31,3,31,p.shadow);
    rect(c,x-16,y-33,32,4,p.shadow);rect(c,x-15,y-33,30,1,p.edge);
    for(let i=0;i<5;i++){
      const off=quiet?0:Math.round(Math.sin(t*4+i)*1.2), bx=x-12+i*5;
      polygon(c,[[bx,y-29],[bx+5,y-29],[bx+2+off,y-23]],i%2?'#db9850':'#8cc1ad');
    }
    if(leg===4){rect(c,x-4,y-11,10,10,'#754b37');rect(c,x-5,y-12,12,3,'#edc68a');rect(c,x-1,y-11,3,9,'#c79d53');}
    else lantern(c,x+15,y,p,true,t,quiet);
  }
  function foundation(c,q,leg) {
    const x=Math.round(q.x),base=Math.round(q.y+q.h-2),w=q.w,p=styles[leg];
    if(q.kind==='moving'||q.kind==='tide')return;
    if(leg===3||leg===0){
      // Ledges grow out of the cut cliff. A few overhanging faces remain
      // unsupported at their ends, with the principal mass anchored below.
      const shoulders=q.kind==='crumble'?Math.round(w*.33):5+q.style%9;
      const left=x+shoulders,right=x+w-shoulders;
      polygon(c,[[left-4,base],[right+6,base],[right+2,base+8],[right-2,base+12],[right+2,base+26],[right-1,HEIGHT+4],[left+7,HEIGHT+4],[left+6,base+25],[left+1,base+16]],p.shadow);
      polygon(c,[[left,base],[right-4,base],[right-9,base+7],[right-15,base+14],[right-13,HEIGHT+3],[left+11,HEIGHT+3],[left+11,base+21],[left+5,base+13]],p.ground);
      for(let i=0;i<4;i++){
        const row=base+7+i*11,span=Math.min(27,Math.max(3,right-left-18));
        rect(c,left+9+(q.style*3+i*7)%10,row,span,1,i%2?p.far:p.shadow);
        rect(c,right-11,row+2,4,2,p.shadow);
      }
    } else {
      // Open bays below the elevated terrace keep the roof separate from the
      // next landing and show how the market or temple terrace is supported.
      const count=Math.max(2,Math.floor(w/38)),pier=Math.max(5,Math.round(w/16));
      for(let i=0;i<count;i++){
        const bx=x+5+(w-15-pier)*i/(count-1), from=base+1;
        rect(c,bx-2,from,pier+5,3,p.shadow);rect(c,bx,from+3,pier,HEIGHT-from+2,p.ground);
        rect(c,bx,from+3,2,HEIGHT-from,p.far);rect(c,bx+pier-2,from+3,3,HEIGHT-from,p.shadow);
        rect(c,bx-1,from+5,pier+1,2,p.shadow);rect(c,bx+1,from+9,2,9,p.haze);
        if(leg===2)rect(c,bx-1,from+16,pier+2,2,p.shadow);
      }
    }
  }
  function ferry(c,q,t,leg,quiet) {
    const x=Math.round(q.x),y=Math.round(q.y),w=q.w,p=styles[leg];
    const hull='#593d3b',wood='#a27350',sun='#ddae6f',shade='#76543f';
    polygon(c,[[x,y+1],[x+w,y+1],[x+w-4,y+9],[x+w-15,y+16],[x+17,y+16],[x+6,y+10]],hull);
    polygon(c,[[x+2,y+2],[x+w-2,y+2],[x+w-7,y+9],[x+w-17,y+13],[x+16,y+13],[x+7,y+8]],wood);
    rect(c,x+1,y,w-2,2,sun);rect(c,x+5,y+5,w-10,2,shade);rect(c,x+12,y+10,w-24,1,shade);
    for(let i=10;i<w-7;i+=11){rect(c,x+i,y+2,1,3,hull);rect(c,x+i+1,y+3,1,2,sun);}
    rect(c,x+7,y-8,2,9,'#51423e');const gust=quiet?0:Math.round(Math.sin(t*4)*1.5);
    polygon(c,[[x+8,y-8],[x+18,y-9+gust],[x+15,y-5+gust],[x+8,y-5]],'#79aa99');
    for(let i=0;i<3;i++){
      const drift=quiet?0:Math.sin(t*2+i)*2,xx=x+5+i*(w*.37)+drift;
      rect(c,xx,y+17+i%2,8,1,'#a8ba9e');rect(c,xx+4,y+18+i%2,5,1,p.water);
    }
  }

  function motionMarks(c,p,t,quiet) {
    const x=Math.round(p.x),y=Math.round(p.y),cx=x+p.w/2, key=p.kind;
    if(key==='spring') {
      for(let i=0;i<3;i++){
        const rise=quiet?i*9:wrap(t*19+i*10,30);
        const bx=cx+Math.round(4*Math.sin(rise*.21+i));
        rect(c,bx-3,y-5-rise,3,1,'#b6e5c5');rect(c,bx,y-6-rise,3,1,'#82bdac');
      }
    } else if(key==='wind') {
      for(let i=0;i<4;i++){
        const bx=x+wrap(i*27+(quiet?0:t*20),p.w+21),by=y-13-(i%3)*6;
        rect(c,bx,by,4,1,'#e6c792');rect(c,bx+3,by-1,2,1,'#ca9f73');
      }
    } else if(key==='crumble'&&Number.isFinite(p.triggerAt)) {
      const age=t-p.triggerAt;
      if(age>.20&&age<1.5)for(let i=0;i<4;i++){
        const drop=quiet?3:wrap((age*21+i*5),16);rect(c,x+9+(i*19)%(p.w-10),y+p.h+drop,2,2,'#b18c72');
      }
    }
  }
  function firefly(c,x,y,t,quiet) {
    const f=quiet?0:Math.floor(t*7)%2;
    c.globalAlpha=.24;rect(c,x-4,y-3,9,7,'#ffc35d');c.globalAlpha=1;
    rect(c,x-3,y-f-1,2,2,'#e8e4b3');rect(c,x+2,y-f-2,2,2,'#e8e4b3');
    rect(c,x-1,y-2,3,4,'#e7a040');rect(c,x-1,y,3,2,'#fff0a5');
    rect(c,x-5,y+3,1,1,'#ebbd67');
  }
  function weather(c,w,stormScreen,t,quiet) {
    const wall=Math.round(stormScreen);
    if(wall>-30){
      const veil=c.createLinearGradient(wall-70,0,wall+10,0);
      veil.addColorStop(0,'rgba(30,48,67,.95)');veil.addColorStop(.78,'rgba(40,74,86,.69)');veil.addColorStop(1,'rgba(75,122,124,0)');
      c.fillStyle=veil;c.fillRect(0,0,Math.max(0,wall+11),HEIGHT);
      for(let j=0;j<10;j++){
        const yy=wrap(j*25+(quiet?0:t*16),HEIGHT),xx=wall-4+(j*3%11);
        rect(c,xx,yy,2,3,'#74969a');rect(c,xx-1,yy+3,1,3,'#64858b');
      }
    }
    if(quiet)return;
    c.globalAlpha=.39;
    for(let i=0;i<Math.ceil(w/12);i++){
      const x=wrap(i*73-Math.floor(t*46),w+10)-5,y=wrap(i*41+Math.floor(t*101),HEIGHT+14)-7;
      rect(c,x,y,1,3,'#dae0c9');rect(c,x-1,y+3,1,2,'#b9d3c9');
    }
    c.globalAlpha=1;
  }

  // One integer per tenth of a second: 12 bits of x, 8 of y, then leg,
  // direction and pose. The full ten-minute track is under 55 KB as JSON.
  const GHOST_RATE=10, GHOST_LIMIT=6000;
  const maxGhostX=routes.map(route=>route.reduce((sum,[w,,gap])=>sum+w+gap,0));
  function packGhost(leg,p) {
    const pose=p.grounded?0:p.vy<-50?1:p.vy>65?3:2;
    return Math.round(p.x)|(cap(Math.round(p.y),0,255)<<12)|(leg<<20)|((p.dir<0?1:0)<<23)|(pose<<24);
  }
  function validateGhost(track) {
    if(!track||track.v!==1||track.rate!==GHOST_RATE||!Array.isArray(track.frames)||
       !Number.isInteger(track.durationMs)||track.durationMs<=0||track.durationMs>600000)return false;
    const frames=track.frames;
    if(frames.length<5||frames.length>GHOST_LIMIT+1||Math.abs(frames.length-1-track.durationMs/100)>1.01)return false;
    let lastLeg=0;
    for(let i=0;i<frames.length;i++){
      const sample=frames[i];
      if(!Number.isInteger(sample)||sample<0||sample>=0x4000000)return false;
      const leg=(sample>>>20)&7,x=sample&4095,y=(sample>>>12)&255;
      if(leg>4||leg<lastLeg||leg>lastLeg+1||(i===0&&leg!==0)||x<4||x>maxGhostX[leg]||y<30||y>243)return false;
      lastLeg=leg;
    }
    return lastLeg===4;
  }

  class MonsoonRun {
    constructor(canvas,callbacks={}) {
      this.canvas=canvas;this.c=canvas.getContext('2d');this.callbacks=callbacks;
      this.input={left:false,right:false,jump:false};this.paused=true;this.destroyed=false;
      this.started=false;this.samples=null;this.ghost=null;
      this.frame=0;this.lastStamp=null;this.photos=new Map();this.platforms=[];this.collected=new Set();
      this._run=this._run.bind(this);
      if(typeof ResizeObserver==='function') {
        this.observer=new ResizeObserver(()=>{this._resize();if(this.player)this._paint();});
        this.observer.observe(canvas);
      }
      this._resize();
    }
    _resize() {
      const box=this.canvas.getBoundingClientRect();
      this.viewWidth=cap(Math.round((box.width||640)/(box.height||360)*HEIGHT),160,1200);
      if(this.canvas.width!==this.viewWidth||this.canvas.height!==HEIGHT){this.canvas.width=this.viewWidth;this.canvas.height=HEIGHT;}
      this.c.imageSmoothingEnabled=false;
    }
    _emit(name,...args){if(typeof this.callbacks[name]==='function')this.callbacks[name](...args);}
    _loadPhoto(leg) {
      if(this.photos.has(leg))return;
      const url=window.TrailEngine?.sceneryUrl?.(CHAPTERS[leg]);if(!url)return;
      const img=new Image();this.photos.set(leg,img);
      img.onload=()=>{if(!this.destroyed&&this.leg===leg)this._paint();};img.src=url;
    }
    start(leg=0) {
      if(this.destroyed)return;
      this.collected.clear();this.time=0;this.retries=0;this.finished=false;this.hintedDouble=false;
      this.input={left:false,right:false,jump:false};
      const firstLeg=cap(Math.floor(number(leg,0)),0,4);
      this.started=firstLeg!==0;this.samples=firstLeg===0?[]:null;
      this._enter(firstLeg);this._announce();this.setPaused(false);this._paint();
    }
    _enter(leg) {
      this.leg=leg;this.platforms=makeRoute(leg);this.checkpoint=0;this.stageTime=0;this.phase=0;this.camera=0;
      this.sparks=[];this.transition=0;this.flash=0;this.hintAt=-10;
      const goal=this.platforms[this.platforms.length-1];this.end=goal.x+goal.w-36;
      this.player={x:32,y:this.platforms[0].y,vx:0,vy:0,dir:1,grounded:true};
      this._placeAtCheckpoint();this._loadPhoto(leg);
    }
    _announce(){this._emit('onLeg',this.leg);this._emit('onCollect',this.collected.size,TOTAL);}
    _placeAtCheckpoint() {
      const q=this.platforms[this.checkpoint],p=this.player;
      p.x=q.originX+(this.checkpoint?24:32);p.y=q.originY;p.vx=0;p.vy=0;p.dir=1;p.grounded=true;
      this.standing=this.checkpoint;this.gust=true;this.coyote=.11;this.buffer=0;
      this.stormX=p.x-290;this.stormAwake=false;this.stormGrace=1.5;this.sparks=[];
      this.camera=cap(p.x-this.viewWidth*.28,0,Math.max(0,this.end+34-this.viewWidth));
    }
    setInput(action,down) {
      if(this.destroyed||!(action in this.input))return;
      down=!!down;
      if(down&&this.player&&!this.paused&&!this.finished)this.started=true;
      if(action==='jump'&&down&&!this.input.jump&&!this.paused&&!this.transition&&!this.finished)this.buffer=.13;
      this.input[action]=down;
    }
    setPaused(value) {
      this.paused=!!value;this.lastStamp=null;
      if(this.paused){if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this.buffer=0;this.input={left:false,right:false,jump:false};}
      else this._schedule();
    }
    _schedule(){if(!this.frame&&!this.paused&&!this.destroyed&&!this.finished&&this.player)this.frame=requestAnimationFrame(this._run);}
    _run(stamp) {
      this.frame=0;if(this.paused||this.destroyed||this.finished)return;
      let dt=this.lastStamp===null?0:cap((stamp-this.lastStamp)/1000,0,.058);this.lastStamp=stamp;
      while(dt>0&&!this.paused&&!this.destroyed&&!this.finished){const step=Math.min(STEP,dt);this._step(step);dt-=step;}
      if(!this.destroyed)this._paint();this._schedule();
    }
    _positions(t) {
      for(const q of this.platforms){
        q.prevX=q.x;q.prevY=q.y;
        if(q.kind==='moving'){q.x=q.originX+Math.sin(t*1.32+q.style)*13;q.y=q.originY+Math.sin(t*1.72+q.style)*2;}
        if(q.kind==='tide'){q.y=q.originY+Math.sin(t*1.38+q.style)*8;q.x=q.originX+Math.sin(t*.81+q.style)*4;}
        if(q.kind==='crumble'&&Number.isFinite(q.triggerAt)){
          const age=t-q.triggerAt;q.gone=age>.86&&age<2.85;
          if(age>=2.85){q.triggerAt=-Infinity;q.gone=false;}
        }
      }
    }
    _burst(x,y,color,count=8) {
      if(reduce?.matches)return;
      for(let i=0;i<count;i++){
        const angle=Math.PI+(i+.5)*Math.PI/count,speed=17+(i*13)%29;
        this.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-8,life:.25+(i%3)*.065,color});
      }
    }
    _hint(key) {if(this.time-this.hintAt>.9){this.hintAt=this.time;this._emit('onHint',key);}}
    _respawn(key){this.retries++;this._placeAtCheckpoint();this.flash=.23;this._hint(key);}
    _flyPosition(slot) {
      const q=this.platforms[lightStations[slot]];
      return {x:q.x+q.w*(slot%2?.70:.48),y:q.y-[27,35,30,40][slot]};
    }
    _finishLeg() {
      if(this.leg===4){this.finished=true;this.player.vx=0;this._sampleGhost();this._emit('onComplete',this.exportState());return;}
      this._enter(this.leg+1);this._announce();
    }
    _step(dt) {
      if(this.destroyed||this.finished||!this.player||!(dt>0))return;
      if(!this.started&&(this.input.left||this.input.right||this.buffer>0))this.started=true;
      if(this.started){this._sampleGhost();this.time+=dt;this.stageTime+=dt;}
      this.flash=Math.max(0,this.flash-dt);
      if(this.transition>0){this.transition=Math.max(0,this.transition-dt);if(this.transition===0)this._finishLeg();return;}
      this._positions(this.stageTime);
      const p=this.player,dir=(this.input.right?1:0)-(this.input.left?1:0),oldSupport=this.platforms[this.standing];
      if(p.grounded&&oldSupport&&!oldSupport.gone){p.x+=oldSupport.x-oldSupport.prevX;p.y+=oldSupport.y-oldSupport.prevY;}
      if(p.grounded&&oldSupport?.gone){p.grounded=false;this.standing=-1;this.coyote=.08;}
      const wasGrounded=p.grounded;
      if(this.buffer>0){
        if(p.grounded||this.coyote>0){
          const updraft=oldSupport?.kind==='spring';p.vy=updraft?-254:-216;
          p.grounded=false;this.standing=-1;this.coyote=0;this.buffer=0;this.gust=true;
          if(updraft)this._burst(p.x,p.y,'#bae8bf',9);
          this._emit('onJump');
        }else if(this.gust){
          this.gust=false;this.buffer=0;p.vy=-205;this._burst(p.x,p.y-5,'#cae5b7',10);
          this._emit('onJump');if(!this.hintedDouble){this.hintedDouble=true;this._hint('double');}
        }
      }
      this.buffer=Math.max(0,this.buffer-dt);this.coyote=Math.max(0,this.coyote-dt);
      let wind=0;
      if(this.leg===3&&!p.grounded){
        const q=this.platforms.find(s=>s.kind==='wind'&&p.x>=s.x-8&&p.x<=s.x+s.w+70);
        if(q)wind=8+10*Math.sin(this.stageTime*1.4+q.style);
      }
      const target=dir*SPEED+wind;
      p.vx=approach(p.vx,target,(dir?(p.grounded?630:460):620)*dt);
      if(dir)p.dir=dir;
      p.x=cap(p.x+p.vx*dt,4,this.end+22);
      const oldY=p.y;p.vy=Math.min(350,p.vy+GRAVITY*dt);p.y+=p.vy*dt;
      if(p.y<32){p.y=32;p.vy=Math.max(0,p.vy);}
      p.grounded=false;this.standing=-1;
      // Crossing tests use the previous surface height as ferries rise and fall.
      for(let i=0;i<this.platforms.length;i++){
        const q=this.platforms[i];
        if(q.gone||p.x<q.x-3||p.x>q.x+q.w+3||oldY>Math.max(q.prevY,q.y)+1.2||p.y<q.y||p.vy<0)continue;
        if(!wasGrounded&&p.vy>100)this._burst(p.x,q.y-1,styles[this.leg].edge,4);
        p.y=q.y;p.vy=0;p.grounded=true;this.standing=i;this.gust=true;this.coyote=.105;
        if(q.kind==='crumble'&&!Number.isFinite(q.triggerAt))q.triggerAt=this.stageTime;
        if(q.checkpoint&&i>this.checkpoint){this.checkpoint=i;this._burst(q.x+22,q.y-15,'#ffdd91',8);}
        break;
      }
      if(wasGrounded&&!p.grounded&&this.buffer===0&&p.vy>=0)this.coyote=Math.max(this.coyote,.08);
      this.phase+=Math.abs(p.vx)*dt*.117;
      if(dir||!p.grounded)this.stormAwake=true;
      if(this.stormAwake){
        this.stormGrace=Math.max(0,this.stormGrace-dt);
        if(this.stormGrace<=0)this.stormX+=(71+this.leg*2.2)*dt;
      }
      if(p.y>HEIGHT+18){this._respawn('fall');return;}
      if(this.stormX>=p.x-5){this._respawn('storm');return;}
      for(let j=0;j<4;j++){
        const id=this.leg*4+j;if(this.collected.has(id))continue;
        const fly=this._flyPosition(j);
        if(Math.abs(p.x-fly.x)<13&&Math.abs(p.y-15-fly.y)<16){this.collected.add(id);this._burst(fly.x,fly.y,'#ffe399');this._emit('onCollect',this.collected.size,TOTAL);}
      }
      for(const s of this.sparks){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=85*dt;}
      this.sparks=this.sparks.filter(s=>s.life>0);
      const desired=cap(p.x-this.viewWidth*.30,0,Math.max(0,this.end+35-this.viewWidth));
      this.camera+=(desired-this.camera)*(1-Math.exp(-8*dt));
      if(p.x>=this.end-1&&p.grounded&&this.standing===this.platforms.length-1){
        p.vx=0;this.buffer=0;this.transition=.58;this._burst(p.x,p.y-22,styles[this.leg].light,12);
      }
    }
    _paint() {
      if(!this.player||this.destroyed)return;
      const c=this.c,w=this.viewWidth,t=this.stageTime,cam=Math.round(this.camera),leg=this.leg,p=styles[leg],quiet=!!reduce?.matches;
      c.save();c.imageSmoothingEnabled=false;
      background(c,leg,w,cam,t,this.photos.get(leg),cap(this.player.x/this.end,0,1),quiet);
      c.save();c.translate(-cam,0);
      for(const q of this.platforms){
        if(q.x+q.w<cam-24||q.x>cam+w+24)continue;
        if(!q.gone){
          foundation(c,q,leg);
          if(q.kind==='moving'||q.kind==='tide')ferry(c,q,t,leg,quiet);
          else paintRunPlatform(c,q,leg,quiet?0:t);
          if(q.kind==='crumble'&&Number.isFinite(q.triggerAt)&&t-q.triggerAt>.36){
            rect(c,q.x+q.w*.41,q.y,3,2,p.shadow);rect(c,q.x+q.w*.41+2,q.y+2,2,2,p.shadow);
            rect(c,q.x+q.w*.7,q.y,3,1,p.shadow);
          }
        }
        motionMarks(c,q,t,quiet);
        if(q.checkpoint)lantern(c,q.x+18,q.y,p,this.platforms[this.checkpoint].x>=q.x,t,quiet);
      }
      goalGate(c,this.end,this.platforms[this.platforms.length-1].y,leg,t,quiet);
      for(let j=0;j<4;j++)if(!this.collected.has(leg*4+j)){
        const fly=this._flyPosition(j);if(fly.x<cam-8||fly.x>cam+w+8)continue;
        firefly(c,fly.x,fly.y+(quiet?0:Math.sin(t*3+j)*2),t+j,quiet);
      }
      const player=this.player;
      this._drawGhost(c,cam);
      if(player.grounded){c.globalAlpha=.32;rect(c,player.x-6,player.y-1,13,2,'#2a333a');c.globalAlpha=1;}
      if(window.TrailCourier?.draw)window.TrailCourier.draw(c,player,this.phase,this.time);
      else {rect(c,player.x-3,player.y-22,7,6,'#e0a36c');rect(c,player.x-4,player.y-16,8,10,'#c64e39');rect(c,player.x-3,player.y-6,6,6,'#ebdcb4');}
      for(const s of this.sparks){c.globalAlpha=cap(s.life*4,0,1);rect(c,s.x,s.y,2,1,s.color);}
      c.globalAlpha=1;c.restore();weather(c,w,this.stormX-cam,t,quiet);
      if(!quiet&&this.flash>0){c.fillStyle=`rgba(235,220,169,${this.flash*.65})`;c.fillRect(0,0,w,HEIGHT);}
      if(this.transition>0&&!quiet){c.fillStyle=`rgba(243,218,174,${.28*(1-this.transition/.58)})`;c.fillRect(0,0,w,HEIGHT);}
      c.restore();
    }
    _sampleGhost() {
      if(!this.samples||!this.started)return;
      if(this.time>600){this.samples=null;return;}
      const tick=Math.floor(this.time*GHOST_RATE+1e-7);
      if(this.samples.length<=tick){
        const sample=packGhost(this.leg,this.player);
        while(this.samples.length<=tick)this.samples.push(sample);
      }
    }
    recording() {
      if(!this.finished||!this.samples||!this.started||this.time>600)return null;
      return {v:1,rate:GHOST_RATE,durationMs:Math.round(this.time*1000),frames:this.samples.slice()};
    }
    setGhost(track) {
      if(track==null){this.ghost=null;return true;}
      if(!validateGhost(track))return false;
      this.ghost={durationMs:track.durationMs,frames:track.frames.slice()};return true;
    }
    _drawGhost(c,cam) {
      const track=this.ghost;
      if(!track||!this.started||this.finished||this.time*1000>track.durationMs)return;
      const clock=this.time*GHOST_RATE,i=Math.min(Math.floor(clock),track.frames.length-1);
      const a=track.frames[i],b=track.frames[Math.min(i+1,track.frames.length-1)];
      if(((a>>>20)&7)!==this.leg)return;
      const ax=a&4095,ay=(a>>>12)&255,dx=(b&4095)-ax,dy=((b>>>12)&255)-ay;
      // Never tween across a checkpoint respawn or a change of scenery.
      const continuous=((b>>>20)&7)===this.leg&&Math.abs(dx)<=18&&Math.abs(dy)<=40;
      const mix=continuous?clock-i:0,x=Math.round(ax+dx*mix),y=Math.round(ay+dy*mix);
      const gap=Math.max(Math.abs(this.player.x-x),Math.abs(this.player.y-y));
      if(gap<=7||x<cam-20||x>cam+this.viewWidth+20)return;
      if(!this.ghostSurface){
        this.ghostSurface=document.createElement('canvas');this.ghostSurface.width=44;this.ghostSurface.height=38;
        this.ghostInk=this.ghostSurface.getContext('2d');this.ghostFigure={x:22,y:35};
      }
      const ink=this.ghostInk,figure=this.ghostFigure,pose=(a>>>24)&3;
      figure.dir=(a&(1<<23))?-1:1;figure.grounded=pose===0;figure.vx=continuous?dx*GHOST_RATE:0;
      figure.vy=pose===1?-140:pose===3?140:0;
      ink.clearRect(0,0,44,38);
      if(window.TrailCourier?.draw)window.TrailCourier.draw(ink,figure,Math.abs(x)*.117,this.time);
      else {rect(ink,19,12,6,6,'#90c8c4');rect(ink,18,19,8,12,'#689d91');rect(ink,19,31,6,4,'#accfc2');}
      ink.globalCompositeOperation='source-atop';ink.fillStyle='rgba(74,223,197,.78)';ink.fillRect(0,0,44,38);ink.globalCompositeOperation='source-over';
      c.save();c.globalAlpha*=.54*cap((gap-7)/15,0,1);c.drawImage(this.ghostSurface,x-22,y-35);c.restore();
    }
    routeStatus() {
      if(!this.player)return null;
      const points=lightStations.map((_,slot)=>this._flyPosition(slot).x);
      const found=lightStations.map((_,slot)=>this.collected.has(this.leg*4+slot));
      return {x:this.player.x,end:this.end,points,found,stormX:this.stormX,leg:this.leg,time:this.time,started:this.started};
    }
    exportState() {
      if(!this.player)return null;
      const p=this.player;
      return {v:1,leg:this.leg,x:p.x,y:p.y,vx:p.vx,vy:p.vy,dir:p.dir,grounded:p.grounded,standing:this.standing,
        gust:this.gust,end:this.end,lights:this.collected.size,total:TOTAL,collected:[...this.collected],time:this.time,started:this.started,stageTime:this.stageTime,
        checkpoint:this.checkpoint,stormX:this.stormX,stormAwake:this.stormAwake,stormGrace:this.stormGrace,
        retries:this.retries,finished:this.finished,transition:this.transition};
    }
    loadState(state) {
      if(this.destroyed||!state||!Number.isInteger(state.leg)||state.leg<0||state.leg>4)return false;
      this.finished=false;this.retries=cap(Math.floor(number(state.retries,0)),0,1e7);
      this.time=cap(number(state.time,0),0,1e8);this.hintedDouble=false;this.samples=null;
      this.started=state.started===true||state.leg>0||this.time>0||number(state.checkpoint,0)>0;
      this.collected=new Set((Array.isArray(state.collected)?state.collected:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<TOTAL&&i<=(state.leg+1)*4-1));
      this._enter(state.leg);
      if(Number.isInteger(state.checkpoint)&&this.platforms[state.checkpoint]?.checkpoint)this.checkpoint=state.checkpoint;
      this._placeAtCheckpoint();this.stageTime=cap(number(state.stageTime,0),0,this.time);this._positions(this.stageTime);
      const p=this.player;
      if(Number.isFinite(state.x)&&Number.isFinite(state.y)&&state.x>=4&&state.x<=this.end+22&&state.y>=30&&state.y<=HEIGHT+10){
        p.x=state.x;p.y=state.y;p.dir=state.dir===-1?-1:1;p.vx=cap(number(state.vx,0),-135,135);p.vy=cap(number(state.vy,0),-270,350);
        p.grounded=false;this.standing=-1;this.coyote=0;this.gust=state.gust!==false;
        const q=Number.isInteger(state.standing)?this.platforms[state.standing]:null;
        if(state.grounded===true&&q&&p.x>=q.x-3&&p.x<=q.x+q.w+3&&Math.abs(q.y-p.y)<=3){p.grounded=true;p.y=q.y;p.vy=0;this.standing=state.standing;this.coyote=.1;this.gust=true;}
        this.stormX=cap(number(state.stormX,p.x-290),-1000,p.x-5.1);this.stormAwake=state.stormAwake===true;this.stormGrace=cap(number(state.stormGrace,1),0,2);
      }
      this.finished=state.finished===true&&this.leg===4&&p.x>=this.end-2;
      this.transition=p.x>=this.end-2&&p.grounded&&!this.finished?cap(number(state.transition,0),0,.58):0;
      this.camera=cap(p.x-this.viewWidth*.30,0,Math.max(0,this.end+35-this.viewWidth));
      this.input={left:false,right:false,jump:false};this._announce();this._paint();this._schedule();return true;
    }
    destroy() {
      this.destroyed=true;this.paused=true;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;
      this.observer?.disconnect();for(const image of this.photos.values())image.onload=null;this.photos.clear();this.sparks=[];this.samples=null;this.ghost=null;this.ghostSurface=null;this.ghostInk=null;
    }
  }
  window.MonsoonRun=MonsoonRun;
})();
