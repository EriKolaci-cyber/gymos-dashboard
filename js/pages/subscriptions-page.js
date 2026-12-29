"use strict";

/** Subscriptions and plans: renewals, payments, cancellations and plan management. */
class SubscriptionsPage extends FormPage {
  render() {
    const length=p=>p.months?(p.months===1?'1 μήνας':p.months+' μήνες'):(p.days===1?'1 ημέρα':p.days+' ημέρες');
    const plan=p=>`<b>${esc(p.name)}</b><span>${eur(p.price)}</span><small>${length(p)}</small>`;
    const plans=D.plans.map(p=>admin?`<button class="plan" aria-label="Επεξεργασία πακέτου ${esc(p.name)}" onclick="planForm('${p.id}')">${plan(p)}</button>`:`<div class="plan">${plan(p)}</div>`).join('');
    // By default one line per member; earlier periods are one tap away and in each member's profile.
    const all=F.subs==='all',latest=D.subs.filter(s=>(cur(s.memberId)||{}).id===s.id),inStatus=st=>latest.filter(s=>!st||sst(s)===st);
    const rows=(all?[...D.subs]:inStatus(F.subs)).sort((a,b)=>all?b.start.localeCompare(a.start):a.end.localeCompare(b.end)).slice(0,150).map(s=> {
      const m=D.members.find(x=>x.id===s.memberId),name=m?m.name:'(διαγραμμένο)',due=dueOf(s),renew=m&&!all&&diff(gym.coveredUntil(m.id)||s.end,today())<=30;
      return `<tr${m?` class="cl" tabindex="0" onclick="profile('${m.id}')" onkeydown="if(event.key==='Enter'&&event.target===this)profile('${m.id}')"`:''}><td><b>${esc(name)}</b><small>${esc(s.planName)} · ${eur(s.price)}</small></td><td>${fd(s.end)}<small>${this.until(s)}</small></td><td>${bd(sst(s),scl(sst(s)))}${due>0?`<small class="bad">Οφειλή ${eur(due)}</small>`:''}</td><td class="act">${renew?`<button class="btn sm" onclick="event.stopPropagation();renewForm('${m.id}')">Ανανέωση</button>`:''}</td></tr>`
    });
    const views=[['','Όλες'],['Ενεργή','Ενεργές'],['Έληξε','Έληξαν'],['Μελλοντική','Μελλοντικές'],['Ακυρωμένη','Ακυρωμένες']].map(([key,label])=>[key,label,inStatus(key).length]);
    return `<h1>Συνδρομές</h1><section class="plans" aria-label="Πακέτα συνδρομών">${plans}${admin?`<button class="plan add" onclick="planForm()">+ Νέο πακέτο</button>${D.plans.length?'':'<button class="plan add" onclick="seedPlans()">Δημιουργία βασικών πακέτων</button>'}`:''}</section>
  <div class="card">${this.statusFilter('subs',[...views,['all','Ιστορικό',D.subs.length]])}${this.table(['Μέλος','Λήξη','Κατάσταση',null],rows,'fit')}</div>`
  }

  /** Checks the subscription fields of a form; returns a message or null. */
  subError(f) {
    if (!f.planId)return null;
    if (!f.start)return 'Επιλέξτε ημερομηνία έναρξης';
    if (!(+f.price>=0))return 'Η τιμή δεν είναι έγκυρη';
    return +f.paid===0?null:GymLedger.paymentError(+f.paid,+f.price);
  }

  async addSub(mid,f,ren) {
    const p=D.plans.find(x=>x.id===f.planId);
    if (!p)return;
    const end=p.months?addM(f.start,+p.months):addD(f.start,+p.days-1);
    const r=await db.collection('subs').add({
      memberId:mid,planId:p.id,planName:p.name,start:f.start,end,price:+f.price||0,renewal:!!ren,cancelled:false,created:today()
    });
    if (+f.paid>0)await db.collection('payments').add({
      memberId:mid,subId:r.id,amount:+f.paid,method:f.method,date:today()
    })
  }

  renewForm(mid) {
    const m=D.members.find(x=>x.id===mid),s=cur(mid),st=gym.renewalStart(mid);
    if (!D.plans.length)return this.toast('Δεν υπάρχουν πακέτα');
    this.openDialog(`<h3>Ανανέωση: ${esc(m.name)}</h3><form onsubmit="saveRenew(event,'${mid}')">${this.subFields(s&&s.planId,st)}<button class="btn">Ανανέωση συνδρομής</button></form>`)
  }

  async saveRenew(e,mid) {
    const f=this.fobj(e),bad=f.planId?this.subError(f):'Επιλέξτε πακέτο';
    if (bad)return this.toast(bad);
    try {
      await this.addSub(mid,f,true);
      dlg.close();
      this.toast('Η συνδρομή ανανεώθηκε')
    } catch (x) {
      this.toast('Σφάλμα: '+x.message)
    }
  }

  payForm(sid) {
    const s=D.subs.find(x=>x.id===sid);
    this.openDialog(`<h3>Είσπραξη – ${esc(s.planName)}</h3><form onsubmit="savePay(event,'${sid}')"><label>Ποσό (€)<input type="number" step="0.01" name="amount" min="0.01" max="${dueOf(s)}" value="${dueOf(s)}" required></label>
  <label>Τρόπος πληρωμής<select name="method">${Object.entries(METH).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><button class="btn">Καταχώρηση</button></form>`)
  }

  async savePay(e,sid) {
    const f=this.fobj(e),s=D.subs.find(x=>x.id===sid),bad=GymLedger.paymentError(+f.amount,dueOf(s));
    if (bad)return this.toast(bad);
    try {
      await db.collection('payments').add({
        memberId:s.memberId,subId:sid,amount:+f.amount,method:f.method,date:today()
      });
      dlg.close();
      this.toast('Η πληρωμή καταχωρήθηκε')
    } catch (x) {
      this.toast('Σφάλμα: '+x.message)
    }
  }

  async cancelSub(sid) {
    if (!confirm('Ακύρωση συνδρομής;'))return;
    await db.collection('subs').doc(sid).update({
      cancelled:true,cancelDate:today()
    });
    dlg.close();
    this.toast('Η συνδρομή ακυρώθηκε')
  }

  planForm(id) {
    const p=D.plans.find(x=>x.id===id)||{};
    this.openDialog(`<h3>${id?'Επεξεργασία πακέτου':'Νέο πακέτο'}</h3><form onsubmit="savePlan(event,'${id||''}')"><label>Όνομα<input name="name" required value="${esc(p.name)}" placeholder="π.χ. Μηνιαία"></label>
  <div class="fr"><label>Διάρκεια<input type="number" min="1" name="dur" required value="${p.months||p.days||''}"></label><label>Μονάδα<select name="unit"><option value="m" ${p.days?'':'selected'}>Μήνες</option><option value="d" ${p.days?'selected':''}>Ημέρες (custom)</option></select></label></div>
  <label>Τιμή (€)<input type="number" step="0.01" name="price" min="0" required value="${p.price??''}"></label><div class="bar" style="margin:0"><button class="btn">Αποθήκευση</button>${id?`<button type="button" class="btn d" onclick="delPlan('${id}')">Διαγραφή πακέτου</button>`:''}</div></form>`)
  }

  async savePlan(e,id) {
    const f=this.fobj(e),d= {
      name:f.name.trim(),price:+f.price,months:f.unit==='m'?+f.dur:0,days:f.unit==='d'?+f.dur:0
    };
    try {
      id?await db.collection('plans').doc(id).update(d):await db.collection('plans').add(d);
      dlg.close();
      this.toast('Το πακέτο αποθηκεύτηκε')
    } catch (x) {
      this.toast('Σφάλμα: '+x.message)
    }
  }

  async delPlan(id) {
    if (!confirm('Διαγραφή πακέτου; Οι υπάρχουσες συνδρομές διατηρούνται.'))return;
    await db.collection('plans').doc(id).delete();
    dlg.close();
    this.toast('Το πακέτο διαγράφηκε')
  }

  async seedPlans() {
    for (const [n,m,p] of [['Μηνιαία',1,40],['Τρίμηνη',3,100],['Εξάμηνη',6,180],['Ετήσια',12,320]])await db.collection('plans').add({
      name:n,months:m,days:0,price:p
    });
    this.toast('Δημιουργήθηκαν. Πατήστε ένα πακέτο για να αλλάξετε την τιμή του')
  }
}
