---
name: Smart HelpDesk
description: Design system for the Smart Helpdesk System — a role-based (Admin/User/Staff) complaint management application built with Next.js and Tailwind CSS.
version: alpha
colors:
  primary: "#1F3864"
  primary-container: "#2E5C8A"
  on-primary: "#FFFFFF"
  secondary: "#4B5A6B"
  on-secondary: "#FFFFFF"
  tertiary: "#2E7D6B"
  tertiary-container: "#DCEFE9"
  on-tertiary: "#FFFFFF"
  neutral: "#F5F7FA"
  surface: "#FFFFFF"
  on-surface: "#1B1F24"
  border: "#DDE3EA"
  success: "#2E7D32"
  success-container: "#E7F3E8"
  warning: "#B7791F"
  warning-container: "#FBF0DD"
  error: "#B02A2A"
  error-container: "#FBEAEA"
typography:
  h1:
    fontFamily: Inter
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 1.375rem
    fontWeight: 600
    lineHeight: 1.3
  body-md:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
  label-caps:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.06em
  caption:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 12px
    typography: "{typography.body-md}"
  button-primary-hover:
    backgroundColor: "{colors.primary-container}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    padding: 12px
  button-secondary-hover:
    backgroundColor: "{colors.neutral}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: 16px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: 12px
  nav-sidebar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  badge-success:
    backgroundColor: "{colors.success-container}"
    textColor: "{colors.success}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-warning:
    backgroundColor: "{colors.warning-container}"
    textColor: "{colors.warning}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-error:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.error}"
    rounded: "{rounded.full}"
    padding: 4px
---

## Overview

Smart HelpDesk feels like **Institutional Trust meets Operational Clarity**. It is the digital replacement for a paper ticket book: calm, legible, and unambiguous about status at a glance. The UI should read as a serious internal tool used by administrators and technicians all day — not a marketing site. Favor flat surfaces, generous whitespace, and a single confident accent color over gradients, illustrations, or decorative flourishes. Every screen exists to answer one question fast: *what needs attention, and whose job is it?*

The system has three role-based surfaces (Admin, User, Staff) that share one visual language but differ in density: the Admin dashboard is data-dense and table-heavy, the User view is simple and form-first, and the Staff view is a focused worklist.

## Colors

The palette is built around a deep institutional navy with a single desaturated teal accent reserved for positive/active actions, plus a semantic status trio for ticket states.

- **Primary (`#1F3864`):** Deep navy. Sidebar, headers, primary buttons, links.
- **Primary Container (`#2E5C8A`):** Lighter navy for hover states on primary elements.
- **Secondary (`#4B5A6B`):** Slate gray for secondary text, metadata, and inactive icons.
- **Tertiary (`#2E7D6B`):** Muted teal reserved for the single most important action on a Staff/Admin screen (e.g., "Resolve Ticket").
- **Neutral (`#F5F7FA`):** App background — a soft, cool off-white, never pure white for large surfaces.
- **Surface (`#FFFFFF`):** Cards, tables, modals, and inputs sit on true white to lift them off the neutral background.
- **Border (`#DDE3EA`):** Hairline dividers and input borders — always subtle, never heavy.
- **Success / Warning / Error:** Reserved exclusively for ticket status (Resolved / In Progress / Pending-Overdue) and form validation. Never used decoratively.

## Typography

Inter is used throughout for its neutrality and excellent legibility in dense data tables. Only one typeface — weight and size carry the hierarchy, not font mixing.

- **H1 (2rem/700):** Page titles ("Admin Dashboard", "My Tickets").
- **H2 (1.375rem/600):** Section headers within a page (e.g., "Assigned to Me").
- **Body MD (1rem/400):** Default UI text, form labels, table cells.
- **Body SM (0.875rem/400):** Secondary/support text, table metadata.
- **Label Caps (0.75rem/600, uppercase, tracked):** Column headers, status-badge text, form field labels.
- **Caption (0.75rem/400):** Timestamps, helper text under inputs.

## Layout

- **Grid:** 12-column responsive grid, 24px gutters on desktop, collapsing to a single column below 768px.
- **Sidebar:** Fixed 240px left navigation on desktop (`nav-sidebar` token), collapsing to a bottom tab bar or hamburger drawer on mobile.
- **Content max-width:** 1200px, centered, with 24px outer padding.
- **Spacing scale:** Use the `spacing` tokens exclusively (4/8/16/24/32/48px) — no arbitrary pixel values. Default vertical rhythm between sections is `spacing.lg` (24px).
- **Tables:** Row height 48px minimum for touch-friendly Staff/Admin use; zebra striping avoided in favor of hairline row borders (`colors.border`).

## Elevation & Depth

Elevation is used sparingly and only to indicate temporary/overlay state, not permanent hierarchy.

- **Level 0 (default):** Cards and tables sit flush on the neutral background with a 1px `border` only — no shadow.
- **Level 1 (raised):** Dropdown menus and popovers use a soft shadow (`0 2px 8px rgba(27,31,36,0.08)`).
- **Level 2 (overlay):** Modals (e.g., "Assign Ticket") use a stronger shadow (`0 8px 24px rgba(27,31,36,0.16)`) with a dimmed backdrop (`rgba(27,31,36,0.4)`).

## Shapes

- **Buttons & inputs:** `rounded.sm` (4px) — crisp, professional, not playful.
- **Cards & modals:** `rounded.md` (8px).
- **Avatars & status dots:** `rounded.full`.
- Avoid large border radii (16px+) anywhere; they read as consumer/casual rather than institutional.

## Components

- **`button-primary`:** Navy fill, white text, used for the single primary action per view (e.g., "Submit Ticket", "Save Changes").
- **`button-secondary`:** White fill, navy text, navy 1px border — used for secondary actions ("Cancel", "Export").
- **`card`:** White surface, `rounded.md`, 16px internal padding, 1px border — the base container for ticket items and dashboard summary tiles.
- **`input`:** White fill, 1px border, `rounded.sm`; focus state adds a 2px `primary` outline (never remove focus rings — this is an internal tool used with keyboards).
- **`nav-sidebar`:** Navy fill, white text/icons; active item indicated by a `tertiary` left-border accent, not a full background fill change.
- **`badge-success` / `badge-warning` / `badge-error`:** Pill-shaped, tinted-container + colored text (never solid-fill badges) — used exclusively for ticket status: Resolved (success), In Progress (warning), Pending/Overdue (error).

## Do's and Don'ts

- **Do** reserve `tertiary` teal for the one primary call-to-action per screen; using it everywhere dilutes its meaning.
- **Do** use the success/warning/error trio only for ticket status and validation — never for branding or emphasis.
- **Do** keep focus states visible on every interactive element; this is a keyboard- and mouse-driven internal tool.
- **Do** keep Admin views dense and scannable (tables, filters) and User views sparse and guided (single-column forms).
- **Don't** introduce a second accent color or gradient — the palette is intentionally restrained.
- **Don't** use large border radii, drop shadows on default cards, or decorative illustrations — they undercut the "institutional tool" feel.
- **Don't** let status color leak into non-status UI (e.g., a green button that isn't "Resolved").
