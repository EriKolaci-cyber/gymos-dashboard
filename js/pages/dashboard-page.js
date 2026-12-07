"use strict";

/** Dashboard: key numbers, charts and recent activity. */
class DashboardPage extends ChartPage {
  render() {
    const T=today(),ms=D.members,cs=ms.map(m=>({
      m,s:cur(m.id)
    }));
    const act=cs.filter(x=>x.s&&sst(x.s)==='Ενεργή'),exp=cs.filter(x=>x.s&&sst(x.s)==='Έληξε'),dl=x=>diff(x.s.end,T);
    const un=D.subs.filter(s=>dueOf(s)>0),unAmt=un.reduce((a,s)=>a+dueOf(s),0),K=mkeys(6);
    return `<h1>Dashboard</h1><div class="grid">${this.kpi('Συνολικά μέλη',ms.length)}${this.kpi('Ενεργές συνδρομές',act.length,'','ok')}${this.kpi('Ληγμένες συνδρομές',exp.length,'','bad')}
  ${this.kpi('Λήγουν σε 7 ημέρες',act.filter(x=>dl(x)<=7).length,'','org')}${this.kpi('Λήγουν σε 30 ημέρες',act.filter(x=>dl(x)<=30).length,'','warn')}
  ${this.kpi('Νέες εγγραφές μήνα',ms.filter(m=>(m.joined||'').startsWith(T.slice(0,7))).length)}${this.kpi('Έσοδα μήνα',eur(revIn(T.slice(0,7))))}${this.kpi('Ανεξόφλητες συνδρομές',un.length,'Οφειλή: '+eur(unAmt),'bad')}</div>
  <div class="grid g2"><div class="card"><h2>Έσοδα ανά μήνα</h2>${this.bars(K.map(k=>revIn(k)),K,{m:1})}</div>
  <div class="card"><h2>Ενεργά / ανενεργά μέλη</h2>${this.donut(act.length,ms.length-act.length)}<div class="ks" style="text-align:center;margin-top:8px">${act.length} ενεργά · ${ms.length-act.length} ανενεργά</div></div></div>`
  }
}
