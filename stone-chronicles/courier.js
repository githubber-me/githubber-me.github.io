/* An original pixel figure rig for the trail. The local origin is the sole of
   the supporting sandal. Art uses whole-pixel poses at the engine's 224px height. */
(() => {
  'use strict';
  const width = 40, height = 34, originX = 20;
  const inks = {
    outline:'#28232d', hair:'#352934', curl:'#57404a', rim:'#80564c',
    skinShadow:'#9e6048', skin:'#ce895a', skinLit:'#f1ac70', cheek:'#e69b67',
    shawlShade:'#943535', shawl:'#c64633', vermilion:'#ed6239', border:'#ffb65c',
    cottonShade:'#a49e91', cotton:'#dfd5b9', cottonLit:'#fff0cb', cottonDeep:'#807e78',
    leatherShade:'#62423d', leather:'#a26643', leatherLit:'#ce9051', parchment:'#f5c879',
    sandal:'#493637', sole:'#342d35', band:'#975f43'
  };
  const names = Object.keys(inks);
  const index = Object.fromEntries(names.map((name, i) => [name, i+1]));
  const rgb = [[0,0,0], ...Object.values(inks).map(hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)))];
  const cache = new Map();
  const trails = new WeakMap();
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  // Knee, heel and toe relative to the trail surface. Contact, compression,
  // passing and lift form half a stride; the opposite leg is four poses ahead.
  const gait = [
    [ 4,-7,  6,-2, 8,-1], [ 3,-5,  3,-2, 6,-1],
    [ 1,-6, -1,-2, 2,-1], [-2,-7, -5,-3,-3,-2],
    [-4,-7, -7,-4,-5,-3], [-3,-7, -6,-7,-4,-6],
    [ 2,-9, -2,-8, 0,-7], [ 5,-9,  3,-6, 6,-5]
  ];
  // Elbow and hand in the shoulder's frame, with a bent elbow on the recovery swing.
  const arms = [[-4,4,-5,2],[-3,5,-4,5],[-1,6,0,7],[1,6,3,6],
                [3,5,6,3],[4,4,7,1],[3,5,5,3],[0,6,2,6]];

  function poseFor(mode, f) {
    if (mode === 'run') return {
      lift:[0,1,0,-1,0,1,0,-1][f], lean:1,
      near:gait[f], far:gait[(f+4)%8], arm:arms[f], farArm:arms[(f+4)%8],
      tail:[-2,-3,-2,-1,0,-1,-2,-3][f], airborne:false
    };
    if (mode === 'rise') return {lift:0,lean:1,near:[5,-10,3,-7,6,-7],far:[-4,-7,-6,-4,-4,-3],arm:[4,2,5,-1],farArm:[-3,4,-5,2],tail:2,airborne:true};
    if (mode === 'float') return {lift:0,lean:1,near:[5,-8,6,-5,8,-5],far:[-4,-7,-6,-8,-4,-7],arm:[4,3,7,0],farArm:[-4,2,-6,0],tail:-1,airborne:true};
    if (mode === 'fall') return {lift:0,lean:0,near:[3,-6,3,-2,5,-1],far:[-3,-7,-5,-4,-4,-3],arm:[4,2,6,0],farArm:[-4,1,-6,-1],tail:-4,airborne:true};
    if (mode === 'land') return {lift:2,lean:1,near:[4,-5,3,-2,5,-1],far:[-3,-6,-4,-2,-2,-1],arm:[3,4,5,3],farArm:[-3,4,-5,2],tail:-2,airborne:false};
    return {lift:0,lean:0,near:[2,-6,2,-2,5,-1],far:[-3,-6,-4,-2,-2,-1],
      arm:[3,4,2,7],farArm:[-2,4,-2,6],tail:f===1?1:0,airborne:false};
  }

  function makeFrame(mode, f) {
    const pose=poseFor(mode,f), pixels=new Uint8Array(width*height);
    // Rasterize material planes on the native pixel grid. Sloped edges never
    // accumulate translucent pixels, including the parchment roll and loose hem.
    function dab(x,y,color) {
      x=Math.round(x)+originX; y=Math.round(y)+height;
      if (x>=0 && x<width && y>=0 && y<height) pixels[y*width+x]=index[color];
    }
    function box(x,y,w,h,color) {
      for (let row=0;row<h;row++) for (let col=0;col<w;col++) dab(x+col,y+row,color);
    }
    function stroke(x1,y1,x2,y2,color,thickness=1) {
      const steps=Math.max(1,Math.abs(x2-x1),Math.abs(y2-y1));
      const inset=Math.floor(thickness/2);
      for (let i=0;i<=steps;i++) box(Math.round(x1+(x2-x1)*i/steps)-inset,Math.round(y1+(y2-y1)*i/steps)-inset,thickness,thickness,color);
    }
    function plane(points,color) {
      const ys=points.map(p=>p[1]);
      for (let y=Math.min(...ys);y<Math.max(...ys);y++) {
        const cy=y+.5, xs=[];
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const a=points[j],b=points[i];
          if ((a[1]<=cy && b[1]>cy)||(b[1]<=cy && a[1]>cy)) xs.push(a[0]+(cy-a[1])*(b[0]-a[0])/(b[1]-a[1]));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i+1<xs.length;i+=2) for(let x=Math.ceil(xs[i]-.5);x<xs[i+1]-.5;x++) dab(x,y,color);
      }
    }
    const b=pose.lift, lean=pose.lean;
    const body=(points,color)=>plane(points.map(([x,y])=>[x+lean,y+b]),color);
    const detail=(x,y,w,h,color)=>box(x+lean,y+b,w,h,color);
    const seam=(x1,y1,x2,y2,color,w)=>stroke(x1+lean,y1+b,x2+lean,y2+b,color,w);

    function limb(leg,near) {
      const [knee,ky,heel,hy,toe,ty]=leg;
      const hip=near?1:-2;
      stroke(knee,ky,heel,hy,near?'skin':'skinShadow',3);
      stroke(heel-1,hy+1,toe,ty,'sandal',2);
      stroke(heel+1,hy,toe,ty-1,near?'skinLit':'leather',1);
      stroke(heel,hy-1,heel+1,hy,'band');
      plane([[hip-3,-11+b],[hip+3,-11+b],[knee+2,ky-1],[knee+2,ky+1],[knee-2,ky+2],[knee-3,ky]],near?'cotton':'cottonShade');
      stroke(hip,-10+b,knee-1,ky,near?'cottonLit':'cotton',2);
      stroke(knee,ky+1,knee+2,ky,near?'cottonShade':'cottonDeep');
    }
    function arm(segment, near) {
      const [ex,ey,hx,hy]=segment;
      const ax=(near?0:2)+lean, ay=-18+b;
      stroke(ax,ay,ax+ex,ay+ey,near?'shawlShade':'leatherShade',3);
      stroke(ax+ex,ay+ey,ax+hx,ay+hy,near?'skin':'skinShadow',2);
      dab(ax+hx,ay+hy,near?'skinLit':'skin');
      if (near) {
        stroke(ax,ay,ax+Math.round(ex*.55),ay+Math.round(ey*.55),'vermilion',2);
        dab(ax+ex,ay+ey-1,'border');
      }
    }
    limb(pose.far,false);
    arm(pose.farArm,false);
    // A delayed pennant-like fold follows the shoulders. At rest, the shawl
    // hangs beneath the rolled manuscript, with an ochre woven edge.
    if (mode==='idle') {
      body([[-3,-19],[-6,-18],[-7,-14],[-8,-10+pose.tail],[-6,-11+pose.tail],[-5,-10+pose.tail],[-3,-15]],'shawlShade');
      seam(-6,-15,-7,-11+pose.tail,'vermilion');
    } else {
      const end=-15+pose.tail;
      body([[-3,-19],[-7,-18],[-10,-17],[-15,end-1],[-14,end+2],[-16,end+4],[-10,end+3],[-6,-14],[-3,-15]],'shawlShade');
      body([[-6,-18],[-10,-16],[-15,end],[-14,end+2],[-11,end+2],[-7,-15]],'shawl');
      seam(-6,-17,-10,-16,'shawl',2);
      seam(-10,-16,-14,end,'vermilion');
      detail(-14,end+1,2,1,'border');
    }
    limb(pose.near,true);
    body([[-4,-14],[3,-14],[4,-9],[1,-7],[-3,-8],[-5,-10]],'cotton');
    seam(-2,-12,-3,-9,'cottonLit'); seam(1,-11,0,-8,'cottonShade');
    // The soft red drape crosses the pale lower garment at an oblique angle.
    body([[-3,-20],[2,-21],[5,-18],[4,-13],[2,-11],[0,-12],[-4,-10],[-5,-14]],'shawl');
    body([[-2,-19],[2,-20],[4,-18],[2,-17],[-3,-14]],'vermilion');
    seam(-4,-12,2,-15,'shawlShade',2); seam(-4,-11,1,-13,'border');
    // Leather pouch and rolled palm-leaf manuscript sit on the back. The
    // cross-body fastening remains legible from both directions after mirroring.
    body([[-7,-19],[-3,-20],[-2,-16],[-3,-12],[-6,-11],[-8,-13]],'leatherShade');
    detail(-7,-17,4,4,'leather'); seam(-7,-17,-4,-18,'leatherLit');
    detail(-6,-15,1,2,'parchment');
    seam(-8,-19,-4,-21,'leatherShade',3); seam(-8,-19,-4,-21,'parchment',2);
    detail(-7,-20,1,2,'leather'); detail(-4,-21,1,2,'leather');
    seam(-2,-19,2,-15,'leatherShade'); seam(-1,-19,2,-16,'leatherLit');
    arm(pose.arm,true);
    // Short dark curls, a warm ear, a stepped profile and a visible dark eye.
    // A short neck and the bright collar separate face, scarf and shoulders.
    const breathe=mode==='idle' && f===1 ? -1:0;
    const hx=lean+(mode==='run'?1:0), hy=b+breathe;
    const head=(points,color)=>plane(points.map(([x,y])=>[x+hx,y+hy]),color);
    const headBox=(x,y,w,h,color)=>box(x+hx,y+hy,w,h,color);
    headBox(-1,-21,4,3,'skinShadow');
    head([[-2,-27],[3,-27],[5,-25],[5,-24],[6,-23],[5,-22],[5,-21],[3,-20],[0,-20],[-2,-23]],'skin');
    headBox(2,-25,2,2,'skinLit'); headBox(4,-23,2,1,'cheek'); headBox(3,-22,2,1,'skinLit');
    headBox(3,-24,1,1,'outline'); headBox(3,-21,2,1,'skinShadow');
    head([[-4,-26],[-4,-27],[-2,-28],[1,-29],[3,-28],[4,-28],[5,-26],[3,-25],[1,-25],[0,-24],[-1,-22],[-3,-22],[-4,-24]],'hair');
    headBox(-3,-27,4,1,'curl'); headBox(0,-28,3,1,'curl'); headBox(1,-28,1,1,'rim');
    headBox(-4,-25,2,2,'curl'); headBox(-2,-24,2,2,'skinShadow'); headBox(-1,-24,1,1,'skinLit');
    headBox(-3,-22,2,1,'hair');
    headBox(-1,-20,3,1,'border');

    const frame=document.createElement('canvas'); frame.width=width; frame.height=height;
    const context=frame.getContext('2d'), image=context.createImageData(width,height);
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const i=y*width+x;
      let color=pixels[i];
      if(!color && (pixels[i-1]||pixels[i+1]||pixels[i-width]||pixels[i+width])) color=index.outline;
      if(color) {const j=i*4;image.data[j]=rgb[color][0];image.data[j+1]=rgb[color][1];image.data[j+2]=rgb[color][2];image.data[j+3]=255;}
    }
    context.putImageData(image,0,0);
    return frame;
  }

  function dust(c,x,y,dx,step,strong) {
    const colors=['#d9bc8c','#c9ab80','#b49d7d'];
    const distance=3+step*3;
    c.fillStyle=colors[Math.min(2,step)];
    c.fillRect(x-dx*distance,y-1-step,step<2?3:2,1);
    c.fillRect(x-dx*(distance+3),y-1-Math.min(3,step*2),2,1);
    if(strong) c.fillRect(x+dx*(distance+1),y-1-step,2,1);
  }

  function draw(c,player,phase=0,time=0) {
    const quiet=!!reduced?.matches, x=Math.round(player.x), y=Math.round(player.y), dir=player.dir<0?-1:1;
    const moving=Math.abs(player.vx)>5;
    let memory=trails.get(player);
    if(!memory || time<memory.time || time-memory.time>.5) {
      memory={grounded:player.grounded,vy:player.vy,time,x,y,landedAt:-10};trails.set(player,memory);
    }
    if(!memory.grounded && player.grounded && memory.vy>60 && Math.abs(x-memory.x)<20 && Math.abs(y-memory.y)<18) {
      memory.landedAt=time;memory.landX=x;memory.landY=y;memory.direction=dir;
    }
    const impact=time-memory.landedAt;
    let mode, f=0;
    if(!player.grounded) mode=player.vy<-50?'rise':player.vy>65?'fall':'float';
    else if(!quiet && impact<.075) mode='land';
    else if(moving) {
      mode='run';f=Math.floor(Math.abs(phase)*4/Math.PI)%8;
      if(quiet) f=f<4?0:4;
    } else {mode='idle';f=quiet?0:Math.floor(Math.max(0,time)*1.15)%4===2?1:0;}
    const key=mode+f;
    if (!cache.has(key)) cache.set(key,makeFrame(mode,f));
    c.save();
    if(!quiet) {
      if(impact<.19) dust(c,memory.landX,memory.landY,memory.direction,Math.min(2,Math.floor(impact/.065)),true);
      else if(mode==='run' && Math.abs(player.vx)>35 && (f%4)<2) dust(c,x-dir*4,y,dir,f%4,false);
    }
    c.imageSmoothingEnabled=false; c.translate(x,y); c.scale(dir,1);
    c.drawImage(cache.get(key),-originX,-height); c.restore();
    memory.grounded=player.grounded; memory.vy=player.vy;memory.time=time;memory.x=x;memory.y=y;
  }
  window.TrailCourier={draw};
})();
