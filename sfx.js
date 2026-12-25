// Sound effects are generated in the browser, so no audio files are needed.
let ac;
function audio(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac;}
function noise(at,dur,freq,vol,type='lowpass'){
  const c=audio(),b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+at;
  s.buffer=b;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.3);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f).connect(g).connect(c.destination);s.start(t);
}
function tone(at,dur,freq,vol,end=freq){
  const c=audio(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
  o.frequency.setValueAtTime(freq,t);o.frequency.linearRampToValueAtTime(end,t+dur);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur);
}
const repeat=(n,gap,fn)=>{for(let i=0;i<n;i++)fn(i*gap);};
const EFFECTS=[ // first match wins; returns length in seconds
  [/bell/,()=>{tone(0,2.5,440,.2);tone(0,2,1108,.07);return 2.5}],
  [/keen/,()=>{tone(0,1.5,520,.1,420);tone(1.3,1.5,480,.1,370);return 2.8}],
  [/MUSIC/,()=>{[392,440,523,440].forEach((f,i)=>tone(i*.6,.9,f,.12));return 3}],
  [/coin/,()=>{repeat(4,.12,t=>tone(t,.2,2400+Math.random()*600,.1));return .7}],
  [/water|drip/,()=>{repeat(5,.3,t=>tone(t,.12,900,.15,1500));return 1.6}],
  [/door/,()=>{tone(0,.7,180,.08,320);noise(.7,.25,200,.8);return 1}],
  [/step|boot|hoo|tap/,()=>{repeat(5,.35,t=>noise(t,.12,350,.7));return 1.8}],
  [/wheel/,()=>{repeat(12,.13,t=>noise(t,.08,900,.25,'bandpass'));return 1.6}],
  [/fire|rustl|cloth|knife|rope|bread|dough|turf crackl/,()=>{repeat(10,.12,t=>noise(t,.09,3000,.15,'highpass'));return 1.3}],
  [/wave|sea|wind|storm/,()=>{noise(0,3,600,.6);return 3}],
  [/./,()=>{noise(0,.3,400,.8);noise(.4,.3,300,.5);return .8}]
];
function playEffect(cue){
  const key=cue.startsWith('MUSIC')?cue.replace(/^MUSIC:/,'MUSIC '):cue.slice(4).toLowerCase();
  return EFFECTS.find(([re])=>re.test(key))[1]();
}
