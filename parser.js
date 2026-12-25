// Turns the exported Markdown script into pages of lines.
function parseScript(md){
  const pages=[], bnDigits='০১২৩৪৫৬৭৮৯';
  let page=null, bangla=false;
  const pageFor=n=>pages.find(p=>p.n===n)||(pages.push({n,lines:[]}),pages[pages.length-1]);
  for(const raw of md.replace(/\r/g,'').split('\n')){
    const line=raw.trim();
    if(!line)continue;
    // Page 142 / পৃষ্ঠা ১৪২
    let m=line.match(/^(?:Page|পৃষ্ঠা)\s*([0-9০১২৩৪৫৬৭৮৯]+)/i);
    if(m){
      const n=+m[1].replace(/[০-৯]/g,d=>bnDigits.indexOf(d));
      page=pageFor(n); bangla=false; continue;
    }
    // Bangla section marker
    if(/বাংলা|bangla/i.test(line)&&line.length<20){bangla=true;continue;}
    if(/english|ইংরেজি/i.test(line)&&line.length<20){bangla=false;continue;}
    if(!page)continue;
    // Stage direction / sound cue
    const stage=/^\[|\]$|enter|exit|sound|sfx|music|pause|\(/.test(line.toLowerCase())||line.startsWith('*');
    const cue=/^sfx:|^sound:|^\[sfx|^\[sound/i.test(line);
    const who=line.match(/^([A-Z][A-Z .'-]{1,20}):\s*(.*)$/)||line.match(/^([অ- downstream][^:]{1,20}):\s*(.*)$/);
    if(who){
      page.lines.push({en:bangla?'':who[2]||who[0], bn:bangla?who[2]||who[0]:'', who:who[1], stage:false, cue:false});
    }else if(cue){
      page.lines.push({en:line, bn:'', who:'', stage:false, cue:true});
    }else if(stage){
      page.lines.push({en:line, bn:'', who:'', stage:true, cue:false});
    }else{
      // plain dialogue or narrative; alternate language if previous had opposite
      const last=page.lines[page.lines.length-1];
      if(last&&!last.who&&!last.stage&&!last.cue){
        if(bangla) last.bn=line; else last.en=line;
      }else{
        page.lines.push({en:bangla?'':line, bn:bangla?line:'', who:'', stage:false, cue:false});
      }
    }
  }
  return pages.filter(p=>p.lines.length);
}
