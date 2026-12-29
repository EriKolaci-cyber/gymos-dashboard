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

  /** Timeline of the days on which memberships run out: 30 days back to 90 days ahead. */
  horizon(T) {
    const FROM=-30,TO=90,at=d=>(d-FROM)/(TO-FROM)*100,lanes=[];
    const marks=D.members.map(m=>({m,end:gym.coveredUntil(m.id)})).filter(x=>x.end).map(x=>({...x,d:diff(x.end,T)}))
      .filter(x=>x.d>=FROM&&x.d<=TO).sort((a,b)=>a.d-b.d).map((x,i)=> {
        // Put each mark in the first lane that is free at that point, so names do not overlap.
        const p=at(x.d);
        const W=22,flip=p>100-W,left=flip?p-W:p;
        let lane=lanes.findIndex(right=>left>=right);
        if (lane<0)lane=lanes.length;
        lanes[lane]=flip?p+2:p+W;
        const css=x.d<0?'bad':x.d<=7?'warn':'ok',when=x.d<0?'έληξε':'λήγει';
        return `<button class="mark ${css}${flip?' flip':''}" style="--x:${p.toFixed(2)}%;--l:${lane};--i:${i}" onclick="profile('${x.m.id}')" aria-label="${esc(x.m.name)}, ${when} ${fd(x.end)}"><i></i><span>${esc((x.m.name||'').split(' ')[0])}<small>${fd(x.end).slice(0,5)}</small></span></button>`
      });
    const ticks=[-30,0,30,60,90].map(d=>`<span style="--x:${at(d)}%">${d?(d>0?'+':'−')+Math.abs(d)+' ημ.':'Σήμερα'}</span>`).join('');
    return `<section class="horizon" aria-label="Λήξεις συνδρομών" style="--lanes:${Math.max(lanes.length,2)}"><h2>Ορίζοντας λήξεων</h2>
  <div class="field"><div class="now" style="--x:${at(0)}%"></div><div class="sweep"></div>${marks.join('')||'<div class="empty">Καμία λήξη σε αυτό το διάστημα.</div>'}</div><div class="ticks">${ticks}</div></section>`
  }
}
