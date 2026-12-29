"use strict";

/** Members: list, filters, member forms, profile and deletion. */
class MembersPage extends FormPage {
  render() {
    const q=Html.searchable(F.q);
    let l=D.members.filter(m=>(!q||Html.searchable(m.name).includes(q)||(m.phone||'').includes(q))&&(!F.st||mst(m.id)===F.st)&&(!F.pay||(F.pay==='due'?mdue(m.id)>0:mdue(m.id)===0)));
    l.sort((a,b)=>(a.name||'').localeCompare(b.name||'','el'));
    const rows=l.map(m=> {
      const s=cur(m.id),st=mst(m.id),du=mdue(m.id);
      return `<tr class="cl" tabindex="0" onclick="profile('${m.id}')" onkeydown="if(event.key==='Enter')profile('${m.id}')"><td><b>${esc(m.name)}</b></td><td>${esc(m.phone)}</td><td>${esc(m.email)}</td><td>${fd(m.joined)}</td><td>${s?esc(s.planName):'—'}</td><td>${s?fd(s.start):'—'}</td><td>${s?fd(s.end):'—'}</td><td>${s?(du>0?bd('Οφειλή '+eur(du),'bad'):bd('Εξοφλημένη','ok')):'—'}</td><td>${bd(st,scl(st))}</td></tr>`
    });
    return `<h1>Μέλη</h1><div class="bar"><input aria-label="Αναζήτηση μέλους" placeholder="Αναζήτηση με όνομα ή τηλέφωνο" value="${esc(F.q)}" oninput="F.q=this.value;keep(this)"><select aria-label="Κατάσταση" onchange="F.st=this.value;render()"><option value="">Όλες οι καταστάσεις</option>${['Ενεργή','Έληξε','Μελλοντική','Ακυρωμένη','Χωρίς συνδρομή'].map(x=>`<option ${F.st===x?'selected':''}>${x}</option>`).join('')}</select>
  <select aria-label="Πληρωμές" onchange="F.pay=this.value;render()"><option value="">Όλες οι πληρωμές</option><option value="due" ${F.pay==='due'?'selected':''}>Ανεξόφλητες</option><option value="paid" ${F.pay==='paid'?'selected':''}>Εξοφλημένες</option></select>
  <button class="btn" onclick="memberForm()">+ Νέο μέλος</button><button class="btn s" onclick="exportCsv()">Εξαγωγή CSV</button></div>
  <div class="card">${this.table(['Ονοματεπώνυμο','Τηλέφωνο','Email','Εγγραφή','Συνδρομή','Έναρξη','Λήξη','Πληρωμή','Κατάσταση'],rows)}</div>`
  }

  keep(el) {
    const p=el.selectionStart;
    render();
    const i=$('.bar input');
    i.focus();
    i.setSelectionRange(p,p)
  }

  memberForm(id) {
    const m=D.members.find(x=>x.id===id)||{},n=!id;
    this.openDialog(`<h3>${n?'Νέο μέλος':'Επεξεργασία μέλους'}</h3><form onsubmit="saveMember(event,'${id||''}')"><label>Ονοματεπώνυμο<input name="name" required value="${esc(m.name)}"></label>
  <div class="fr"><label>Τηλέφωνο<input name="phone" value="${esc(m.phone)}"></label><label>Email<input type="email" name="email" value="${esc(m.email)}"></label></div>
  <label>Ημερομηνία εγγραφής<input type="date" name="joined" value="${m.joined||today()}"></label>${n?(D.plans.length?this.subFields():'<p class="mu">Δημιουργήστε πρώτα πακέτα στη σελίδα Συνδρομές για να ορίσετε συνδρομή.</p>'):''}
  <button class="btn" style="margin-top:8px">Αποθήκευση</button></form>`)
  }

  async saveMember(e,id) {
    const f=this.fobj(e),bad=!f.name.trim()?'Συμπληρώστε ονοματεπώνυμο':!id&&pages.subs.subError(f);
    if (bad)return this.toast(bad);
    try {
      const d= {
        name:f.name.trim(),phone:f.phone.trim(),email:f.email.trim(),joined:f.joined
      };
      if (id)await db.collection('members').doc(id).update(d);
      else {
        const r=await db.collection('members').add(d);
        if (f.planId)await addSub(r.id,f,false)
      }
      dlg.close();
      this.toast('Αποθηκεύτηκε')
    } catch (x) {
      this.toast('Σφάλμα: '+(x.message||x))
    }
  }

  profile(id) {
    const m=D.members.find(x=>x.id===id);
    if (!m)return;
    const st=mst(id),du=mdue(id);
    this.openDialog(`<h3>${esc(m.name)} ${bd(st,scl(st))}</h3><div class="mu" style="margin-bottom:12px">${esc(m.phone)} · ${esc(m.email)||'—'}<br>Εγγραφή: ${fd(m.joined)}${du>0?` · <span class="bad">Οφειλή ${eur(du)}</span>`:''}</div>
  <div class="bar"><button class="btn sm" onclick="renewForm('${id}')">Ανανέωση</button><button class="btn s sm" onclick="memberForm('${id}')">Επεξεργασία</button>${admin?`<button class="btn d sm" onclick="delMember('${id}')">Διαγραφή</button>`:''}</div>
  <h2>Ιστορικό συνδρομών</h2>${this.table(['Πακέτο','Τύπος','Έναρξη','Λήξη','Τιμή','Εισπράχθηκε','Κατάσταση',''],msubs(id).map(s=>`<tr><td>${esc(s.planName)}</td><td>${s.renewal?'Ανανέωση':'Εγγραφή'}</td><td>${fd(s.start)}</td><td>${fd(s.end)}</td><td>${eur(s.price)}</td><td>${eur(paidOf(s))}</td><td>${bd(sst(s),scl(sst(s)))}</td><td>${dueOf(s)>0?`<button class="btn sm" onclick="payForm('${s.id}')">Είσπραξη</button>`:''}${admin&&!s.cancelled?` <button class="btn d sm" onclick="cancelSub('${s.id}')">Ακύρωση</button>`:''}</td></tr>`))}
  <h2 style="margin-top:16px">Πληρωμές</h2>${this.table(['Ημερομηνία','Ποσό','Τρόπος'],pays(id).sort((a,b)=>b.date.localeCompare(a.date)).map(p=>`<tr><td>${fd(p.date)}</td><td>${eur(p.amount)}</td><td>${METH[p.method]||''}</td></tr>`))}`)
  }

  async delMember(id) {
    if (!confirm('Διαγραφή μέλους και όλου του ιστορικού του;'))return;
    try {
      for (const s of msubs(id))await db.collection('subs').doc(s.id).delete();
      for (const p of pays(id))await db.collection('payments').doc(p.id).delete();
      await db.collection('members').doc(id).delete();
      dlg.close();
      this.toast('Το μέλος διαγράφηκε')
    } catch (x) {
      this.toast('Σφάλμα: '+x.message)
    }
  }
}
