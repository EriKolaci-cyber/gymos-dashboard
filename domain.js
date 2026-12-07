/** Domain model: members, plans, subscriptions and payments, plus the rules derived from them. No DOM access. */
"use strict";

/** Chain of rules: the first rule whose test passes decides the subscription status. */
class SubscriptionStatus {
  static RULES = [
    { label: "Ακυρωμένη", css: "", test: (s) => s.cancelled },
    { label: "Έληξε", css: "bad", test: (s, today) => s.end < today },
    { label: "Μελλοντική", css: "warn", test: (s, today) => s.start > today },
    { label: "Ενεργή", css: "ok", test: () => true }
  ];

  static labelOf(subscription) {
    const today = DateUtil.today();
    return SubscriptionStatus.RULES.find(rule => rule.test(subscription, today)).label;
  }

  static cssFor(label) {
    const rule = SubscriptionStatus.RULES.find(r => r.label === label);
    return rule ? rule.css : "";
  }
}

class GymLedger {
  static NO_SUBSCRIPTION = "Χωρίς συνδρομή";

  /** The four collections, filled by the database snapshots. */
  data = { members: [], plans: [], subs: [], payments: [] };

  // ---- money ----
  paidFor(sub) { return this.data.payments.filter(p => p.subId === sub.id).reduce((sum, p) => sum + (+p.amount || 0), 0); }
  dueFor(sub) { return sub.cancelled ? 0 : Math.max(0, (+sub.price || 0) - this.paidFor(sub)); }
  revenueIn(datePrefix) {
    return this.data.payments.filter(p => (p.date || "").startsWith(datePrefix)).reduce((sum, p) => sum + (+p.amount || 0), 0);
  }

  // ---- per member ----
  subscriptionsOf(memberId) {
    return this.data.subs.filter(s => s.memberId === memberId).sort((a, b) => b.start.localeCompare(a.start));
  }
  /** The subscription that best describes the member now: latest non-cancelled one, else the latest. */
  currentSubscription(memberId) {
    const all = this.subscriptionsOf(memberId);
    return all.filter(s => !s.cancelled).sort((a, b) => b.end.localeCompare(a.end))[0] || all[0] || null;
  }
  memberStatus(memberId) {
    const sub = this.currentSubscription(memberId);
    return sub ? SubscriptionStatus.labelOf(sub) : GymLedger.NO_SUBSCRIPTION;
  }
  memberDue(memberId) { return this.subscriptionsOf(memberId).reduce((sum, s) => sum + this.dueFor(s), 0); }
  paymentsOf(memberId) { return this.data.payments.filter(p => p.memberId === memberId); }
}
