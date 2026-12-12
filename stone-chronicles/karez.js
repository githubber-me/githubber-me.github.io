(() => {
  'use strict';

  const START = [3,4,2];
  const POSITIONS = [42,148,260,372,478];
  const SHAFT_TOPS = [43,46,50];
  const SCALE_Y = h=>172-18*h;
  const URL='https://doi.org/10.3126/hn.v17i0.13269';
  const SVG='http://www.w3.org/2000/svg';
  const lexicon = {
    en:{
      intro:'Naubad’s karez carried groundwater through an underground tunnel by gravity. In this simplified model, make every section slope down toward the outlet.',
      aquifer:'Aquifer', outlet:'Outlet', shaft:n=>'Shaft '+n, shaftShort:n=>n,
      fixed:'Fixed', level:'Relative elevation', scale:'1 = low · 5 = high',
      lower:n=>'Lower the channel at shaft '+n, raise:n=>'Raise the channel at shaft '+n,
      adjusted:(s,n)=>s+' elevation '+n+'.',
      test:'Release water', reset:'Reset', exit:'Back', earned:'Water seal earned',
      profile:'Read channel profile', source:'Naubad karez study', keyboard:'With a height button focused, use ↑ or ↓ to change elevation and ← or → to move between shafts.',
      ready:'', resetStatus:'Channel reset.', downhill:'downhill', uphill:'uphill', flat:'level',
      success:'Water reaches Naubad. Gravity carries it through the gently sloping tunnel.',
      blocked:(from,to,a,b)=>'Water stops at '+from+'. The next section '+(a===b?'is level at '+a:'climbs from '+a+' to '+b)+' toward '+to+'. This model needs a drop.',
      path:(from,to,a,b,slope)=>from+' ('+a+') to '+to+' ('+b+') — '+slope+'.',
      summary:'Cutaway of an aquifer, three vertical access shafts and an outlet. Elevation refers to the channel floor.'
    },
    kn:{
      intro:'ನೌಬಾದ್‌ನ ಕರೇಜ್‌ನಲ್ಲಿ ಅಂತರ್ಜಲವು ಗುರುತ್ವದಿಂದ ನೆಲದಡಿಯ ಸುರಂಗದಲ್ಲಿ ಹರಿಯುತ್ತದೆ. ಈ ಸರಳ ಮಾದರಿಯಲ್ಲಿ ನೀರು ಹೊರಬರುವ ಬಾಯಿಯ ಕಡೆಗೆ ಪ್ರತಿ ಭಾಗವೂ ಇಳಿಜಾರಾಗಿರಲಿ.',
      aquifer:'ಅಂತರ್ಜಲ ಪದರ',outlet:'ಹೊರಬಾಯಿ',shaft:n=>'ಲಂಬ ಬಾವಿ '+n,shaftShort:n=>n,
      fixed:'ಸ್ಥಿರ',level:'ಸಾಪೇಕ್ಷ ಎತ್ತರ',scale:'೧ = ಕೆಳಗೆ · ೫ = ಮೇಲೆ',
      lower:n=>n+'ನೇ ಬಾವಿಯಲ್ಲಿ ಸುರಂಗದ ಎತ್ತರ ಇಳಿಸಿ',raise:n=>n+'ನೇ ಬಾವಿಯಲ್ಲಿ ಸುರಂಗದ ಎತ್ತರ ಏರಿಸಿ',
      adjusted:(s,n)=>s+' ಬಳಿ ಸುರಂಗದ ಎತ್ತರ '+n+'.',
      test:'ನೀರು ಬಿಡಿ',reset:'ಮರುಹೊಂದಿಸಿ',exit:'ಹಿಂದಕ್ಕೆ',earned:'ನೀರಿನ ಮುದ್ರೆ ಗಳಿಸಿದ್ದೀರಿ',
      profile:'ಸುರಂಗದ ಇಳಿಜಾರು ಓದಿ',source:'ನೌಬಾದ್ ಕರೇಜ್ ಅಧ್ಯಯನ',keyboard:'ಎತ್ತರದ ಗುಂಡಿಯ ಮೇಲೆ ↑ ಅಥವಾ ↓ ಒತ್ತಿ ಎತ್ತರ ಬದಲಿಸಿ. ಬಾವಿಯನ್ನು ಬದಲಿಸಲು ← ಅಥವಾ → ಒತ್ತಿ.',
      ready:'',resetStatus:'ಸುರಂಗವನ್ನು ಮರುಹೊಂದಿಸಲಾಗಿದೆ.',downhill:'ಇಳಿಜಾರು',uphill:'ಏರು',flat:'ಸಮತಟ್ಟು',
      success:'ನೀರು ನೌಬಾದ್ ತಲುಪಿತು. ಕೊಂಚ ಇಳಿಜಾರಿರುವ ಸುರಂಗದಲ್ಲಿ ಗುರುತ್ವದಿಂದ ನೀರು ಹರಿಯುತ್ತದೆ.',
      blocked:(from,to,a,b)=>'ನೀರು '+from+' ಬಳಿ ನಿಂತಿದೆ. '+to+' ಕಡೆಗಿನ ಭಾಗವು '+(a===b?a+'ರ ಎತ್ತರದಲ್ಲೇ ಸಮತಟ್ಟಾಗಿದೆ':a+'ರಿಂದ '+b+'ಕ್ಕೆ ಏರುತ್ತದೆ')+'. ಈ ಮಾದರಿಯಲ್ಲಿ ಅಲ್ಲಿ ಇಳಿಜಾರು ಬೇಕು.',
      path:(from,to,a,b,slope)=>from+' ('+a+') → '+to+' ('+b+') · '+slope+'.',
      summary:'ಅಂತರ್ಜಲದ ಪದರ, ಮೂರು ಲಂಬ ಬಾವಿಗಳು ಮತ್ತು ನೀರು ಹೊರಬರುವ ಬಾಯಿಯನ್ನು ತೋರಿಸುವ ಅಡ್ಡನೋಟ. ಇಲ್ಲಿ ಎತ್ತರವು ಸುರಂಗದ ತಳದ ಎತ್ತರವಾಗಿದೆ.'
    }
  };

  function node(tag,cls,text){
    const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
  }
  function svg(tag,attrs,text){
    const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    if(text!==undefined)n.textContent=text;return n;
  }
  function button(key,cls,label){
    const b=node('button',cls,label);b.type='button';b.dataset.kz=key;return b;
  }
  function fallbackBackdrop(){
    const g=svg('g',{});
    g.append(svg('rect',{width:520,height:186,fill:'#d8e4d8'}));
    g.append(svg('path',{d:'M0 38 Q83 39 148 43 L260 46 372 50 468 62 478 154 520 158 V186 H0Z',fill:'#b68b66'}));
    g.append(svg('path',{d:'M0 73 Q37 70 74 84 L62 92 Q30 81 0 88Z',fill:'#55929a'}));
    return g;
  }
  function mount(container,{lang='kn',earned=false,onComplete,onExit}={}){
    if(!container)return ()=>{};
    const language=lang==='en'?'en':'kn', t=lexicon[language];
    const heritage=window.KarezContent;
    const num=n=>language==='kn'?String(n).replace(/\d/g,d=>'೦೧೨೩೪೫೬೭೮೯'[Number(d)]):String(n);
    const names=[t.aquifer,...[1,2,3].map(i=>t.shaft(num(i))),t.outlet];
    let heights=START.slice(),state='ready',stop=-1,awarded=Boolean(earned),closed=false;
    const root=node('section','kz-lab');root.lang=language;
    const body=node('div','kz-body'),live=node('span','kz-sr');
    live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');
    root.append(body,live);container.append(root);

    const values=()=>[5,...heights,1];
    function chart(v){
      const figure=node('figure','kz-cross-section');
      const board=svg('svg',{viewBox:'0 0 520 186',role:'img','aria-label':t.summary,preserveAspectRatio:'xMidYMid meet'});
      board.append(svg('title',{},t.summary));
      board.append(window.TrailKarezArt?.background?.()??fallbackBackdrop());
      // Lined vertical access shafts. Water stays in the sloping gallery below.
      heights.forEach((h,i)=>{
        const x=POSITIONS[i+1], y=SCALE_Y(h), top=SHAFT_TOPS[i];
        board.append(svg('path',{d:'M'+x+' '+top+'V'+y,stroke:'#624d42','stroke-width':6}));
        board.append(svg('path',{d:'M'+x+' '+top+'V'+y,stroke:'#e9d7b3','stroke-width':3}));
        board.append(svg('path',{d:'M'+(x-7)+' '+top+'h14',stroke:'#5e5345','stroke-width':4,'stroke-linecap':'round'}));
      });
      for(let i=0;i<v.length-1;i++){
        const x1=POSITIONS[i],x2=POSITIONS[i+1],y1=SCALE_Y(v[i]),y2=SCALE_Y(v[i+1]);
        const wet=state==='flowing'||(state==='blocked'&&i<stop);
        const blocked=state==='blocked'&&i===stop, path='M'+x1+' '+y1+'L'+x2+' '+y2;
        const kind=wet?'wet':blocked?'blocked':'dry';
        const seg=svg('g',{'data-kz-segment':i,'data-kind':kind});
        seg.append(svg('path',{d:path,stroke:'#56463e','stroke-linecap':'round','stroke-width':10,fill:'none'}));
        seg.append(svg('path',{d:path,stroke:blocked?'#f6bc8b':'#f3d8ab','stroke-width':6.2,'stroke-linecap':'round',fill:'none'}));
        if(wet){
          const water=svg('path',{d:path,class:'kz-water',pathLength:1,stroke:'#167781','stroke-width':5,fill:'none','stroke-linecap':'round'});
          water.style.setProperty('--kz-step',i);seg.append(water);
          const arrow=svg('path',{d:'M-3 -3.5L3 0-3 3.5',stroke:'#daf7e7','stroke-width':1.7,fill:'none',
            transform:'translate('+((x1+x2)/2)+' '+((y1+y2)/2)+') rotate('+(Math.atan2(y2-y1,x2-x1)*180/Math.PI)+')'});
          seg.append(arrow);
        }else if(blocked){
          const x=(x1+x2)/2,y=(y1+y2)/2;
          seg.append(svg('circle',{cx:x,cy:y,r:7,fill:'#963f30',stroke:'#f8d9ac','stroke-width':1.7}));
          seg.append(svg('path',{d:'M'+(x-3)+' '+(y-3)+'l6 6m-6 0 6-6',stroke:'#fff0cd','stroke-width':2,fill:'none'}));
        }
        board.append(seg);
      }
      v.forEach((h,i)=>{
        const x=POSITIONS[i],y=SCALE_Y(h);
        const wet=state==='flowing'||(state==='blocked'&&i<=stop);
        board.append(svg('circle',{cx:x,cy:y,r:5.4,fill:wet?'#13747a':'#ad7957',stroke:'#fff1c6','stroke-width':2}));
        const label=svg('text',{x:x+(i===4?-8:8),y:y+17,fill:'#332d27',stroke:'#edd5aa','stroke-width':3,'paint-order':'stroke fill',
          'font-size':12,'font-weight':800,'text-anchor':i===4?'end':'start'},num(h));
        board.append(label);
      });
      [1,2,3].forEach(i=>{
        const x=POSITIONS[i],y=SHAFT_TOPS[i-1]-13;
        board.append(svg('circle',{cx:x,cy:y-1,r:8.5,fill:'#64533f',stroke:'#f3e8cd','stroke-width':1.3}));
        board.append(svg('text',{x,y:y+2.8,fill:'#fff4dc','text-anchor':'middle','font-size':11,'font-weight':750},num(i)));
      });
      for(const [x,y,label,anchor] of [[9,61,t.aquifer,'start'],[509,139,t.outlet,'end']]){
        board.append(svg('text',{x,y,fill:'#234b4b',stroke:'#eadbbb','stroke-width':3,'paint-order':'stroke fill',
          'font-weight':700,'font-size':11,'text-anchor':anchor},label));
      }
      figure.append(board);
      return figure;
    }
    function controls(){
      const panel=node('div','kz-controls');
      const title=node('div','kz-axis-title');
      title.append(node('strong','',t.level),node('small','',t.scale));panel.append(title);
      heights.forEach((h,i)=>{
        const group=node('div','kz-shaft');group.setAttribute('role','group');group.setAttribute('aria-label',names[i+1]);
        const tag=node('span','kz-shaft-name',names[i+1]);
        const minus=button('down-'+i,'kz-adjust','−'),plus=button('up-'+i,'kz-adjust','+');
        minus.setAttribute('aria-label',t.lower(num(i+1)));plus.setAttribute('aria-label',t.raise(num(i+1)));
        minus.disabled=h===1;plus.disabled=h===5;
        const val=node('span','kz-reading',num(h));val.dataset.kzLevel=i;
        val.setAttribute('aria-label',t.level+' '+num(h));
        group.append(tag,minus,val,plus);panel.append(group);
      });
      return panel;
    }
    function result(v){
      const res=node('div','kz-result');res.dataset.state=state;
      if(state==='ready')return res;
      let text;
      if(state==='blocked'){
        res.dataset.segment=stop;
        text=t.blocked(names[stop],names[stop+1],num(v[stop]),num(v[stop+1]));
      }else{
        text=heritage?.inscription?.[language]??t.success;
        const badge=window.TrailKarezArt?.badge?.();
        if(badge){
          const medallion=node('span','kz-badge');medallion.setAttribute('aria-hidden','true');medallion.append(badge);res.append(medallion);
        }
      }
      res.append(node('p','',text));return res;
    }
    function profile(v,wasOpen){
      const details=node('details','kz-profile');details.open=Boolean(wasOpen);
      details.append(node('summary','',t.profile));
      const list=node('ol','kz-profile-list');
      for(let i=0;i<v.length-1;i++){
        const slope=v[i]===v[i+1]?t.flat:v[i]>v[i+1]?t.downhill:t.uphill;
        list.append(node('li','',t.path(names[i],names[i+1],num(v[i]),num(v[i+1]),slope)));
      }
      const source=node('a','kz-source',t.source+' ↗');source.href=heritage?.source?.url??URL;source.target='_blank';source.rel='noopener noreferrer';
      details.append(list,node('p','kz-keys',t.keyboard),source);return details;
    }
    function render(focusKey){
      const wasOpen=body.querySelector('.kz-profile')?.open;
      const v=values(),intro=node('p','kz-intro',t.intro);
      const assembly=node('div','kz-assembly');assembly.append(chart(v),controls());
      const tools=node('div','kz-actions');
      tools.append(button('exit','kz-back',t.exit),button('reset','kz-reset',t.reset));
      if(awarded){
        const mark=node('span','kz-seal','✓ '+(heritage?.seal?.[language]??t.earned));tools.append(mark);
      }
      tools.append(button('test','kz-test',t.test));
      body.replaceChildren(intro,assembly,result(v),tools,profile(v,wasOpen));
      if(focusKey){
        let ctl=body.querySelector('[data-kz="'+focusKey+'"]');
        if(ctl?.disabled&&/^(up|down)-/.test(focusKey)){
          const opposite=focusKey.startsWith('up')?'down':'up';
          ctl=body.querySelector('[data-kz="'+opposite+'-'+focusKey.split('-')[1]+'"]');
        }
        ctl?.focus({preventScroll:true});
      }
    }
    function adjust(i,delta,key){
      const n=Math.min(5,Math.max(1,heights[i]+delta));if(n===heights[i])return;
      heights[i]=n;state='ready';stop=-1;live.textContent=t.adjusted(names[i+1],num(n));render(key);
    }
    function act(ev){
      const btn=ev.target.closest('button[data-kz]');
      if(closed||!btn||btn.disabled||!root.contains(btn))return;
      const key=btn.dataset.kz;
      if(key==='exit'){onExit?.();return;}
      if(key==='reset'){heights=START.slice();state='ready';stop=-1;live.textContent=t.resetStatus;render('reset');return;}
      if(key==='test'){
        const v=values();stop=v.findIndex((h,i)=>i<v.length-1&&v[i+1]>=h);
        state=stop===-1?'flowing':'blocked';
        const newlyEarned=state==='flowing'&&!awarded;
        if(newlyEarned)awarded=true;
        render('test');live.textContent=body.querySelector('.kz-result p').textContent;
        if(newlyEarned)onComplete?.();
        return;
      }
      const [direction,n]=key.split('-');if(direction==='up'||direction==='down')adjust(Number(n),direction==='up'?1:-1,key);
    }
    function arrows(ev){
      const btn=ev.target.closest('button[data-kz]');if(!btn||closed||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      const match=/^(up|down)-(\d)$/.exec(btn.dataset.kz);if(!match)return;
      const i=Number(match[2]),dir=match[1];
      if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){
        ev.preventDefault();ev.stopPropagation();adjust(i,ev.key==='ArrowUp'?1:-1,btn.dataset.kz);return;
      }
      if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
        ev.preventDefault();ev.stopPropagation();
        const n=(i+(ev.key==='ArrowRight'?1:2))%3;
        const other=body.querySelector('[data-kz="'+dir+'-'+n+'"]');
        (other.disabled?body.querySelector('[data-kz="'+(dir==='up'?'down':'up')+'-'+n+'"]'):other).focus({preventScroll:true});
      }
    }
    root.addEventListener('click',act);root.addEventListener('keydown',arrows);render();
    return ()=>{
      if(closed)return;closed=true;root.removeEventListener('click',act);root.removeEventListener('keydown',arrows);root.remove();
    };
  }
  window.TrailKarez={mount};
})();
