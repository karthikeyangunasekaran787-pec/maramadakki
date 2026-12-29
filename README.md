# Maramadakki Village Platform

A community information and village-development platform for Maramadakki. The existing HTML, CSS and JavaScript website is being upgraded in place.

## Product direction
- Residents, visitors, students and local businesses.
- Tamil and English.
- Government and private bus services.
- Mobile-first bus discovery inspired by the usability of transit apps.
- GPS tracking planned from the beginning, with strict separation between live and scheduled information.
- One trusted platform administrator.
- Independent community initiative; not an official government website.

## Current implementation
- Existing village website, responsive navigation and core information sections.
- Site-wide English/Tamil translation engine covering primary content, navigation, forms, services, bus headings, and admin labels; human review and device testing remain.
- Installable Progressive Web App with scalable icon, install prompt, app shortcuts, standalone mode and offline static shell.
- Background web-push notifications with server-generated VAPID keys, private per-device subscriptions, selected categories, unsubscribe controls and admin-only broadcasts.
- Automatic notification option when the administrator publishes news or events; manual broadcasts also support bus updates and important alerts.
- Push notifications are localised to the subscriber's saved Tamil or English preference.
- Supabase project connection using a browser-safe publishable key.
- Supabase schema with Row Level Security for transport, content, complaint and project modules.
- Database-backed recurring bus schedules with fallback to the original static timetable.
- Admin sign-in page and dashboard for bus operators, buses, routes, schedules, trip dispatch, GPS devices, news/events/business publishing, and private complaint handling.
- Deployed GPS ingestion Edge Function with one-time device tokens stored only as SHA-256 digests.
- Public live-position panel showing LIVE/STALE status, route, speed, update age and map links; it stays empty rather than inventing locations when no device is connected.
- GitHub Actions syntax, HTML ID/script-reference, PWA manifest and Deno Edge Function type-check workflow.
- Public news/events/business directory with bilingual fields and search; administrator-only CMS publication controls.
- Bilingual complaint form routed through a server-side Edge Function with input validation, honeypot and IP-hash rate limiting; private admin review and update history.
- 70 historical timetable entries imported across six routes/destinations.

## Important status and limitations
- Development is on `platform-foundation`; see [Pull Request #1](https://github.com/karthikeyangunasekaran787-pec/maramadakki/pull/1). It is not yet merged into `main`.
- Timetable entries were copied from the previous website. They are not independently verified with operators. Their service days were set to daily because the original source did not specify days.
- The administrator account has been provisioned with the trusted Supabase `app_metadata.role = 'admin'` claim. Browser sign-in and dashboard CRUD still need end-to-end testing after deployment.
- A secure `gps-ingest` Supabase Edge Function is deployed. The admin dashboard can register/revoke per-bus device credentials and create/start/complete trips. The function validates device token, bus-to-trip association, coordinates, timestamps, out-of-order updates and update frequency. No device has yet been issued or connected, so there is still no live GPS feed. Do not describe a bus as live without a fresh authenticated device update.
- Site-wide Tamil/English switching is implemented; human review, dynamic error-state checks and low-cost Android rendering tests remain.
- Current mobile app delivery is an installable PWA, not a signed Play Store APK or App Store listing. Push delivery still needs real-device permission and delivery tests.
- The contact form currently opens the visitor's email application; it does not store submissions in the database.
- Complaint intake is rate-limited server-side (3 reports per 15 minutes per detected IP hash); public status lookup and full privacy/abuse testing remain.
- News, events and business workflows are implemented, but the administrator must add and verify real content and obtain business-owner consent before publication.
- Push subscription and broadcast Edge Functions are deployed. No devices have subscribed yet; the server generates the VAPID keypair on the first notification setup request.

## Run locally
Serve this folder with a static web server and open `index.html`. The project currently does not require a Node/Express backend. Supabase browser modules load the Supabase JS client from the configured CDN.

## Project delivery checklist
See [PROJECT_CHECKLIST.md](PROJECT_CHECKLIST.md) for the master feature list, current implementation status, dependencies, testing gates and launch criteria. This is the source of truth for project completion.

## Security
- Only the Supabase publishable key is used in browser code. Never commit a service-role or secret key.
- Database writes are protected by Row Level Security and the trusted server-managed `app_metadata.role = 'admin'` claim.
- Never grant admin access using user-editable `user_metadata` or client-side code.
- Public users should not be able to read complaint contact details or privileged records.
- Enable MFA and test administrator recovery before public launch.
- Supabase's leaked-password protection is documented as Pro plan and above; the current Free project cannot enable it through this setting. Reassess if the plan changes.

## GPS implementation status and requirements
The `gps-ingest` Edge Function is deployed at `https://vrcitjefafdpigcsebiv.supabase.co/functions/v1/gps-ingest`. The administrator can issue a one-time device token for an active bus and create/start a trip in `admin.html`. Only the SHA-256 token digest is stored. A device sends a POST request with `Authorization: Bearer <64-character-token>` and JSON fields `trip_id`, `latitude`, `longitude`, optional `speed_kmh`, and ISO `recorded_at`. The function accepts updates only for a running trip assigned to the device's bus. The raw token must be stored securely in the approved driver app and must never be committed to GitHub.

A live tracking system still requires an operator-approved driver/device app or authorised GPS hardware, per-device credentials, trip assignment, timestamp and coordinate validation, rate limits, stale-position handling and a privacy/retention policy. Public statuses must distinguish `LIVE`, `STALE`, `SCHEDULED`, `REPORTED`, `CANCELLED` and `UNAVAILABLE`. A timetable is never live tracking.

## Deployment and release
The current branch must be reviewed and merged before it becomes the production source. Production launch also requires verified timetable data, full bilingual review, administrator sign-in tests, security and backup checks, and a deployment smoke test.
