# GymOS – Bug reports

## BUG-001: Blank screen with database message outside claude.ai
- **Severity:** High
- **Status:** Fixed
- **Environment:** GitHub Pages, Safari on macOS
- **Steps to reproduce:**
  1. Deploy the first version of the app to GitHub Pages.
  2. Open the live link.
- **Expected result:** The dashboard loads with data.
- **Actual result:** The page shows only the menu and the message "Απαιτείται σύνδεση με λογαριασμό claude.ai για πρόσβαση στη βάση δεδομένων". No data is shown.
- **Root cause:** The app depended on the storage API provided by claude.ai, which does not exist on a normal website.
- **Fix:** Added a browser-storage layer (localStorage) with fictional demo data that is used instead, plus a reset option.
