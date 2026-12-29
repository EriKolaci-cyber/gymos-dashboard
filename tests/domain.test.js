"use strict";
DateUtil.today = () => "2026-04-15"; // fixed date, so results never depend on the day the tests run

const ledger = (subs = [], payments = []) => {
  const gym = new GymLedger();
  gym.data.subs = subs.map((s, i) => ({ id: "s" + (i + 1), memberId: "m1", price: 40, cancelled: false, ...s }));
  gym.data.payments = payments;
  return gym;
};
const APRIL = { start: "2026-04-01", end: "2026-04-30" }, MAY = { start: "2026-05-01", end: "2026-05-31" };

test("a one-month period ends the day before the same date", () => equal(DateUtil.periodEnd("2026-01-15", 1), "2026-02-14"));
test("a period can cross a leap day", () => equal(DateUtil.periodEnd("2028-02-01", 1), "2028-02-29"));
test("a period starting on the 31st stays inside the next month", () => equal(DateUtil.periodEnd("2026-01-31", 1), "2026-02-27"));

test("status: active, expired, upcoming, cancelled", () => equal(
  [APRIL, { start: "2026-03-01", end: "2026-04-14" }, MAY, { ...APRIL, cancelled: true }].map(s => SubscriptionStatus.labelOf(s)),
  ["Ενεργή", "Έληξε", "Μελλοντική", "Ακυρωμένη"]));
test("a subscription is still active on its last day", () =>
  equal(SubscriptionStatus.labelOf({ start: "2026-03-16", end: "2026-04-15" }), "Ενεργή"));

test("a member without subscriptions", () => equal(ledger().memberStatus("m1"), GymLedger.NO_SUBSCRIPTION));
test("a member who renews early stays active", () => equal(ledger([APRIL, MAY]).memberStatus("m1"), "Ενεργή"));
test("coverage follows a renewal without a gap", () => equal(ledger([APRIL, MAY]).coveredUntil("m1"), "2026-05-31"));
test("coverage stops at a gap", () =>
  equal(ledger([APRIL, { start: "2026-06-01", end: "2026-06-30" }]).coveredUntil("m1"), "2026-04-30"));
test("a cancelled renewal does not extend coverage", () =>
  equal(ledger([APRIL, { ...MAY, cancelled: true }]).coveredUntil("m1"), "2026-04-30"));
test("a renewal starts after the last subscription", () => equal(ledger([APRIL, MAY]).renewalStart("m1"), "2026-06-01"));
test("a renewal after expiry starts today", () =>
  equal(ledger([{ start: "2026-01-01", end: "2026-01-31" }]).renewalStart("m1"), "2026-04-15"));

test("partial payments reduce the balance", () =>
  equal(ledger([APRIL], [{ subId: "s1", memberId: "m1", amount: 15, date: "2026-04-01" }]).memberDue("m1"), 25));
test("decimal payments add up exactly", () =>
  equal(ledger([{ ...APRIL, price: 0.3 }], [0.1, 0.2].map(amount => ({ subId: "s1", amount }))).memberDue("m1"), 0));
test("a cancelled subscription has no balance", () => equal(ledger([{ ...APRIL, cancelled: true }]).memberDue("m1"), 0));
test("zero, negative, invalid and excessive payments are rejected", () =>
  equal([0, -5, NaN, 40.01].map(a => GymLedger.paymentError(a, 40) !== null), [true, true, true, true]));
test("a payment up to the full balance is accepted", () => equal(GymLedger.paymentError(40, 40), null));
test("revenue is grouped by date prefix", () => equal(
  ledger([], [{ amount: 10, date: "2026-04-01" }, { amount: 5, date: "2026-03-31" }]).revenueIn("2026-04"), 10));

test("search ignores accents and case", () => equal(Html.searchable("Παπαδοπούλου").includes(Html.searchable("ΠΟΥΛΟΥ")), true));
test("HTML special characters are escaped", () => equal(Html.esc(`<b a="1" c='2'>&`), "&lt;b a=&quot;1&quot; c=&#39;2&#39;&gt;&amp;"));
test("CSV quotes are doubled", () => equal(Csv.cell('a"b'), '"a""b"'));
test("CSV formulas from user text are neutralised", () => equal(Csv.row(["=1+1", "@x", -5]), `"'=1+1";"'@x";"-5"`));
