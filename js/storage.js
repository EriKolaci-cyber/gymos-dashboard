/**
 * Browser-backed data layer with fictional demo data.
 * The app talks to a small database API (collection / onSnapshot / add / doc.update / doc.delete),
 * user permissions and file downloads. LocalRuntime implements that API on top of localStorage
 * (Adapter pattern), so the rest of the app does not know where the data lives.
 */
"use strict";

class DemoDataFactory {
  static #dateOffset = (unit, n) => {
    const d = new Date();
    if (unit === "month") d.setMonth(d.getMonth() + n); else d.setDate(d.getDate() + n);
    return DateUtil.format(d);
  };

  /** Fictional members, plans, subscriptions and payments, relative to today. */
  static create() {
    const plans = [["p1", "Μηνιαία", 1, 40], ["p2", "Τρίμηνη", 3, 100], ["p3", "Εξάμηνη", 6, 180], ["p4", "Ετήσια", 12, 320]]
      .map(([id, name, months, price]) => ({ id, name, months, days: 0, price }));
    // [name, phone, email, joined (months ago), plan id, subscription start (months ago), payment: full | partial | none]
    const people = [
      ["Μαρία Παπαδοπούλου", "2310 000 001", "demo1@example.com", -5, "p4", 0, "full"],
      ["Γιώργος Νικολάου", "2310 000 002", "demo2@example.com", -3, "p1", 0, "full"],
      ["Ελένη Ιωάννου", "2310 000 003", "demo3@example.com", -4, "p2", 0, "partial"],
      ["Δημήτρης Κωνσταντίνου", "2310 000 004", "demo4@example.com", -8, "p3", -5, "full"],
      ["Κατερίνα Αθανασίου", "2310 000 005", "demo5@example.com", -2, "p1", -1, "full"],
      ["Νίκος Γεωργίου", "2310 000 006", "demo6@example.com", -6, "p2", -4, "full"],
      ["Σοφία Δημητρίου", "2310 000 007", "demo7@example.com", -1, "p1", 0, "none"],
      ["Παναγιώτης Μακρής", "2310 000 008", "demo8@example.com", -7, "p3", -8, "full"],
      ["Άννα Βασιλείου", "2310 000 009", "demo9@example.com", -3, "p2", -3, "full"],
      ["Χρήστος Αλεξίου", "2310 000 010", "demo10@example.com", -2, "p1", -2, "full"],
      ["Ιωάννα Σταύρου", "2310 000 011", "demo11@example.com", -9, "p4", -9, "full"],
      ["Κώστας Ραφαήλ", "2310 000 012", "demo12@example.com", 0, null, 0, "none"]
    ];
    const members = [], subs = [], payments = [];
    people.forEach(([name, phone, email, joinedMonths, planId, startMonths, payment], i) => {
      const memberId = "m" + (i + 1), plan = plans.find(p => p.id === planId);
      members.push({ id: memberId, name, phone, email, joined: DemoDataFactory.#dateOffset("month", joinedMonths) });
      if (!plan) return;
      const start = DemoDataFactory.#dateOffset("month", startMonths), subId = "s" + (i + 1);
      subs.push({ id: subId, memberId, planId: plan.id, planName: plan.name, start, end: DateUtil.periodEnd(start, plan.months),
        price: plan.price, renewal: false, cancelled: false, created: start });
      if (payment === "full") payments.push({ id: "pay" + (i + 1), memberId, subId, amount: plan.price, method: ["cash", "card", "bank"][i % 3], date: start });
      if (payment === "partial") payments.push({ id: "pay" + (i + 1), memberId, subId, amount: Math.round(plan.price / 2), method: "cash", date: start });
    });
    return { members, plans, subs, payments };
  }
}

/** Collections stored as one JSON document in localStorage; notifies listeners after every change (Observer). */
class LocalDatabase {
  #data = null;
  #listeners = {};
  #sequence = 0;

  constructor(storageKey) { this.storageKey = storageKey; }

  #load() {
    if (this.#data) return this.#data;
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) { this.#data = JSON.parse(raw); return this.#data; }
    } catch (e) { /* storage unavailable or corrupted: start from demo data */ }
    this.#data = DemoDataFactory.create();
    this.#save();
    return this.#data;
  }
  #save() { try { localStorage.setItem(this.storageKey, JSON.stringify(this.#data)); } catch (e) { /* in-memory only */ } }
  #notify(name) { (this.#listeners[name] || []).forEach(listener => listener(this.#snapshot(name))); }
  #snapshot(name) {
    return { docs: this.#load()[name].map(({ id, ...fields }) => ({ id, data: () => JSON.parse(JSON.stringify(fields)) })) };
  }

  reset() { try { localStorage.removeItem(this.storageKey); } catch (e) { /* ignore */ } }

  collection(name) {
    return {
      onSnapshot: listener => {
        (this.#listeners[name] = this.#listeners[name] || []).push(listener);
        setTimeout(() => listener(this.#snapshot(name)), 0);
        return () => {};
      },
      add: async fields => {
        const id = "n" + Date.now().toString(36) + (this.#sequence++);
        this.#load()[name].push({ id, ...fields });
        this.#save(); this.#notify(name);
        return { id };
      },
      doc: id => ({
        update: async fields => {
          const items = this.#load()[name], i = items.findIndex(x => x.id === id);
          if (i >= 0) items[i] = { ...items[i], ...fields };
          this.#save(); this.#notify(name);
        },
        delete: async () => {
          const all = this.#load();
          all[name] = all[name].filter(x => x.id !== id);
          this.#save(); this.#notify(name);
        }
      })
    };
  }
}

/** Gives the app the services it asks for by name: "db", "user" and "downloads". */
class LocalRuntime {
  constructor(database) { this.database = database; }

  async use(service) {
    switch (service) {
      case "db": return this.database;
      case "user": return { canEdit: () => true };
      case "downloads": return { async save({ filename, data }) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(data);
        link.download = filename;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      } };
      default: return null;
    }
  }
}

class DemoBanner {
  constructor(database) { this.database = database; }

  show() {
    window.addEventListener("DOMContentLoaded", () => {
      const note = document.createElement("div");
      note.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:50;font:12px system-ui,sans-serif;color:#9a9aa2;background:#141416;border:1px solid #2a2a2e;border-radius:10px;padding:8px 12px;max-width:260px";
      note.innerHTML = 'Demo: δοκιμαστικά δεδομένα, αποθηκεύονται μόνο στον browser σου. <a href="#" style="color:#f4f4f5">Επαναφορά</a>';
      note.querySelector("a").onclick = event => { event.preventDefault(); this.database.reset(); location.reload(); };
      document.body.appendChild(note);
    });
  }
}

const demoDatabase = new LocalDatabase("gymos_demo_v1");
window.claude = new LocalRuntime(demoDatabase);
new DemoBanner(demoDatabase).show();
