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
  paidFor(sub) {
    return Money.round(this.data.payments.filter(p => p.subId === sub.id).reduce((sum, p) => sum + (+p.amount || 0), 0));
  }
  dueFor(sub) { return sub.cancelled ? 0 : Math.max(0, Money.round((+sub.price || 0) - this.paidFor(sub))); }
  /** Returns a message when the amount cannot be recorded against `due`, or null when it is valid. */
  static paymentError(amount, due) {
    if (!Number.isFinite(amount) || amount <= 0) return "Το ποσό πρέπει να είναι μεγαλύτερο από 0";
    if (Money.round(amount) > Money.round(due)) return "Το ποσό ξεπερνά την οφειλή (" + Money.euro(due) + ")";
    return null;
  }
  revenueIn(datePrefix) {
    return this.data.payments.filter(p => (p.date || "").startsWith(datePrefix)).reduce((sum, p) => sum + (+p.amount || 0), 0);
  }

  // ---- per member ----
  subscriptionsOf(memberId) {
    return this.data.subs.filter(s => s.memberId === memberId).sort((a, b) => b.start.localeCompare(a.start));
  }
  #validSubscriptions(memberId) { return this.subscriptionsOf(memberId).filter(s => !s.cancelled); }

  /**
   * The subscription that best describes the member now: the one running today,
   * else the next one to start, else the last one that ended, else a cancelled one.
   * A member who renews early therefore stays active.
   */
  currentSubscription(memberId) {
    const today = DateUtil.today(), valid = this.#validSubscriptions(memberId);
    return valid.find(s => s.start <= today && s.end >= today)
      || valid.filter(s => s.start > today).sort((a, b) => a.start.localeCompare(b.start))[0]
      || valid.sort((a, b) => b.end.localeCompare(a.end))[0]
      || this.subscriptionsOf(memberId)[0] || null;
  }
  /** Last covered day, following renewals that continue without a gap. Null when there is no valid subscription. */
  coveredUntil(memberId) {
    const current = this.currentSubscription(memberId);
    if (!current || current.cancelled) return null;
    let end = current.end;
    this.#validSubscriptions(memberId).sort((a, b) => a.start.localeCompare(b.start)).forEach(s => {
      if (s.start <= DateUtil.addDays(end, 1) && s.end > end) end = s.end;
    });
    return end;
  }
  /** First free day for a renewal: the day after the last subscription, or today. */
  renewalStart(memberId) {
    const today = DateUtil.today();
    const last = this.#validSubscriptions(memberId).reduce((end, s) => s.end > end ? s.end : end, "");
    return last >= today ? DateUtil.addDays(last, 1) : today;
  }
  memberStatus(memberId) {
    const sub = this.currentSubscription(memberId);
    return sub ? SubscriptionStatus.labelOf(sub) : GymLedger.NO_SUBSCRIPTION;
  }
  memberDue(memberId) { return this.subscriptionsOf(memberId).reduce((sum, s) => sum + this.dueFor(s), 0); }
  paymentsOf(memberId) { return this.data.payments.filter(p => p.memberId === memberId); }
}
