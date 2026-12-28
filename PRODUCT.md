# Product

<!-- impeccable:product-schema 1 -->

<!-- Inferred from README.md, docs/PRD.md and the code; the owner delegated all decisions. Labelled "(inferred)" where not stated in the repo. -->

## Platform

web

## Users
IBS Mumbai students (verified batchmates by BSP number and college email), mostly on phones, between classes or in hostel rooms. They want a cheap, personal thing for their fridge, locker, cupboard or whiteboard. (inferred: mobile-first, age 20-25, price-sensitive, share finds with friends.)

## Product Purpose
Sell 10 × 7 cm magnet stickers: ready-made designs (Rs 70) or a custom photo magnet (from Rs 50), paid in cash on delivery, hand-delivered on campus. Up to 5 magnets per student per day. Success: a student finds a design they love within a minute and orders it without friction.

## Positioning
A student-run campus brand: made by batchmates, verified-students-only, delivered by hand, personal ("make your space look like you"). A national sticker shop cannot truthfully claim campus delivery or batchmate-only access.

## Operating Context
Login by BSP number plus an emailed code. Orders and cart through Supabase. Admin panel for orders, products, customers, settings. Order and login emails are branded HTML. Custom photos are uploaded, optionally cut out into a die-cut sticker in the browser, and previewed on a fridge.

## Capabilities and Constraints
Next.js 16 App Router, React 19, Tailwind 4, Motion, Supabase, Gmail SMTP. Prices come from the database. Strict CSP. Cash on delivery only; no payment gateway. Real sticker art exists in `public/stickers` (74 files, 8 themed packs). Open decision: whether to keep @imgly/background-removal (AGPL-3.0).

## Brand Commitments
Name "stickNstay" with the magnet-as-N logo (`public/stickNstay-logo-*.svg`). Brand colours from the logo kit: sunshine yellow #FFD45C, ink #1B1B2F, magnet red #E63946, cream #FFF6E9. Fredoka rounded type. Playful, friendly, campus voice.

## Evidence on Hand
74 real sticker images and a 15-second promo video (`public/sticknstay-sticker-drop-voiceover.mp4`). No testimonials, customer counts, or press: do not fabricate any.

## Product Principles
1. Show the magnet doing its job: on a fridge, a locker, a door.
2. Students first: fast on a phone, price visible, no friction to order.
3. Personal over generic: custom photos and real campus designs lead.
4. Never claim what is not true: no invented reviews, numbers or delivery promises.

## Accessibility & Inclusion
WCAG AA contrast, keyboard navigation, reduced-motion respected, 44px touch targets.
