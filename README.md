# Maramadakki Village Platform

A community information website for Maramadakki. This repository currently contains a static HTML, CSS and JavaScript frontend.

## Current capabilities
- Responsive village information pages, gallery, video and contact links.
- Searchable published bus timetable entries.
- English/Tamil language switch for primary navigation and key headings.
- Installable web-app metadata and a small offline shell cache.
- Clear notice that GPS vehicle tracking is not live until operators connect authorised devices.
- Supabase-backed recurring bus schedules and a protected administrator page for managing operators, buses, routes and timings.

## Run locally
Open `index.html` in a browser, or serve this folder with any static web server. No Node, Express, Firebase, database or API backend is currently included in this repository.

## Important data and safety notes
- Bus timetable entries are community-provided reference information. Confirm timings with the relevant operator; do not treat schedules as real-time tracking.
- Do not publish unverified announcements, emergency notices, business contact details or claims of government affiliation.
- The contact form opens the visitor's email application; it does not store or transmit messages to a server.
- The service worker caches the static app shell only. It does not provide offline submission, authentication, shared administration or live GPS.

## Planned platform work
1. Verify routes, stops, operators and timetable data with local sources.
2. Select and deploy a secure backend/database before adding shared admin editing.
3. Add a single-owner admin account with server-side authorisation, MFA/recovery, audit logs and backups. Never put admin secrets in browser JavaScript.
4. Pilot GPS with a participating operator and an authorised driver/device app. Publish positions only with device authentication, timestamps and stale-location handling.
5. Add structured community notices, services, complaints and local-business listings with moderation and privacy controls.

## Administrator setup
- Open `admin.html` to sign in. There is no public sign-up form.
- The signed-in Supabase Auth user must have the server-controlled `app_metadata.role = 'admin'` claim. The database RLS policies independently enforce this claim for every write.
- Do not assign this claim from browser code or user-editable metadata. Provision the one administrator account through Supabase's trusted Auth administration tools.
- The administrator dashboard is implemented, but administrator account provisioning and a real sign-in test are still pending.

## GPS status model (planned)
A future tracking interface must distinguish `LIVE`, `STALE`, `SCHEDULED`, `REPORTED`, `CANCELLED` and `UNAVAILABLE`. A timetable must never be labelled LIVE.

## Languages
English and Tamil. Some existing long-form content is currently English and needs translation review before the site can be described as fully bilingual.

## Deployment
Deploy the repository as a static website (for example, GitHub Pages or an existing static host). If using a host with a custom build process, keep the source files and asset paths intact.

---
Built as an independent community initiative for Maramadakki. It is not an official government website.
