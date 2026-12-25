// Turns the exported Markdown script into pages of lines.
function parseScript(md){
  const pages=[], bnDigits='০১২৩৪৫৬৭৮৯';
  let page=null, bangla=false;
  const pageFor=n=>pages.find(p=>p.n===n)||(pages.push({n,en:[],bn:[]}),pages[pages.length-1]);
  for(let raw of md.replace(/\r/g,'').split('\n')){
    let t=raw.replace(/\\(?=\W)/g,'').trim();
    if(!t)continue;
    if(t.startsWith('#')){
      const title=t.replace(/^#+\s*/,'').replace(/\*/g,'');
      if(/Bengali|বাংলা/.test(title))bangla=true;
      const m=title.match(/(?:Page|পৃষ্ঠা)\s*([0-9০-৯]+)/);
      if(m)page=pageFor(+m[1].replace(/[০-৯]/g,d=>bnDigits.indexOf(d)));
      continue;
    }
    if(!page)continue;
    const cue=t.match(/^\**\[((?:SFX|MUSIC):[^\]]*)\]\**$/);
    if(cue){if(!bangla)page.en.push({kind:'cue',text:cue[1]});continue;}
    let who='',kind='speech';
    const s=t.match(/^\*\*(.+?):\*\*\s*(.*)$/);
    if(s){who=s[1];t=s[2];}
    if(/^([*_])(?![*_])[^*_]+\1$/.test(t))kind='stage';
    const text=t.replace(/[*_]/g,'');
    (bangla?page.bn:page.en).push({kind,who,text});
  }
  // Pair each English line with its Bengali line, page by page.
  for(const p of pages){
    let j=0,last=null; p.lines=[];
    for(const e of p.en){
      if(e.kind==='cue'){p.lines.push(e);continue;}
      // An extra Bengali stage direction joins the previous line.
      while(last&&p.bn[j]&&p.bn[j].kind==='stage'&&e.kind!=='stage'){last.bn.text+=' ('+p.bn[j++].text+')';}
      const b=(e.kind==='stage'&&p.bn[j]&&p.bn[j].kind!=='stage')?null:p.bn[j];
      if(b)j++;
      last={...e,bn:b?{...b}:null}; p.lines.push(last);
    }
    while(last&&last.bn&&p.bn[j])last.bn.text+=' '+p.bn[j++].text;
  }
  return pages.sort((a,b)=>a.n-b.n);
}
if(typeof module!=='undefined')module.exports=parseScript;
