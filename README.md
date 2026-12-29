# GymOS – Gym Management Dashboard

A web-based dashboard for managing a gym's day-to-day operations: members, subscriptions, payments, expiring memberships, financial tracking and reports, with CSV export.

[![Tests](https://github.com/EriKolaci-cyber/gymos-dashboard/actions/workflows/tests.yml/badge.svg)](https://github.com/EriKolaci-cyber/gymos-dashboard/actions/workflows/tests.yml)

<p>
<img src="docs/images/desktop.jpg" alt="GymOS dashboard on a desktop screen" width="74%">
<img src="docs/images/mobile.jpg" alt="GymOS dashboard on a phone" width="21.4%">
</p>

## Live demo
https://erikolaci-cyber.github.io/gymos-dashboard/

The demo uses fictional members and stores data only in your browser (localStorage). A demo notice with a reset link is shown in the app. The interface is in Greek.

## Features
- Expiry timeline that shows who is about to lapse, from 30 days back to 90 days ahead
- Dashboard with member counts, active and expired subscriptions, monthly revenue and outstanding amounts
- Member management
- Subscription plans; an early renewal starts when the current period ends, so no paid day is lost
- Payment records (full and partial), with zero, negative and excessive amounts rejected
- Expiry list for subscriptions ending soon
- Financial overview and reports
- CSV export that neutralises spreadsheet formulas
- Keyboard access, phone layout and reduced-motion support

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
│   ├── images/
│   └── TEST_CASES.md
├── tests/                        # test harness, runner and domain tests
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Architecture
Business rules, storage and screens live in separate files. Every screen inherits its shared behaviour from an abstract base class:

```mermaid
classDiagram
  class Page {
    <<abstract>>
    render()*
    toast()
    openDialog()
    table()
    statusFilter()
  }
  class ChartPage {
    bars()
    donut()
    kpi()
  }
  class FormPage {
    fobj()
    planOpts()
    subFields()
  }
  Page <|-- ChartPage
  Page <|-- FormPage
  Page <|-- ExpiriesPage
  ChartPage <|-- DashboardPage
  ChartPage <|-- FinancePage
  ChartPage <|-- ReportsPage
  FormPage <|-- MembersPage
  FormPage <|-- SubscriptionsPage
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
- **Automated:** 22 tests cover subscription status, renewals, payments, CSV and text escaping. Run them with `node tests/run.mjs` (Node 22, no packages to install) or open `tests/index.html` through a local web server. GitHub Actions runs them on every push.
- **Manual:** [`docs/TEST_CASES.md`](docs/TEST_CASES.md) lists the browser checks with their latest results, including the ones that have not been run.

## Note
I built this project with the help of AI-assisted development tools. I set the requirements, chose the design direction and reviewed the result.

## License
[MIT](LICENSE)
