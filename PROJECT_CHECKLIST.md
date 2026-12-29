# Maramadakki Platform — Master Completion Checklist

Last reviewed: 2026-12-29

- [x] Add database-maintained update timestamps to bus schedules and public content, and show them in public views (browser verification pending).
- [x] Add reversible archive/restore for news, events, business listings and managed public content; archived records are excluded from public views.
- [x] Add scheduled publication and automatic expiry for news and events, with public query enforcement and admin date validation. Scheduled push delivery remains a separate future task.
- [x] Commit the matching Supabase migration and add it to CI required-file checks.

This checklist is the source of truth for delivery. A feature is not complete merely because a page or database table exists: it must be implemented, connected, tested, and verified.

## Product decisions (confirmed)
- [x] Upgrade the existing website; do not replace it with an unrelated rebuild.
- [x] Serve residents, visitors, students, and local businesses.
- [x] Support Tamil and English.
- [x] Include government and private bus services.
- [x] Use a Chalo-inspired, mobile-first bus discovery experience without copying its brand or proprietary design.
- [x] Attempt GPS tracking from the beginning, but never label scheduled or stale data as live.
- [x] Keep one platform administrator: the project owner.
- [x] Preserve the community-initiative identity; do not imply official government ownership.

Status key: **Done** = implemented and verified; **Partial** = implemented but incomplete or not fully tested; **Pending** = not implemented; **External dependency** = requires operator, hosting, user, or real-world input.

## 1. Existing website and user experience
- [x] Preserve the existing HTML/CSS/JavaScript website and village assets.
- [x] Responsive navigation and accessibility refinements, sticky-header scroll offsets, compact mobile/tablet/landscape rules and reduced-motion safeguards.
- [x] Site-wide English/Tamil translation engine with saved language preference.
- [x] Translate primary content, navigation, public forms, service listings, bus headings and administrator labels.
- [x] PWA manifest, scalable app icon, app shortcuts, install prompt and static-shell service worker.
- [ ] Human-proofread every Tamil translation and test dynamic messages on Android/iOS devices.
- [ ] Add a consistent mobile-first design system, clear section hierarchy, loading/empty/error states, and accessible contrast.
- [ ] Verify all internal navigation, external links, images, gallery, video, contact details, and mobile layouts.
- [x] Add a privacy notice and clear independent community-platform disclaimer.
- [ ] Finalise and publish a retention/deletion schedule only after database/storage retention behavior is confirmed; a full terms-of-use page remains pending.
- [x] Add favicon and scalable PWA app icon.
- [ ] Review sitemap, robots rules and canonical URL. Basic description, robots and social-sharing metadata are now present.
- [ ] Run performance, accessibility, broken-link, and cross-browser checks on real devices; static responsive safeguards are in place.

## 2. Bus discovery and timetable
- [x] Create routes, buses, and recurring bus schedule database structures.
- [x] Import 70 timetable entries from the previous website into Supabase across six destinations.
- [x] Connect the public website timetable to Supabase with the original timetable as a fallback.
- [x] Add admin create/deactivate/edit capabilities for operators, buses, routes, and schedules.
- [x] Preserve the original imported bus timings; the user confirmed that the old Maramadakki timings are correct.
- [ ] Confirm service days, arrival times, via stops, bus numbers, operator names, and government/private classification.
- [x] Add route and stop search, destination filters, chronological time sorting, and clear no-result states.
- [ ] Add favourites and recent searches.
- [x] Add expandable route details with ordered via-stops and Google Maps transit-directions links.
- [ ] Add schedule change history, effective dates, cancellation notices, and admin audit trail.
- [ ] Add operator contact/public information only after consent and verification.

**Current data snapshot (live database query, 2026-12-29):** 6 routes, 13 buses, 70 schedules, 0 operator records. The original timetable timings were confirmed as correct by the user and are preserved unchanged. The old source did not specify service days; confirm day-of-service metadata separately before presenting it as authoritative.

## 3. GPS live bus tracking
- [x] Create trip and vehicle-position database structures.
- [x] Define the principle that only fresh, authenticated device data can be labelled LIVE.
- [x] Deploy a secure GPS ingestion Edge Function with per-device bearer credentials; never accept arbitrary public GPS writes.
- [ ] Build a driver/device companion workflow with explicit consent, trip selection, background-location capability, battery/network handling, and secure token storage.
- [x] Add admin-only GPS device registration, token hashing, bus association, and device revocation.
- [x] Add admin trip dispatch controls; ingestion accepts updates only for a running trip assigned to that device's bus.
- [x] Validate coordinates, timestamps, speed, trip association, out-of-order updates, and a minimum update interval.
- [ ] Add retention and cleanup policy for raw location history.
- [x] Add a public live-position panel with LIVE / STALE labels, route, speed, last-updated time and map links. The panel remains empty when no authenticated GPS feed is active.
- [ ] Add a full interactive route map with scheduled/reported/cancelled/unavailable trip states and last-updated timestamps.
- [ ] Add route progress, estimated arrival only when supported by adequate data, and service alerts.
- [ ] Pilot with at least one consenting operator and real vehicle before public launch.

**External dependency:** The secure ingestion endpoint and admin provisioning workflow are deployed, but real GPS requires a participating operator and an authorised phone/device on the bus. No device has been issued/connected and no live GPS feed is currently available. Browser-only passenger GPS is not a reliable bus-tracking source.

## 4. News, events, notices, and village information
- [x] Add public news rendering and admin create/draft/publish/unpublish controls with Tamil/English fields.
- [x] Add public event cards and admin event creation with dates, venue, Tamil/English text, and publish controls.
- [x] Remove unverified sample notices from the homepage; show an empty state until real news is published.
- [ ] Add scheduled publication, expiry, archive, correction/edit history, and source/last-verified metadata.
- [x] Add moderated image upload with file type/size checks, client-side resizing, WebP compression and low-resolution/aspect-ratio warnings; informative alt-text entry is still pending.
- [ ] Add emergency/service alerts with expiry and clear source/verification labels.

## 5. Local businesses and services
- [x] Add public searchable business listings and admin create/publish/unpublish controls with Tamil/English names and descriptions.
- [x] Add category, address/landmark, and optional phone fields; admin form warns to publish phone only with owner permission.
- [ ] Add opening hours, map links, listing verification date, and service directory verification.
- [ ] Add business claim/update request workflow with administrator approval.
- [ ] Verify owner consent before publishing each business or personal contact detail.

## 6. Complaints and development projects
- [x] Create complaint, complaint-update, and project data structures.
- [x] Build a bilingual privacy-conscious complaint form with category, location, description, optional contact, and consent.
- [x] Route submissions through a server-side Edge Function with field validation, honeypot, and IP-hash rate limit (3 submissions per 15 minutes per detected IP).
- [x] Generate a random complaint reference and keep contact details private to the administrator.
- [x] Add admin workflow for received, reviewing, in progress, resolved, and rejected; append timestamped update history.
- [ ] Add safe public reference lookup that reveals status only, plus abuse monitoring and rate-limit concurrency hardening.
- [ ] Add project progress records with milestones, photos, responsible body (only when verified), budget/source fields (only when documented), and public updates.
- [ ] Clearly distinguish community-reported issues from official responses or government action.

## 7. Secure single-administrator console
- [x] Create a Supabase Auth administrator account for the owner.
- [x] Assign the trusted `app_metadata.role = admin` claim in Supabase Auth.
- [x] Add an admin sign-in page with no public registration.
- [x] Add RLS policies so browser-side writes are still restricted to the admin claim.
- [x] Add admin management for operators, buses, routes, and recurring schedules.
- [ ] Complete real browser sign-in and permission tests after the updated site is deployed.
- [x] Replace prompt-based content, route, bus and timetable edits with an accessible native edit dialog.
- [x] Add admin news, events, business publication and private complaint review controls.
- [ ] Enable MFA and test recovery process (requires Supabase plan/identity-provider capability and owner setup).
- [ ] Add audit logs for all create/edit/deactivate/publish actions.
- [ ] Add session timeout, sign-out, rate limiting, and admin security monitoring.
- [ ] Add safe content moderation and confirmation for destructive actions.
- [ ] Verify there is exactly one active administrator and document secure recovery.

## 8. Database, security, and reliability
- [x] Supabase project connected.
- [x] Core public/operational tables created with Row Level Security enabled.
- [x] Public browser uses a publishable key; no service-role key is embedded.
- [x] Public read and admin write grants/policies configured for the current schema.
- [x] Initial security advisor check returned no warnings at the time of the check.
- [ ] Enable Supabase leaked-password protection if the project plan supports it. Supabase documents this control as Pro plan and above; the current project is on Free, so this is plan-gated.
- [ ] Review and consolidate overlapping permissive RLS SELECT policies where safe (current performance check reports multiple permissive policies on 15 tables).
- [ ] Re-run current security advisors after every schema/policy change.
- [ ] Add automated migration checks and schema backup/restore test.
- [ ] Add database indexes based on measured query patterns and pagination for growing datasets.
- [x] Add server-side complaint validation, IP-hash rate limiting, and safe error responses.
- [x] Revoke anonymous/authenticated direct INSERT on complaints; only the Edge Function service role can submit.
- [ ] Verify complaint/contact privacy with anonymous and non-admin authenticated browser tests.
- [ ] Configure backup schedule and test restore; document retention and deletion.
- [ ] Add monitoring for database/API failures and admin activity.

## 9. App experience and push notifications
- [x] Add installable PWA manifest with app icon and app shortcuts.
- [x] Add browser install prompt and Android/iOS home-screen installation guidance.
- [x] Add service-worker push and notification-click handlers.
- [x] Add private push-subscription and VAPID-key tables with RLS and no browser-role access.
- [x] Add Edge Function to create a VAPID keypair on the server and register/unregister device subscriptions with IP-hash rate limiting.
- [x] Add admin-only push broadcast Edge Function and notification composer for news, events, bus updates, and important alerts.
- [x] Add user-selected notification categories and unsubscribe controls.
- [ ] Test install, permission prompts, push delivery, notification taps, unsubscribe, and expired subscriptions on Android/iOS devices.
- [ ] Decide whether a Play Store/App Store native wrapper is required; current delivery is an installable PWA, not a signed APK or store listing.

## 10. Deployment, QA, and launch
- [ ] Confirm the production hosting provider, domain, HTTPS, and deployment configuration.
- [ ] Configure environment-specific public settings without committing secrets.
- [x] Expand automated CI syntax checks for site scripts and Deno type-checking for Edge Functions.
- [x] Add CI checks for duplicate HTML IDs and local script references.
- [ ] Run browser tests for public pages, database reads, admin CRUD, RLS denial cases, and mobile layouts.
- [ ] Test Tamil fonts and rendering on low-cost Android phones.
- [ ] Test slow/unstable network and offline shell behaviour.
- [x] Add PWA install/update foundation, app icon, install prompt, and offline app shell.
- [ ] Verify install/update behaviour and stale-cache recovery on real devices.
- [ ] Complete content verification and operator consent for GPS pilot.
- [ ] Publish a launch status page and feedback/contact route.
- [ ] Merge the reviewed pull request and verify the deployed production build.

## Current delivery blockers / honest limitations
1. The existing work is on branch `platform-foundation` and PR #1; it is not yet merged into `main`.
2. The user confirmed that the original bus timings are correct. The database has 70 timetable rows; service-day metadata remains a separate item to confirm because the original source did not specify it.
3. Live GPS cannot be completed without an operator and an authorised tracking device/app.
4. The admin role is configured, but browser login and dashboard operations have not yet been tested.
5. News, events and businesses have admin/public workflows but no verified records yet. Complaint intake is deployed; no real reports have been submitted.
6. Site-wide Tamil/English switching is implemented; human proofreading and device rendering checks remain.
7. Push notification backend and app install experience are implemented, but real-device push delivery testing remains.
8. Latest Vercel preview deployment is currently blocked by the Vercel build-rate limit; the latest branch code is not confirmed live on the preview site.
9. Public complaint submission needs public status lookup and final privacy review before launch.

## Release gates
- **Foundation preview:** Existing site and Supabase-backed timetable work; admin access tested.
- **Community beta:** Fully bilingual content, verified timetable, notices/events/business directory, safe complaint workflow.
- **GPS pilot:** Operator consent, device authentication, live map, stale-state handling, and pilot validation.
- **Public launch:** Security review, backups/restore test, accessibility/performance checks, deployment verification, and documented support process.


## Latest implementation notes (2026-12-29)
- [x] Added admin attention counts for unpublished content, unresolved reports and GPS devices with no update in 10 minutes.
- [x] Added a clear offline limitation notice for administrator and online-only actions.
- [x] Replaced prompt-based admin editing with an accessible edit dialog and compressed images before upload.
- [x] Added ordered route details and separate arrival-time status to public bus results.
- [x] Added an administrator search field across currently loaded lists; pagination beyond the current query limits remains pending.
- [x] Added footer navigation, optional-notification consent explanation and matching Tamil translations.
- [ ] Real Android/iOS, keyboard-only, push delivery, GPS operator pilot, MFA, retention, backup/restore and security acceptance tests remain release blockers.


## Public reporting and operational safety (29 Dec 2026)
- [x] Add public complaint reference lookup that reveals only reference, status and received / updated dates.
- [x] Add atomic database-backed rate limiting for complaint submission (3 attempts / 15 minutes per IP hash) and status lookup (10 attempts / 15 minutes per IP hash).
- [x] Store the deployed complaint status Edge Function source and rate-limit migration in this repository.
- [x] Fetch admin tables in ordered 500-row pages rather than fixed 100/200/500 row limits (guarded at 20,000 rows per list).
- [x] Clarify that administrator review is not independent factual verification.
- [ ] Run concurrency/load tests against complaint submission and status lookup.
- [ ] Enrol and test administrator MFA; this requires the administrator to complete a secure authenticator setup.
- [ ] Confirm a lawful retention period and deletion process before publishing a fixed retention schedule.
- [ ] Pilot GPS with a consenting bus operator and authorised device.
- [ ] Test push delivery and unsubscribe on real Android / iOS devices.
- [ ] Complete browser, keyboard, zoom, contrast and screen-reader acceptance tests on the latest preview.

- [x] Add administrator-managed alternative text for news and managed public images, with validation before saving new image content.

- [x] Add administrator-only metadata audit history for record inserts, updates and deletes across core platform tables.

- [x] Add bilingual field-level validation feedback with accessible error associations to administrator forms (screen-reader/device verification pending).
