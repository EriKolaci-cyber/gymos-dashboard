"use strict";

/** Dashboard: what needs attention, the expiry timeline, key numbers and charts. */
class DashboardPage extends ChartPage {
  render() {
    const T=today(),ms=D.members,cs=ms.map(m=>({
      m,s:cur(m.id)
    }));
    const act=cs.filter(x=>x.s&&sst(x.s)==='Ενεργή'),exp=cs.filter(x=>x.s&&sst(x.s)==='Έληξε'),dl=x=>diff(gym.coveredUntil(x.m.id),T);
    const un=D.subs.filter(s=>dueOf(s)>0),unAmt=un.reduce((a,s)=>a+dueOf(s),0),K=mkeys(6);
    const soon=act.filter(x=>dl(x)<=7).length;
    return `<header class="lead"><h1>${act.length} ενεργά μέλη.<br><span>${soon?(soon===1?'1 λήγει':soon+' λήγουν')+' αυτή την εβδομάδα.':'Καμία λήξη αυτή την εβδομάδα.'}</span></h1></header>
  ${this.horizon(T)}<div class="grid kpis">${this.kpi('Συνολικά μέλη',ms.length)}${this.kpi('Ενεργές συνδρομές',act.length,'','ok')}${this.kpi('Ληγμένες συνδρομές',exp.length,'','bad')}
  ${this.kpi('Λήγουν σε 7 ημέρες',soon,'','org')}${this.kpi('Λήγουν σε 30 ημέρες',act.filter(x=>dl(x)<=30).length,'','warn')}
  ${this.kpi('Νέες εγγραφές μήνα',ms.filter(m=>(m.joined||'').startsWith(T.slice(0,7))).length)}${this.kpi('Έσοδα μήνα',eur(revIn(T.slice(0,7))))}${this.kpi('Ανεξόφλητες συνδρομές',un.length,'Οφειλή: '+eur(unAmt),'bad')}</div>
  <div class="grid g2"><div class="card"><h2>Έσοδα ανά μήνα</h2>${this.bars(K.map(k=>revIn(k)),K,{m:1})}</div>
  <div class="card"><h2>Ενεργά / ανενεργά μέλη</h2>${this.donut(act.length,ms.length-act.length)}<div class="ks" style="text-align:center;margin-top:8px">${act.length} ενεργά · ${ms.length-act.length} ανενεργά</div></div></div>`
  }

  /**
   * Heights for the names on the horizon. Every name reaches to the right of its stem, so a mark stands higher than
   * all the marks its name passes over; stems then never cross a name. When a period is too busy, the marks closest
   * to today keep their names and the others stay as lights on the line (level 0).
   */
  static levels(marks,width,max) {
    const stack=list=> {
      const level=new Map();
      [...list].sort((a,b)=>b.x-a.x).forEach((a,i,all)=>
        level.set(a,1+Math.max(0,...all.slice(0,i).filter(b=>b.x-a.x<width).map(b=>level.get(b)))));
      return level;
    };
    let named=[],level=new Map();
    [...marks].sort((a,b)=>Math.abs(a.d)-Math.abs(b.d)).forEach(mark=> {
      const next=stack([...named,mark]);
      if (Math.max(...next.values())<=max) {
        named.push(mark);
        level=next;
      }
    });
    return level;
  }

  /** The horizon: memberships that run out from 30 days back to 90 days ahead, with today at the top of the curve. */
  horizon(T) {
    const FROM=-30,TO=90,at=d=>(d-FROM)/(TO-FROM)*100,fall=x=>((x-at(0))/(100-at(0)))**2;
    const marks=D.members.map(m=>({m,end:gym.coveredUntil(m.id)})).filter(x=>x.end).map(x=>({...x,d:diff(x.end,T)}))
      .filter(x=>x.d>=FROM&&x.d<=TO).map(x=>({...x,x:at(x.d)})).sort((a,b)=>a.d-b.d);
    const wide=DashboardPage.levels(marks,13,6),narrow=DashboardPage.levels(marks,29,6),top=l=>Math.max(2,...l.values());
    const days=d=>d===0?'σήμερα':d<0?`πριν ${-d} ημ.`:`σε ${d} ημ.`;
    const lights=marks.map((x,i)=> {
      const w=wide.get(x)||0,n=narrow.get(x)||0,css=x.d<0?'bad':x.d<=7?'warn':'ok',label=`${x.m.name}, ${x.d<0?'έληξε':'λήγει'} ${fd(x.end)}`;
      return `<button class="mark ${css}${w?'':' w0'}${n?'':' n0'}" style="--x:${x.x.toFixed(2)}%;--f:${fall(x.x).toFixed(3)};--w:${w};--n:${n};--i:${i}" onclick="profile('${x.m.id}')" aria-label="${esc(label)}" title="${esc(label)}"><i></i><span>${esc((x.m.name||'').split(' ')[0])}<small><em>${fd(x.end).slice(0,5)} · </em>${days(x.d)}</small></span></button>`
    }).join('');
    const ticks=[-30,0,30,60,90].map(d=>`<span class="${d?'':'today'}" style="--x:${at(d)}%;--f:${fall(at(d)).toFixed(3)}">${d?(d>0?'+':'−')+Math.abs(d)+' ημ.':'Σήμερα'}</span>`).join('');
    // The curve runs past both ends of the scale, to the edges of the panel.
    const curve=Array.from({length:77},(_,i)=>-12+i*2).map(x=>`${x} ${(fall(x)*100).toFixed(2)}`).join('L');
    const line=(c,box)=>`<svg class="${c}" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true"><path d="M${curve}"/></svg>`;
    return `<section class="horizon" aria-label="Λήξεις συνδρομών" style="--wide:${top(wide)};--narrow:${top(narrow)}">
  <div class="hh"><h2>Ορίζοντας λήξεων</h2><div class="key"><span class="bad">Έληξε</span><span class="warn">Έως 7 ημέρες</span><span class="ok">Αργότερα</span></div></div>
  <div class="field"><div class="scale" style="--x:${at(0)}%"><div class="dawn"></div>
  <svg class="earth" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="earth" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="165"><stop offset="0" stop-color="#7fc4b8" stop-opacity=".13"/><stop offset="1" stop-color="#7fc4b8" stop-opacity="0"/></linearGradient></defs><path fill="url(#earth)" d="M${curve}L140 260L-12 260Z"/></svg>
  ${line('rim','0 0 100 100')}${line('rim glint','-12 -10 152 260')}${lights}${ticks}</div>${marks.length?'':'<div class="empty">Καμία λήξη σε αυτό το διάστημα.</div>'}</div></section>`
  }
}
