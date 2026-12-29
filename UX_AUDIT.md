# Maramadakki — Strict UX and workflow audit

Audit date: 29 December 2026  
Scope: `platform-foundation` source, HTML/CSS/JS, Supabase-backed workflow wiring, PWA files and release checklist.  
Method: static source inspection and repository CI. This is **not** a completed real-device/browser acceptance test: the latest Vercel preview still points to an older commit, and login, upload, push delivery, complaint submission and mobile interaction have not been exercised in a live browser.

Status key:
- **FIXED — current pass:** change committed on `platform-foundation`; still requires browser confirmation.
- **EXISTS — verify:** some implementation exists; test it with real users/devices.
- **TODO:** recommended work remains.

## 100 improvement orders

### A. First impression and public homepage
1. **FIXED — current pass · P1** Make the first screen explain in one sentence what Maramadakki offers and who it serves.
2. **FIXED — current pass · P1** Keep one dominant primary action (bus timings) and one secondary action (village updates); avoid competing buttons.
3. **FIXED — current pass · P2** Add a compact “Explore the village” section index linking to the main services and community sections.
4. **FIXED — current pass · P1** Add bilingual empty states for public news, events, businesses, services, advertisements, gallery, videos and projects, with clear temporary-unavailable feedback on load failures.
5. **FIXED — current pass · P1** Remove obsolete testing/demo announcement translations; the public news area keeps a clear empty state until real content is published.
6. **FIXED IN CODE — verification pending · P2** Display database-maintained last-updated dates on timetable, news, events, business listings and managed public-service/content cards.
7. **FIXED IN CODE — verification pending · P1** Distinguish verified information from community-submitted or unverified information.
8. **FIXED IN CODE — verification pending · P2** Removed the duplicated homepage publication disclaimer and kept a distinct announcement placeholder; continue reviewing other sections for repeated copy.
9. **FIXED — current pass · P2** Use one consistent card spacing, border radius, heading scale and action style across public sections.
10. **FIXED — current pass · P2** Make the footer useful with working privacy, contact, about and navigation links.

### B. Mobile navigation and responsive layout
11. **EXISTS · P1** Verify the mobile menu opens and closes reliably on small Android screens.
12. **FIXED — current pass · P1** Connect the menu button to the navigation with `aria-controls` and an explicit button type.
13. **FIXED — current pass · P1** Trap Tab and Shift+Tab focus inside the open mobile menu; closing the menu returns focus to its toggle.
14. **FIXED — current pass · P1** Ensure the horizontal navigation can be scrolled with touch without trapping page scroll.
15. **FIXED IN CODE — verification pending · P1** Added explicit public-layout breakpoints for 320, 360, 430 and 768 CSS-pixel widths, with fluid grids, navigation overflow handling and compact controls. Real-device confirmation remains pending.
16. **FIXED IN CODE — verification pending · P2** Added tablet-width and short-landscape layout rules for public and administrator screens. Browser/device confirmation remains pending.
17. **FIXED — current pass · P1** Ensure no card, table, form or button causes accidental horizontal page overflow.
18. **FIXED — current pass · P2** Keep sticky navigation from covering section headings or focused form fields.
19. **FIXED — current pass · P2** Use consistent 44px-or-larger touch targets for important actions.
20. **EXISTS · P2** Layouts use fluid sizing, 16px admin form controls and wrapping safeguards; 200% browser-zoom acceptance testing remains required.

### C. Accessibility and interaction feedback
21. **EXISTS · P1** Preserve the skip-to-content link and verify it is visible on keyboard focus.
22. **FIXED — current pass · P1** Add a consistent visible focus ring to links, buttons, filters and form controls.
23. **EXISTS · P1** Added stronger muted-text defaults and a `prefers-contrast: more` mode; measured WCAG contrast verification for every component/state remains required.
24. **FIXED IN CODE — verification pending · P2** Added automated checks for one H1 per page and no skipped heading levels; real assistive-technology review remains pending.
25. **FIXED — current pass · P1** Give the bus timetable search a visible programmatic label; business search already has a visible label.
26. **EXISTS · P1** Use live status regions for upload, complaint, notification and admin save feedback; verify announcements with a screen reader.
27. **FIXED — current pass · P2** Add meaningful alt text to dynamically rendered news and managed-content images.
28. **EXISTS · P2** Respect reduced-motion preferences and test carousels with motion disabled.
29. **TODO · P1** Complete keyboard-only testing for navigation, bus filters, login and all forms.
30. **FIXED IN CODE — verification pending · P1** Add field-specific, bilingual inline validation hints, aria-invalid/aria-describedby wiring and clear-on-correction behavior. Native browser validation focuses the first invalid control.

### D. Tamil and English experience
31. **TODO · P1** Human-proofread every Tamil label, message, heading and button before launch.
32. **FIXED IN CODE — verification pending · P1** Expanded the Tamil dictionary for administrator forms, actions, upload feedback and status messages, and localised destructive/trip confirmation dialogs.
33. **EXISTS · P1** Verify dynamic Tamil news, events, businesses and managed content switch correctly after language changes.
34. **TODO · P2** Test Tamil font rendering, line wrapping and mixed Tamil/English text on low-cost Android devices.
35. **FIXED — current pass · P1** Format dates, times and numbers consistently for Tamil and English locales.
36. **FIXED — current pass · P1** Translate all bus destinations, operator types, service days and empty states.
37. **FIXED IN CODE — verification pending · P1** Added Tamil handling for common login, network, session-expiry, permission, rate-limit and timeout failures, including backend errors surfaced through the admin status area.
38. **EXISTS · P2** Verify language preference persists after refresh, PWA relaunch and navigation to admin/privacy pages.
39. **FIXED IN CODE — verification pending · P1** CI now checks a curated set of critical administrator, transport and content labels for Tamil dictionary entries and Tamil-script values. Full-site untranslated-string discovery still needs a broader browser-based scan.
40. **TODO · P1** Ask at least two fluent Tamil readers to review the whole user journey, not isolated phrases.

### E. Bus discovery and timetable
41. **EXISTS · P1** Test destination and bus-number search with real local queries and misspellings.
42. **EXISTS · P1** Test destination filter chips on touch devices and ensure selected state is obvious.
43. **FIXED — current pass · P1** Include via-stops, route names and operator names in search matching.
44. **FIXED — current pass · P1** Sort timetable departures chronologically within each destination group without altering the original time values.
45. **FIXED — current pass · P0** Show a clear bilingual note that preserves the original Maramadakki timetable timings confirmed by the user, without falsely labelling the timings unverified.
46. **FIXED — current pass · P0** Stop preselecting every service day for new timetable entries; require the administrator to select only operator-confirmed days. Existing imported day metadata still needs separate confirmation.
47. **FIXED — current pass · P1** Distinguish unknown arrival times from missing data; never invent an arrival estimate.
48. **EXISTS · P0** Keep GPS status clearly separate from timetable data and never label stale or scheduled data as LIVE.
49. **FIXED — current pass · P1** Add a route detail view with ordered stops, map links and a clear origin/destination.
50. **TODO · P0** Pilot GPS with a consenting operator and authorised device before advertising live tracking.

### F. Administrator dashboard and workflows
51. **EXISTS · P1** Verify the dashboard summary counts against database records.
52. **FIXED — current pass · P1** Add a dashboard “needs attention” area for unpublished content, unresolved reports and disconnected GPS devices.
53. **EXISTS · P1** Test sticky admin navigation on mobile and ensure all sections are reachable.
54. **FIXED — current pass · P1** Add field-level validation for all bus, route, event, business and media forms.
55. **FIXED — current pass · P1** Replace prompt-based editing with proper inline forms or an accessible edit dialog.
56. **EXISTS · P0** Keep confirmation for permanent deletion and test that accidental taps cannot delete records.
57. **FIXED IN CODE — verification pending · P1** Add pagination or search to admin lists before they exceed the current record limits.
58. **FIXED — current pass · P1** Prevent duplicate submissions and show clear saving/saved/failed states on every form.
59. **FIXED — current pass · P1** Show an image preview after direct upload or pasting an HTTPS image URL.
60. **EXISTS · P0** Sign-out and session-expiry handling are implemented; verify them in a real browser. MFA and recovery access remain pending under item 93.

### G. Content management and media
61. **FIXED IN CODE — verification pending · P2** Add safe structured formatting for paragraphs, links and lists without allowing unsafe HTML. The public renderer uses text nodes and HTTPS-only links.
62. **FIXED IN CODE — verification pending · P2** Add scheduled publication and automatic expiry for news and events. Public queries enforce the time window; admin validation prevents past schedules and invalid expiry dates. Scheduled publication does not send a delayed push notification.
63. **FIXED IN CODE — verification pending · P2** Add archive/restore controls for news, events, business listings and managed public content; archived items are excluded from public queries and can be restored in admin.
64. **EXISTS · P1** Verify direct image uploads work from Android gallery, camera roll and desktop file picker.
65. **FIXED — current pass · P1** Provide a visual preview for uploaded news and managed-section images.
66. **FIXED — current pass · P1** Resize/compress large images before upload and generate appropriate display sizes.
67. **FIXED IN CODE — verification pending · P1** Require useful alternative text for informative images.
68. **FIXED — current pass · P2** Validate image dimensions and warn about unusually wide, tall or blurry uploads.
69. **FIXED — current pass · P1** Give village video cards a clear “Watch video” action; browser link testing remains pending.
70. **FIXED — current pass · P1** Add content ordering controls that are easy to use on mobile, not only numeric fields/prompts.

### H. PWA, offline and notifications
71. **FIXED — current pass · P1** Add a dedicated offline page and navigation fallback for lost network connections.
72. **FIXED — current pass · P1** Bump the service-worker cache version so existing installs receive updated assets.
73. **TODO · P1** Test install, update and offline behavior on Android Chrome and iOS Safari.
74. **FIXED — current pass · P2** Explain the install steps when the browser does not provide an install prompt.
75. **EXISTS · P1** Keep the original `hero.jpeg` village logo as the PWA icon and verify the installed icon on real devices.
76. **FIXED — current pass · P1** Explain why notification permission is requested and ask only after a user action.
77. **EXISTS · P1** Test saving and changing notification topic preferences.
78. **TODO · P0** Test real Tamil and English push delivery, unsubscribe, expired subscriptions and no-subscriber behavior.
79. **FIXED — current pass · P1** Restrict notification click destinations to the Maramadakki origin; malformed or external destinations fall back to the app homepage. Correct section routing still requires end-to-end push testing.
80. **FIXED — current pass · P2** Define which admin pages should remain unavailable offline and show a clear message.

### I. Complaints, privacy and community trust
81. **EXISTS · P1** Test the consent checkbox, optional contact fields and honeypot behavior.
82. **EXISTS · P0** Verify private complaint contact details never appear in public queries or HTML.
83. **FIXED IN CODE — verification pending · P1** Add a safe public reference lookup that reveals status only, never contact details or private notes.
84. **FIXED IN CODE — database rate-limit smoke-tested · P0** Test rate limiting under repeated and concurrent complaint submissions.
85. **EXISTS · P1** Verify administrator-only notes remain private and every status update has a timestamp.
86. **TODO · P2** Consider optional evidence uploads with strict file type/size controls and private access.
87. **FIXED — current pass · P1** Show a simple public explanation of report statuses and what each status means.
88. **FIXED — current pass · P1** Warn users not to submit passwords, identity documents or unnecessary sensitive information.
89. **FIXED — current pass · P1** Replace the placeholder footer privacy link with a real bilingual privacy page and clarify that uploaded media is in a public bucket.
90. **TODO · P0** Publish a real retention/deletion policy and follow it operationally; the privacy page must match actual database behavior.

### J. Security, reliability and release quality
91. **EXISTS · P0** Re-test Row Level Security with anonymous, ordinary authenticated and administrator sessions.
92. **EXISTS · P0** Confirm only the intended owner account has the platform-admin claim.
93. **TODO · P0** Add MFA and review recovery access for the single administrator account.
94. **FIXED IN CODE — audit trigger smoke-tested · P1** Record an audit trail for publish, edit, deactivate, delete, GPS-device and complaint-status actions.
95. **TODO · P1** Add a safe storage cleanup process and carefully scoped delete policies for orphaned media.
96. **EXISTS · P0** Keep the public-bucket warning visible to the administrator; never upload private photographs.
97. **FIXED — current pass · P1** Reject non-HTTPS or malformed admin-supplied image and target URLs before rendering public managed content.
98. **TODO · P0** Test database backup and restore, including storage media and Edge Function configuration.
99. **TODO · P1** Add monitoring for failed content loads, upload failures, push errors and Edge Function errors.
100. **TODO · P0** Complete a documented release checklist on the latest deployed preview using real Android, desktop and keyboard-only tests before merging.

- Hardened complaint-status and GPS-ingest request parsing with streamed byte limits (2 KB and 4 KB respectively), so chunked requests without a trustworthy `Content-Length` cannot bypass the payload cap; CI now checks both limits and oversized-body rejection.

## Additional fixes made during this audit pass

- Extended streamed request-body limits to complaint submission (12 KB), administrator push sending (8 KB) and push subscription changes (6 KB); CI now checks all five Edge Functions (including the earlier 2 KB complaint lookup and 4 KB GPS limits). These caps are enforced while reading bytes, not only from the optional `Content-Length` header.

- Expanded Tamil translations for transport, trip creation, GPS device registration, timetable and administrator content controls.
- Added a CI translation-coverage check for 24 high-priority administrator and transport strings, including a Tamil-script assertion for each translated value.


- Added Tamil-friendly fallback messages for common administrator authentication, network, session, permission, rate-limit and timeout errors so raw English backend messages are not the only feedback shown in Tamil mode.


- Removed a repeated homepage publication disclaimer and replaced the second copy with a useful announcement placeholder.
- Expanded administrator Tamil coverage for common form labels, navigation, CRUD actions, upload feedback and confirmation dialogs; browser verification of every dynamic string remains pending.


- Added a public-site responsive quality layer covering 320–430px phones, tablet widths, short landscape screens, fluid content grids, safe image sizing, touch target sizing, keyboard focus visibility, stronger muted-text defaults, high-contrast preferences and reduced-motion behavior.
- Added matching administrator responsive rules for narrow screens, landscape, long record text, admin navigation, list actions, dialogs, 16px form controls, high-contrast preferences and reduced motion. These are source-level changes; visual browser/device verification is still pending.


- Added bilingual inline validation hints to administrator forms, linked each hint with `aria-describedby`, marked invalid fields for assistive technology and cleared hints as users correct fields. Native browser validation retains first-invalid-field focus.

- Added scheduled publication and automatic expiry for news and events. Administrators can choose a future publication time and an optional hide-after time; public queries enforce both automatically. Immediate publishing retains the existing push-send behavior; scheduled items are not falsely reported as having a scheduled push.

- Added archive/restore support for public content records. Admin can archive or restore news, events, business listings and managed content; archived rows remain available to administrators but are hidden from public views.

- Added database-maintained `updated_at` timestamps with update triggers for bus schedules, news, events, businesses and managed public content. Public cards and the database-backed timetable now show last-updated dates; legacy static timetable rows remain unchanged.

- Added administrator attention indicators for unpublished content, unresolved community reports and GPS devices without a recent update; counts are based on currently loaded dashboard records.
- Added sticky-header scroll offsets for sections and controls, with compact small-screen, tablet and landscape adjustments and a stronger reduced-motion rule.
- Explained that push notifications are optional and permission is requested only after the user presses the enable button; added Tamil translations.
- Expanded footer navigation with working privacy, contact, about, bus, business and complaint links; clarified the independent community-platform disclaimer.
- Completed Tamil/English labels for bus destinations, government/private operator types, service-day labels and the main timetable empty states.
- Added a bilingual public explanation of the community complaint statuses, explicitly distinguishing platform status from official government closure.
- Added mobile-friendly Move up / Move down controls for ordering managed content in the administrator dashboard.
- Added expandable bus route details with origin, destination, ordered via-stops and a Google Maps transit-directions link.
- Displayed arrival times as a separate field and labelled absent arrival data as “Arrival not published”; no arrival estimate is fabricated.
- Warned administrators when an uploaded image has low pixel dimensions or an extreme aspect ratio, and retained compression fallback behavior.
- Added a public complaint reference lookup that returns only reference, status and dates; contact details and private notes are excluded.
- Added atomic, database-serialized rate limiting for public complaint submissions and status lookups; concurrency/load testing is still required.
- Replaced fixed admin query limits with ordered 500-row range fetching (up to a guarded 20,000 rows per list) so global search includes older records.
- Clarified that administrator review is a publication decision, not independent factual verification, for public news and business listings.
- Added editable alternative-text fields for news and managed public images, enforced for newly saved image content and used in public image markup.
- Added an administrator-only metadata audit log for inserts, updates and deletes across bus, route, schedule, GPS, trip, news, event, business, complaint and managed-content records; it excludes record contents and personal details.
- Added social-sharing metadata and improved asynchronous decoding of community images.
- Clarified that admin sign-in, database writes, uploads, reports and notifications require a connection when the app is offline.
- Existing form submission handlers already disable submit buttons while requests are in progress; this behavior is now tracked as covered by the audit.

## Fixes made during this audit pass

- Repaired literal newline characters in `admin.js` and `community.js` that could break JavaScript parsing.
- Added a real privacy page and replaced the dead footer privacy link.
- Added an offline page, navigation fallback and service-worker cache version bump.
- Excluded past events from the upcoming-events list.
- Added meaningful alternative text to dynamically rendered images.
- Added direct-upload image previews and accessible upload-status descriptions.
- Improved mobile menu semantics with `type`, `aria-controls` and a navigation ID.
- Made language preference storage resilient when browser storage is unavailable.
- Kept the original timetable times unchanged after the user confirmed they are correct; replaced the inaccurate unverified-timings warning with a bilingual preservation note.
- Reworked the bus timetable into a Chalo-inspired journey-first interface: destination selection chips, prominent search, time-led service cards, route details, mobile stacking and clear destination hierarchy (without copying Chalo branding).
- Added a site-wide visible keyboard focus treatment and reinforced 44px mobile touch targets for primary navigation and actions.
- Bus search matches destination, bus number, route title and via-stop text; timetable rows are sorted chronologically without editing their source times.
- Added public empty states for managed services, advertisements, gallery, videos and projects; managed media and target links now accept HTTPS URLs only.
- Added a compact village section index and removed stale testing announcements from the Tamil translation dictionary.
- Fixed the admin timetable HH:MM validation regex; new timetable entries now require explicit service-day selection, and the public events list includes currently ongoing events.
- Hardened notification click handling so push payloads cannot navigate users to external origins.
- Added a keyboard focus trap to the open mobile navigation; Escape and menu close return focus to the toggle.
- Clarified in the privacy page that uploaded images are held in a public media bucket.

## Release test limitations

The repository CI validates JavaScript syntax, Edge Function types, manifest JSON, required files, duplicate HTML IDs and local script references. It does not simulate a real browser. The Vercel preview found during this audit was built from an older branch commit, not the latest audited source. Therefore the fixes above are committed to the development branch but have not been visually or end-to-end verified on a deployed browser session. Do not merge or call the release production-ready until the TODO/P0 items and real-device tests are complete.

- Replaced the push-subscription endpoint's count-then-insert rate-limit check with the existing advisory-lock-backed database limiter (10 changes per IP-derived identity per hour). The request identity is now a 64-character hexadecimal SHA-256 digest, and a new migration enables the dedicated limiter scope. CI checks the endpoint wiring and migration. Runtime abuse/load testing is still required.

- Public news, event, business and managed-content descriptions now render readable paragraphs, line breaks, bullet lists, bold text and HTTPS links using DOM text nodes. This avoids injecting administrator-entered HTML; CI checks the renderer wiring and blocks `.innerHTML` use in this file.


- Added administrator unsaved-change protection: edits to admin forms and the record editor now trigger the browser's leave-page warning until the form is reset after a successful save or the edit dialog is closed. This helps prevent accidental loss of lengthy news, event, business and management form entries; browser-level behavior still needs real-device verification.

- Improved the admin “Needs attention” panel: archived/expired content is excluded from draft counts, inactive GPS devices are excluded from stale-device warnings, invalid/missing last-seen timestamps are treated as stale for active devices, and each item links directly to its management section. Counts still reflect records loaded in the dashboard.


## Expanded UI quality programme

- Added `UI_QUALITY_MATRIX_1000.md`: 1,000 unique, testable checks across 10 product surfaces, 10 component groups and 10 quality dimensions. All begin as **NOT TESTED**; this is a review plan, not 1,000 claimed defects or completed fixes.
- Generic admin forms and admin sign-in now expose `aria-busy` while saving or signing in, show a temporary progress label, and restore the original label and busy state after completion or failure.
- Admin in-page section links now receive scroll offset and target highlighting so navigation destinations are easier to locate.


## Additional improvement batch — administrator navigation
- **FIXED IN CODE — CI verified · P1** Admin section links now expose the current destination with `aria-current="location"`, update when the URL hash changes, and move keyboard focus to the selected section. Active navigation styling is visible and has a clear focus outline.
- **Verification boundary:** static CI validation covers the wiring and CSS selectors. Keyboard-only testing and screen-reader confirmation on mobile/desktop remain pending.
