/** Abstract base class of every page: shared UI helpers and the render() contract. */
"use strict";
class Page {
  constructor() {
    if (new.target === Page) throw new TypeError("Page is abstract and cannot be created directly");
  }

  /** Returns the HTML of the page. Every concrete page must implement it. */
  render() {
    throw new Error(`${this.constructor.name} must implement render()`);
  }

  /** Shows a short message at the bottom of the screen (also usable without a page instance). */
  static toast(message) {
    Page.prototype.toast(message);
  }

  toast(m) {
    const t=$('#toast');
    t.textContent=m;
    // A popover sits above an open dialog, so validation messages are never hidden behind it.
    if (t.matches(':popover-open'))t.hidePopover();
    t.showPopover();
    clearTimeout(Page.toastTimer);
    Page.toastTimer=setTimeout(()=>t.matches(':popover-open')&&t.hidePopover(),3200)
  }

  openDialog(h) {
    $('#dc').innerHTML='<div class="bar" style="justify-content:flex-end;margin:0"><button class="btn s sm" aria-label="Κλείσιμο" onclick="dlg.close()">✕</button></div>'+h;
    dlg.showModal()
  }

  /** Expiry of a subscription in words, next to its date. */
  until(s) {
    const d=diff(s.end,today());
    return s.cancelled?'ακυρώθηκε':d<0?`έληξε πριν ${-d} ημ.`:d===0?'λήγει σήμερα':`σε ${d} ημ.`;
  }

  /** One-tap filter with counts; empty choices are left out. `field` is the entry of F that holds the choice. */
  statusFilter(field,choices) {
    return `<div class="seg" role="group" aria-label="Κατάσταση">${choices.filter(([key,,count])=>count||!key||F[field]===key).map(([key,label,count])=>`<button aria-pressed="${F[field]===key}" onclick="F.${field}='${key}';render();$('.seg [aria-pressed=true]').focus()">${label} <span>${count}</span></button>`).join('')}</div>`;
  }

  table(h,r,cls) {
    return r.length?`<div class="tw"><table class="${cls||''}"><tr>${h.map(x=>x===null?'<th class="act"></th>':`<th>${x}</th>`).join('')}</tr>${r.join('')}</table></div>`:'<div class="empty">Δεν υπάρχουν εγγραφές.</div>';
  }
}
/** Base class for pages that draw charts and KPI cards. */
class ChartPage extends Page {
  bars(v,k,o={}) {
    const mx=Math.max(...v,1),w=600,h=160,bw=w/v.length;
    return `<svg viewBox="0 0 ${w} ${h+22}" class="ch">`+v.map((x,i)=> {
      const bh=x/mx*(h-18);
      return `<rect x="${i*bw+bw*.18}" y="${h-bh}" width="${bw*.64}" height="${bh}" rx="2" class="bar-v" style="--i:${i};fill:${o.c||'var(--ac)'}"/><text x="${i*bw+bw/2}" y="${h-bh-4}" text-anchor="middle" class="v">${o.m?Math.round(x):x}</text><text x="${i*bw+bw/2}" y="${h+16}" text-anchor="middle" class="l">${ml(k[i])}</text>`
    }).join('')+'</svg>'
  }

  donut(a,b) {
    const t=a+b||1,c=2*Math.PI*45,d=a/t*c;
    return `<svg viewBox="0 0 120 120" class="dn"><circle cx="60" cy="60" r="45" fill="none" stroke="#23282a" stroke-width="5"/><circle cx="60" cy="60" r="45" fill="none" stroke="var(--ac)" stroke-linecap="round" stroke-width="5" stroke-dasharray="${d} ${c-d}" transform="rotate(-90 60 60)"/><text x="60" y="65" class="dv">${Math.round(a/t*100)}%</text></svg>`
  }

  kpi(l,v,s,c) {
    return `<div class="card"><div class="k">${l}</div><div class="kv ${c||''}">${v}</div><div class="ks">${s||'&nbsp;'}</div></div>`;
  }
}
/** Base class for pages with forms: reading form data and the plan selector shared by member and subscription forms. */
class FormPage extends Page {
  planOpts(sel,none) {
    return (none?'<option value="">— Χωρίς συνδρομή —</option>':'')+D.plans.map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)} (${eur(p.price)})</option>`).join('');
  }

  subFields(ps,st) {
    return `<div class="fr"><label>Πακέτο<select name="planId" id="pl" onchange="pc()">${this.planOpts(ps,!ps)}</select></label><label>Έναρξη<input type="date" name="start" required value="${st||today()}"></label>
<label>Τιμή (€)<input type="number" min="0" step="0.01" name="price" id="pr" value="${(D.plans.find(p=>p.id===ps)||{}).price||''}"></label><label>Πληρωμή τώρα (€)<input type="number" min="0" step="0.01" name="paid" value="0"></label></div>
<label>Τρόπος πληρωμής<select name="method">${Object.entries(METH).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
  }

  pc() {
    const p=D.plans.find(x=>x.id===$('#pl').value);
    if (p)$('#pr').value=p.price
  }

  fobj(e) {
    e.preventDefault();
    return Object.fromEntries(new FormData(e.target))
  }
}
