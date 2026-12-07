# GymOS – Gym Management Dashboard

A web-based dashboard for managing a gym's day-to-day operations: members, subscriptions, payments, expiring memberships, financial tracking and reports, with CSV export.

## Live demo
https://erikolaci-cyber.github.io/gymos-dashboard/

The demo uses fictional members and stores data only in your browser (localStorage). A "Demo" notice with a reset button is shown in the corner.

## Features
- Dashboard with member counts, active and expired subscriptions, monthly revenue and outstanding amounts
- Member management
- Subscription plans and subscription tracking
- Payment records (full and partial payments)
- Expiry list for subscriptions ending soon
- Financial overview and reports
- CSV export

## Tech
HTML, CSS and vanilla JavaScript. No build step and no dependencies.

## Project structure
```
gymos-dashboard/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── utils.js                  # DateUtil, Money, Html (helpers)
│   ├── domain.js                 # GymLedger, SubscriptionStatus (business rules, no DOM)
│   ├── storage.js                # DemoDataFactory, LocalDatabase, LocalRuntime, DemoBanner
│   ├── pages/
│   │   ├── page.js               # Page (abstract), ChartPage, FormPage
│   │   ├── dashboard-page.js     # DashboardPage extends ChartPage
│   │   ├── finance-page.js       # FinancePage extends ChartPage
│   │   ├── reports-page.js       # ReportsPage extends ChartPage
│   │   ├── members-page.js       # MembersPage extends FormPage
│   │   ├── subscriptions-page.js # SubscriptionsPage extends FormPage
│   │   └── expiries-page.js      # ExpiriesPage extends Page
│   └── app.js                    # GymApp (shell) and the page registry
├── docs/
│   ├── TEST_CASES.md
│   └── BUG_REPORTS.md
├── LICENSE
└── README.md
```

## Architecture
```
Page (abstract)         render() contract, toast(), openDialog(), table()
├── ChartPage           bars(), donut(), kpi()
│   ├── DashboardPage
│   ├── FinancePage
│   └── ReportsPage
├── FormPage            fobj(), planOpts(), subFields() (shared by member and subscription forms)
│   ├── MembersPage
│   └── SubscriptionsPage
└── ExpiriesPage
```

| Pattern | Where | Why |
|---|---|---|
| Inheritance and template contract | `Page`, `ChartPage`, `FormPage` | Shared rendering helpers live once in the base classes; every page implements `render()` |
| Adapter | `LocalRuntime` | The app asks for "db", "user" and "downloads"; this class provides them on top of localStorage |
| Observer | `LocalDatabase.collection().onSnapshot` | Pages re-render when data changes |
| Factory | `DemoDataFactory.create()` | Generates the fictional demo data relative to today |
| Chain of rules | `SubscriptionStatus.RULES` | The first matching rule decides a subscription's status; a new status is one more rule |
| Domain model | `GymLedger` | Payments, balances and member status are calculated without touching the DOM |
| Registry | `pages` in `app.js` | `GymApp` looks the page up by name |

## How to run
1. Download or clone this repository.
2. Open `index.html` in your browser.

## Testing
Manual test cases are in [`docs/TEST_CASES.md`](docs/TEST_CASES.md). Bugs found while testing are documented in [`docs/BUG_REPORTS.md`](docs/BUG_REPORTS.md).

## Note
This project was created with AI-assisted tools as part of my transition into software testing and QA.
