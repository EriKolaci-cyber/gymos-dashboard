# GymOS – Test cases

Manual checks in the desktop app's built-in Chromium browser, last run on 2026-12-29 before publishing version 2.0.0. "Not run" means exactly that.

| ID | Area | Steps | Expected result | Status |
|---|---|---|---|---|
| TC-01 | Dashboard | Open the app | Dashboard loads with demo data; cards show total members, active/expired subscriptions, monthly revenue, outstanding amounts | Pass |
| TC-02 | Navigation | Click each menu item: Dashboard, Μέλη, Συνδρομές, Λήξεις, Οικονομικά, Αναφορές | Each page loads without errors and the selected item is highlighted | Pass |
| TC-03 | Members | Add a new member with name, phone and email | Member appears in the list; total members increases by 1 | Pass |
| TC-04 | Members | Try to save a member with an empty name | Member is not created, or a clear validation message is shown | Pass |
| TC-05 | Subscriptions | Create a subscription for a member with a plan | Subscription appears in the list with correct start and end dates | Pass (renewal) |
| TC-06 | Payments | Record a full payment for a subscription | Subscription is shown as paid; outstanding amount is 0 | Pass |
| TC-07 | Payments | Record a partial payment | Remaining amount is shown in outstanding amounts and in Οικονομικά | Not run |
| TC-08 | Payments | Enter a negative or zero payment amount | Payment is rejected or handled without breaking totals | Pass |
| TC-09 | Expiry | Open Λήξεις | Subscriptions expiring soon are listed; expired ones are clearly marked | Not run |
| TC-10 | Export | Export data to CSV | A CSV file downloads, opens correctly and columns match the table | Partial: file content checked, not opened in a spreadsheet |
| TC-11 | Persistence | Add data, then reload the page | Data is still there after reload | Pass |
| TC-12 | Demo reset | Click "Επαναφορά" in the demo notice | Demo data is restored to the initial state | Pass |
| TC-13 | Responsive | Open at 390 px width | Layout stays usable; wide tables scroll inside their container | Pass |
