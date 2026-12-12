# Testing Waypoint

From `backend/`, run `./mvnw test` for exact price arithmetic, booking transitions, Google Forms link validation and image decoding. From `frontend/`, run `npm run test:unit`, `npm run test:component`, `npm run lint` and `npm run build`.

## Browser and API integration

Build the backend JAR and install frontend dependencies and Chromium. Create an isolated PostgreSQL database named `waypoint_test`. Export `DB_HOST`, `DB_PORT`, `DB_USERNAME` and `DB_PASSWORD` for the test role. Set `WAYPOINT_TEST_ADMIN_EMAIL` and `WAYPOINT_TEST_ADMIN_PASSWORD` to synthetic credentials, then run `./scripts/test-e2e.sh` from the repo root.

The test runner bootstraps the isolated database. It starts a backend on 8081 and Vite on 5174. The browser test intercepts the configured sample form URL before any external request. For screenshot output set `WAYPOINT_SCREENSHOTS` to an absolute directory. Use `WAYPOINT_CHROMIUM` to select an installed headless Chromium executable when needed.

## Development and review notes

| Behavior | Red | Green |
|---|---|---|
| Booking rules | Maven compilation failed because the test and service referenced the unimplemented BookingRules class | Pricing and lifecycle tests passed after implementing exact multiplication and allowed transitions |
| Results filters | Browser check found the desktop and modal filter labels overlapped for test selection. URL selections also needed to be restored when option data arrived. | Scope selection to the visible filter region and reinitialize stored selections after the option data arrives. |
| Typography and image cards | Browser screenshots showed some missing symbol glyphs and unequal photo heights in result cards. | Bundle the Material Symbols subset for the active interface and fix the 16:9 media frame. |

Full red–green logs were recorded for the booking rules. Existing authentication and media code was reused and exercised through integration tests. Manual assistive-technology testing and an independent WCAG audit are separate verification activities.

### Local verification

- Maven ran seven tests covering booking rules, form URL handling and image validation.
- Vitest ran two unit tests and three rendered component tests. ESLint, TypeScript and the production build completed.
- Playwright exercised the real PostgreSQL API, the traveller booking and interceptor handoff, manual admin confirmation and catalogue administration. The public layout test blocks off-origin requests and checks both themes at 320, 375, 768, 1024, 1366, 1440 and 1920px.
- Captured the public landing, results, trip detail, sign-in, review and My bookings screens together with the admin dashboard, package editor and booking detail. Reviewed representative mobile and desktop images.
- Axe-core reported zero violations in the WCAG 2 A/AA rules scanned on the landing page, results, Ganpatipule details and sign-in at 375px and 1440px in both themes.
- Layout testing at 320px and 200% root text size identified overflow in the featured link and compact detail breadcrumb. The link now wraps and the compact layout follows the design guide's wider-screen breadcrumb pattern.

Final run on 12 December 2026 passed all four Playwright tests, including the 320px reflow checks at 200% text size. The release backend package, frontend production build and all 12 unit and component tests passed. The live Google Form and merchant verification still depend on the owner's configuration.

### Shared sign-in

The two shared sign-in tests initially failed because the legacy admin page still rendered a separate heading and protected admin routes still redirected there. Both passed after sharing the traveller form and using the authenticated role to select the destination. The booking workflow also passed with its traveller return path through registration and sign-in.

### Starting locations

The API regression first failed because package results omitted the new starting-location list. All six PostgreSQL-backed Playwright tests passed after the change. Coverage checks the Sangli default, rejection of an ineligible location, an admin adding and removing Miraj, and the saved choice surviving the package edit in both booking views.

### Profile contact prefill

The new payment-link test initially failed to compile because the builder did not accept a profile contact number. It now verifies that the number is encoded and that a missing number removes any example value. All eight backend tests and six browser tests passed. The browser test adds a number after booking, reloads the saved profile, and verifies the regenerated link using an intercepted form.
