# Garaža 7 — demo concept

Phase 1–2: homepage, Storitve, Galerija del and Rezervacija for the Garaža 7 auto-service demo.

- Static HTML, CSS and vanilla JavaScript. No build step, no third-party JS.
- All copy is in Slovenian.
- The site is a fictional demo. Garaža 7 is not a real business.
- No forms send data. The booking modal only simulates a reservation in the browser.
- Every page is marked noindex,nofollow; robots.txt disallows the whole demo.
- The production SOLO.POV site is not modified.

## Local preview

From this folder:

~~~bash
python3 -m http.server 8080
~~~

Open http://localhost:8080/

## Pages

- index.html — homepage
- storitve.html — service catalog, calculator, mobile service and coverage zones
- galerija.html — filterable gallery with lightbox
- rezervacija.html — four-step demo booking flow with confirmation summary

## Files

- assets/css/site.css — design system and shared layout
- assets/css/pages.css — page-specific components
- assets/js/site.js — navigation, reveals, sticky process, homepage gallery
- assets/js/pages.js — catalog, calculator, gallery lightbox, booking flow
- assets/img/ — licensed photography, cropped for this demo
- assets/fonts/ — self-hosted Archivo, Inter and IBM Plex Mono (OFL)

## Features

### Phase 1

- Sticky navigation and full-screen mobile menu.
- Hero with staggered typography, image parallax and a service work-order card.
- Service cards with reveal directions (left, right, up).
- Sticky "Kako poteka obisk" block with active-step tracking.
- Horizontal gallery with arrows, keyboard support and a counter.
- Booking modal with client-side validation and a demo confirmation.
- Respect for prefers-reduced-motion.

### Phase 2

- Service catalog with category filters and illustrative price ranges.
- Calculator with vehicle type, selected services and demo mobile-service zone.
- Mobile service section with a coverage-zone selector.
- Filterable gallery with keyboard-accessible lightbox.
- Four-step demo booking: service, vehicle, date/time and contact details.
- Confirmation summary with a generated demo reference; no request is sent.
- Calculator selections persist only in sessionStorage and can be reset.

Not included: real CRM, payments, email delivery, real bookings, deployment, DNS or a production portfolio card.

## Verification

- Desktop 1440×900 and mobile 390×844: no horizontal overflow on all four pages.
- All images load; no console errors.
- Catalog filters, calculator, gallery filters and lightbox work.
- Booking flow validates, confirms and resets without network calls.
- Mobile menu opens and closes.
- Pages are reachable from the Windows host through the WSL address used for preview.
