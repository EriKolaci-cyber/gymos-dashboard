"use strict";

/** Reports: monthly statistics and CSV export. */
class ReportsPage extends ChartPage {
  render() {
    const K=mkeys(12),inM=(d,k)=>(d||'').startsWith(k);
    const evo=K.map(k=> {
      const e=eom(k);
      return new Set(D.subs.filter(s=>!s.cancelled&&s.start<=e&&s.end>=e).map(s=>s.memberId)).size
    });
    const nw=K.map(k=>D.members.filter(m=>inM(m.joined,k)).length),rn=K.map(k=>D.subs.filter(s=>s.renewal&&inM(s.start,k)).length),cn=K.map(k=>D.subs.filter(s=>s.cancelled&&inM(s.cancelDate,k)).length),rv=K.map(k=>revIn(k));
    const act=D.members.filter(m=>mst(m.id)==='Ενεργή').length,c=(t,h)=>`<div class="card"><h2>${t}</h2>${h}</div>`;
    return `<h1>Αναφορές και στατιστικά</h1><div class="grid g2">${c('Εξέλιξη ενεργών συνδρομητών ανά μήνα',this.bars(evo,K))}${c('Έσοδα ανά μήνα (€)',this.bars(rv,K,{m:1,c:'#a1a1aa'}))}${c('Νέες εγγραφές',this.bars(nw,K))}${c('Ανανεώσεις',this.bars(rn,K,{c:'#a1a1aa'}))}${c('Ακυρώσεις',this.bars(cn,K,{c:'#f87171'}))}${c('Ενεργά / ανενεργά μέλη',this.donut(act,D.members.length-act)+`<div class="ks" style="text-align:center;margin-top:8px">${act} ενεργά · ${D.members.length-act} ανενεργά</div>`)}</div>`
  }

  async exportCsv() {
    const dl=await window.claude?.use('downloads');
    if (!dl)return this.toast('Η εξαγωγή δεν είναι διαθέσιμη');
    const c=v=>'"'+String(v??'').replace(/"/g,'""')+'"',h=['Ονοματεπώνυμο','Τηλέφωνο','Email','Εγγραφή','Συνδρομή','Έναρξη','Λήξη','Οφειλή','Κατάσταση'];
    const r=D.members.map(m=> {
      const s=cur(m.id);
      return [m.name,m.phone,m.email,fd(m.joined),s?s.planName:'',s?fd(s.start):'',s?fd(s.end):'',mdue(m.id),mst(m.id)].map(c).join(';')
    });
    try {
      await dl.save({
        filename:'meli-gymnastiriou.csv',data:new Blob(['\ufeff'+[h.map(c).join(';'),...r].join('\r\n')], {
          type:'text/csv;charset=utf-8'
        })
      })
    } catch (x) {
      if (x.code!=='declined')toast('Σφάλμα εξαγωγής')
    }
  }
}
