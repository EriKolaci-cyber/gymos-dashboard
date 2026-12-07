# GymOS – Test cases

Manual test cases. Fill in the Status column (Pass / Fail) and add notes or bug reports under `docs/BUG_REPORTS.md` while you run them.

| ID | Area | Steps | Expected result | Status |
|---|---|---|---|---|
| TC-01 | Dashboard | Open the app | Dashboard loads with demo data; cards show total members, active/expired subscriptions, monthly revenue, outstanding amounts | Not run |
| TC-02 | Navigation | Click each menu item: Dashboard, Μέλη, Συνδρομές, Λήξεις, Οικονομικά, Αναφορές | Each page loads without errors and the selected item is highlighted | Not run |
| TC-03 | Members | Add a new member with name, phone and email | Member appears in the list; total members increases by 1 | Not run |
| TC-04 | Members | Try to save a member with an empty name | Member is not created, or a clear validation message is shown | Not run |
| TC-05 | Subscriptions | Create a subscription for a member with a plan | Subscription appears in the list with correct start and end dates | Not run |
| TC-06 | Payments | Record a full payment for a subscription | Subscription is shown as paid; outstanding amount is 0 | Not run |
| TC-07 | Payments | Record a partial payment | Remaining amount is shown in outstanding amounts and in Οικονομικά | Not run |
| TC-08 | Payments | Enter a negative or zero payment amount | Payment is rejected or handled without breaking totals | Not run |
| TC-09 | Expiry | Open Λήξεις | Subscriptions expiring soon are listed; expired ones are clearly marked | Not run |
| TC-10 | Export | Export data to CSV | A CSV file downloads, opens correctly and columns match the table | Not run |
| TC-11 | Persistence | Add data, then reload the page | Data is still there after reload | Not run |
| TC-12 | Demo reset | Click "Επαναφορά" in the demo notice | Demo data is restored to the initial state | Not run |
| TC-13 | Responsive | Open at 390 px width | Layout stays usable; wide tables scroll inside their container | Not run |
