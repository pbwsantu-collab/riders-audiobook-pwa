const $=id=>document.getElementById(id);
let pages=[],p=0,i=0,playing=false,run=0;
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};

function load(md){
  pages=parseScript(md);
  if(!pages.length)return askFile('That file has no “Page” headings. Choose the exported script.');
  $('page').innerHTML=pages.map((x,n)=>`<option value="${n}">${x.n}</option>`).join('');
  const [sp,si]=(store.get('pos')||'0,0').split(',').map(Number);
  p=pages[sp]?sp:0;i=pages[p].lines[si]?si:0;render();
}
function askFile(msg){$('text').prepend($('status'));$('status').textContent=msg;$('file').hidden=false;}
$('file').onchange=async e=>{const md=await e.target.files[0].text();store.set('script',md);store.set('pos','0,0');location.reload();};

function render(){
  $('page').value=p;
  $('text').replaceChildren(...pages[p].lines.map((l,n)=>{
    const d=document.createElement('div');d.className='line '+l.kind;
    if(l.kind==='cue')d.textContent='♪ '+l.text;
    else for(const [lang,x] of [['en',l],['bn',l.bn]]){
      if(!x)continue;
      const s=document.createElement('span');s.className=lang;s.lang=lang;
      if(x.who){const w=document.createElement('span');w.className='who';w.textContent=x.who+': ';s.append(w);}
      s.append(x.text);d.append(s);
    }
    d.onclick=()=>{i=n;playing?start():mark();};
    return d;
  }));
  mark();
}
function mark(){
  [...$('text').children].forEach((d,n)=>d.classList.toggle('on',n===i));
  $('text').children[i]?.scrollIntoView({block:'center'});
  store.set('pos',p+','+i);
}
const wait=s=>new Promise(r=>setTimeout(r,s*1000));

// A recording at audio/<lang>/<page>-<line>.mp3 is used if present; otherwise the phone's voice reads.
function recorded(lang){
  return new Promise(res=>{
    const a=new Audio(`audio/${lang}/${pages[p].n}-${i+1}.mp3`);
    a.playbackRate=+$('rate').value;recorded.now=a;
    a.onended=()=>res(true);a.onerror=()=>res(false);a.play().catch(()=>res(false));
  });
}
async function speak(text,lang,id){
  // Short pieces avoid the browser cutting off long speeches.
  for(const part of text.match(/[^.!?।]+[.!?।"”]*\s*/g)||[text]){
    if(id!==run)return;
    await new Promise(res=>{
      const u=new SpeechSynthesisUtterance(part);
      u.lang=lang==='bn'?'bn-IN':'en-IN';u.rate=+$('rate').value;
      const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').startsWith(lang));
      if(v)u.voice=v;
      else if(lang==='bn')$('status').textContent='No Bengali voice found on this device.',$('text').before($('status'));
      u.onend=u.onerror=res;speak.now=u;speechSynthesis.speak(u);
    });
  }
}
function stop(){run++;playing=false;speechSynthesis.cancel();recorded.now?.pause();$('play').textContent='Play';}
async function start(){
  stop();playing=true;$('play').textContent='Pause';
  const id=run;audio();
  while(id===run){
    mark();
    const l=pages[p].lines[i],mode=$('mode').value;
    if(l.kind==='cue'){if($('sfx').checked)await wait(playEffect(l.text));}
    else for(const [lang,x] of [['en',l],['bn',l.bn]]){
      if(!x||id!==run||(mode!=='both'&&mode!==lang))continue;
      if(!await recorded(lang)&&id===run)await speak((x.who?x.who+'. ':'')+x.text,lang,id);
    }
    if(id!==run)return;
    if(i<pages[p].lines.length-1)i++;
    else if(p<pages.length-1){p++;i=0;render();}
    else return stop();
  }
}
function step(d){
  if(!pages.length)return;
  const was=playing;stop();
  i+=d;
  if(i<0){if(p){p--;i=pages[p].lines.length-1;render();}else i=0;}
  else if(i>=pages[p].lines.length){if(p<pages.length-1){p++;i=0;render();}else i--;}
  mark();if(was)start();
}
$('play').onclick=()=>pages.length&&(playing?stop():start());
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('page').onchange=e=>{stop();p=+e.target.value;i=0;render();};
$('mode').onchange=e=>{stop();document.body.dataset.mode=e.target.value;};

const saved=store.get('script');
if(saved)load(saved);
else fetch('script.md').then(r=>{if(!r.ok)throw 0;return r.text()}).then(load).catch(()=>askFile('Choose your exported script (.md).'));
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
