"use strict";

/** Expiries: members whose subscription ends soon or has ended. */
class ExpiriesPage extends Page {
  render() {
    const T=today(),g= {
      t:[],a:[],b:[],x:[]
    };
    D.members.forEach(m=> {
      const s=cur(m.id);
      if (!s||s.cancelled)return;
      const end=gym.coveredUntil(m.id),d=diff(end,T);
      const o= {
        m,s,d,end
      };
      if (d<0)g.x.push(o);
      else if (d===0)g.t.push(o);
      else if (d<=3)g.a.push(o);
      else if (d<=7)g.b.push(o)
    });
    const sec=(t,c,l,lab)=>`<div class="card ex ${c}" style="margin-bottom:12px"><h2>${t} (${l.length})</h2>${l.sort((a,b)=>b.d-a.d).map(o=>`<div class="item"><div><b>${esc(o.m.name)}</b><div class="ks">${esc(o.m.phone)} · ${esc(o.s.planName)} · λήξη ${fd(o.end)} · ${lab(o.d)}</div></div><div><button class="btn sm" onclick="renewForm('${o.m.id}')">Ανανέωση</button></div></div>`).join('')||'<div class="ks">Κανένας</div>'}</div>`;
    return `<h1>Ειδοποιήσεις λήξης</h1>${sec('Λήγουν σήμερα','r',g.t,()=>'σήμερα')}${sec('Λήγουν σε 1–3 ημέρες','o',g.a,d=>'σε '+d+' ημ.')}${sec('Λήγουν σε 4–7 ημέρες','y',g.b,d=>'σε '+d+' ημ.')}${sec('Έχουν ήδη λήξει','g',g.x,d=>'πριν '+(-d)+' ημ.')}`
  }
}
