# Changelog

## 2.0.0

### Added
- Expiry timeline on the dashboard, and a headline that answers "what needs attention this week"
- 22 automated tests, run by GitHub Actions
- Renewals in the demo data, keyboard access to table rows, labels for screen readers

### Changed
- New dark interface for desktop and phone
- An early renewal starts the day after the current period ends
- Members, subscriptions and payments show only the key facts in each row; the rest is in the member's profile
- Subscriptions list one line per member, with the full history one tap away
- Status filters with counts: one tap shows only active, expired or unpaid entries

### Fixed
- A member who renewed early no longer loses the active status
- Zero, negative and excessive payments are rejected; amounts are rounded to the cent
- CSV cells that start like a formula are exported as text
- The export message no longer fails, and messages appear above open dialogs
- The demo notice no longer covers the phone menu

## 1.0.0
- First version: members, subscriptions, payments, expiries, finance, reports and CSV export
