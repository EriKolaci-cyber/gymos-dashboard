"use strict";

/** Finance: revenue, payment methods and outstanding amounts. */
class FinancePage extends ChartPage {
  render() {
    const T=today(),by={};
    D.payments.filter(p=>p.date.startsWith(T.slice(0,7))).forEach(p=>by[p.method]=(by[p.method]||0)+(+p.amount||0));
    const un=D.subs.filter(s=>dueOf(s)>0);
    const pr=[...D.payments].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100).map(p=> {
      const m=D.members.find(x=>x.id===p.memberId)|| {
        name:'(διαγραμμένο)'
      };
      return `<tr><td><b>${esc(m.name)}</b><small>${fd(p.date)}</small></td><td>${eur(p.amount)}<small>${METH[p.method]||''}</small></td></tr>`
    });
    return `<h1>Οικονομικά</h1><div class="grid">${this.kpi('Έσοδα σήμερα',eur(revIn(T)))}${this.kpi('Έσοδα μήνα',eur(revIn(T.slice(0,7))))}${this.kpi('Έσοδα έτους',eur(revIn(T.slice(0,4))))}${this.kpi('Εκκρεμή ποσά',eur(un.reduce((a,s)=>a+dueOf(s),0)),un.length+' συνδρομές','bad')}</div>
  <div class="grid g2"><div class="card"><h2>Τρόποι πληρωμής (μήνας)</h2>${Object.entries(METH).map(([k,v])=>`<div class="item"><span>${v}</span><b>${eur(by[k]||0)}</b></div>`).join('')}</div>
  <div class="card"><h2>Εκκρεμότητες</h2>${un.map(s=>{const m=D.members.find(x=>x.id===s.memberId)||{name:'—'};return `<div class="item"><div>${esc(m.name)}<div class="ks">${esc(s.planName)}</div></div><div><span class="bad">${eur(dueOf(s))}</span> <button class="btn sm" onclick="payForm('${s.id}')">Είσπραξη</button></div></div>`}).join('')||'<div class="ks">Καμία εκκρεμότητα</div>'}</div></div>
  <div class="card"><h2>Ιστορικό πληρωμών</h2>${this.table(['Μέλος','Ποσό'],pr,'fit')}</div>`
  }
}
