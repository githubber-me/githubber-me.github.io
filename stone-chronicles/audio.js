(() => {
  'use strict';

  // Note triples give the beat, semitones above the melody's tonic, and length in beats.
  // Every phrase has an unscored tail. Bass notes ring out, leaving those rests quiet.
  const chapters = [
    { // Hampi: a wide, rising string call and a softer answer.
      root:146.83, beat:0.72, bars:20,
      phrases:[
        {voice:'string', bass:0, notes:[[0,0,1.6],[2,7,1.2],[4.5,9,1],[6,7,2],[10,4,2.4]]},
        {voice:'air', notes:[[0,7,2],[3,4,1],[4.5,2,1.6],[7,0,2.3],[12,-3,1.5]]},
        {voice:'string', bass:-5, notes:[[0,2,1],[1.5,4,1.4],[4,7,2.2],[8,2,1.6],[11,0,2.7]]}
      ]
    },
    { // Badami: lower register and long gaps between the cave phrases.
      root:130.81, beat:0.84, bars:20,
      phrases:[
        {voice:'air', bass:0, notes:[[0,3,2.6],[4,0,1.8],[7,-2,1.1],[9,-5,2.1]]},
        {voice:'string', notes:[[0,0,1.9],[3,5,1.4],[5.5,3,2.1],[11,0,2.7]]},
        {voice:'air', bass:-5, notes:[[0,-2,1.7],[3,0,2],[6,7,1.4],[8.5,5,1.4],[11,3,2.4]]}
      ]
    },
    { // Belur: small, closely spaced ornaments among the longer notes.
      root:164.81, beat:0.60, bars:24,
      phrases:[
        {voice:'string', bass:0, notes:[[0,4,1.5],[2,7,1.2],[4,9,0.7],[5,7,1.4],[8,4,2.5],[13,2,1.5]]},
        {voice:'air', notes:[[0,2,2],[3,4,1.5],[6,7,2],[10,9,1],[11.5,7,2.8]]},
        {voice:'string', bass:7, notes:[[0,7,1.4],[2,4,1],[3.5,2,0.7],[4.5,4,1.5],[8,0,2.5],[14,-3,1.6]]}
      ]
    },
    { // Pattadakal: groups of three, two and two follow the ferry's rocking pace.
      root:174.61, beat:0.68, bars:21,
      phrases:[
        {voice:'string', bass:0, notes:[[0,0,1.7],[3,2,1],[5,5,1.4],[7,7,2],[12,5,1.6]]},
        {voice:'air', notes:[[0,9,2.4],[3,7,1.6],[5,5,1],[8,2,2],[12,0,2.5]]},
        {voice:'string', bass:-5, notes:[[0,2,1.5],[3,5,1],[5,7,1],[7,5,1.7],[10,2,1.2],[12,0,2]]}
      ]
    },
    { // Bidar: a low pickup and a descending answer with a half-step turn.
      root:138.59, beat:0.76, bars:22,
      phrases:[
        {voice:'air', bass:0, notes:[[0,-5,1.8],[3,0,2.3],[7,3,1],[9,2,1.3],[11,0,2.2]]},
        {voice:'string', notes:[[0,7,1.7],[3,8,1],[5,7,1.6],[8,3,2.3],[13,2,1.4]]},
        {voice:'air', bass:-5, notes:[[0,3,2],[3,2,1.5],[6,-2,1],[8,0,2.2],[13,-5,2.4]]}
      ]
    }
  ];

  const cooldown = {start:0.7, jump:0.24, collect:0.38, complete:1.2, answer:0.38, page:0.15};
  const pitch = (root,semitones) => root * 2 ** (semitones / 12);

  class TrailAudio {
    constructor() {
      this.enabled = false;
      this.scene = -1;
      this.playingScene = -1;
      this.lastScene = 0;
      this.context = null;
      this.timer = null;
      this.musicVoices = new Set();
      this.effectVoices = new Set();
      this.positions = chapters.map(() => ({phrase:0, note:0, wait:0.45}));
      this.lastCue = new Map();
      this.foregroundUntil = 0;
      this.sync = this.sync.bind(this);
      this.updateVisibility = () => {
        if (document.hidden) this.stopVoices(this.effectVoices);
        this.sync();
      };
      document.addEventListener('visibilitychange',this.updateVisibility);
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (this.master) this.master.gain.setTargetAtTime(this.enabled ? 0.68 : 0,this.context.currentTime,0.007);
      if (!this.enabled) this.stopVoices(this.effectVoices);
      this.sync();
    }

    activate() {
      if (!this.enabled || document.hidden) return;
      try {
        if (!this.context) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          const ctx = new Context();
          this.context = ctx;
          this.master = ctx.createGain();
          this.master.gain.value = 0.68;
          this.master.connect(ctx.destination);
          const wave = harmonics => ctx.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics));
          this.waves = {
            string:wave([0,1,0.29,0.11,0.05,0.025]),
            air:wave([0,1,0.085,0.045,0.008]),
            bass:wave([0,1,0.16,0.04]), soft:wave([0,1,0.08])
          };
          // A short band-limited brush sound for paper. The source is synthesized once.
          this.paper = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*0.12),ctx.sampleRate);
          const samples = this.paper.getChannelData(0);
          let seed = 173;
          for (let i=0;i<samples.length;i++) {
            seed=(1664525*seed+1013904223)>>>0;
            samples[i]=seed/2147483648-1;
          }
          ctx.onstatechange = this.sync;
        }
        if (this.context.state === 'running') this.sync();
        else if (this.context.state !== 'closed') this.context.resume()?.then(this.sync,()=>{});
      } catch {
        // Browsers without available audio output can still run the game.
      }
    }

    playScene(index) {
      if (!Number.isInteger(index) || !chapters[index]) return;
      if (this.lastScene!==index) {
        this.stopVoices(this.effectVoices);
        this.foregroundUntil=0;
      }
      this.lastScene=index;
      this.scene=index;
      this.sync();
    }

    pauseMusic() {
      const alreadyPaused=this.scene<0;
      this.scene=-1;
      this.silenceMusic();
      // The win cadence belongs to the finish dialog, until the player leaves it.
      for (const voice of this.effectVoices) {
        if (voice.kind==='jump' || voice.kind==='start' || voice.kind==='collect' ||
            (alreadyPaused && voice.kind==='complete')) this.release(voice);
      }
    }

    canPlay() {
      return this.enabled && !document.hidden && this.context?.state==='running' && Boolean(this.waves);
    }

    sync() {
      if (!this.canPlay() || this.scene<0) {
        this.silenceMusic();
        return;
      }
      if (this.playingScene===this.scene) return;
      this.silenceMusic();
      this.playingScene=this.scene;
      this.nextNote=this.context.currentTime+this.positions[this.scene].wait;
      this.schedule();
    }

    schedule() {
      this.timer=null;
      if (!this.canPlay() || this.playingScene<0) return;
      const now=this.context.currentTime;
      // Only put the next 100 ms into the audio graph; long rests own no voices.
      if (this.nextNote-now<=0.10) {
        const score=chapters[this.playingScene], pos=this.positions[this.playingScene];
        const phrase=score.phrases[pos.phrase], [beat,interval,length]=phrase.notes[pos.note];
        const when=Math.max(this.nextNote,now+0.012);
        this.tone(this.musicVoices,'melody',phrase.voice,when,pitch(score.root*2,interval),
          length*score.beat,phrase.voice==='air' ? 0.099 : 0.12);
        if (pos.note===0 && phrase.bass!==undefined) {
          this.tone(this.musicVoices,'melody','bass',when+0.065,pitch(score.root,phrase.bass),2.3,0.066);
        }
        pos.note++;
        let gap;
        if (pos.note===phrase.notes.length) {
          pos.note=0;
          pos.phrase=(pos.phrase+1)%score.phrases.length;
          gap=score.bars-beat+score.phrases[pos.phrase].notes[0][0];
        } else gap=phrase.notes[pos.note][0]-beat;
        this.nextNote=when+gap*score.beat;
      }
      this.timer=window.setTimeout(()=>this.schedule(),Math.max(10,(this.nextNote-this.context.currentTime-0.08)*1000));
    }

    route(voices,kind,source,processor) {
      const ctx=this.context, envelope=ctx.createGain(), gate=ctx.createGain();
      envelope.gain.value=0;
      if (processor) { source.connect(processor); processor.connect(envelope); }
      else source.connect(envelope);
      envelope.connect(gate);
      gate.connect(this.master);
      const entry={source,gate,kind,releasing:false};
      voices.add(entry);
      source.onended=()=>{
        source.disconnect();
        processor?.disconnect(); envelope.disconnect(); gate.disconnect();
        voices.delete(entry);
      };
      return envelope.gain;
    }

    tone(voices,kind,voice,when,hz,duration,level,endHz=hz) {
      const osc=this.context.createOscillator();
      const gain=this.route(voices,kind,osc);
      osc.setPeriodicWave(this.waves[voice]);
      osc.frequency.setValueAtTime(hz,when);
      if (endHz!==hz) osc.frequency.exponentialRampToValueAtTime(endHz,when+duration*0.8);
      if (voice==='air') {
        osc.detune.setValueAtTime(-8,when);
        osc.detune.linearRampToValueAtTime(0,when+0.12);
      }
      const attack=voice==='air' ? Math.min(0.15,duration*0.22) : voice==='bass' ? 0.052 : 0.013;
      gain.setValueAtTime(0,when);
      gain.linearRampToValueAtTime(level,when+attack);
      if (voice==='air') gain.linearRampToValueAtTime(level*0.72,when+duration*0.65);
      else gain.exponentialRampToValueAtTime(level*0.27,when+duration*0.33);
      gain.exponentialRampToValueAtTime(0.00005,when+duration);
      gain.linearRampToValueAtTime(0,when+duration+0.009);
      osc.start(when); osc.stop(when+duration+0.01);
    }

    page(when) {
      const ctx=this.context, source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
      source.buffer=this.paper;filter.type='bandpass';filter.frequency.value=1500;filter.Q.value=0.65;
      const gain=this.route(this.effectVoices,'page',source,filter);
      gain.setValueAtTime(0,when);
      gain.linearRampToValueAtTime(0.13,when+0.019);
      gain.exponentialRampToValueAtTime(0.00005,when+0.09);
      gain.linearRampToValueAtTime(0,when+0.096);
      source.start(when);source.stop(when+0.1);
    }

    playEffect(name) {
      if (!this.canPlay() || !Object.hasOwn(cooldown,name)) return;
      const now=this.context.currentTime;
      if (now-(this.lastCue.get(name)??-Infinity)<cooldown[name]) return;
      if (now<this.foregroundUntil && name!=='complete') return;
      if ((name==='jump' || name==='collect') && this.playingScene<0) return;
      this.lastCue.set(name,now);
      const when=now+0.008, root=chapters[this.lastScene].root;
      const note=(delay,interval,length,level,voice='string')=>
        this.tone(this.effectVoices,name,voice,when+delay,pitch(root*2,interval),length,level);
      if (name==='page') { this.page(when); return; }
      if (name==='jump') {
        this.tone(this.effectVoices,name,'soft',when,root*1.18,0.105,0.092,root*1.72);
      } else if (name==='start') {
        note(0,-5,0.19,0.084); note(0.16,0,0.30,0.088);
      } else if (name==='collect') {
        note(0,7,0.26,0.12); note(0.115,12,0.44,0.102,'soft');
      } else if (name==='answer') {
        note(0,2,0.16,0.09); note(0.11,7,0.35,0.084,'soft');
      } else if (name==='complete') {
        this.stopVoices(this.effectVoices);
        this.foregroundUntil=now+0.65;
        note(0,7,0.30,0.12); note(0.20,12,0.36,0.115); note(0.48,0,0.62,0.13,'air');
      }
    }

    release(voice) {
      if (voice.releasing) return;
      voice.releasing=true;
      const now=this.context.currentTime;
      // Keep the note's own envelope intact while a separate gain fades it out.
      voice.gate.gain.setTargetAtTime(0,now,0.006);
      voice.source.stop(now+0.05);
    }

    stopVoices(voices) { for (const voice of voices) this.release(voice); }

    silenceMusic() {
      if (this.timer!==null) window.clearTimeout(this.timer);
      if (this.playingScene>=0) {
        this.positions[this.playingScene].wait=Math.max(0.18,this.nextNote-this.context.currentTime);
      }
      this.timer=null;
      this.playingScene=-1;
      this.stopVoices(this.musicVoices);
    }

    destroy() {
      document.removeEventListener('visibilitychange',this.updateVisibility);
      this.pauseMusic();
      this.setEnabled(false);
      if (this.context && this.context.state!=='closed') {
        const ctx=this.context;
        ctx.onstatechange=null;
        const close=()=>{ if (ctx.state!=='closed') ctx.close().catch(()=>{}); };
        if (ctx.state==='running' && (this.musicVoices.size || this.effectVoices.size)) window.setTimeout(close,60);
        else close();
      }
    }
  }

  window.TrailAudio=TrailAudio;
})();
