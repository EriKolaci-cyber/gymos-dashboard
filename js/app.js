/**
 * GymOS - Gym Management Dashboard
 *
 * Application shell and pages. The building blocks are in separate files:
 *   utils.js     DateUtil, Money, Html          (helpers)
 *   domain.js    GymLedger, SubscriptionStatus  (business rules, no DOM)
 *   storage.js   LocalDatabase, LocalRuntime    (data layer with demo data)
 *   pages/       Page (abstract), ChartPage, FormPage and one class per page
 *   app.js       GymApp (shell), page registry
 */

/* Short aliases: the page code below uses these names, the logic lives in the classes (utils.js, domain.js). */
const $ = s => document.querySelector(s);
const { esc, badge: bd } = Html;
const { pad, format: ld, parse: pd, today, addDays: addD, periodEnd: addM, diffDays: diff, display: fd,
        lastMonthKeys: mkeys, endOfMonth: eom, monthLabel: ml } = DateUtil;
const { euro: eur } = Money;
const MN = DateUtil.MONTHS_SHORT;
const NAV=[['dash','Επισκόπηση'],['members','Μέλη'],['subs','Συνδρομές'],['exp','Λήξεις'],['fin','Οικονομικά'],['rep','Αναφορές']];
const gym = new GymLedger(), D = gym.data, got = {};
let db, admin = false, page = 'dash', F = { q: '', st: '', pay: '', subs: '' };
const METH={cash:'Μετρητά',card:'Κάρτα',bank:'Τραπεζική μεταφορά'};
/* ---- derived values (rules live in GymLedger / SubscriptionStatus) ---- */
const paidOf = s => gym.paidFor(s), dueOf = s => gym.dueFor(s);
const sst = s => SubscriptionStatus.labelOf(s), scl = label => SubscriptionStatus.cssFor(label);
const msubs = id => gym.subscriptionsOf(id), cur = id => gym.currentSubscription(id);
const mst = id => gym.memberStatus(id), mdue = id => gym.memberDue(id), pays = id => gym.paymentsOf(id);
/* ---- application shell (navigation and rendering) ---- */
class GymApp {
  /** @param {Object<string, Page>} pages  the page instances, by name */
  constructor(pages) { this.pages = pages; this.entering = true; }

  async init() {
    this.buildNav();
    const runtime = window.claude;
    db = runtime && await runtime.use('db');
    const user = runtime && await runtime.use('user');
    if (!db) { $('#main').innerHTML = '<div class="empty">Δεν βρέθηκε βάση δεδομένων.</div>'; return; }
    admin = user ? user.canEdit() : false;
    this.buildNav();
    const timeout = setTimeout(() => { if (Object.keys(got).length < 4) $('#main').innerHTML = '<div class="empty">Δεν ήταν δυνατή η φόρτωση των δεδομένων.</div>'; }, 10000);
    Object.keys(D).forEach(name => db.collection(name).onSnapshot(snapshot => {
      D[name] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      got[name] = 1;
      if (Object.keys(got).length === 4) { clearTimeout(timeout); this.render(); }
    }, error => Page.toast('Σφάλμα βάσης: ' + error.message)));
  }

  buildNav() {
    $('#nav').innerHTML = '<div class="logo">GYM<span>OS</span></div>' +
      NAV.map(([key, label]) => `<button class="${page === key ? 'on' : ''}" ${page === key ? 'aria-current="page"' : ''} onclick="go('${key}')">${label}</button>`).join('') +
      `<div class="role">Ρόλος: ${admin ? 'Διαχειριστής' : 'Υπάλληλος'}</div>`;
  }

  go(target) { page = target; this.entering = true; this.render(); scrollTo(0, 0); }

  render() {
    if (Object.keys(got).length < 4) return;
    this.buildNav();
    const main = $('#main');
    main.innerHTML = this.pages[page].render();
    // Entrance motion plays when a page opens, not on every data change.
    main.classList.remove('enter');
    if (this.entering) { void main.offsetWidth; main.classList.add('enter'); this.entering = false; }
  }
}
/* ---- page registry (one instance per page; GymApp picks one by name) ---- */
const pages = {
  dash: new DashboardPage(), members: new MembersPage(), subs: new SubscriptionsPage(),
  exp: new ExpiriesPage(), fin: new FinancePage(), rep: new ReportsPage()
};

/* Inline onclick/onsubmit handlers in the generated HTML call these global names. */
const exportCsv = (...args) => pages.rep.exportCsv(...args);
const keep = (...args) => pages.members.keep(...args);
const memberForm = (...args) => pages.members.memberForm(...args);
const saveMember = (...args) => pages.members.saveMember(...args);
const profile = (...args) => pages.members.profile(...args);
const delMember = (...args) => pages.members.delMember(...args);
const addSub = (...args) => pages.subs.addSub(...args);
const renewForm = (...args) => pages.subs.renewForm(...args);
const saveRenew = (...args) => pages.subs.saveRenew(...args);
const payForm = (...args) => pages.subs.payForm(...args);
const savePay = (...args) => pages.subs.savePay(...args);
const cancelSub = (...args) => pages.subs.cancelSub(...args);
const planForm = (...args) => pages.subs.planForm(...args);
const savePlan = (...args) => pages.subs.savePlan(...args);
const delPlan = (...args) => pages.subs.delPlan(...args);
const seedPlans = (...args) => pages.subs.seedPlans(...args);
const pc = (...args) => pages.members.pc(...args);

const app = new GymApp(pages);
const buildNav = () => app.buildNav(), go = p => app.go(p), render = () => app.render();
/* ---- charts ---- */
const revIn = prefix => gym.revenueIn(prefix);
/* ---- dashboard ---- */
/* ---- members ---- */
/* ---- subscriptions & plans ---- */
/* ---- expirations ---- */
/* ---- finance ---- */
/* ---- reports ---- */
app.init();
